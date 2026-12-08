import 'server-only';
import { asc, eq, isNull } from 'drizzle-orm';
import { io } from 'next/cache';
import { cache } from 'react';
import { boardStepsDone, chessRatings } from '@/db/chessStore';
import { getDb } from '@/db/client';
import { attributeBase, completions, pathRuns, profile, quests } from '@/db/schema';
import { boardView, chessLevel, chessView, type BoardView, type ChessView } from '@/lib/game/chess';
import { replayDeeds, type DeedEntry } from '@/lib/game/deeds';
import { buildHistory, type HistoryFilter, type HistoryView } from '@/lib/game/history';
import { PATH_BY_ID } from '@/lib/game/paths';
import { buildPathsView, type PathsView } from '@/lib/game/pathView';
import { buildSheet, type AttributeView, type CharacterSheet, type SheetInput } from '@/lib/game/sheet';
import { isStatKey, statRecord, type StatKey } from '@/lib/game/stats';
import type { LevelInfo } from '@/lib/game/xp';

/**
 * Everything the pages need, read once per request. better-sqlite3 answers
 * synchronously, so without `io()` Next.js would run these queries at build
 * time and serve the frozen result forever; `await io()` makes them per-request.
 */
const loadGame = cache(async () => {
  await io();
  const db = getDb();
  const hero = db.select().from(profile).where(eq(profile.id, 1)).get();
  if (!hero) return null;

  const bases = db.select().from(attributeBase).all();
  const runs = db.select().from(pathRuns).all();
  const input: SheetInput = {
    profile: hero,
    baseXp: statRecord((k) => bases.find((b) => b.stat === k)?.baseXp ?? 0),
    quests: db
      .select({ id: quests.id, title: quests.title, stat: quests.stat, tier: quests.tier, kind: quests.kind })
      .from(quests)
      .where(isNull(quests.archivedAt))
      .orderBy(asc(quests.sortOrder), asc(quests.createdAt))
      .all(),
    completions: db.select().from(completions).all(),
    runs,
    now: new Date(),
  };
  return { input, runs };
});

export async function getCharacterSheet(): Promise<CharacterSheet | null> {
  const game = await loadGame();
  return game ? buildSheet(game.input) : null;
}

export interface PillarPageData {
  sheet: CharacterSheet;
  attribute: AttributeView;
  paths: PathsView;
  deeds: DeedEntry[];
}

/** A pillar's page: its level, its paths, and its recent deeds. */
export async function getPillarPage(pillar: StatKey): Promise<PillarPageData | null> {
  const game = await loadGame();
  if (!game) return null;
  const sheet = buildSheet(game.input);
  const paths = buildPathsView({ pillar, runs: game.runs, completions: game.input.completions, levels: sheet.levels });
  const deeds = replayDeeds(game.input.baseXp, game.input.completions, game.runs).filter((d) => d.stat === pillar);
  return { sheet, attribute: sheet.attributes.find((a) => a.key === pillar)!, paths, deeds: deeds.slice(0, 10) };
}

export interface PillarsIndexData {
  sheet: CharacterSheet;
  /** Paths under way per pillar. */
  activePaths: Partial<Record<StatKey, number>>;
}

/** The overview of all pillars (the phone's "Pillars" tab). */
export async function getPillarsIndex(): Promise<PillarsIndexData | null> {
  const game = await loadGame();
  if (!game) return null;
  const activePaths: Partial<Record<StatKey, number>> = {};
  for (const r of game.runs) {
    const pillar = PATH_BY_ID.get(r.pathId)?.pillar;
    if (r.status === 'active' && pillar) activePaths[pillar] = (activePaths[pillar] ?? 0) + 1;
  }
  return { sheet: buildSheet(game.input), activePaths };
}

export interface ChessPageData {
  sheet: CharacterSheet;
  online: ChessView;
  board: BoardView;
  level: LevelInfo;
}

/** Everything the Chess pages show. Chess keeps its own XP and level, apart from the pillars. */
export async function getChessPage(): Promise<ChessPageData | null> {
  const game = await loadGame();
  if (!game) return null;
  const online = chessView(chessRatings(getDb()));
  const board = boardView(boardStepsDone(getDb()));
  return { sheet: buildSheet(game.input), online, board, level: chessLevel(online, board) };
}

export interface HistoryPageData {
  sheet: CharacterSheet;
  history: HistoryView;
  /** Paths that appear in the hero's history, for the filter. */
  pathsWalked: { id: string; name: string; pillar: StatKey }[];
}

export async function getHistory(filter: HistoryFilter, page: number): Promise<HistoryPageData | null> {
  const game = await loadGame();
  if (!game) return null;
  const deeds = replayDeeds(game.input.baseXp, game.input.completions, game.runs);
  const seen = new Map<string, { id: string; name: string; pillar: StatKey }>();
  for (const d of deeds) {
    if (d.pathId && d.pathName && !seen.has(d.pathId) && isStatKey(d.stat)) seen.set(d.pathId, { id: d.pathId, name: d.pathName, pillar: d.stat });
  }
  return { sheet: buildSheet(game.input), history: buildHistory(deeds, filter, page), pathsWalked: [...seen.values()] };
}
