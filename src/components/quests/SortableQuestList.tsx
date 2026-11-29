'use client';

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core';
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { QuestDraft, QuestKind } from '@/lib/game/quests';
import type { ActionResult } from '@/lib/actionResult';
import type { QuestRowData } from './optimistic';
import styles from './QuestLog.module.css';
import { QuestRow } from './QuestRow';

interface SortableQuestListProps {
  kind: QuestKind;
  /** Accessible name of the list, e.g. "Daily quests". */
  label: string;
  quests: QuestRowData[];
  emptyText: string;
  editingId: string | null;
  /** The quest whose seal was just stamped (it plays the stamp animation). */
  stampedId: string | null;
  dragDisabled: boolean;
  onToggle: (quest: QuestRowData) => void;
  onReorder: (ids: string[]) => void;
  onEdit: (id: string) => void;
  onRemove: (quest: QuestRowData) => void;
  onCloseEditor: (id: string) => void;
  onSave: (id: string, draft: QuestDraft) => Promise<ActionResult>;
}

/** One list of quests that can be reordered by dragging the handle, or with the keyboard. */
export function SortableQuestList(props: SortableQuestListProps) {
  const { kind, label, quests, emptyText, editingId, stampedId, dragDisabled, onToggle, onReorder, onEdit, onRemove, onCloseEditor, onSave } =
    props;

  const sensors = useSensors(
    // A few pixels of movement before a drag starts, so clicks still work.
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const ids = quests.map((q) => q.id);
  const titleOf = (id: UniqueIdentifier) => quests.find((q) => q.id === id)?.title ?? 'quest';
  const position = (id: UniqueIdentifier) => `position ${ids.indexOf(String(id)) + 1} of ${ids.length}`;

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    onReorder(arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))));
  }

  if (!quests.length) {
    return (
      <ul className={styles.list} aria-label={label}>
        <li className="empty">{emptyText}</li>
      </ul>
    );
  }

  return (
    <DndContext
      id={`quest-list-${kind}`}
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis, restrictToParentElement]}
      onDragEnd={handleDragEnd}
      accessibility={{
        screenReaderInstructions: {
          draggable:
            'To move this quest, press space or enter to pick it up, use the up and down arrow keys to move it, then press space or enter to drop it. Press escape to cancel.',
        },
        announcements: {
          onDragStart: ({ active }) => `Picked up “${titleOf(active.id)}”, ${position(active.id)}.`,
          onDragOver: ({ active, over }) =>
            over ? `“${titleOf(active.id)}” moved to ${position(over.id)}.` : `“${titleOf(active.id)}” is outside the list.`,
          onDragEnd: ({ active, over }) =>
            over ? `“${titleOf(active.id)}” dropped at ${position(over.id)}.` : `“${titleOf(active.id)}” dropped.`,
          onDragCancel: ({ active }) => `Moving “${titleOf(active.id)}” was cancelled.`,
        },
      }}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ul className={styles.list} aria-label={label}>
          {quests.map((q) => (
            <QuestRow
              key={q.id}
              quest={q}
              editing={editingId === q.id}
              stamped={stampedId === q.id}
              dragDisabled={dragDisabled}
              onToggle={() => onToggle(q)}
              onEdit={() => onEdit(q.id)}
              onRemove={() => onRemove(q)}
              onCloseEditor={() => onCloseEditor(q.id)}
              onSave={(draft) => onSave(q.id, draft)}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
