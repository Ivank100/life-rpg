import { STATS, STAT_KEYS, statRecord, type StatKey, type StatRecord } from './stats';
import { TIERS, levelInfo, type TierKey } from './xp';

/** An attribute this many levels behind the strongest one gets bonus XP. */
export const CATCH_UP_GAP = 2;
export const CATCH_UP_MULTIPLIER = 1.5;

export function levelsFromXp(xp: StatRecord<number>): StatRecord<number> {
  return statRecord((k) => levelInfo(xp[k]).level);
}

function highestLevel(levels: StatRecord<number>): number {
  return Math.max(...STAT_KEYS.map((k) => levels[k]));
}

/** Every attribute starts at level 1, and each level gained adds one. */
export function characterLevel(levels: StatRecord<number>): number {
  return 1 + STAT_KEYS.reduce((sum, k) => sum + levels[k] - 1, 0);
}

/**
 * The hero's title, from their build:
 * all at level 1 → Wanderer; every attribute within one level → Paladin;
 * otherwise the class of the strongest attribute (two classes when tied).
 */
export function heroClass(levels: StatRecord<number>): string {
  const values = STAT_KEYS.map((k) => levels[k]);
  const max = Math.max(...values);
  const min = Math.min(...values);
  if (max === 1) return 'Wanderer';
  if (max - min <= 1) return 'Paladin';
  return STATS.filter((s) => levels[s.key] === max)
    .slice(0, 2)
    .map((s) => s.heroClass)
    .join('-');
}

export function catchUpMultiplier(stat: StatKey, levels: StatRecord<number>): number {
  return levels[stat] <= highestLevel(levels) - CATCH_UP_GAP ? CATCH_UP_MULTIPLIER : 1;
}

export interface Award {
  baseXp: number;
  multiplier: number;
  xp: number;
}

/** What finishing a quest of `tier` for `stat` is worth right now. */
export function awardFor(tier: TierKey, stat: StatKey, levels: StatRecord<number>): Award {
  const baseXp = TIERS[tier].xp;
  const multiplier = catchUpMultiplier(stat, levels);
  return { baseXp, multiplier, xp: Math.round(baseXp * multiplier) };
}
