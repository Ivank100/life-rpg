/**
 * Database tables, defined in TypeScript. drizzle-kit reads this file to
 * generate SQL migrations (`npm run db:generate`), and the same definitions
 * give every query its types.
 *
 * Timestamps are stored as milliseconds since 1970 (UTC). Days that matter to
 * the game (`local_day`) are stored as 'YYYY-MM-DD' in the hero's time zone.
 */
import { index, integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';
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
 */
export const completions = sqliteTable(
  'completions',
  {
    id: text('id').primaryKey(),
    questId: text('quest_id').references(() => quests.id, { onDelete: 'set null' }),
    questTitle: text('quest_title').notNull(),
    stat: text('stat', { enum: STAT_KEYS }).notNull(),
    tier: text('tier', { enum: TIER_KEYS }).notNull(),
    baseXp: integer('base_xp').notNull(),
    multiplier: real('multiplier').notNull(),
    xp: integer('xp').notNull(),
    completedAt: integer('completed_at', { mode: 'timestamp_ms' }).notNull(),
    localDay: text('local_day').notNull(),
  },
  (t) => [
    index('completions_quest_day_idx').on(t.questId, t.localDay),
    index('completions_completed_at_idx').on(t.completedAt),
  ],
);

export type ProfileRow = typeof profile.$inferSelect;
export type QuestRow = typeof quests.$inferSelect;
export type CompletionRow = typeof completions.$inferSelect;
