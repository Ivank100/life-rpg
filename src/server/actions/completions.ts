'use server';
/**
 * Server Actions for ticking quests off. Like every action, each one checks
 * its input before touching the database, then re-renders the page with
 * `refresh()` so XP, levels, streaks and deeds all update in one response.
 */
import { refresh } from 'next/cache';
import { backupBeforeChange, getDb } from '@/db/client';
import { completeQuest, uncompleteToday, undoCompletion, type CompletionReceipt } from '@/db/completionStore';
import type { StoreResult } from '@/db/result';
import type { ActionResult } from '@/lib/actionResult';

const BAD_REQUEST = { ok: false, error: 'That request didn’t make sense. Reload the page and try again.' } as const;

function isId(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9-]{1,64}$/.test(value);
}

function done<T>(result: StoreResult<T>): ActionResult<T> {
  if (!result.ok) return { ok: false, error: result.error };
  refresh();
  return { ok: true, data: result.value };
}

export async function completeQuestAction(questId: unknown): Promise<ActionResult<CompletionReceipt>> {
  if (!isId(questId)) return BAD_REQUEST;
  backupBeforeChange();
  return done(completeQuest(getDb(), questId));
}

export async function undoCompletionAction(completionId: unknown): Promise<ActionResult<{ questTitle: string }>> {
  if (!isId(completionId)) return BAD_REQUEST;
  backupBeforeChange();
  return done(undoCompletion(getDb(), completionId));
}

export async function uncompleteTodayAction(questId: unknown): Promise<ActionResult<{ questTitle: string }>> {
  if (!isId(questId)) return BAD_REQUEST;
  backupBeforeChange();
  return done(uncompleteToday(getDb(), questId));
}
