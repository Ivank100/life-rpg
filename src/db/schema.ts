/**
 * Database tables, defined in TypeScript. drizzle-kit reads this file to
 * generate SQL migrations (`npm run db:generate`), and the same definitions
 * give every query its types.
 *
 * Timestamps are stored as milliseconds since 1970 (UTC). Days that matter to
 * the game (`local_day`) are stored as 'YYYY-MM-DD' in the hero's time zone.
 */
import { index, integer, real, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';
import type { HeroLook } from '@/lib/game/look';
import type { Gear } from '@/lib/game/shop';
import { COMPLETION_SOURCES, PATH_RUN_STATUSES } from '@/lib/game/paths';
import { QUEST_KINDS } from '@/lib/game/quests';
import { STAT_KEYS } from '@/lib/game/stats';
import { TIER_KEYS } from '@/lib/game/xp';

/** One row, id = 1: the hero. */
export const profile = sqliteTable('profile', {
  id: integer('id').primaryKey(),
  name: text('name').notNull().default(''),
  mainQuest: text('main_quest').notNull().default(''),
  timeZone: text('time_zone').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  setupAt: integer('setup_at', { mode: 'timestamp_ms' }),
  /** What the hero looks like; null until character creation. Read it with `readLook`. */
  look: text('look', { mode: 'json' }).$type<HeroLook>(),
  /** What the hero wears from the shop, by slot. Read it with `readGear`. */
  gear: text('gear', { mode: 'json' }).$type<Gear>(),
});

/** Starting XP for each attribute, set during character creation. */
export const attributeBase = sqliteTable('attribute_base', {
  stat: text('stat', { enum: STAT_KEYS }).primaryKey(),
  baseXp: integer('base_xp').notNull().default(0),
});

export const quests = sqliteTable('quests', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  stat: text('stat', { enum: STAT_KEYS }).notNull(),
  tier: text('tier', { enum: TIER_KEYS }).notNull(),
  kind: text('kind', { enum: QUEST_KINDS }).notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  /** Set when the quest is removed; its history stays. */
  archivedAt: integer('archived_at', { mode: 'timestamp_ms' }),
});

/**
 * The event log: one row per finished quest. XP totals, levels, streaks and
 * the chronicle are all derived from it. The reward is stored as it was at
 * the time (including any catch-up bonus), so history never changes.
 *
 * `source` says where a completion came from: one of the hero's own quests,
 * a step of a path, or the bonus for finishing a path. Abandoning a path
 * sets `forfeited_at` on its completions: they stay in history but no
 * longer count for XP.
 */
export const completions = sqliteTable(
  'completions',
  {
    id: text('id').primaryKey(),
    questId: text('quest_id').references(() => quests.id, { onDelete: 'set null' }),
    questTitle: text('quest_title').notNull(),
    stat: text('stat', { enum: STAT_KEYS }).notNull(),
    /** Difficulty of the hero's own quests; null for path steps. */
    tier: text('tier', { enum: TIER_KEYS }),
    baseXp: integer('base_xp').notNull(),
    multiplier: real('multiplier').notNull(),
    xp: integer('xp').notNull(),
    completedAt: integer('completed_at', { mode: 'timestamp_ms' }).notNull(),
    localDay: text('local_day').notNull(),
    source: text('source', { enum: COMPLETION_SOURCES }).notNull().default('quest'),
    pathRunId: text('path_run_id').references(() => pathRuns.id),
    /** 1-based step number for path steps. */
    pathStep: integer('path_step'),
    forfeitedAt: integer('forfeited_at', { mode: 'timestamp_ms' }),
  },
  (t) => [
    index('completions_quest_day_idx').on(t.questId, t.localDay),
    index('completions_completed_at_idx').on(t.completedAt),
    index('completions_path_run_idx').on(t.pathRunId),
  ],
);

/**
 * Each time the hero starts a path. The path itself (name, steps) lives in
 * the code's path library (src/lib/game/paths.ts); this records the hero's
 * journey along it. A path started again later gets a new run.
 */
export const pathRuns = sqliteTable(
  'path_runs',
  {
    id: text('id').primaryKey(),
    pathId: text('path_id').notNull(),
    status: text('status', { enum: PATH_RUN_STATUSES }).notNull(),
    startedAt: integer('started_at', { mode: 'timestamp_ms' }).notNull(),
    /** When it was finished or abandoned. */
    endedAt: integer('ended_at', { mode: 'timestamp_ms' }),
  },
  (t) => [index('path_runs_path_idx').on(t.pathId)],
);

/**
 * Skill ratings as the hero enters them (online chess for now), one row per
 * update. Steps, XP and levels are derived from these (src/lib/game/chess.ts).
 */
export const ratingLogs = sqliteTable(
  'rating_logs',
  {
    id: text('id').primaryKey(),
    skill: text('skill', { enum: ['chess-online'] }).notNull(),
    rating: integer('rating').notNull(),
    loggedAt: integer('logged_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (t) => [index('rating_logs_skill_idx').on(t.skill, t.loggedAt)],
);

/** Steps of a skill path the hero has ticked, one row each. Path ids are in lib/game/skills.ts, plus 'chess-board'. */
export const skillSteps = sqliteTable(
  'skill_steps',
  {
    id: text('id').primaryKey(),
    path: text('path').notNull(),
    /** 1-based step number. */
    step: integer('step').notNull(),
    doneAt: integer('done_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (t) => [uniqueIndex('skill_steps_path_step_idx').on(t.path, t.step)],
);

/**
 * Items bought in the shop, one row each. Item ids are in lib/game/shop.ts. The price is kept as it was paid, so
 * changing prices later never changes what's in the purse: coins are what was earned minus what was paid
 * (`paidFor` in shop.ts halves what was bought with the old, smaller coins).
 */
export const ownedItems = sqliteTable('owned_items', {
  item: text('item').primaryKey(),
  price: integer('price').notNull(),
  boughtAt: integer('bought_at', { mode: 'timestamp_ms' }).notNull(),
});

/**
 * Fines for taking back a step on a later day than it was ticked (the owner's rule, 21 Dec): half the step's coins.
 * An event log like the rest; the purse subtracts them, so it can fall into debt.
 */
export const fines = sqliteTable('fines', {
  id: text('id').primaryKey(),
  path: text('path').notNull(),
  step: integer('step').notNull(),
  coins: integer('coins').notNull(),
  at: integer('at', { mode: 'timestamp_ms' }).notNull(),
});

export type ProfileRow = typeof profile.$inferSelect;
export type QuestRow = typeof quests.$inferSelect;
export type CompletionRow = typeof completions.$inferSelect;
export type PathRunRow = typeof pathRuns.$inferSelect;
