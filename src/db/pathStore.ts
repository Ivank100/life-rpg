/**
 * Walking paths: starting one, ticking its steps in order, taking back the
 * last step, and abandoning it. See docs/spec-pillars-and-paths.md.
 */
import { randomUUID } from 'node:crypto';
import { and, desc, eq, isNull, sql } from 'drizzle-orm';
import { levelsFromXp } from '@/lib/game/character';
import { PATH_BY_ID, PATH_FINISH_XP, type PathDef } from '@/lib/game/paths';
import { pathStepAward } from '@/lib/game/pathView';
import type { StatKey } from '@/lib/game/stats';
import { levelInfo } from '@/lib/game/xp';
import type { DB } from './client';
import { heroDay, xpTotals } from './completionStore';
import { fail, ok, type StoreResult } from './result';
import { completions, pathRuns } from './schema';

const RUN_NOT_FOUND = 'That path isn’t under way any more. Reload the page to see where you are.';

type Conn = Pick<DB, 'select'>;

function activeRun(conn: Conn, runId: string): { id: string; path: PathDef } | null {
  const run = conn
    .select()
    .from(pathRuns)
    .where(and(eq(pathRuns.id, runId), eq(pathRuns.status, 'active')))
    .get();
  const path = run && PATH_BY_ID.get(run.pathId);
  return run && path ? { id: run.id, path } : null;
}

/** Step completions of a run that still count. */
function stepsDone(conn: Conn, runId: string): number {
  return (
    conn
      .select({ n: sql<number>`count(*)` })
      .from(completions)
      .where(and(eq(completions.pathRunId, runId), eq(completions.source, 'path-step'), isNull(completions.forfeitedAt)))
      .get()?.n ?? 0
  );
}

export function startPath(db: DB, pathId: string, now = new Date()): StoreResult<{ runId: string; pathName: string }> {
  const path = PATH_BY_ID.get(pathId);
  if (!path) return fail('There’s no such path.');
  return db.transaction((tx) => {
    const already = tx
      .select({ id: pathRuns.id })
      .from(pathRuns)
      .where(and(eq(pathRuns.pathId, pathId), eq(pathRuns.status, 'active')))
      .get();
    if (already) return fail(`You’re already on “${path.name}”.`);
    const runId = randomUUID();
    tx.insert(pathRuns).values({ id: runId, pathId, status: 'active', startedAt: now }).run();
    return ok({ runId, pathName: path.name });
  });
}

export interface StepReceipt {
  completionId: string;
  stepTitle: string;
  pillar: StatKey;
  xp: number;
  multiplier: number;
  levelUp: number | null;
  /** True when this was the last step: the path is finished. */
  finished: boolean;
  pathName: string;
  finishXp: number;
}

/** Tick step `step` of a run. Only the current step (the first not yet done) can be ticked. */
export function completePathStep(db: DB, runId: string, step: number, now = new Date()): StoreResult<StepReceipt> {
  return db.transaction((tx) => {
    const localDay = heroDay(tx, now);
    if (!localDay) return fail('There’s no hero yet. Create one first.');
    const run = activeRun(tx, runId);
    if (!run) return fail(RUN_NOT_FOUND);

    const current = stepsDone(tx, runId) + 1;
    if (step < current) return fail('That step is already done.');
    if (step > current) return fail(`Steps go in order: finish “${run.path.steps[current - 1]}” first.`);

    const pillar = run.path.pillar;
    const xp = xpTotals(tx);
    const before = levelsFromXp(xp);
    const award = pathStepAward(step, pillar, before);
    const completionId = randomUUID();
    tx.insert(completions)
      .values({
        id: completionId,
        questId: null,
        questTitle: run.path.steps[step - 1],
        stat: pillar,
        tier: null,
        ...award,
        completedAt: now,
        localDay,
        source: 'path-step',
        pathRunId: runId,
        pathStep: step,
      })
      .run();

    const finished = step === run.path.steps.length;
    let gained = award.xp;
    if (finished) {
      tx.insert(completions)
        .values({
          id: randomUUID(),
          questId: null,
          questTitle: `Finished “${run.path.name}”`,
          stat: pillar,
          tier: null,
          baseXp: PATH_FINISH_XP,
          multiplier: 1,
          xp: PATH_FINISH_XP,
          // A moment after the last step, so the finish is listed above it.
          completedAt: new Date(now.getTime() + 1),
          localDay,
          source: 'path-finish',
          pathRunId: runId,
        })
        .run();
      gained += PATH_FINISH_XP;
      tx.update(pathRuns).set({ status: 'completed', endedAt: now }).where(eq(pathRuns.id, runId)).run();
    }

    const after = levelInfo(xp[pillar] + gained).level;
    return ok({
      completionId,
      stepTitle: run.path.steps[step - 1],
      pillar,
      xp: award.xp,
      multiplier: award.multiplier,
      levelUp: after > before[pillar] ? after : null,
      finished,
      pathName: run.path.name,
      finishXp: finished ? PATH_FINISH_XP : 0,
    });
  });
}

/**
 * Take back the most recent step of a path (the Undo after ticking it).
 * If that step had finished the path, the path is under way again.
 */
export function undoPathStep(db: DB, completionId: string): StoreResult<{ stepTitle: string }> {
  return db.transaction((tx) => {
    const done = tx
      .select()
      .from(completions)
      .where(and(eq(completions.id, completionId), eq(completions.source, 'path-step'), isNull(completions.forfeitedAt)))
      .get();
    if (!done?.pathRunId) return fail('That step was already taken back.');

    const latest = tx
      .select({ id: completions.id })
      .from(completions)
      .where(and(eq(completions.pathRunId, done.pathRunId), eq(completions.source, 'path-step'), isNull(completions.forfeitedAt)))
      .orderBy(desc(completions.pathStep))
      .limit(1)
      .get();
    if (latest?.id !== completionId) return fail('Only the most recent step of a path can be taken back.');

    const run = tx.select().from(pathRuns).where(eq(pathRuns.id, done.pathRunId)).get();
    if (!run || run.status === 'abandoned') return fail(RUN_NOT_FOUND);
    if (run.status === 'completed') {
      tx.delete(completions)
        .where(and(eq(completions.pathRunId, run.id), eq(completions.source, 'path-finish')))
        .run();
      tx.update(pathRuns).set({ status: 'active', endedAt: null }).where(eq(pathRuns.id, run.id)).run();
    }
    tx.delete(completions).where(eq(completions.id, completionId)).run();
    return ok({ stepTitle: done.questTitle });
  });
}

/**
 * Abandon a path: its progress resets and every bit of XP it gave is
 * forfeited (the deeds stay in history, crossed out). It can be started again.
 */
export function abandonPath(db: DB, runId: string, now = new Date()): StoreResult<{ pathName: string; xpLost: number }> {
  return db.transaction((tx) => {
    const run = activeRun(tx, runId);
    if (!run) return fail(RUN_NOT_FOUND);
    const xpLost =
      tx
        .select({ xp: sql<number>`coalesce(sum(${completions.xp}), 0)` })
        .from(completions)
        .where(and(eq(completions.pathRunId, runId), isNull(completions.forfeitedAt)))
        .get()?.xp ?? 0;
    tx.update(completions)
      .set({ forfeitedAt: now })
      .where(and(eq(completions.pathRunId, runId), isNull(completions.forfeitedAt)))
      .run();
    tx.update(pathRuns).set({ status: 'abandoned', endedAt: now }).where(eq(pathRuns.id, runId)).run();
    return ok({ pathName: run.path.name, xpLost: Number(xpLost) });
  });
}
