/**
 * Changes to the quest log. Each function takes the database as a parameter
 * so tests can run it against a throwaway in-memory database. Inputs are
 * already validated (see validateQuestDraft); these functions enforce the
 * rules that need the database to check.
 */
import { randomUUID } from 'node:crypto';
import { and, count, eq, inArray, isNotNull, isNull, max } from 'drizzle-orm';
import { MAX_ACTIVE_QUESTS, type QuestDraft, type QuestKind } from '@/lib/game/quests';
import type { DB } from './client';
import { completions, quests } from './schema';

export type StoreResult<T = null> = { ok: true; value: T } | { ok: false; error: string };

const ok = <T>(value: T): StoreResult<T> => ({ ok: true, value });
const fail = (error: string): StoreResult<never> => ({ ok: false, error });

const NOT_FOUND = 'That quest no longer exists. Reload the page to see the current list.';
const FULL = `Your quest log is full (${MAX_ACTIVE_QUESTS} quests). Remove a few before adding more.`;

/** Anything that can run queries: the database itself or a transaction. */
type Conn = Pick<DB, 'select' | 'selectDistinct'>;

function activeCount(conn: Conn): number {
  return conn.select({ n: count() }).from(quests).where(isNull(quests.archivedAt)).get()?.n ?? 0;
}

/** The position after the last active quest of this kind. */
function nextSortOrder(conn: Conn, kind: QuestKind): number {
  const row = conn
    .select({ last: max(quests.sortOrder) })
    .from(quests)
    .where(and(eq(quests.kind, kind), isNull(quests.archivedAt)))
    .get();
  return (row?.last ?? -1) + 1;
}

function hasHistory(conn: Conn, questId: string): boolean {
  return !!conn.select({ id: completions.id }).from(completions).where(eq(completions.questId, questId)).limit(1).get();
}

export function createQuest(db: DB, draft: QuestDraft, now = new Date()): StoreResult<{ id: string }> {
  return db.transaction((tx) => {
    if (activeCount(tx) >= MAX_ACTIVE_QUESTS) return fail(FULL);
    const id = randomUUID();
    tx.insert(quests)
      .values({ id, ...draft, sortOrder: nextSortOrder(tx, draft.kind), createdAt: now })
      .run();
    return ok({ id });
  });
}

/**
 * Rename or rebalance a quest. Past completions keep the title, attribute and
 * XP they were earned with. Its type (daily / one-time) can only change while
 * it has no history, because history means something different for each.
 */
export function updateQuest(db: DB, id: string, draft: QuestDraft): StoreResult {
  return db.transaction((tx) => {
    const current = tx
      .select({ kind: quests.kind })
      .from(quests)
      .where(and(eq(quests.id, id), isNull(quests.archivedAt)))
      .get();
    if (!current) return fail(NOT_FOUND);

    const kindChanged = current.kind !== draft.kind;
    if (kindChanged && hasHistory(tx, id)) {
      return fail('This quest already has history, so it can’t switch between daily and one-time. Add a new quest instead.');
    }

    tx.update(quests)
      .set({
        title: draft.title,
        stat: draft.stat,
        tier: draft.tier,
        kind: draft.kind,
        // A quest that changes list goes to the end of its new list.
        ...(kindChanged ? { sortOrder: nextSortOrder(tx, draft.kind) } : {}),
      })
      .where(eq(quests.id, id))
      .run();
    return ok(null);
  });
}

/** Remove a quest from the log. Its completions (and XP) stay. */
export function archiveQuest(db: DB, id: string, now = new Date()): StoreResult<{ title: string }> {
  const row = db
    .update(quests)
    .set({ archivedAt: now })
    .where(and(eq(quests.id, id), isNull(quests.archivedAt)))
    .returning({ title: quests.title })
    .get();
  return row ? ok({ title: row.title }) : fail(NOT_FOUND);
}

/** Undo `archiveQuest`. The quest returns to its old place. */
export function restoreQuest(db: DB, id: string): StoreResult {
  return db.transaction((tx) => {
    if (activeCount(tx) >= MAX_ACTIVE_QUESTS) return fail(FULL);
    const row = tx
      .update(quests)
      .set({ archivedAt: null })
      .where(and(eq(quests.id, id), isNotNull(quests.archivedAt)))
      .returning({ id: quests.id })
      .get();
    return row ? ok(null) : fail(NOT_FOUND);
  });
}

/**
 * Save a new order for one list. `ids` must name exactly the quests that list
 * shows (finished one-time quests aren't shown), so a page that is out of
 * date can't scramble the order.
 */
export function reorderQuests(db: DB, kind: QuestKind, ids: string[]): StoreResult {
  return db.transaction((tx) => {
    const active = tx
      .select({ id: quests.id })
      .from(quests)
      .where(and(eq(quests.kind, kind), isNull(quests.archivedAt)))
      .all()
      .map((r) => r.id);

    let shown = active;
    if (kind === 'once' && active.length) {
      const finished = new Set(
        tx
          .selectDistinct({ id: completions.questId })
          .from(completions)
          .where(inArray(completions.questId, active))
          .all()
          .map((r) => r.id),
      );
      shown = active.filter((id) => !finished.has(id));
    }

    const shownSet = new Set(shown);
    const valid = ids.length === shown.length && new Set(ids).size === ids.length && ids.every((id) => shownSet.has(id));
    if (!valid) return fail('Your quest log changed in the meantime. Reload the page and try again.');

    ids.forEach((id, index) => {
      tx.update(quests).set({ sortOrder: index }).where(eq(quests.id, id)).run();
    });
    return ok(null);
  });
}
