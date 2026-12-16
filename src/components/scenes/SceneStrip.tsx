'use client';

import Link from 'next/link';
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import type { SkillPath } from '@/lib/game/skills';
import { Goal } from './Goal';
import styles from './scenes.module.css';

interface StripPath {
  path: SkillPath;
  /** Steps done. */
  count: number;
  /** The next step, or 0 when all are done. */
  next: number;
}

/** Under Running's and Swimming's picture: the heading, and a tab per path that brings up its next step. */
export function SceneStrip({ head, paths }: { /** Way back, title and level. */ head: ReactNode; paths: readonly StripPath[] }) {
  const [tab, setTab] = useState(() => Math.max(0, paths.findIndex((p) => p.next > 0)));
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const { path, next } = paths[tab];

  function move(event: KeyboardEvent) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const to = (tab + (event.key === 'ArrowRight' ? 1 : -1) + paths.length) % paths.length;
    setTab(to);
    tabs.current[to]?.focus();
  }

  return (
    <>
      <header>
        {head}
        <div role="tablist" aria-label="Paths" className={styles.tabs} onKeyDown={move}>
          {paths.map((p, i) => (
            <button
              key={p.path.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${p.path.id}`}
              aria-selected={i === tab}
              aria-controls="next-step"
              tabIndex={i === tab ? 0 : -1}
              onClick={() => setTab(i)}
            >
              {p.path.name}, {p.count} of {p.path.steps.length}
            </button>
          ))}
        </div>
      </header>
      <div role="tabpanel" id="next-step" aria-labelledby={`tab-${path.id}`}>
        {next > 0 ? (
          <Goal key={path.id} path={path} step={next} list />
        ) : (
          <section className={`${styles.goal} ${styles.finished}`} aria-label="Next step">
            <h2>{path.name}: all done</h2>
            <p>
              <Link href={`/paths/${path.id}`} className={styles.toList}>
                All steps<span aria-hidden="true"> ›</span>
              </Link>
            </p>
          </section>
        )}
      </div>
    </>
  );
}
