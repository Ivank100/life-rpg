import type { DraftErrors } from './game/quests';

/**
 * What every Server Action returns. Expected failures (bad input, a rule
 * that says no) come back as `ok: false` with a message for the person;
 * actions don't throw for them.
 */
export type ActionResult<T = null> = { ok: true; data: T } | { ok: false; error: string; fieldErrors?: DraftErrors };
