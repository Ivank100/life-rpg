import Link from 'next/link';
import type { ReactNode } from 'react';
import { JournalPage } from '../journal/Journal';
import styles from './chess.module.css';
import { Painting, type Picture } from './Painting';
import { Coins, Vine } from './Vine';

export const OFFLINE = 'Couldn’t reach the journal. Check that the app is running, then try again.';

/** On a phone the button sits below the painting: bring it into view to watch the colour. */
export function showPainting() {
  document.getElementById('chess-painting')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

export function paintedText(parts: number, xp: number, levelUp: number | null) {
  return `${parts === 1 ? '1 part' : `${parts} parts`} painted, +${xp.toLocaleString('en-US')} XP${levelUp ? `. Chess level ${levelUp}!` : ''}`;
}

interface PathScreenProps {
  name: string;
  picture: Picture;
  labels: readonly (string | null)[];
  done: number;
  /** Parts painted before the last change, which don't animate. */
  settled: number;
  tag?: { text: string; fraction: number } | null;
  goal: string;
  detail: string;
  /** The bar, button or form under the goal, and the toast. */
  children: ReactNode;
}

/** One Chess path on its own screen: its painting, its goal and its coins. */
export function PathScreen({ name, picture, labels, done, settled, tag, goal, detail, children }: PathScreenProps) {
  return (
    <>
      <JournalPage side="left">
        <div id="chess-painting" className={`${styles.picture} ${picture === 'board' ? styles.square : ''}`}>
          <Painting picture={picture} done={done} settled={settled} />
        </div>
      </JournalPage>
      <JournalPage side="right">
        <header className={styles.header}>
          <Link href="/chess" className={styles.back}>
            <span aria-hidden="true">‹ </span>Chess
          </Link>
          <h1 className={styles.title}>{name}</h1>
        </header>
        <Vine labels={labels} done={done} tag={tag} />
        <section className={styles.goal} aria-labelledby="chess-goal">
          <h2 id="chess-goal" className={styles.goalTitle}>
            {goal}
          </h2>
          <p className={styles.detail}>{detail}</p>
          {children}
        </section>
        <section className={styles.ladder} aria-labelledby="chess-ladder">
          <h2 id="chess-ladder" className={styles.ladderTitle}>
            {done} of {labels.length} painted
          </h2>
          <Coins labels={labels} done={done} />
        </section>
      </JournalPage>
    </>
  );
}
