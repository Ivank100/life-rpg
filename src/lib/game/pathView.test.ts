import { describe, expect, it } from 'vitest';
import type { DeedSource } from './deeds';
import { replayDeeds } from './deeds';
import { buildHistory } from './history';
import { buildPathsView, type PathRunInput } from './pathView';
import { PATH_BY_ID, PATHS, pathStepXp, pathTotalXp } from './paths';
import type { StatRecord } from './stats';

const levels: StatRecord<number> = { body: 1, mind: 1, wealth: 1, social: 1, spirit: 1, adventure: 1, creative: 1 };
const zero: StatRecord<number> = { body: 0, mind: 0, wealth: 0, social: 0, spirit: 0, adventure: 0, creative: 0 };
const marathon = PATH_BY_ID.get('body-marathon')!;

const run = (id: string, status: PathRunInput['status'], pathId = 'body-marathon', endedAt: Date | null = null): PathRunInput => ({
  id,
  pathId,
  status,
  startedAt: new Date('2026-11-01T10:00:00Z'),
  endedAt,
});

let n = 0;
function step(runId: string, stepNo: number, extra: Partial<DeedSource> = {}): DeedSource {
  return {
    id: `c${n++}`,
    questTitle: marathon.steps[stepNo - 1],
    stat: 'body',
    xp: pathStepXp(stepNo),
    multiplier: 1,
    completedAt: new Date(`2026-11-${String(10 + stepNo).padStart(2, '0')}T10:00:00Z`),
    source: 'path-step',
    pathRunId: runId,
    pathStep: stepNo,
    ...extra,
  };
}

describe('path library', () => {
  it('has unique ids and at least one path for every pillar', () => {
    expect(new Set(PATHS.map((p) => p.id)).size).toBe(PATHS.length);
    for (const pillar of ['body', 'mind', 'wealth', 'social', 'spirit', 'adventure', 'creative']) {
      expect(PATHS.some((p) => p.pillar === pillar)).toBe(true);
    }
  });

  it('pays more for each later step, plus a finishing bonus', () => {
    expect([1, 2, 3].map(pathStepXp)).toEqual([25, 50, 75]);
    expect(pathTotalXp(marathon)).toBe(25 + 50 + 75 + 100 + 125 + 150 + 100);
  });
});

describe('buildPathsView', () => {
  it('shows done, current and locked steps of an active path', () => {
    const view = buildPathsView({ pillar: 'body', runs: [run('r1', 'active')], completions: [step('r1', 1), step('r1', 2)], levels });
    const active = view.active[0];
    expect(active.steps.map((s) => s.state)).toEqual(['done', 'done', 'current', 'locked', 'locked', 'locked']);
    expect(active).toMatchObject({ done: 2, total: 6, xpEarned: 75 });
    expect(active.steps[2].xp).toBe(75);
  });

  it('offers paths that aren’t under way, and counts finished runs', () => {
    const finishedAt = new Date('2026-11-20T10:00:00Z');
    const view = buildPathsView({
      pillar: 'body',
      runs: [run('r0', 'completed', 'body-marathon', finishedAt), run('r1', 'active', 'body-push-ups')],
      completions: [],
      levels,
    });
    expect(view.available.map((a) => a.path.id)).toEqual(['body-marathon']);
    expect(view.available[0].timesFinished).toBe(1);
    expect(view.finished.map((f) => f.runId)).toEqual(['r0']);
  });

  it('ignores other pillars’ paths', () => {
    const view = buildPathsView({ pillar: 'mind', runs: [run('r1', 'active')], completions: [], levels });
    expect(view.active).toEqual([]);
  });

  it('applies the catch-up bonus to steps on offer', () => {
    const view = buildPathsView({ pillar: 'body', runs: [run('r1', 'active')], completions: [], levels: { ...levels, mind: 5 } });
    expect(view.active[0].steps[0].xp).toBe(38); // 25 × 1.5
  });
});

describe('deeds and history', () => {
  it('names the path a deed came from and keeps forfeited deeds out of XP', () => {
    const forfeitedAt = new Date('2026-11-25T10:00:00Z');
    const deeds = replayDeeds(zero, [step('r1', 1), step('r1', 2, { forfeitedAt })], [{ id: 'r1', pathId: 'body-marathon' }]);
    expect(deeds[0]).toMatchObject({ pathName: 'From 1 km to the marathon', pathStep: 2, forfeited: true, levelUp: null });
    expect(deeds[1]).toMatchObject({ pathStep: 1, forfeited: false, levelUp: 2 });

    const history = buildHistory(deeds, { pathId: 'body-marathon' }, 1);
    expect(history).toMatchObject({ total: 2, xpEarned: 25, forfeited: 1, pages: 1, byPillar: { body: { count: 1, xp: 25 } } });
    expect(buildHistory(deeds, { pillar: 'mind' }, 1).total).toBe(0);
  });

  it('pages through long histories', () => {
    const many = Array.from({ length: 95 }, (_, i) => step('r1', (i % 6) + 1));
    const deeds = replayDeeds(zero, many);
    const h = buildHistory(deeds, {}, 3, 40);
    expect(h).toMatchObject({ page: 3, pages: 3, total: 95 });
    expect(h.entries).toHaveLength(15);
    expect(buildHistory(deeds, {}, 99, 40).page).toBe(3); // clamps
  });
});
