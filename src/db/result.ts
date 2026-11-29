/** The result of a store function: a value, or a message saying why not. */
export type StoreResult<T = null> = { ok: true; value: T } | { ok: false; error: string };

export const ok = <T>(value: T): StoreResult<T> => ({ ok: true, value });
export const fail = (error: string): StoreResult<never> => ({ ok: false, error });

export const QUEST_NOT_FOUND = 'That quest no longer exists. Reload the page to see the current list.';
