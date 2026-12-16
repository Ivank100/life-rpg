import Link from 'next/link';
import type { ReactNode } from 'react';
import type { LevelInfo } from '@/lib/game/xp';
import styles from './Book.module.css';

/**
 * The look of every page: an old open book on a dark table, in the spirit of
 * Kingdom Come: Deliverance. Faded parchment, brown ink, dried-blood red. There's no menu
 * bar: you go deeper by tapping and come back with the link at the top.
 * On phones it's a single page, and each page's parts become items of one column.
 */
export function Book({ shape, children }: { /** For a picture that fills the book: the book takes the picture's shape. `walls` only drops the margins on phones. */ shape?: 'night' | 'map' | 'wide' | 'walls'; children: ReactNode }) {
  return (
    <main className={`${styles.book} ${shape ? styles[shape] : ''}`}>
      {/* Makes the bars look drawn by hand */}
      <svg width="0" height="0" className={styles.defs} aria-hidden="true">
        <filter id="rough-ink" x="-5%" y="-20%" width="110%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="3" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="3" />
        </filter>
      </svg>
      {children}
    </main>
  );
}

/** `center` centres the page's content; `headed` centres everything below a first line (the way back). */
export function BookPage({ layout, children }: { /** `picture` fills the page to its edges. */ layout?: 'center' | 'headed' | 'picture'; children: ReactNode }) {
  return <div className={`${styles.page} ${layout ? styles[layout] : ''}`}>{children}</div>;
}

export function Back({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={styles.back}>
      <span aria-hidden="true">‹ </span>
      {children}
    </Link>
  );
}

/** A bar of red ink, 0 to 1. Decoration: the numbers are always written next to it. */
export function InkBar({ value }: { value: number }) {
  return (
    <span className={styles.bar} aria-hidden="true">
      <span style={{ width: `${value * 100}%` }} />
    </span>
  );
}

export const levelFraction = (level: LevelInfo) => level.xpIntoLevel / level.xpForNext;

/**
 * Progress for a page whose title stands on the left: two words at the ends of a bar as wide as its column, so it
 * lines up with the title and the pictures.
 */
export function ProgressLine({ start, end, value }: { start: string; end: string; value: number }) {
  return (
    <div className={styles.progressLine}>
      <p>{start}</p>
      <p>{end}</p>
      <InkBar value={value} />
    </div>
  );
}

/** The level as a ProgressLine. Centred pages use NextLevel. */
export function LevelLine({ level }: { level: LevelInfo }) {
  const toGo = (level.xpForNext - level.xpIntoLevel).toLocaleString('en-US');
  return <ProgressLine start={`Level ${level.level}`} end={`${toGo} XP to level ${level.level + 1}`} value={levelFraction(level)} />;
}

/** The bar to the next level, with the XP still to go. For centred pages. */
export function NextLevel({ level }: { level: LevelInfo }) {
  return (
    <div className={styles.next}>
      <InkBar value={levelFraction(level)} />
      <p>
        {(level.xpForNext - level.xpIntoLevel).toLocaleString('en-US')} XP to level {level.level + 1}
      </p>
    </div>
  );
}
