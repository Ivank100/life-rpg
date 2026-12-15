'use client';

import { useState } from 'react';
import { useSteps } from '../hero/useSteps';
import { Jerome } from './Jerome';
import styles from './jerome.module.css';
import { LessonPage, type LessonProps } from './LessonPage';
import { SIGNS } from './lessons';

const CUTS = ['wide', 'half', 'tall'] as const;
const lowerFirst = (text: string) => text[0].toLowerCase() + text.slice(1);

/**
 * Reading and writing: Saint Jerome in his study, coloured in along a red route from step to step.
 * Pointing at or tapping a step says what it asks.
 */
export function ScriptPage(props: LessonProps) {
  const { path, locked } = props;
  const done = props.done.length;
  const { pending, tick, untick } = useSteps(path.id);
  const [pointed, setPointed] = useState<number | null>(null);
  const step = path.steps[done];
  const about = pointed ? path.steps[pointed - 1] : null;

  let when = 'still to come';
  if (pointed && pointed <= done) when = 'done';
  else if (pointed === done + 1 && !locked) when = 'next';

  return (
    <LessonPage {...props} fits next={step ? { name: SIGNS[done].name, about: lowerFirst(step.goal) } : null} pending={pending} onTick={() => tick(done + 1)} onUndo={() => untick([done])}>
      <div className={styles.scene} role="img" aria-label={`Saint Jerome in his study, ${done} of ${path.steps.length} steps painted`}>
        {CUTS.map((cut) => (
          <Jerome key={cut} cut={cut} done={done} locked={locked} className={styles[cut]} onPoint={setPointed} />
        ))}
        <p className={styles.credit}>Saint Jerome in his study, Antonello da Messina, c. 1475</p>
      </div>
      {about && pointed ? (
        <div className={styles.tip}>
          <strong>{SIGNS[pointed - 1].name}</strong>
          {pointed <= done ? <span lang="th">{SIGNS[pointed - 1].thai}</span> : null}
          <span>{about.goal}</span>
          <em>
            {about.difficulty}, {about.xp} XP, {when}
          </em>
        </div>
      ) : null}
      <ol className="sr-only" aria-label="Steps">
        {path.steps.map((s, i) => (
          <li key={s.goal}>
            {s.goal}, {i < done ? 'done' : 'not done yet'}
          </li>
        ))}
      </ol>
    </LessonPage>
  );
}
