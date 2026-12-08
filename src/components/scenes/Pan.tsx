'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import styles from './scenes.module.css';

/** On phones a scene is wider than the screen: swipe to look around. It opens on `focus` (0 left, 1 right). */
export function Pan({ focus, label, children }: { focus: number; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollLeft = focus * el.scrollWidth - el.clientWidth / 2;
  }, [focus]);
  return (
    <div ref={ref} className={styles.pan} role="region" aria-label={label} tabIndex={0}>
      <div className={styles.canvas}>{children}</div>
    </div>
  );
}
