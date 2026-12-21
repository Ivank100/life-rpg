import 'server-only';
import { eq } from 'drizzle-orm';
import { io } from 'next/cache';
import { cache } from 'react';
import { boardStepsDone, chessRatings, onlineFinishedAt } from '@/db/chessStore';
import { getDb } from '@/db/client';
import { profile } from '@/db/schema';
import { coinsFined } from '@/db/fineStore';
import { coinsPaid, ownedIds } from '@/db/shopStore';
import { doneSteps, lastTicks } from '@/db/skillStore';
import { chessProgress, earnedIn, skillProgress } from '@/lib/game/achievements';
import { boardView, chessLevel, chessView, type BoardView, type ChessView } from '@/lib/game/chess';
import { buildHero, CHESS, STAT_LIST, type DoneSteps, type HeroView } from '@/lib/game/skills';
import { NAMELESS, readLook, type HeroLook } from '@/lib/game/look';
import { purse, readGear, type Gear } from '@/lib/game/shop';
import type { LevelInfo } from '@/lib/game/xp';

export interface ChessPageData {
  online: ChessView;
  board: BoardView;
  level: LevelInfo;
}

/** An achievement as the pages show it. */
export interface EarnedView {
  id: string;
  xp: number;
  /** Like "8 December 2026", on the hero's own calendar. */
  date: string;
}

/** Earned achievements, by path or skill id, the newest first. */
export type EarnedViews = ReadonlyMap<string, EarnedView>;

export interface HeroData {
  name: string;
  /** Null until the hero has been created. */
  look: HeroLook | null;
  hero: HeroView;
  done: DoneSteps;
  chess: ChessPageData;
  earned: EarnedViews;
  /** Coins to spend. */
  coins: number;
  /** Ids of the items bought. */
  owned: string[];
  /** What the hero wears from the shop. */
  gear: Gear;
}

/** Everything the hero, stat, skill and Chess pages show; null before a hero exists. `io()` makes it per-request. */
export const getHero = cache(async (): Promise<HeroData | null> => {
  await io();
  const db = getDb();
  const row = db.select({ name: profile.name, look: profile.look, gear: profile.gear, timeZone: profile.timeZone }).from(profile).where(eq(profile.id, 1)).get();
  if (!row) return null;
  const online = chessView(chessRatings(db));
  const board = boardView(boardStepsDone(db));
  const done = doneSteps(db);

  const finishedAt = lastTicks(db);
  const online2000 = onlineFinishedAt(db);
  if (online2000) finishedAt.set('chess-online', online2000);
  const day = new Intl.DateTimeFormat('en-GB', { timeZone: row.timeZone, dateStyle: 'long' });
  const earned = STAT_LIST.flatMap((s) => s.skills)
    .flatMap((skill) => earnedIn(skill.id, skill.id === CHESS.id ? chessProgress(online, board) : skillProgress(skill, done)))
    .map((e) => ({ ...e, at: Math.max(...e.paths.map((p) => Number(finishedAt.get(p)))) }))
    // A whole skill is earned together with its last path: it goes first
    .sort((a, b) => b.at - a.at || b.paths.length - a.paths.length)
    .map(({ id, xp, at }): [string, EarnedView] => [id, { id, xp, date: day.format(at) }]);

  const hero = buildHero(done, online.xp + board.xp);
  const owned = ownedIds(db);
  return {
    name: row.name.trim() || NAMELESS,
    look: readLook(row.look),
    hero,
    done,
    chess: { online, board, level: chessLevel(online, board) },
    earned: new Map(earned),
    coins: purse(hero.xp, coinsPaid(db), coinsFined(db)),
    owned: [...owned],
    gear: readGear(row.gear, owned),
  };
});
