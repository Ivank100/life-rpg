/**
 * XP rewards and the leveling curve.
 *
 * Each level costs more than the last (25 XP for level 2, 540 XP to go from
 * level 9 to 10), which gives the diminishing returns the game is built on.
 */
export const TIER_KEYS = ['easy', 'medium', 'hard', 'boss'] as const;

export type TierKey = (typeof TIER_KEYS)[number];

export const TIERS: Record<TierKey, { label: string; xp: number }> = {
  easy: { label: 'Easy', xp: 10 },
  medium: { label: 'Medium', xp: 25 },
  hard: { label: 'Hard', xp: 50 },
  boss: { label: 'Boss', xp: 150 },
};

export function isTierKey(value: unknown): value is TierKey {
  return typeof value === 'string' && (TIER_KEYS as readonly string[]).includes(value);
}

/** Highest level the curve will compute; a safety stop, not a game rule. */
const LEVEL_CAP = 500;

/** XP needed to go from `level` to `level + 1`, rounded to a multiple of 5. */
export function xpToNext(level: number): number {
  return Math.max(5, Math.round((25 * Math.pow(level, 1.4)) / 5) * 5);
}

/** Total XP needed to reach `level` from zero. */
export function totalXpForLevel(level: number): number {
  let total = 0;
  for (let l = 1; l < level; l++) total += xpToNext(l);
  return total;
}

export interface LevelInfo {
  level: number;
  /** XP earned inside the current level. */
  xpIntoLevel: number;
  /** XP the current level takes in total. */
  xpForNext: number;
}

export function levelInfo(totalXp: number): LevelInfo {
  let level = 1;
  let remaining = Math.max(0, Math.floor(totalXp) || 0);
  while (level < LEVEL_CAP && remaining >= xpToNext(level)) {
    remaining -= xpToNext(level);
    level++;
  }
  return { level, xpIntoLevel: remaining, xpForNext: xpToNext(level) };
}
