'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { validateQuestDraft, type DraftErrors, type QuestDraft } from '@/lib/game/quests';
import type { ActionResult } from '@/server/actions/quests';
import { QuestFields } from './QuestFields';
import styles from './QuestLog.module.css';

interface AddQuestFormProps {
  /** Shows the quest right away and saves it; must be called inside a transition. */
  addQuest: (draft: QuestDraft) => Promise<ActionResult>;
  onMessage: (text: string) => void;
}

const EMPTY: QuestDraft = { title: '', stat: 'body', tier: 'medium', kind: 'daily' };

export function AddQuestForm({ addQuest, onMessage }: AddQuestFormProps) {
  const [draft, setDraft] = useState<QuestDraft>(EMPTY);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [pending, startTransition] = useTransition();

  function submit(event: FormEvent) {
    event.preventDefault();
    // The same validation the server runs, for instant feedback.
    const check = validateQuestDraft(draft);
    if (!check.ok) {
      setErrors(check.errors);
      return;
    }
    setErrors({});
    // Clear the name now (keeping attribute, difficulty and type for the next one).
    const submitted = draft;
    setDraft({ ...draft, title: '' });

    startTransition(async () => {
      try {
        const result = await addQuest(check.value);
        if (result.ok) {
          onMessage(`Added “${check.value.title}”`);
        } else {
          setDraft(submitted);
          setErrors(result.fieldErrors ?? {});
          onMessage(result.error);
        }
      } catch {
        setDraft(submitted);
        onMessage('Couldn’t reach the app server. Is it still running?');
      }
    });
  }

  return (
    <form className={styles.addForm} onSubmit={submit} aria-label="Add a quest" noValidate>
      <QuestFields idPrefix="new-quest" draft={draft} onChange={setDraft} errors={errors} />
      <div className={styles.formActions}>
        <button type="submit" className="btn" disabled={pending}>
          {pending ? 'Adding…' : 'Add quest'}
        </button>
      </div>
    </form>
  );
}
