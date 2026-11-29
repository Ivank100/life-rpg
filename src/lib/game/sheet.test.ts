import { describe, expect, it } from 'vitest';
import { buildSheet, type CompletionInput, type QuestInput, type SheetInput } from './sheet';
import type { StatKey } from './stats';

const quests: QuestInput[] = [
  { id: 'sleep', title: 'Sleep 7+ hours', stat: 'body', tier: 'easy', kind: 'daily' },
  { id: 'read', title: 'Read for 20 minutes', stat: 'mind', tier: 'easy', kind: 'daily' },
  { id: 'trip', title: 'Plan a weekend trip', stat: 'adventure', tier: 'hard', kind: 'once' },
];

let n = 0;
function done(questId: string | null, stat: StatKey, xp: number, iso: string, localDay = iso.slice(0, 10)): CompletionInput {
  return { id: `c${n++}`, questId, questTitle: questId ?? 'Deleted quest', stat, xp, multiplier: 1, completedAt: new Date(iso), localDay };
}

function input(overrides: Partial<SheetInput> = {}): SheetInput {
  return {
    profile: {
      name: 'Aldric',
      mainQuest: 'Build a life I don’t need a vacation from',
      timeZone: 'UTC',
      createdAt: new Date('2026-11-01T09:00:00Z'),
      setupAt: new Date('2026-11-01T09:05:00Z'),
    },
    baseXp: { body: 25, mind: 0, wealth: 0, social: 0, spirit: 0, adventure: 0, creative: 0 },
    quests,
    completions: [
      done('trip', 'adventure', 50, '2026-11-20T18:00:00Z'),
      done('sleep', 'body', 10, '2026-11-27T07:00:00Z'),
      done('sleep', 'body', 10, '2026-11-28T07:00:00Z'),
      done('sleep', 'body', 10, '2026-11-29T07:00:00Z'),
    ],
    now: new Date('2026-11-29T12:00:00Z'),
    ...overrides,
  };
}

describe('buildSheet', () => {
  it('adds starting XP and completions into levels', () => {
    const sheet = buildSheet(input());
    const body = sheet.attributes.find((a) => a.key === 'body')!;
    expect(body).toMatchObject({ totalXp: 55, level: 2, xpIntoLevel: 30, xpForNext: 65 });
    expect(sheet.levels).toMatchObject({ body: 2, adventure: 2, mind: 1 });
    expect(sheet.level).toBe(3);
    expect(sheet.totalXp).toBe(105);
  });

  it('shows today’s state and streak on dailies, in the hero’s order', () => {
    const sheet = buildSheet(input());
    expect(sheet.dailies.map((q) => q.id)).toEqual(['sleep', 'read']);
    expect(sheet.dailies[0]).toMatchObject({ doneToday: true, streak: 3, hasHistory: true });
    expect(sheet.dailies[1]).toMatchObject({ doneToday: false, streak: 0, hasHistory: false });
  });

  it('removes finished one-time quests from the log', () => {
    expect(buildSheet(input()).openQuests).toEqual([]);
  });

  it('tracks the day streak across all quests', () => {
    expect(buildSheet(input()).dayStreak).toBe(3);
  });

  it('marks attributes rusty after a week without XP', () => {
    const sheet = buildSheet(input());
    const rust = sheet.effects.find((e) => e.type === 'rust');
    expect(rust?.type === 'rust' && rust.stats).toEqual(
      expect.arrayContaining([
        { stat: 'adventure', days: 9 },
        { stat: 'mind', days: 28 },
      ]),
    );
    expect(sheet.attributes.find((a) => a.key === 'body')!.rustyDays).toBeNull();
  });

  it('applies catch-up to quest rewards for lagging attributes', () => {
    const sheet = buildSheet(input({ baseXp: { body: 500, mind: 0, wealth: 0, social: 0, spirit: 0, adventure: 0, creative: 0 } }));
    const read = sheet.dailies.find((q) => q.id === 'read')!;
    expect(read.reward).toEqual({ baseXp: 10, multiplier: 1.5, xp: 15 });
    expect(sheet.effects.some((e) => e.type === 'catch-up')).toBe(true);
  });

  it('writes the chronicle newest first and marks level-ups', () => {
    const sheet = buildSheet(input());
    const deeds = sheet.chronicle.filter((e) => e.kind === 'deed');
    expect(deeds.map((d) => d.at.toISOString().slice(0, 10))).toEqual(['2026-11-29', '2026-11-28', '2026-11-27', '2026-11-20']);
    expect(deeds[3]).toMatchObject({ stat: 'adventure', levelUp: 2 });
    expect(deeds[0]).toMatchObject({ stat: 'body', levelUp: null });
    expect(sheet.chronicle.at(-1)?.kind).toBe('begin');
  });

  it('keeps XP from quests that were deleted later', () => {
    const sheet = buildSheet(input({ completions: [done(null, 'wealth', 150, '2026-11-25T10:00:00Z')] }));
    expect(sheet.attributes.find((a) => a.key === 'wealth')!.totalXp).toBe(150);
  });

  it('decides “today” in the hero’s time zone', () => {
    // 04:30 UTC on the 30th is still the evening of the 29th in New York.
    const sheet = buildSheet(
      input({
        profile: { ...input().profile, timeZone: 'America/New_York' },
        now: new Date('2026-11-30T04:30:00Z'),
      }),
    );
    expect(sheet.today).toBe('2026-11-29');
    expect(sheet.dailies.find((q) => q.id === 'sleep')!.doneToday).toBe(true);
  });
});
