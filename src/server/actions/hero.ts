'use server';
/** Server Action for character creation (a public POST endpoint; `saveHero` checks everything it's given). */
import { refresh } from 'next/cache';
import { backupBeforeChange, getDb } from '@/db/client';
import { saveHero } from '@/db/heroStore';
import type { ActionResult } from '@/lib/actionResult';

export async function saveHeroAction(name: unknown, look: unknown): Promise<ActionResult> {
  backupBeforeChange();
  const result = saveHero(getDb(), name, look, Intl.DateTimeFormat().resolvedOptions().timeZone);
  if (!result.ok) return result;
  refresh();
  return { ok: true, data: null };
}
