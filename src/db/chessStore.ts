/** Chess progress: ratings logged online, steps ticked over the board. All derived from rows, so undoing is deleting one. */
import { randomUUID } from 'node:crypto';
import { and, asc, count, eq, gte, sql } from 'drizzle-orm';
import { chessProgress, rewardFor, type Reward } from '@/lib/game/achievements';
import { BOARD_STEPS, boardView, CHESS_STEPS, chessView, isRating, MAX_RATING, MIN_RATING } from '@/lib/game/chess';
import type { DB } from './client';
import { fineSteps } from './fineStore';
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
  reward: Reward;
}

/** When the rating first reached the last online step. */
export function onlineFinishedAt(conn: Pick<DB, 'select'>): Date | null {
  const goal = CHESS_STEPS.at(-1)!.rating!;
  const row = conn
    .select({ at: ratingLogs.loggedAt })
    .from(ratingLogs)
    .where(and(eq(ratingLogs.skill, SKILL), gte(ratingLogs.rating, goal)))
    .orderBy(asc(ratingLogs.loggedAt))
    .limit(1)
    .get();
  return row?.at ?? null;
}

export function logChessRating(db: DB, rating: number, now = new Date()): StoreResult<RatingReceipt> {
  if (!isRating(rating)) return fail(`Enter a whole number from ${MIN_RATING} to ${MAX_RATING}.`);
  return db.transaction((tx) => {
    const ratings = chessRatings(tx);
    const before = chessView(ratings);
    const after = chessView([...ratings, rating]);
    const board = boardView(boardStepsDone(tx));
    const logId = randomUUID();
    tx.insert(ratingLogs).values({ id: logId, skill: SKILL, rating, loggedAt: now }).run();
    return ok({
      logId,
      rating,
      painted: after.done - before.done,
      reward: rewardFor('chess', chessProgress(before, board), chessProgress(after, board)),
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
  reward: Reward;
}

/** Tick the next step over the board. */
export function completeBoardStep(db: DB, step: number, now = new Date()): StoreResult<BoardReceipt> {
  return db.transaction((tx) => {
    const done = boardStepsDone(tx);
    if (step !== done + 1 || !BOARD_STEPS[done]) return fail('That isn’t the next step. Reload the page to see where you are.');
    tx.insert(skillSteps).values({ id: randomUUID(), path: BOARD, step, doneAt: now }).run();
    const online = chessView(chessRatings(tx));
    return ok({ step, reward: rewardFor('chess', chessProgress(online, boardView(done)), chessProgress(online, boardView(step))) });
  });
}

/** Take back the last step ticked over the board, with a fine if it was ticked on an earlier day. */
export function undoBoardStep(db: DB, step: number, now = new Date()): StoreResult<{ step: number; fined: number }> {
  return db.transaction((tx) => {
    if (step < 1 || step !== boardStepsDone(tx)) return fail('Only the last step can be taken back.');
    const where = and(eq(skillSteps.path, BOARD), eq(skillSteps.step, step));
    const taken = tx.select({ step: skillSteps.step, doneAt: skillSteps.doneAt }).from(skillSteps).where(where).all();
    const fined = fineSteps(tx, BOARD, taken.map((t) => ({ ...t, xp: BOARD_STEPS[t.step - 1]?.xp ?? 0 })), now);
    tx.delete(skillSteps).where(where).run();
    return ok({ step, fined });
  });
}
