import { eq } from 'drizzle-orm';
import { beforeEach, describe, expect, it } from 'vitest';
import { PATH_BY_ID, PATH_FINISH_XP } from '@/lib/game/paths';
import { openDb, type DB } from './client';
import { xpTotals } from './completionStore';
import { abandonPath, completePathStep, startPath, undoPathStep } from './pathStore';
import { completions, pathRuns, profile } from './schema';

let db: DB;
const NOW = new Date('2026-11-29T15:00:00Z');
const pushUps = PATH_BY_ID.get('body-push-ups')!; // five steps

beforeEach(() => {
  db = openDb(':memory:');
  db.insert(profile).values({ id: 1, timeZone: 'UTC', createdAt: NOW, setupAt: NOW }).run();
});

function start(pathId = 'body-push-ups'): string {
  const r = startPath(db, pathId, NOW);
  if (!r.ok) throw new Error(r.error);
  return r.value.runId;
}

function tick(runId: string, step: number) {
  const r = completePathStep(db, runId, step, NOW);
  if (!r.ok) throw new Error(r.error);
  return r.value;
}

describe('startPath', () => {
  it('starts a known path once at a time', () => {
    start();
    expect(startPath(db, 'body-push-ups', NOW).ok).toBe(false);
    expect(startPath(db, 'body-marathon', NOW).ok).toBe(true); // several in one pillar is fine
    expect(startPath(db, 'no-such-path', NOW).ok).toBe(false);
  });
});

describe('completePathStep', () => {
  it('only accepts the current step', () => {
    const run = start();
    expect(completePathStep(db, run, 2, NOW)).toMatchObject({ ok: false });
    expect(tick(run, 1)).toMatchObject({ stepTitle: pushUps.steps[0], xp: 25, finished: false });
    expect(completePathStep(db, run, 1, NOW)).toMatchObject({ ok: false }); // already done
    expect(tick(run, 2).xp).toBe(50);
  });

  it('finishes the path on the last step and pays the bonus', () => {
    const run = start();
    for (let s = 1; s < pushUps.steps.length; s++) tick(run, s);
    const last = tick(run, pushUps.steps.length);
    expect(last).toMatchObject({ finished: true, finishXp: PATH_FINISH_XP });
    expect(db.select().from(pathRuns).get()).toMatchObject({ status: 'completed' });
    expect(xpTotals(db).body).toBe(25 + 50 + 75 + 100 + 125 + PATH_FINISH_XP);
    expect(completePathStep(db, run, 1, NOW).ok).toBe(false); // finished paths take no more ticks
  });
});

describe('undoPathStep', () => {
  it('takes back only the most recent step', () => {
    const run = start();
    const first = tick(run, 1);
    const second = tick(run, 2);
    expect(undoPathStep(db, first.completionId).ok).toBe(false);
    expect(undoPathStep(db, second.completionId).ok).toBe(true);
    expect(tick(run, 2).xp).toBe(50); // step 2 is current again
  });

  it('reopens a path whose last step is taken back', () => {
    const run = start();
    for (let s = 1; s < pushUps.steps.length; s++) tick(run, s);
    const last = tick(run, pushUps.steps.length);
    expect(undoPathStep(db, last.completionId).ok).toBe(true);
    expect(db.select().from(pathRuns).get()).toMatchObject({ status: 'active', endedAt: null });
    expect(db.select().from(completions).where(eq(completions.source, 'path-finish')).all()).toHaveLength(0);
  });
});

describe('abandonPath', () => {
  it('forfeits the path’s XP but keeps its deeds, and lets it start again', () => {
    const run = start();
    tick(run, 1);
    tick(run, 2);
    expect(xpTotals(db).body).toBe(75);

    expect(abandonPath(db, run, NOW)).toEqual({ ok: true, value: { pathName: pushUps.name, xpLost: 75 } });
    expect(xpTotals(db).body).toBe(0);
    expect(db.select().from(completions).all().every((c) => c.forfeitedAt)).toBe(true);
    expect(abandonPath(db, run, NOW).ok).toBe(false);

    const again = start();
    expect(tick(again, 1).xp).toBe(25); // back to step 1
  });

  it('can drop the pillar a level', () => {
    const run = start();
    const r = tick(run, 1); // 25 XP: level 2
    expect(r.levelUp).toBe(2);
    abandonPath(db, run, NOW);
    expect(xpTotals(db).body).toBe(0); // level 1 again
  });
});
