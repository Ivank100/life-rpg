/**
 * Turns stored facts (profile, quests, completions) into the character sheet
 * the UI shows. Nothing here touches the database or the screen, so the same
 * rules can run on the server, in tests, or later in the phone app.
 *
 * The store keeps an event log: one row per finished quest. Totals, levels,
 * streaks and the chronicle are all worked out from that log, so they can
 * never drift out of sync with it.
 */
import { awardFor, characterLevel, catchUpMultiplier, heroClass, levelsFromXp, type Award } from './character';
import { daysBetween, toDayKey, type DayKey } from './days';
import type { QuestKind } from './quests';
import { STATS, STAT_KEYS, statRecord, type StatKey, type StatRecord } from './stats';
import { currentStreak } from './streaks';
import { levelInfo, type TierKey } from './xp';

export const RUST_AFTER_DAYS = 7;
export const CHRONICLE_LIMIT = 14;

export interface ProfileInput {
  name: string;
  mainQuest: string;
  timeZone: string;
  createdAt: Date;
  /** When the hero finished character creation; null until then. */
  setupAt: Date | null;
}

export interface QuestInput {
  id: string;
  title: string;
  stat: StatKey;
  tier: TierKey;
  kind: QuestKind;
}

export interface CompletionInput {
  id: string;
  questId: string | null;
  /** The quest's title when it was done, so history survives edits and deletes. */
  questTitle: string;
  stat: StatKey;
  xp: number;
  multiplier: number;
  completedAt: Date;
  /** The day it counts for, in the hero's time zone at the time. */
  localDay: DayKey;
}

export interface SheetInput {
  profile: ProfileInput;
  /** Starting XP per attribute, from character creation. */
  baseXp: StatRecord<number>;
  /** Active (not archived) quests, in display order. */
  quests: QuestInput[];
  /** Every completion, in any order. */
  completions: CompletionInput[];
  now: Date;
}

export interface AttributeView {
  key: StatKey;
  name: string;
  abbr: string;
  blurb: string;
  totalXp: number;
  level: number;
  xpIntoLevel: number;
  xpForNext: number;
  catchUp: boolean;
  /** Days without XP once that reaches RUST_AFTER_DAYS, otherwise null. */
  rustyDays: number | null;
}

export interface QuestView extends QuestInput {
  reward: Award;
  /** Daily quests only: already done today. */
  doneToday: boolean;
  /** Daily quests only: consecutive days done. */
  streak: number;
  /** Has been completed at least once (its type can no longer change). */
  hasHistory: boolean;
}

export type Effect =
  | { type: 'streak'; days: number }
  | { type: 'catch-up'; stats: StatKey[] }
  | { type: 'rust'; stats: { stat: StatKey; days: number }[] };

export type ChronicleEntry =
  | { kind: 'deed'; id: string; at: Date; title: string; stat: StatKey; xp: number; bonus: boolean; levelUp: number | null }
  | { kind: 'begin'; id: 'begin'; at: Date };

export interface CharacterSheet {
  name: string;
  mainQuest: string;
  timeZone: string;
  today: DayKey;
  setupDone: boolean;
  level: number;
  heroClass: string;
  totalXp: number;
  dayStreak: number;
  attributes: AttributeView[];
  levels: StatRecord<number>;
  nextLevelUp: { stat: StatKey; xpNeeded: number };
  effects: Effect[];
  dailies: QuestView[];
  openQuests: QuestView[];
  chronicle: ChronicleEntry[];
}

export function buildSheet(input: SheetInput): CharacterSheet {
  const { profile, baseXp, quests, completions, now } = input;
  const today = toDayKey(now, profile.timeZone);
  const ordered = [...completions].sort((a, b) => a.completedAt.getTime() - b.completedAt.getTime());

  // Totals per attribute: starting XP plus every completion.
  const xp = statRecord((k) => baseXp[k] ?? 0);
  const lastGainDay: Partial<StatRecord<DayKey>> = {};
  for (const c of ordered) {
    xp[c.stat] += c.xp;
    const prev = lastGainDay[c.stat];
    if (!prev || c.localDay > prev) lastGainDay[c.stat] = c.localDay;
  }
  const levels = levelsFromXp(xp);

  // Rust counts from the last XP gained, or from when the journey began.
  const startDay = toDayKey(profile.setupAt ?? profile.createdAt, profile.timeZone);
  const rustDays = (k: StatKey) => {
    const days = daysBetween(lastGainDay[k] ?? startDay, today);
    return days >= RUST_AFTER_DAYS ? days : null;
  };

  const attributes: AttributeView[] = STATS.map((s) => {
    const info = levelInfo(xp[s.key]);
    return {
      key: s.key,
      name: s.name,
      abbr: s.abbr,
      blurb: s.blurb,
      totalXp: xp[s.key],
      level: info.level,
      xpIntoLevel: info.xpIntoLevel,
      xpForNext: info.xpForNext,
      catchUp: catchUpMultiplier(s.key, levels) > 1,
      rustyDays: rustDays(s.key),
    };
  });

  const nextLevelUp = attributes.reduce(
    (best, a) => {
      const needed = a.xpForNext - a.xpIntoLevel;
      return needed < best.xpNeeded ? { stat: a.key, xpNeeded: needed } : best;
    },
    { stat: attributes[0].key, xpNeeded: Infinity },
  );

  // Quests keep the order the hero arranged. Dailies show today's state and
  // their streak; one-time quests leave the log once done (they live on in
  // the chronicle).
  const daysByQuest = new Map<string, Set<DayKey>>();
  for (const c of ordered) {
    if (!c.questId) continue;
    const set = daysByQuest.get(c.questId) ?? new Set<DayKey>();
    set.add(c.localDay);
    daysByQuest.set(c.questId, set);
  }
  const toView = (q: QuestInput): QuestView => {
    const days = daysByQuest.get(q.id);
    const isDaily = q.kind === 'daily';
    return {
      ...q,
      reward: awardFor(q.tier, q.stat, levels),
      doneToday: isDaily && !!days?.has(today),
      streak: isDaily && days ? currentStreak(days, today) : 0,
      hasHistory: !!days,
    };
  };
  const dailies = quests.filter((q) => q.kind === 'daily').map(toView);
  const openQuests = quests.filter((q) => q.kind === 'once' && !daysByQuest.has(q.id)).map(toView);

  // Streak across the whole game: any quest done counts for the day.
  const dayStreak = currentStreak(
    ordered.map((c) => c.localDay),
    today,
  );

  const effects: Effect[] = [];
  if (dayStreak > 0) effects.push({ type: 'streak', days: dayStreak });
  const behind = attributes.filter((a) => a.catchUp).map((a) => a.key);
  if (behind.length) effects.push({ type: 'catch-up', stats: behind });
  const rusty = attributes
    .filter((a) => a.rustyDays !== null)
    .map((a) => ({ stat: a.key, days: a.rustyDays as number }));
  if (rusty.length) effects.push({ type: 'rust', stats: rusty });

  // Chronicle: replay the log to find the deeds that crossed a level.
  const running = statRecord((k) => baseXp[k] ?? 0);
  const deeds: ChronicleEntry[] = ordered.map((c) => {
    const before = levelInfo(running[c.stat]).level;
    running[c.stat] += c.xp;
    const after = levelInfo(running[c.stat]).level;
    return {
      kind: 'deed',
      id: c.id,
      at: c.completedAt,
      title: c.questTitle,
      stat: c.stat,
      xp: c.xp,
      bonus: c.multiplier > 1,
      levelUp: after > before ? after : null,
    };
  });
  const chronicle: ChronicleEntry[] = deeds.reverse().slice(0, CHRONICLE_LIMIT);
  if (profile.setupAt && chronicle.length < CHRONICLE_LIMIT) {
    chronicle.push({ kind: 'begin', id: 'begin', at: profile.setupAt });
  }

  return {
    name: profile.name,
    mainQuest: profile.mainQuest,
    timeZone: profile.timeZone,
    today,
    setupDone: profile.setupAt !== null,
    level: characterLevel(levels),
    heroClass: heroClass(levels),
    totalXp: STAT_KEYS.reduce((sum, k) => sum + xp[k], 0),
    dayStreak,
    attributes,
    levels,
    nextLevelUp,
    effects,
    dailies,
    openQuests,
    chronicle,
  };
}
