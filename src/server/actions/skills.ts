'use server';
/** Server Actions for the skill paths (public POST endpoints, so they check their input). */
import { refresh } from 'next/cache';
import { backupBeforeChange, getDb } from '@/db/client';
import { tickStep, untickSteps, type TickReceipt, type UntickReceipt } from '@/db/skillStore';
import type { ActionResult } from '@/lib/actionResult';
import { findPath } from '@/lib/game/skills';

const BAD_REQUEST = { ok: false, error: 'That request didn’t make sense. Reload the page and try again.' } as const;

const isStep = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 100;

export async function tickStepAction(pathId: unknown, step: unknown): Promise<ActionResult<TickReceipt>> {
  const found = findPath(pathId);
  if (!found || !isStep(step)) return BAD_REQUEST;
  backupBeforeChange();
  const result = tickStep(getDb(), found.path.id, step);
  if (!result.ok) return result;
  refresh();
  return { ok: true, data: result.value };
}

export async function untickStepsAction(pathId: unknown, steps: unknown): Promise<ActionResult<UntickReceipt>> {
  const found = findPath(pathId);
  if (!found || !Array.isArray(steps) || steps.length > found.path.steps.length || !steps.every(isStep)) return BAD_REQUEST;
  backupBeforeChange();
  const result = untickSteps(getDb(), found.path.id, steps);
  if (!result.ok) return result;
  refresh();
  return { ok: true, data: result.value };
}
