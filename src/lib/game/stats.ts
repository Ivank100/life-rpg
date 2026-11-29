/**
 * The seven pillars (attributes) a hero levels up. They are fixed: they
 * change only in development (see docs/spec-pillars-and-paths.md). Everything
 * else in the game refers to them by key.
 */
export const STAT_KEYS = ['body', 'mind', 'wealth', 'social', 'spirit', 'adventure', 'creative'] as const;

export type StatKey = (typeof STAT_KEYS)[number];

/** A value for every attribute, e.g. XP totals or levels. */
export type StatRecord<T> = Record<StatKey, T>;

export interface StatMeta {
  key: StatKey;
  name: string;
  /** Three-letter label used on the chart and in compact lists. */
  abbr: string;
  /** A few words, for lists. */
  blurb: string;
  /** A sentence or two, for the pillar's own page. */
  description: string;
  /** Class title earned when this is the hero's strongest attribute. */
  heroClass: string;
}

export const STATS: readonly StatMeta[] = [
  {
    key: 'body',
    name: 'Body',
    abbr: 'STR',
    blurb: 'Physical challenges',
    description: 'Physical challenges: running, lifting, swimming, climbing, anything that asks more of your body than yesterday.',
    heroClass: 'Warrior',
  },
  {
    key: 'mind',
    name: 'Mind',
    abbr: 'INT',
    blurb: 'Learning, books, study',
    description: 'Intellectual work that wakes the brain up: reading, studying, courses, learning something difficult.',
    heroClass: 'Scholar',
  },
  {
    key: 'wealth',
    name: 'Wealth',
    abbr: 'GLD',
    blurb: 'Money and career',
    description: 'Money and career: saving, earning, budgeting, and the work that moves your career forward.',
    heroClass: 'Merchant',
  },
  {
    key: 'social',
    name: 'Social',
    abbr: 'CHA',
    blurb: 'Relationships and connections',
    description: 'Relationships and connections: friends, family, a partner, and the people you are still to meet.',
    heroClass: 'Envoy',
  },
  {
    key: 'spirit',
    name: 'Spirit',
    abbr: 'WIS',
    blurb: 'Calm, rest, reflection',
    description: 'Your inner life: calm, rest, reflection, and handling stress before it handles you.',
    heroClass: 'Monk',
  },
  {
    key: 'adventure',
    name: 'Adventure',
    abbr: 'ADV',
    blurb: 'New experiences, the outdoors',
    description: 'New experiences, and going or doing something outside: travel, new places, things you have never tried.',
    heroClass: 'Ranger',
  },
  {
    key: 'creative',
    name: 'Creative',
    abbr: 'ART',
    blurb: 'Music, art, making things',
    description: 'Making things and practising a creative skill: playing an instrument, drawing, writing, building.',
    heroClass: 'Bard',
  },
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
