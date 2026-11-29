import { eq } from 'drizzle-orm';
import { beforeEach, describe, expect, it } from 'vitest';
import { STAT_KEYS } from '@/lib/game/stats';
import { totalXpForLevel } from '@/lib/game/xp';
import type { QuestDraft } from '@/lib/game/quests';
import { openDb, type DB } from './client';
import { completeQuest, uncompleteToday, undoCompletion } from './completionStore';
import { archiveQuest, createQuest } from './questStore';
import { attributeBase, completions, profile } from './schema';

let db: DB;

/** A hero in New York; Body starts at level 5, everything else at 1. */
beforeEach(() => {
  db = openDb(':memory:');
  db.insert(profile)
    .values({ id: 1, timeZone: 'America/New_York', createdAt: new Date('2026-11-01T12:00:00Z'), setupAt: new Date('2026-11-01T12:00:00Z') })
    .run();
  db.insert(attributeBase)
    .values(STAT_KEYS.map((stat) => ({ stat, baseXp: stat === 'body' ? totalXpForLevel(5) : 0 })))
    .run();
});

function add(overrides: Partial<QuestDraft> = {}): string {
  const r = createQuest(db, { title: 'Quest', stat: 'body', tier: 'easy', kind: 'daily', ...overrides });
  if (!r.ok) throw new Error(r.error);
  return r.value.id;
}

// 15:00 UTC is 10:00 in New York; 03:00 UTC on the 30th is still the 29th there.
const MORNING = new Date('2026-11-29T15:00:00Z');
const LATE_EVENING = new Date('2026-11-30T03:00:00Z');
const NEXT_DAY = new Date('2026-11-30T15:00:00Z');

describe('completeQuest', () => {
  it('records the completion on the hero’s local day with the reward', () => {
    const id = add({ title: 'Sleep', tier: 'medium' });
    const r = completeQuest(db, id, MORNING);
    expect(r.ok && r.value).toMatchObject({ questTitle: 'Sleep', stat: 'body', xp: 25, multiplier: 1, levelUp: null });
    expect(db.select().from(completions).get()).toMatchObject({ questId: id, localDay: '2026-11-29', xp: 25 });
  });

  it('allows a daily once per local day', () => {
    const id = add();
    expect(completeQuest(db, id, MORNING).ok).toBe(true);
    expect(completeQuest(db, id, LATE_EVENING).ok).toBe(false); // same day in New York
    expect(completeQuest(db, id, NEXT_DAY).ok).toBe(true);
  });

  it('allows a one-time quest only once', () => {
    const id = add({ kind: 'once' });
    expect(completeQuest(db, id, MORNING).ok).toBe(true);
    expect(completeQuest(db, id, NEXT_DAY).ok).toBe(false);
  });

  it('applies the catch-up bonus to lagging attributes', () => {
    const id = add({ stat: 'mind', tier: 'hard' }); // Mind 1 vs Body 5
    const r = completeQuest(db, id, MORNING);
    expect(r.ok && r.value).toMatchObject({ xp: 75, multiplier: 1.5 });
  });

  it('reports a level-up', () => {
    const id = add({ stat: 'mind', tier: 'medium', kind: 'once' }); // 25 × 1.5 = 38 XP, level 2 needs 25
    const r = completeQuest(db, id, MORNING);
    expect(r.ok && r.value.levelUp).toBe(2);
  });

  it('refuses removed or unknown quests', () => {
    const id = add();
    archiveQuest(db, id);
    expect(completeQuest(db, id, MORNING).ok).toBe(false);
    expect(completeQuest(db, 'nope', MORNING).ok).toBe(false);
  });
});

describe('undoCompletion / uncompleteToday', () => {
  it('Undo deletes exactly that completion', () => {
    const id = add();
    const r = completeQuest(db, id, MORNING);
    if (!r.ok) throw new Error(r.error);
    expect(undoCompletion(db, r.value.completionId).ok).toBe(true);
    expect(db.select().from(completions).all()).toHaveLength(0);
    expect(undoCompletion(db, r.value.completionId).ok).toBe(false);
  });

  it('unticking a daily removes only today’s completion', () => {
    const id = add();
    completeQuest(db, id, new Date('2026-11-28T15:00:00Z'));
    completeQuest(db, id, MORNING);
    expect(uncompleteToday(db, id, LATE_EVENING).ok).toBe(true);
    const left = db.select({ day: completions.localDay }).from(completions).where(eq(completions.questId, id)).all();
    expect(left).toEqual([{ day: '2026-11-28' }]);
    expect(uncompleteToday(db, id, MORNING).ok).toBe(false);
  });
});
