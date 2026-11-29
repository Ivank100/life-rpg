'use client';

import { useOptimistic, useRef, useState, useTransition } from 'react';
import type { QuestDraft, QuestKind } from '@/lib/game/quests';
import type { QuestView } from '@/lib/game/sheet';
import type { StatRecord } from '@/lib/game/stats';
import {
  archiveQuestAction,
  createQuestAction,
  reorderQuestsAction,
  restoreQuestAction,
  updateQuestAction,
  type ActionResult,
} from '@/server/actions/quests';
import { PageSection } from '../PageSection';
import { Toast, useToast } from '../Toast';
import { AddQuestForm } from './AddQuestForm';
import { applyQuestChange, type QuestChange, type QuestLists, type QuestRowData } from './optimistic';
import styles from './QuestLog.module.css';
import { editButtonId } from './QuestRow';
import { SortableQuestList } from './SortableQuestList';

interface QuestLogProps {
  /** Today written out, e.g. "Sunday, 29 November". */
  dayTitle: string;
  dailies: QuestView[];
  openQuests: QuestView[];
  /** Current attribute levels, to show the right reward on a quest that's still saving. */
  levels: StatRecord<number>;
  className?: string;
}

const OFFLINE = 'Couldn’t reach the app server. Is it still running?';

function progress(dailies: QuestRowData[]): string {
  const total = dailies.filter((q) => !q.pending).length;
  if (total === 0) return 'No daily quests yet.';
  const done = dailies.filter((q) => q.doneToday).length;
  if (done === total) return `All ${total} daily quests done. Well fought.`;
  return `${done} of ${total} daily quests done.`;
}

/**
 * Today's page: the interactive quest log. It renders the lists the server
 * sent, applies changes optimistically so they show instantly, and calls
 * Server Actions to save them. Each action re-renders the page on the
 * server, which replaces the optimistic state with the real data.
 */
export function QuestLog({ dayTitle, dailies, openQuests, levels, className }: QuestLogProps) {
  const [lists, applyChange] = useOptimistic<QuestLists, QuestChange>({ daily: dailies, once: openQuests }, (state, change) =>
    applyQuestChange(state, change, levels),
  );
  const [isPending, startTransition] = useTransition();
  const [editingId, setEditingId] = useState<string | null>(null);
  const tempIds = useRef(0);
  const toast = useToast();

  function run(change: QuestChange | null, action: () => Promise<ActionResult>, onSuccess?: () => void) {
    startTransition(async () => {
      if (change) applyChange(change);
      try {
        const result = await action();
        if (result.ok) onSuccess?.();
        else toast.show(result.error);
      } catch {
        toast.show(OFFLINE);
      }
    });
  }

  function reorder(kind: QuestKind, ids: string[]) {
    run({ type: 'reorder', kind, ids }, () => reorderQuestsAction(kind, ids));
  }

  function remove(quest: QuestRowData) {
    if (editingId === quest.id) setEditingId(null);
    run({ type: 'remove', id: quest.id }, () => archiveQuestAction(quest.id), () =>
      toast.show(`Removed “${quest.title}”`, {
        label: 'Undo',
        run: () => run(null, () => restoreQuestAction(quest.id)),
      }),
    );
  }

  /** Called by the add form inside its own transition. */
  function addQuest(draft: QuestDraft): Promise<ActionResult> {
    tempIds.current += 1;
    applyChange({ type: 'add', tempId: `pending-${tempIds.current}`, draft });
    return createQuestAction(draft);
  }

  function closeEditor(id: string) {
    setEditingId(null);
    // Put keyboard focus back on the quest's edit button.
    requestAnimationFrame(() => document.getElementById(editButtonId(id))?.focus());
  }

  // No dragging while a change is saving, or while a new quest has only a temporary id.
  const hasUnsavedRows = lists.daily.some((q) => q.pending) || lists.once.some((q) => q.pending);
  const listProps = {
    editingId,
    dragDisabled: isPending || hasUnsavedRows,
    onEdit: setEditingId,
    onRemove: remove,
    onCloseEditor: closeEditor,
    onSave: (id: string, draft: QuestDraft) => updateQuestAction(id, draft),
  };

  return (
    <section className={`${styles.today} ${className ?? ''}`} aria-label="Quest log">
      <header className={styles.dayHeader}>
        <h2 className={styles.dayTitle}>{dayTitle}</h2>
        <p className={styles.progress}>{progress(lists.daily)}</p>
      </header>

      <PageSection title="Daily quests" aside="Drag a quest by its handle to reorder it" level={3}>
        <SortableQuestList
          kind="daily"
          label="Daily quests"
          quests={lists.daily}
          emptyText="No daily quests yet. Write one below and choose Daily."
          onReorder={(ids) => reorder('daily', ids)}
          {...listProps}
        />
      </PageSection>

      <PageSection title="Quests" aside="Done once, then recorded in your deeds" level={3}>
        <SortableQuestList
          kind="once"
          label="One-time quests"
          quests={lists.once}
          emptyText="No open quests. Write a one-time goal below."
          onReorder={(ids) => reorder('once', ids)}
          {...listProps}
        />
      </PageSection>

      <PageSection title="Write a new quest" level={3}>
        <AddQuestForm addQuest={addQuest} onMessage={toast.show} />
      </PageSection>

      <Toast toast={toast.toast} onDismiss={toast.dismiss} />
    </section>
  );
}
