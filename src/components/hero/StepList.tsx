'use client';

import type { CSSProperties } from 'react';
import { canUntick, isFinished, stepsToTick, type SkillPath } from '@/lib/game/skills';
import styles from './hero.module.css';

interface StepListProps {
  path: SkillPath;
  done: readonly number[];
  /** Name of the path to finish first, while it isn't. */
  lockedBy?: string | null;
  pending: boolean;
  onTick: (step: number) => void;
  onUntick: (step: number) => void;
}

/** A path's whole ladder, to tick and untick. */
export function StepList({ path, done, lockedBy = null, pending, onTick, onUntick }: StepListProps) {
  const nextIndex = path.steps.findIndex((_, i) => !done.includes(i + 1));
  let hint = path.anyOrder ? 'Any order, with the last one at the end.' : 'Tap the furthest one you’ve done.';
  if (lockedBy) hint = `Finish ${lockedBy} first.`;
  return (
    <div>
      {isFinished(path, done) ? null : <p className={styles.hint}>{hint}</p>}
      <ol className={styles.steps} aria-label="Steps" style={{ '--steps': path.steps.length } as CSSProperties}>
        {path.steps.map((s, i) => {
          const step = i + 1;
          const ticked = done.includes(step);
          const allowed = ticked ? canUntick(path, done, [step]) : !lockedBy && stepsToTick(path, done, step).length > 0;
          return (
            <li key={step}>
              <button
                type="button"
                className={`${styles.step} ${i === nextIndex && !lockedBy ? styles.nextStep : ''}`}
                aria-pressed={ticked}
                disabled={pending || !allowed}
                onClick={() => (ticked ? onUntick(step) : onTick(step))}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 4h16v16H4z" />
                  {ticked ? <path className={styles.tick} d="M6 12l5 6L22 2" /> : null}
                </svg>
                <span>{s.goal}</span>
                <span className={styles.xp}>{s.xp.toLocaleString('en-US')} XP</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
