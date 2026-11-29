import { describe, expect, it } from 'vitest';
import { buildPathsView } from '@/lib/game/pathView';
import type { StatRecord } from '@/lib/game/stats';
import { applyPathChange } from './pathsOptimistic';

const levels: StatRecord<number> = { body: 1, mind: 1, wealth: 1, social: 1, spirit: 1, adventure: 1, creative: 1 };
const active = buildPathsView({
  pillar: 'body',
  runs: [{ id: 'r1', pathId: 'body-push-ups', status: 'active', startedAt: new Date(), endedAt: null }],
  completions: [],
  levels,
}).active;

describe('applyPathChange', () => {
  it('seals the current step and unlocks the next', () => {
    const next = applyPathChange(active, { type: 'tick', runId: 'r1', step: 1 });
    expect(next[0].steps.slice(0, 3).map((s) => s.state)).toEqual(['done', 'current', 'locked']);
    expect(next[0]).toMatchObject({ done: 1, xpEarned: 25 });
  });

  it('ignores ticks on locked steps', () => {
    expect(applyPathChange(active, { type: 'tick', runId: 'r1', step: 3 })).toEqual(active);
  });
});
