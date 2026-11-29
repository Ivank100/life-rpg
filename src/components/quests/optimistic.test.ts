import { describe, expect, it } from 'vitest';
import type { StatRecord } from '@/lib/game/stats';
import { applyQuestChange, type QuestLists, type QuestRowData } from './optimistic';

const levels: StatRecord<number> = { body: 5, mind: 1, wealth: 1, bonds: 1, will: 1, adventure: 1 };

const row = (id: string, kind: 'daily' | 'once' = 'daily'): QuestRowData => ({
  id,
  title: id,
  stat: 'body',
  tier: 'easy',
  kind,
  reward: { baseXp: 10, multiplier: 1, xp: 10 },
  doneToday: false,
  streak: 0,
  hasHistory: false,
});

const lists: QuestLists = { daily: [row('a'), row('b'), row('c')], once: [row('x', 'once')] };

describe('applyQuestChange', () => {
  it('adds a pending quest to the end of its list, with the reward it will earn', () => {
    const next = applyQuestChange(
      lists,
      { type: 'add', tempId: 'tmp', draft: { title: 'Study', stat: 'mind', tier: 'medium', kind: 'once' } },
      levels,
    );
    expect(next.once.map((q) => q.id)).toEqual(['x', 'tmp']);
    expect(next.once[1]).toMatchObject({ pending: true, reward: { xp: 38, multiplier: 1.5 } });
    expect(next.daily).toBe(lists.daily);
  });

  it('removes from whichever list holds the quest', () => {
    expect(applyQuestChange(lists, { type: 'remove', id: 'b' }, levels).daily.map((q) => q.id)).toEqual(['a', 'c']);
  });

  it('reorders one list and keeps unknown rows at the end', () => {
    const next = applyQuestChange(lists, { type: 'reorder', kind: 'daily', ids: ['c', 'a'] }, levels);
    expect(next.daily.map((q) => q.id)).toEqual(['c', 'a', 'b']);
  });
});
