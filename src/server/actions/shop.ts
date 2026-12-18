'use server';
/** Server Actions for the shop (public POST endpoints; the store functions check everything they're given). */
import { refresh } from 'next/cache';
import { backupBeforeChange, getDb } from '@/db/client';
import type { StoreResult } from '@/db/result';
import { buyItem, takeOff, wearItem } from '@/db/shopStore';
import type { ActionResult } from '@/lib/actionResult';

function change(run: () => StoreResult): ActionResult {
  backupBeforeChange();
  const result = run();
  if (!result.ok) return result;
  refresh();
  return { ok: true, data: null };
}

export async function buyItemAction(id: unknown): Promise<ActionResult> {
  return change(() => buyItem(getDb(), id));
}

export async function wearItemAction(id: unknown): Promise<ActionResult> {
  return change(() => wearItem(getDb(), id));
}

export async function takeOffAction(slot: unknown): Promise<ActionResult> {
  return change(() => takeOff(getDb(), slot));
}
