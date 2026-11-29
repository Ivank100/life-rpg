'use client';

import { QUEST_KIND_LABELS, QUEST_KINDS, QUEST_TITLE_MAX, type DraftErrors, type QuestDraft } from '@/lib/game/quests';
import { STATS } from '@/lib/game/stats';
import { TIER_KEYS, TIERS } from '@/lib/game/xp';
import styles from './QuestLog.module.css';

interface QuestFieldsProps {
  idPrefix: string;
  draft: QuestDraft;
  onChange: (draft: QuestDraft) => void;
  errors: DraftErrors;
  /** Quests with history keep their type. */
  kindLocked?: boolean;
  autoFocus?: boolean;
}

/** Name, attribute, difficulty and type: shared by "add quest" and "edit quest". */
export function QuestFields({ idPrefix, draft, onChange, errors, kindLocked, autoFocus }: QuestFieldsProps) {
  const id = (field: string) => `${idPrefix}-${field}`;
  const describedBy = (field: keyof QuestDraft) => (errors[field] ? id(`${field}-error`) : undefined);

  return (
    <div className={styles.fields}>
      <div className={`field ${styles.titleField}`}>
        <label className="field-label" htmlFor={id('title')}>
          Quest
        </label>
        <input
          id={id('title')}
          value={draft.title}
          onChange={(e) => onChange({ ...draft, title: e.target.value })}
          maxLength={QUEST_TITLE_MAX}
          placeholder="Cook dinner at home"
          autoComplete="off"
          autoFocus={autoFocus}
          aria-invalid={!!errors.title}
          aria-describedby={describedBy('title')}
        />
        {errors.title ? (
          <span id={id('title-error')} className="field-error">
            {errors.title}
          </span>
        ) : null}
      </div>

      <div className="field">
        <label className="field-label" htmlFor={id('stat')}>
          Attribute
        </label>
        <select
          id={id('stat')}
          value={draft.stat}
          onChange={(e) => onChange({ ...draft, stat: e.target.value as QuestDraft['stat'] })}
          aria-invalid={!!errors.stat}
          aria-describedby={describedBy('stat')}
        >
          {STATS.map((s) => (
            <option key={s.key} value={s.key}>
              {s.name} ({s.abbr})
            </option>
          ))}
        </select>
        {errors.stat ? (
          <span id={id('stat-error')} className="field-error">
            {errors.stat}
          </span>
        ) : null}
      </div>

      <div className="field">
        <label className="field-label" htmlFor={id('tier')}>
          Difficulty
        </label>
        <select
          id={id('tier')}
          value={draft.tier}
          onChange={(e) => onChange({ ...draft, tier: e.target.value as QuestDraft['tier'] })}
          aria-invalid={!!errors.tier}
          aria-describedby={describedBy('tier')}
        >
          {TIER_KEYS.map((t) => (
            <option key={t} value={t}>
              {TIERS[t].label} ({TIERS[t].xp} XP)
            </option>
          ))}
        </select>
        {errors.tier ? (
          <span id={id('tier-error')} className="field-error">
            {errors.tier}
          </span>
        ) : null}
      </div>

      <div className="field">
        <label className="field-label" htmlFor={id('kind')}>
          Type
        </label>
        <select
          id={id('kind')}
          value={draft.kind}
          onChange={(e) => onChange({ ...draft, kind: e.target.value as QuestDraft['kind'] })}
          disabled={kindLocked}
          aria-invalid={!!errors.kind}
          aria-describedby={kindLocked ? id('kind-hint') : describedBy('kind')}
        >
          {QUEST_KINDS.map((k) => (
            <option key={k} value={k}>
              {QUEST_KIND_LABELS[k]}
            </option>
          ))}
        </select>
        {kindLocked ? (
          <span id={id('kind-hint')} className="field-hint">
            Fixed: this quest has history.
          </span>
        ) : null}
        {errors.kind ? (
          <span id={id('kind-error')} className="field-error">
            {errors.kind}
          </span>
        ) : null}
      </div>
    </div>
  );
}
