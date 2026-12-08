'use client';

import type { SkillPath } from '@/lib/game/skills';
import type { EarnedView } from '@/server/hero';
import { EarnedPlaque } from '../achievements/EarnedPlaque';
import { Back, Book } from '../book/Book';
import { StepList } from '../hero/StepList';
import { useSteps } from '../hero/useSteps';
import { GeographyMap } from './Geography';
import { Goal } from './Goal';
import styles from './scenes.module.css';

/** One branch of Geography: its map, the next step (then its achievement) and the whole list. */
export function GeographyPath({ path, done, earned }: { path: SkillPath; done: readonly number[]; earned?: EarnedView }) {
  const { pending, tick, untick } = useSteps(path.id);
  const next = path.steps.findIndex((_, i) => !done.includes(i + 1)) + 1;

  return (
    <Book shape="map">
      <div className={`${styles.chart} ${earned ? styles.won : ''}`}>
        <div className={styles.wholeMap}>
          <GeographyMap path={path} done={done} />
        </div>
        <div className={styles.strip}>
          <header>
            <Back href="/skills/geography">Geography</Back>
            <h1>{path.name}</h1>
            <p>
              {done.length} of {path.steps.length} done
            </p>
          </header>
          {next ? <Goal path={path} step={next} /> : null}
          {earned ? <EarnedPlaque earned={earned} look="open" /> : null}
        </div>
        <details className={styles.allSteps}>
          <summary>All {path.steps.length} steps</summary>
          <StepList path={path} done={done} pending={pending} onTick={tick} onUntick={(s) => untick([s])} />
        </details>
      </div>
    </Book>
  );
}
