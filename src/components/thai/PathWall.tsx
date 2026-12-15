'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { lessonFor } from './lessons';
import styles from './menu.module.css';
import { Woodcut } from './Woodcut';

interface PathWallProps {
  id: string;
  name: string;
  /** How many steps are done. */
  count: number;
  /** The path to finish first, if it isn't yet. */
  lockedBy: string | null;
}

/**
 * One Thai path on the menu: its next step as a big framed picture that opens the path, and all its steps small
 * below, coloured in once done. Tapping a small one shows it in the frame.
 */
export function PathWall({ id, name, count, lockedBy }: PathWallProps) {
  const { words, art, backdrop } = lessonFor(id);
  const total = words.length;
  const current = Math.min(count, total - 1);
  const [shown, setShown] = useState(current);
  const strip = useRef<HTMLDivElement>(null);

  // On phones the strip is wider than the screen: keep the picture in the frame in its middle, also after a resize
  useEffect(() => {
    const row = strip.current!;
    const small = row.children[shown] as HTMLElement;
    const watch = new ResizeObserver(() => row.scrollTo({ left: small.offsetLeft - (row.clientWidth - small.offsetWidth) / 2 }));
    watch.observe(row);
    return () => watch.disconnect();
  }, [shown]);

  const step = words[shown].name;
  let line = `${shown + 1}. ${step}`;
  if (shown < count) line += ', done';
  if (shown === current) {
    if (lockedBy) line = `Opens after ${lockedBy}`;
    else line = count === total ? 'All done' : `Next: ${step}`;
  }
  const state = lockedBy ? `Locked, finish ${lockedBy} first` : `${count} of ${total}`;

  return (
    <section className={`${styles.wall} ${styles[backdrop]}`}>
      <Link href={`/paths/${id}`} className={styles.open} aria-label={`${name}, ${state}`}>
        <span className={`${styles.frame} ${lockedBy ? styles.faint : ''}`}>
          {/* In colour when done or next. A fresh picture per step, so the colours don't sweep in. */}
          <Woodcut key={shown} art={art} step={shown + 1} painted={shown <= count} />
        </span>
        <h2>{name}</h2>
        <span className={styles.line}>
          {lockedBy ? (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 10V7a6 6 0 0 1 12 0v3h1.500v12h-15V10zM9 10h6V7a3 3 0 0 0-6 0zM11 15v4h2v-4z" fillRule="evenodd" />
            </svg>
          ) : null}
          {line} ›
        </span>
        {lockedBy ? null : <span className={styles.count}>{state}</span>}
      </Link>
      <div ref={strip} className={styles.strip} role="group" aria-label={`${name}, pictures`}>
        {words.map((w, i) => (
          <button key={w.name} type="button" className={i > count ? styles.later : ''} aria-label={w.name} aria-pressed={i === shown} onClick={() => setShown(i)}>
            <Woodcut art={art} step={i + 1} painted={i < count} />
          </button>
        ))}
      </div>
    </section>
  );
}
