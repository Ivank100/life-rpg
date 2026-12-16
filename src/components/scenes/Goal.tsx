'use client';

import Link from 'next/link';
import { useSteps } from '../hero/useSteps';
import type { SkillPath } from '@/lib/game/skills';
import styles from './scenes.module.css';
import { wording } from './wording';

/** A path's next feat, with its button. */
export function Goal({ path, step, wait, list = false }: { path: SkillPath; step: number; /** See useSteps. */ wait?: number; /** Adds a link to the path's full list. */ list?: boolean }) {
  const { pending, tick } = useSteps(path.id, wait);
  const { title, detail, button } = wording(path, step);
  const { difficulty, xp } = path.steps[step - 1];
  return (
    <section className={styles.goal} aria-label="Next step">
      <h2>{title}</h2>
      <p>
        {detail}
        {list && (
          <>
            {' '}
            <Link href={`/paths/${path.id}`} className={styles.toList}>
              All steps<span aria-hidden="true"> ›</span>
            </Link>
          </>
        )}
      </p>
      <div className={styles.claim}>
        <button type="button" disabled={pending} onClick={() => tick(step)}>
          {button}
        </button>
        <span>
          {difficulty}, {xp.toLocaleString('en-US')} XP
        </span>
      </div>
    </section>
  );
}
