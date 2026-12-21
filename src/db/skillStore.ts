/** Ticking skill steps. One row per ticked step; XP and levels are derived from them (lib/game/skills.ts). */
import { randomUUID } from 'node:crypto';
import { and, asc, eq, inArray } from 'drizzle-orm';
import { rewardFor, skillProgress, type Reward } from '@/lib/game/achievements';
import { canUntick, findPath, isFinished, stepsToTick, type DoneSteps } from '@/lib/game/skills';
import type { DB } from './client';
import { fineSteps } from './fineStore';
import { fail, ok, type StoreResult } from './result';
import { skillSteps } from './schema';

const STALE = 'That step can’t be changed. Reload the page to see where you are.';

/** Every ticked step, by path. */
export function doneSteps(conn: Pick<DB, 'select'>): DoneSteps {
  const done = new Map<string, number[]>();
  for (const { path, step } of conn.select().from(skillSteps).orderBy(asc(skillSteps.step)).all()) {
    done.set(path, [...(done.get(path) ?? []), step]);
  }
  return done;
}

/** When each path's latest step was ticked: for a finished path, when it was finished. */
export function lastTicks(conn: Pick<DB, 'select'>): Map<string, Date> {
  const rows = conn.select({ path: skillSteps.path, at: skillSteps.doneAt }).from(skillSteps).orderBy(asc(skillSteps.doneAt)).all();
  return new Map(rows.map((r) => [r.path, r.at]));
}

export interface TickReceipt {
  /** The steps this ticked, so Undo can take exactly them back. */
  steps: number[];
  reward: Reward;
}

export function tickStep(db: DB, pathId: string, step: number, now = new Date()): StoreResult<TickReceipt> {
  const found = findPath(pathId);
  if (!found) return fail(STALE);
  const { path, skill } = found;
  return db.transaction((tx) => {
    const before = doneSteps(tx);
    const first = findPath(path.requires);
    if (first && !isFinished(first.path, before.get(first.path.id) ?? [])) return fail(`Finish ${first.path.name} first.`);
    const done = before.get(path.id) ?? [];
    const steps = stepsToTick(path, done, step);
    if (!steps.length) return fail(STALE);
    tx.insert(skillSteps)
      .values(steps.map((s) => ({ id: randomUUID(), path: path.id, step: s, doneAt: now })))
      .run();
    return ok({ steps, reward: rewardFor(skill.id, skillProgress(skill, before), skillProgress(skill, doneSteps(tx))) });
  });
}

export interface UntickReceipt {
  /** Coins fined for steps ticked on an earlier day; 0 for a same-day undo. */
  fined: number;
}

export function untickSteps(db: DB, pathId: string, steps: number[], now = new Date()): StoreResult<UntickReceipt> {
  const found = findPath(pathId);
  if (!found) return fail(STALE);
  const { path } = found;
  return db.transaction((tx) => {
    if (!canUntick(path, doneSteps(tx).get(pathId) ?? [], steps)) return fail(STALE);
    const where = and(eq(skillSteps.path, pathId), inArray(skillSteps.step, steps));
    const taken = tx.select({ step: skillSteps.step, doneAt: skillSteps.doneAt }).from(skillSteps).where(where).all();
    const fined = fineSteps(tx, pathId, taken.map((t) => ({ ...t, xp: path.steps[t.step - 1]?.xp ?? 0 })), now);
    tx.delete(skillSteps).where(where).run();
    return ok({ fined });
  });
}
