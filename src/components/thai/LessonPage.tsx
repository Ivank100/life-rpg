'use client';

import Link from 'next/link';
import { useRef, type ReactNode } from 'react';
import { achievement } from '@/lib/game/achievements';
import { canUntick, type SkillPath } from '@/lib/game/skills';
import type { LevelInfo } from '@/lib/game/xp';
import { Seal } from '../achievements/Plaque';
import { Back, Book, InkBar, levelFraction } from '../book/Book';
import { trirong } from './font';
import styles from './thai.module.css';

export interface LessonProps {
  path: SkillPath;
  done: readonly number[];
  /** The whole skill's level. */
  level: LevelInfo;
  /** The skill's other path, and whether it's finished. */
  other: { id: string; name: string; finished: boolean };
  /** The other path has to be finished first. */
  locked: boolean;
}

interface LessonPageProps extends LessonProps {
  /** The next step's short name and what it asks. */
  next: { name: string; about: string } | null;
  pending: boolean;
  onTick: () => void;
  onUndo: () => void;
  /** Drawn over the page, like an opened picture. The page behind can't be used meanwhile. */
  over?: ReactNode;
  children: ReactNode;
}

/** After the last step the button turns into a link in the same place: a double tap shouldn't follow it. */
const DOUBLE_TAP = 1500;

/**
 * Both Thai paths: the pictures over a strip with the level and the next step. On phones the title goes on
 * top and the strip becomes a bar at the bottom with one wide button (the owner's pick, 15 Dec).
 */
export function LessonPage({ path, done, level, other, locked, next, pending, onTick, onUndo, over, children }: LessonPageProps) {
  const ticked = useRef(0);
  const total = path.steps.length;
  const step = path.steps[done.length];
  const grand = !step && other.finished;
  const won = grand ? 'thai' : path.id;
  const onward = locked || !other.finished ? { href: `/paths/${other.id}`, text: `${locked ? 'Go to' : 'Start'} ${other.name}` } : { href: '/skills/thai', text: 'Back to Thai' };

  let label = 'Next';
  if (!done.length) label = 'First step';
  else if (done.length === total - 1) label = 'Last step';

  return (
    <Book shape="wide">
      <div className={`${styles.lesson} ${trirong.variable}`} inert={Boolean(over)}>
        <div className={styles.stage}>{children}</div>
        {/* With no next step the achievement takes the middle, and the level moves into the line under the title */}
        <div className={`${styles.strip} ${step && !locked ? '' : styles.calm}`}>
          <header>
            <Back href="/skills/thai">Thai</Back>
            <h1 aria-label={path.name}>
              <span className={styles.initial}>{path.name[0]}</span>
              {path.name.slice(1)}
            </h1>
            <p>
              <span>
                {done.length} of {total}
              </span>
              <span className={styles.shortLevel}>, Thai level {level.level}</span>
            </p>
          </header>
          <div className={styles.level}>
            <p>Thai, level {level.level}</p>
            <p>
              {(level.xpForNext - level.xpIntoLevel).toLocaleString('en-US')} XP to level {level.level + 1}
            </p>
            <InkBar value={levelFraction(level)} />
          </div>
          <div className={`${styles.act} ${step ? '' : styles.won}`}>
            {locked ? (
              <section className={styles.goal} aria-label="Next step">
                <p>Locked</p>
                <h2>Finish {other.name} first</h2>
              </section>
            ) : step && next ? (
              <section className={styles.goal} aria-label="Next step">
                <p>
                  {label}
                  <span className={styles.wideOnly}>: {next.about}</span>
                </p>
                <h2>{next.name}</h2>
                <p className={styles.wideOnly}>
                  {step.difficulty}, {step.xp.toLocaleString('en-US')} XP
                </p>
              </section>
            ) : (
              <section className={styles.goal} aria-label="Achievement">
                <Seal id={won} className={styles.medal} />
                <p>{grand ? 'Skill mastered' : 'Achievement earned'}</p>
                <h2>{achievement(won).title}</h2>
              </section>
            )}
            {done.length ? (
              <button type="button" className={styles.undo} aria-label="Undo last step" disabled={pending || !canUntick(path, done, [done.length])} onClick={onUndo}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" />
                </svg>
                <span>undo last</span>
              </button>
            ) : null}
            {step && !locked ? (
              <button
                type="button"
                className={styles.claim}
                disabled={pending}
                onClick={() => {
                  ticked.current = Date.now();
                  onTick();
                }}
              >
                I did it <small>+{step.xp.toLocaleString('en-US')} XP</small>
              </button>
            ) : (
              <Link
                href={onward.href}
                className={styles.claim}
                onClick={(e) => {
                  if (Date.now() - ticked.current < DOUBLE_TAP) e.preventDefault();
                }}
              >
                {onward.text}
              </Link>
            )}
          </div>
        </div>
      </div>
      {over}
    </Book>
  );
}
