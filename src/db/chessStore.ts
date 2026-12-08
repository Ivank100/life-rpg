/** Chess progress: ratings logged online, steps ticked over the board. All derived from rows, so undoing is deleting one. */
import { randomUUID } from 'node:crypto';
import { and, asc, count, eq, sql } from 'drizzle-orm';
import { BOARD_STEPS, boardView, chessLevel, chessView, isRating, MAX_RATING, MIN_RATING } from '@/lib/game/chess';
import type { DB } from './client';
import { fail, ok, type StoreResult } from './result';
import { ratingLogs, skillSteps } from './schema';

const SKILL = 'chess-online';
const BOARD = 'chess-board';

/** Every logged rating, oldest first. */
export function chessRatings(conn: Pick<DB, 'select'>): number[] {
  return conn
    .select({ rating: ratingLogs.rating })
    .from(ratingLogs)
    .where(eq(ratingLogs.skill, SKILL))
    .orderBy(asc(ratingLogs.loggedAt), sql`rowid`)
    .all()
    .map((r) => r.rating);
}

/** Steps done over the board. They're ticked in order, so a count says it all. */
export function boardStepsDone(conn: Pick<DB, 'select'>): number {
  return conn.select({ n: count() }).from(skillSteps).where(eq(skillSteps.path, BOARD)).get()?.n ?? 0;
}

export interface RatingReceipt {
  logId: string;
  rating: number;
  /** Parts of the painting this rating coloured in. */
  painted: number;
  xp: number;
  /** The new chess level, if this crossed one. */
  levelUp: number | null;
}

export function logChessRating(db: DB, rating: number, now = new Date()): StoreResult<RatingReceipt> {
  if (!isRating(rating)) return fail(`Enter a whole number from ${MIN_RATING} to ${MAX_RATING}.`);
  return db.transaction((tx) => {
    const ratings = chessRatings(tx);
    const before = chessView(ratings);
    const after = chessView([...ratings, rating]);
    const board = boardView(boardStepsDone(tx));
    const level = chessLevel(after, board).level;
    const logId = randomUUID();
    tx.insert(ratingLogs).values({ id: logId, skill: SKILL, rating, loggedAt: now }).run();
    return ok({
      logId,
      rating,
      painted: after.done - before.done,
      xp: after.xp - before.xp,
      levelUp: level > chessLevel(before, board).level ? level : null,
    });
  });
}

export function undoChessRating(db: DB, logId: string): StoreResult<{ rating: number }> {
  const row = db
    .delete(ratingLogs)
    .where(and(eq(ratingLogs.id, logId), eq(ratingLogs.skill, SKILL)))
    .returning({ rating: ratingLogs.rating })
    .get();
  return row ? ok(row) : fail('That rating was already taken back.');
}

export interface BoardReceipt {
  step: number;
  xp: number;
  levelUp: number | null;
}

/** Tick the next step over the board. */
export function completeBoardStep(db: DB, step: number, now = new Date()): StoreResult<BoardReceipt> {
  return db.transaction((tx) => {
    const done = boardStepsDone(tx);
    if (step !== done + 1 || !BOARD_STEPS[done]) return fail('That isn’t the next step. Reload the page to see where you are.');
    tx.insert(skillSteps).values({ id: randomUUID(), path: BOARD, step, doneAt: now }).run();
    const online = chessView(chessRatings(tx));
    const level = chessLevel(online, boardView(step)).level;
    return ok({ step, xp: BOARD_STEPS[done].xp, levelUp: level > chessLevel(online, boardView(done)).level ? level : null });
  });
}

/** Take back the last step ticked over the board. */
export function undoBoardStep(db: DB, step: number): StoreResult<{ step: number }> {
  return db.transaction((tx) => {
    if (step < 1 || step !== boardStepsDone(tx)) return fail('Only the last step can be taken back.');
    tx.delete(skillSteps)
      .where(and(eq(skillSteps.path, BOARD), eq(skillSteps.step, step)))
      .run();
    return ok({ step });
  });
}
