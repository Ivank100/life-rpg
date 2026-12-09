'use client';

import Image from 'next/image';
import type { CSSProperties } from 'react';
import { canUntick, stepsToTick, type SkillPath } from '@/lib/game/skills';
import type { EarnedView } from '@/server/hero';
import { EarnedPlaque } from '../achievements/EarnedPlaque';
import { Back, Book, BookPage } from '../book/Book';
import { useSteps } from '../hero/useSteps';
import styles from './firstAid.module.css';

/** Each step's short name and what it asks, in step order. Pictures are public/first-aid/<step>.svg. */
const ENTRIES = [
  ['Emergency numbers', 'Know them by heart: 1669 for the ambulance'],
  ['Recovery position', 'Roll a friend onto their side, airway open'],
  ['Pressure bandage', 'Wrap one that stays on'],
  ['Splint and sling', 'An arm, with things from around the house'],
  ['Choking', 'The positions, never real thrusts'],
  ['CPR', 'Two minutes on a manikin, right rhythm and depth'],
  ['Certified course', 'Pass a real first aid course'],
] as const;

/**
 * First aid as an illuminated herbal. The left page paints the step being learned in an
 * arched miniature, with its button; the right page is the register of every step, inked
 * in once learned and only pencilled before. Tapping an entry ticks up to it or takes it back.
 */
export function FirstAidPage({ path, done, earned, back }: { path: SkillPath; done: readonly number[]; earned?: EarnedView; back: { href: string; name: string } }) {
  const { pending, tick, untick } = useSteps(path.id);
  const nextIndex = path.steps.findIndex((_, i) => !done.includes(i + 1));
  const next = path.steps[nextIndex];
  const entry = (i: number) => ENTRIES[i] ?? [path.steps[i].goal, ''];

  return (
    <Book>
      <BookPage>
        <Back href={back.href}>{back.name}</Back>
        <header className={styles.head}>
          <h1 aria-label={path.name}>
            {/* The illuminated initial runs down beside the title and the count, like a two-line drop cap */}
            <span className={styles.initial}>{path.name[0]}</span>
            {path.name.slice(1)}
          </h1>
          <p>
            {done.length} of {path.steps.length} learned
          </p>
        </header>
        {next ? (
          <section className={styles.now} aria-label="Learning now">
            <div className={styles.arch}>
              <Image src={`/first-aid/${nextIndex + 1}-sketch.svg`} alt="" width={544} height={544} loading="eager" unoptimized />
            </div>
            <div className={styles.words}>
              <h2>{entry(nextIndex)[0]}</h2>
              <p>{entry(nextIndex)[1]}</p>
              <button type="button" className="btn" disabled={pending} onClick={() => tick(nextIndex + 1)}>
                I learned it
              </button>
              <p className={styles.xp}>
                {next.difficulty}, {next.xp.toLocaleString('en-US')} XP
              </p>
            </div>
          </section>
        ) : null}
        {earned ? <EarnedPlaque earned={earned} look="medal" className={styles.earned} /> : null}
      </BookPage>
      <BookPage>
        <ol className={styles.register} aria-label="Steps" style={{ '--steps': path.steps.length } as CSSProperties}>
          {path.steps.map((s, i) => {
            const step = i + 1;
            const learned = done.includes(step);
            const allowed = learned ? canUntick(path, done, [step]) : stepsToTick(path, done, step).length > 0;
            const [name, about] = entry(i);
            return (
              <li key={step}>
                <button
                  type="button"
                  className={`${styles.entry} ${learned ? styles.learned : ''} ${i === nextIndex ? styles.current : ''}`}
                  aria-pressed={learned}
                  aria-label={`${name}, ${s.xp} XP`}
                  disabled={pending || !allowed}
                  onClick={() => (learned ? untick([step]) : tick(step))}
                >
                  <Image src={`/first-aid/${step}${learned ? '' : '-sketch'}.svg`} alt="" width={544} height={544} loading="eager" unoptimized />
                  <span className={styles.name}>{name}</span>
                  <span className={styles.about}>{about}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </BookPage>
    </Book>
  );
}
