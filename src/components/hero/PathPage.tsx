'use client';

import type { HeroStat, SkillPath } from '@/lib/game/skills';
import type { EarnedView } from '@/server/hero';
import { EarnedPlaque } from '../achievements/EarnedPlaque';
import { Back, Book, BookPage } from '../book/Book';
import { StatIcon } from './HeroPages';
import styles from './hero.module.css';
import { StepList } from './StepList';
import { useSteps } from './useSteps';

interface PathPageProps {
  path: SkillPath;
  stat: HeroStat;
  back: { href: string; name: string };
  done: readonly number[];
  /** The path's achievement, once it's finished. */
  earned?: EarnedView;
  /** Name of the path to finish first, while it isn't. */
  lockedBy: string | null;
}

/** One path: its next step with a button, and the whole ladder to tick. */
export function PathPage({ path, stat, back, done, earned, lockedBy }: PathPageProps) {
  const { pending, tick, untick } = useSteps(path.id);
  const nextIndex = path.steps.findIndex((_, i) => !done.includes(i + 1));
  const next = path.steps[nextIndex];

  return (
    <Book>
      <BookPage layout="headed">
        <Back href={back.href}>{back.name}</Back>
        <header className={styles.title}>
          <div className={`${styles.emblem} ${styles.small} ${earned ? styles.phoneOnly : ''}`}>
            <StatIcon stat={stat} />
          </div>
          <h1>{path.name}</h1>
          <p className={styles.rank}>
            {done.length} of {path.steps.length} done
          </p>
          {next ? (
            <section className={styles.goal} aria-label="Next step">
              <h2>{next.goal}</h2>
              <p>
                {next.difficulty}, {next.xp.toLocaleString('en-US')} XP
              </p>
              {lockedBy ? null : (
                <button type="button" className={`btn ${styles.claim}`} disabled={pending} onClick={() => tick(nextIndex + 1)}>
                  I did it
                </button>
              )}
            </section>
          ) : null}
          {earned ? <EarnedPlaque earned={earned} look="medal" className={styles.earned} /> : null}
        </header>
      </BookPage>
      <BookPage layout="center">
        <StepList path={path} done={done} lockedBy={lockedBy} pending={pending} onTick={tick} onUntick={(s) => untick([s])} />
      </BookPage>
    </Book>
  );
}
