/**
 * How the quest log looks while a change is still on its way to the server.
 * React's useOptimistic shows this state immediately, then swaps in the real
 * data when the server answers (or drops it if the change failed).
 */
import { awardFor } from '@/lib/game/character';
import type { QuestDraft, QuestKind } from '@/lib/game/quests';
import type { QuestView } from '@/lib/game/sheet';
import type { StatRecord } from '@/lib/game/stats';

/** A quest as the log shows it; `pending` marks one the server hasn't saved yet. */
export type QuestRowData = QuestView & { pending?: boolean };

export type QuestLists = Record<QuestKind, QuestRowData[]>;

export type QuestChange =
  | { type: 'add'; tempId: string; draft: QuestDraft }
  | { type: 'remove'; id: string }
  | { type: 'reorder'; kind: QuestKind; ids: string[] }
  /** Ticked: a daily gets its seal, a one-time quest leaves the log. */
  | { type: 'complete'; id: string }
  /** A daily unticked for today. */
  | { type: 'uncomplete'; id: string };

export function applyQuestChange(lists: QuestLists, change: QuestChange, levels: StatRecord<number>): QuestLists {
  switch (change.type) {
    case 'add': {
      const quest: QuestRowData = {
        id: change.tempId,
        ...change.draft,
        reward: awardFor(change.draft.tier, change.draft.stat, levels),
        doneToday: false,
        streak: 0,
        hasHistory: false,
        pending: true,
      };
      return { ...lists, [quest.kind]: [...lists[quest.kind], quest] };
    }
    case 'remove':
      return {
        daily: lists.daily.filter((q) => q.id !== change.id),
        once: lists.once.filter((q) => q.id !== change.id),
      };
    case 'reorder': {
      const current = lists[change.kind];
      const byId = new Map(current.map((q) => [q.id, q]));
      const moved = change.ids.flatMap((id) => byId.get(id) ?? []);
      const rest = current.filter((q) => !change.ids.includes(q.id));
      return { ...lists, [change.kind]: [...moved, ...rest] };
    }
    case 'complete':
      return {
        daily: lists.daily.map((q) =>
          q.id === change.id && !q.doneToday ? { ...q, doneToday: true, streak: q.streak + 1, hasHistory: true } : q,
        ),
        once: lists.once.filter((q) => q.id !== change.id),
      };
    case 'uncomplete':
      return {
        ...lists,
        daily: lists.daily.map((q) =>
          q.id === change.id && q.doneToday ? { ...q, doneToday: false, streak: Math.max(0, q.streak - 1) } : q,
        ),
      };
  }
}
