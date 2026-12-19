'use client';

import { useEffect, useOptimistic, useRef, useState, useTransition } from 'react';
import type { ActionResult } from '@/lib/actionResult';
import type { QuestDraft, QuestKind } from '@/lib/game/quests';
import type { QuestView } from '@/lib/game/sheet';
import { STAT_BY_KEY, type StatRecord } from '@/lib/game/stats';
import { completeQuestAction, uncompleteTodayAction, undoCompletionAction } from '@/server/actions/completions';
import {
  archiveQuestAction,
  createQuestAction,
  reorderQuestsAction,
  restoreQuestAction,
  updateQuestAction,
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
  // The quest whose seal was just stamped, so only that one animates.
  const [stampedId, setStampedId] = useState<string | null>(null);
  // The quest whose edit button gets keyboard focus back once its editor is gone.
  const refocusId = useRef<string | null>(null);
  const tempIds = useRef(0);
  const toast = useToast();

  function run<T>(change: QuestChange | null, action: () => Promise<ActionResult<T>>, onSuccess?: (data: T) => void) {
    startTransition(async () => {
      if (change) applyChange(change);
      try {
        const result = await action();
        if (result.ok) onSuccess?.(result.data);
        else toast.show(result.error);
      } catch {
        toast.show(OFFLINE);
      }
    });
  }

  function complete(quest: QuestRowData) {
    setStampedId(quest.id);
    run({ type: 'complete', id: quest.id }, () => completeQuestAction(quest.id), (receipt) => {
      const stat = STAT_BY_KEY[receipt.stat].name;
      const undo = {
        label: 'Undo',
        run: () => run(quest.kind === 'daily' ? { type: 'uncomplete', id: quest.id } : null, () => undoCompletionAction(receipt.completionId)),
      };
      if (receipt.levelUp) {
        toast.show(`Level up! ${stat} reached level ${receipt.levelUp}.`, undo, 'triumph');
      } else {
        const bonus = receipt.multiplier > 1 ? ' with the catch-up bonus' : '';
        toast.show(`+${receipt.xp} ${stat} XP${bonus} for “${receipt.questTitle}”`, undo);
      }
    });
  }

  function uncomplete(quest: QuestRowData) {
    run({ type: 'uncomplete', id: quest.id }, () => uncompleteTodayAction(quest.id), () =>
      toast.show(`“${quest.title}” is no longer marked done today`),
    );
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
    refocusId.current = id;
    setEditingId(null);
  }

  // An effect, not requestAnimationFrame: after a save React may draw the row later than
  // the next frame, and the edit button doesn't exist until it does.
  useEffect(() => {
    const id = refocusId.current;
    refocusId.current = null;
    if (id && editingId === null) document.getElementById(editButtonId(id))?.focus();
  }, [editingId]);

  // No dragging while a change is saving, or while a new quest has only a temporary id.
  const hasUnsavedRows = lists.daily.some((q) => q.pending) || lists.once.some((q) => q.pending);
  const listProps = {
    editingId,
    stampedId,
    onToggle: (quest: QuestRowData) => (quest.doneToday ? uncomplete(quest) : complete(quest)),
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
