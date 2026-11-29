'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useState, useTransition, type FormEvent, type KeyboardEvent } from 'react';
import { validateQuestDraft, type DraftErrors, type QuestDraft } from '@/lib/game/quests';
import { STAT_BY_KEY } from '@/lib/game/stats';
import { TIER_KEYS, TIERS, type TierKey } from '@/lib/game/xp';
import type { ActionResult } from '@/lib/actionResult';
import { CheckIcon, CrossIcon, GripIcon, QuillIcon } from '../icons';
import { StatIcon } from '../StatIcon';
import { statStyle } from '../statStyle';
import type { QuestRowData } from './optimistic';
import { QuestFields } from './QuestFields';
import styles from './QuestLog.module.css';

export const editButtonId = (questId: string) => `quest-edit-${questId}`;

interface QuestRowProps {
  quest: QuestRowData;
  editing: boolean;
  /** Play the seal-stamp animation (only for the quest just ticked). */
  stamped: boolean;
  dragDisabled: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onRemove: () => void;
  onCloseEditor: () => void;
  onSave: (draft: QuestDraft) => Promise<ActionResult>;
}

/** Difficulty as one to four lozenges; the label stays available to screen readers. */
function DifficultyPips({ tier }: { tier: TierKey }) {
  const filled = TIER_KEYS.indexOf(tier) + 1;
  return (
    <span className={`${styles.pips} ${tier === 'boss' ? styles.boss : ''}`} title={`${TIERS[tier].label} difficulty`}>
      <span className="sr-only">{TIERS[tier].label}</span>
      {TIER_KEYS.map((t, i) => (
        <span key={t} aria-hidden="true" className={i < filled ? styles.pipOn : styles.pip} />
      ))}
    </span>
  );
}

export function QuestRow({ quest: q, editing, stamped, dragDisabled, onToggle, onEdit, onRemove, onCloseEditor, onSave }: QuestRowProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: q.id,
    disabled: editing || q.pending || dragDisabled,
  });

  const className = [
    styles.quest,
    q.doneToday ? styles.done : '',
    isDragging ? styles.dragging : '',
    q.pending ? styles.pending : '',
    editing ? styles.editing : '',
  ].join(' ');

  const style = { ...statStyle(q.stat), transform: CSS.Translate.toString(transform), transition };

  if (editing) {
    return (
      <li ref={setNodeRef} className={className} style={style}>
        <QuestEditor quest={q} onCancel={onCloseEditor} onSave={onSave} onSaved={onCloseEditor} />
      </li>
    );
  }

  const stat = STAT_BY_KEY[q.stat];
  const bonus = q.reward.multiplier > 1;
  const locked = q.pending || dragDisabled;

  return (
    <li ref={setNodeRef} className={className} style={style}>
      <button
        type="button"
        ref={setActivatorNodeRef}
        className={styles.grip}
        {...attributes}
        {...listeners}
        aria-label={`Move “${q.title}”`}
        disabled={locked}
      >
        <GripIcon />
      </button>
      {/* Tick to complete; a done daily shows a wax seal, and ticking it again unmarks it for today. */}
      <button
        type="button"
        className={`${styles.check} ${q.doneToday && stamped ? styles.stamp : ''}`}
        onClick={onToggle}
        disabled={q.pending}
        aria-label={q.doneToday ? `Mark “${q.title}” not done today` : `Complete “${q.title}”`}
      >
        <CheckIcon />
      </button>
      <div className={styles.body}>
        <span className={styles.title}>
          {q.doneToday ? <span className="sr-only">Done today: </span> : null}
          {q.title}
        </span>
        <span className={styles.meta}>
          <span className={styles.stat}>
            <StatIcon stat={q.stat} />
            {stat.name}
          </span>
          <DifficultyPips tier={q.tier} />
          <span className={`num ${styles.metaXp} ${bonus ? styles.bonus : ''}`} aria-hidden="true">
            +{q.reward.xp} XP
          </span>
          {q.streak ? <span>{q.streak} {q.streak === 1 ? 'day' : 'days'} running</span> : null}
          {q.pending ? <span>Saving…</span> : null}
        </span>
      </div>
      <span
        className={`num ${styles.xp} ${bonus ? styles.bonus : ''}`}
        title={bonus ? 'Includes the catch-up bonus' : undefined}
      >
        +{q.reward.xp}
        <span className={styles.xpUnit}> XP</span>
      </span>
      <div className={styles.actions}>
        <button
          type="button"
          id={editButtonId(q.id)}
          className="icon-btn"
          onClick={onEdit}
          aria-label={`Edit “${q.title}”`}
          disabled={q.pending}
        >
          <QuillIcon />
        </button>
        <button type="button" className="icon-btn" onClick={onRemove} aria-label={`Remove “${q.title}”`} disabled={q.pending}>
          <CrossIcon />
        </button>
      </div>
    </li>
  );
}

interface QuestEditorProps {
  quest: QuestRowData;
  onCancel: () => void;
  onSave: (draft: QuestDraft) => Promise<ActionResult>;
  onSaved: () => void;
}

function QuestEditor({ quest, onCancel, onSave, onSaved }: QuestEditorProps) {
  const [draft, setDraft] = useState<QuestDraft>({ title: quest.title, stat: quest.stat, tier: quest.tier, kind: quest.kind });
  const [errors, setErrors] = useState<DraftErrors>({});
  const [formError, setFormError] = useState('');
  const [pending, startTransition] = useTransition();

  function submit(event: FormEvent) {
    event.preventDefault();
    const check = validateQuestDraft(draft);
    if (!check.ok) {
      setErrors(check.errors);
      return;
    }
    setErrors({});
    setFormError('');
    startTransition(async () => {
      try {
        const result = await onSave(check.value);
        if (result.ok) onSaved();
        else {
          setErrors(result.fieldErrors ?? {});
          setFormError(result.error);
        }
      } catch {
        setFormError('Couldn’t reach the app server. Is it still running?');
      }
    });
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      onCancel();
    }
  }

  return (
    <form className={styles.editor} onSubmit={submit} onKeyDown={onKeyDown} aria-label={`Edit “${quest.title}”`} noValidate>
      <QuestFields
        idPrefix={`edit-${quest.id}`}
        draft={draft}
        onChange={setDraft}
        errors={errors}
        kindLocked={quest.hasHistory}
        autoFocus
      />
      {formError ? (
        <p className="field-error" role="alert">
          {formError}
        </p>
      ) : null}
      <div className={styles.formActions}>
        <button type="button" className="btn btn-quiet btn-small" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-small" disabled={pending}>
          {pending ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </form>
  );
}
