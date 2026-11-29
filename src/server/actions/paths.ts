'use server';
/**
 * Server Actions for paths. Each checks its input (they're public POST
 * endpoints), backs up before the first change of the day, writes, and
 * re-renders the page with `refresh()`.
 */
import { refresh } from 'next/cache';
import { backupBeforeChange, getDb } from '@/db/client';
import { abandonPath, completePathStep, startPath, undoPathStep, type StepReceipt } from '@/db/pathStore';
import type { StoreResult } from '@/db/result';
import type { ActionResult } from '@/lib/actionResult';
import { isPathId } from '@/lib/game/paths';

const BAD_REQUEST = { ok: false, error: 'That request didn’t make sense. Reload the page and try again.' } as const;

function isId(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9-]{1,64}$/.test(value);
}

function done<T>(result: StoreResult<T>): ActionResult<T> {
  if (!result.ok) return { ok: false, error: result.error };
  refresh();
  return { ok: true, data: result.value };
}

export async function startPathAction(pathId: unknown): Promise<ActionResult<{ runId: string; pathName: string }>> {
  if (!isPathId(pathId)) return BAD_REQUEST;
  backupBeforeChange();
  return done(startPath(getDb(), pathId));
}

export async function completePathStepAction(runId: unknown, step: unknown): Promise<ActionResult<StepReceipt>> {
  if (!isId(runId) || !Number.isInteger(step) || (step as number) < 1 || (step as number) > 100) return BAD_REQUEST;
  backupBeforeChange();
  return done(completePathStep(getDb(), runId, step as number));
}

export async function undoPathStepAction(completionId: unknown): Promise<ActionResult<{ stepTitle: string }>> {
  if (!isId(completionId)) return BAD_REQUEST;
  backupBeforeChange();
  return done(undoPathStep(getDb(), completionId));
}

export async function abandonPathAction(runId: unknown): Promise<ActionResult<{ pathName: string; xpLost: number }>> {
  if (!isId(runId)) return BAD_REQUEST;
  backupBeforeChange();
  return done(abandonPath(getDb(), runId));
}
