/** Logging the online chess rating. Progress is derived from the log, so undoing is deleting a row. */
import { randomUUID } from 'node:crypto';
import { and, asc, eq, sql } from 'drizzle-orm';
import { chessView, isRating, MAX_RATING, MIN_RATING } from '@/lib/game/chess';
import type { DB } from './client';
import { fail, ok, type StoreResult } from './result';
import { ratingLogs } from './schema';

const SKILL = 'chess-online';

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
    const logId = randomUUID();
    tx.insert(ratingLogs).values({ id: logId, skill: SKILL, rating, loggedAt: now }).run();
    return ok({
      logId,
      rating,
      painted: after.done - before.done,
      xp: after.xp - before.xp,
      levelUp: after.level.level > before.level.level ? after.level.level : null,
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
