'use client';

import type { ReactNode } from 'react';
import type { SkillPath } from '@/lib/game/skills';
import type { EarnedView } from '@/server/hero';
import { EarnedPlaque } from '../achievements/EarnedPlaque';
import { StepList } from '../hero/StepList';
import { useSteps } from '../hero/useSteps';
import styles from './closeUp.module.css';
import { FlyBack } from './Flight';
import { Goal } from './Goal';
import scenes from './scenes.module.css';

export interface CloseUpProps {
  path: SkillPath;
  done: readonly number[];
  earned?: EarnedView;
}

/** Seconds to watch the last step's picture before the achievement drops in. */
const WATCH = 3;

/** One of Navigation's paths up close: a picture (the children) that fills the book, the list of steps, and the next one. */
export function CloseUp({ path, done, earned, label, className, children }: CloseUpProps & { /** Describes the picture. */ label: string; className: string; children: ReactNode }) {
  const { pending, tick, untick } = useSteps(path.id, WATCH);
  const next = path.steps.findIndex((_, i) => !done.includes(i + 1)) + 1;
  return (
    <div className={`${scenes.night} ${styles.scene} ${className}`} data-height={done.length}>
      <div role="img" aria-label={label} className={styles.picture}>
        {children}
        <div className={styles.frame} />
      </div>
      <header className={`${scenes.nightHead} ${styles.head}`}>
        <FlyBack className={styles.back}>Navigation</FlyBack>
        <h1>{path.name}</h1>
        <details>
          <summary>
            {done.length} of {path.steps.length} done
          </summary>
          <div className={styles.list}>
            <StepList path={path} done={done} pending={pending} onTick={tick} onUntick={(s) => untick([s])} />
          </div>
        </details>
      </header>
      {next ? <Goal path={path} step={next} wait={WATCH} /> : null}
      {earned ? <EarnedPlaque earned={earned} className={scenes.sceneEarned} /> : null}
    </div>
  );
}
