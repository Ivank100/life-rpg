/**
 * The six attributes a hero levels up. Everything else in the game refers to
 * them by key, so adding or renaming one starts here.
 */
export const STAT_KEYS = ['body', 'mind', 'wealth', 'bonds', 'will', 'adventure'] as const;

export type StatKey = (typeof STAT_KEYS)[number];

/** A value for every attribute, e.g. XP totals or levels. */
export type StatRecord<T> = Record<StatKey, T>;

export interface StatMeta {
  key: StatKey;
  name: string;
  /** Three-letter label used on the chart and in compact lists. */
  abbr: string;
  blurb: string;
  /** Class title earned when this is the hero's strongest attribute. */
  heroClass: string;
}

export const STATS: readonly StatMeta[] = [
  { key: 'body', name: 'Body', abbr: 'VIT', blurb: 'Sleep, training, food', heroClass: 'Warrior' },
  { key: 'mind', name: 'Mind', abbr: 'INT', blurb: 'Learning, reading, new skills', heroClass: 'Scholar' },
  { key: 'wealth', name: 'Wealth', abbr: 'GLD', blurb: 'Income, savings, career', heroClass: 'Merchant' },
  { key: 'bonds', name: 'Bonds', abbr: 'CHA', blurb: 'Friends, family, partner, allies', heroClass: 'Bard' },
  { key: 'will', name: 'Discipline', abbr: 'WIL', blurb: 'Habits, focus, weathering hardship', heroClass: 'Monk' },
  { key: 'adventure', name: 'Adventure', abbr: 'ADV', blurb: 'Hobbies, travel, new experiences', heroClass: 'Ranger' },
];

export const STAT_BY_KEY: StatRecord<StatMeta> = Object.fromEntries(
  STATS.map((s) => [s.key, s]),
) as StatRecord<StatMeta>;

export function isStatKey(value: unknown): value is StatKey {
  return typeof value === 'string' && (STAT_KEYS as readonly string[]).includes(value);
}

/** Build a record with one value per attribute. */
export function statRecord<T>(fn: (key: StatKey) => T): StatRecord<T> {
  return Object.fromEntries(STAT_KEYS.map((k) => [k, fn(k)])) as StatRecord<T>;
}
