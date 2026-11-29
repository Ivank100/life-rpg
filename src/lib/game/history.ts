/** The history page: every deed, filtered by pillar or path, a page at a time. */
import type { DeedEntry } from './deeds';
import type { StatKey } from './stats';

export const HISTORY_PAGE_SIZE = 40;

export interface HistoryFilter {
  pillar?: StatKey;
  pathId?: string;
}

export interface HistoryView {
  entries: DeedEntry[];
  /** Matching deeds across all pages. */
  total: number;
  page: number;
  pages: number;
  /** XP that still counts, across all matching deeds. */
  xpEarned: number;
  forfeited: number;
  /** Deeds and XP per pillar across all matching deeds (forfeited ones excluded). */
  byPillar: Partial<Record<StatKey, { count: number; xp: number }>>;
}

export function buildHistory(deeds: readonly DeedEntry[], filter: HistoryFilter, page: number, pageSize = HISTORY_PAGE_SIZE): HistoryView {
  const matching = deeds.filter((d) => (!filter.pillar || d.stat === filter.pillar) && (!filter.pathId || d.pathId === filter.pathId));
  const byPillar: HistoryView['byPillar'] = {};
  for (const d of matching) {
    if (d.forfeited) continue;
    const tally = (byPillar[d.stat] ??= { count: 0, xp: 0 });
    tally.count += 1;
    tally.xp += d.xp;
  }
  const pages = Math.max(1, Math.ceil(matching.length / pageSize));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), pages);
  return {
    entries: matching.slice((current - 1) * pageSize, current * pageSize),
    total: matching.length,
    page: current,
    pages,
    xpEarned: matching.filter((d) => !d.forfeited).reduce((sum, d) => sum + d.xp, 0),
    forfeited: matching.filter((d) => d.forfeited).length,
    byPillar,
  };
}
