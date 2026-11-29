'use server';
/**
 * Server Actions for the quest log. The browser calls these like normal
 * functions; Next.js turns each call into a POST request to this server.
 *
 * Anything that can reach the server can call them with any data, so each
 * one validates its input before touching the database. After a change,
 * `refresh()` re-renders the page on the server and sends the new UI back in
 * the same response.
 */
import { refresh } from 'next/cache';
import { backupBeforeChange, getDb } from '@/db/client';
import * as store from '@/db/questStore';
import type { ActionResult } from '@/lib/actionResult';
import { isQuestKind, validateQuestDraft } from '@/lib/game/quests';

const BAD_REQUEST: ActionResult = { ok: false, error: 'That request didn’t make sense. Reload the page and try again.' };

function isId(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9-]{1,64}$/.test(value);
}

function done(result: store.StoreResult<unknown>): ActionResult {
  if (!result.ok) return { ok: false, error: result.error };
  refresh();
  return { ok: true, data: null };
}

export async function createQuestAction(input: unknown): Promise<ActionResult> {
  const draft = validateQuestDraft(input);
  if (!draft.ok) return { ok: false, error: 'Check the quest details.', fieldErrors: draft.errors };
  backupBeforeChange();
  return done(store.createQuest(getDb(), draft.value));
}

export async function updateQuestAction(id: unknown, input: unknown): Promise<ActionResult> {
  if (!isId(id)) return BAD_REQUEST;
  const draft = validateQuestDraft(input);
  if (!draft.ok) return { ok: false, error: 'Check the quest details.', fieldErrors: draft.errors };
  backupBeforeChange();
  return done(store.updateQuest(getDb(), id, draft.value));
}

export async function archiveQuestAction(id: unknown): Promise<ActionResult> {
  if (!isId(id)) return BAD_REQUEST;
  backupBeforeChange();
  return done(store.archiveQuest(getDb(), id));
}

export async function restoreQuestAction(id: unknown): Promise<ActionResult> {
  if (!isId(id)) return BAD_REQUEST;
  backupBeforeChange();
  return done(store.restoreQuest(getDb(), id));
}

export async function reorderQuestsAction(kind: unknown, ids: unknown): Promise<ActionResult> {
  if (!isQuestKind(kind) || !Array.isArray(ids) || ids.length > 200 || !ids.every(isId)) return BAD_REQUEST;
  backupBeforeChange();
  return done(store.reorderQuests(getDb(), kind, ids));
}
