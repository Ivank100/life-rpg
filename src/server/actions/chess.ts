'use server';
/** Server Actions for the Chess page (public POST endpoints, so they check their input). */
import { refresh } from 'next/cache';
import { logChessRating, undoChessRating, type RatingReceipt } from '@/db/chessStore';
import { backupBeforeChange, getDb } from '@/db/client';
import type { ActionResult } from '@/lib/actionResult';
import { isRating, MAX_RATING, MIN_RATING } from '@/lib/game/chess';

export async function logChessRatingAction(rating: unknown): Promise<ActionResult<RatingReceipt>> {
  if (!isRating(rating)) return { ok: false, error: `Enter a whole number from ${MIN_RATING} to ${MAX_RATING}.` };
  backupBeforeChange();
  const result = logChessRating(getDb(), rating);
  if (!result.ok) return result;
  refresh();
  return { ok: true, data: result.value };
}

export async function undoChessRatingAction(logId: unknown): Promise<ActionResult<{ rating: number }>> {
  if (typeof logId !== 'string' || !/^[A-Za-z0-9-]{1,64}$/.test(logId)) {
    return { ok: false, error: 'That request didn’t make sense. Reload the page and try again.' };
  }
  backupBeforeChange();
  const result = undoChessRating(getDb(), logId);
  if (!result.ok) return result;
  refresh();
  return { ok: true, data: result.value };
}
