'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, type ReactNode } from 'react';
import styles from './flight.module.css';

const HOME = '/skills/navigation';

// Whether the close-up was flown to from the sky, so the sky is one step back in the browser's history.
let flewIn = false;

/** Flies from the sky to a close-up. The address changes (so Back works) but nothing loads: both are already on the page. */
export function FlyTo({ look, className, children, hidden = false }: { look: string; className?: string; children?: ReactNode; /** A bigger target for a link that's already there in words. */ hidden?: boolean }) {
  const href = `${HOME}?look=${look}`;
  return (
    <Link
      href={href}
      className={className}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      onNavigate={(e) => {
        e.preventDefault();
        flewIn = true;
        window.history.pushState(null, '', href);
      }}
    >
      {children}
    </Link>
  );
}

/** Flies back out to the whole sky. */
export function FlyBack({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <Link
      href={HOME}
      className={className}
      onNavigate={(e) => {
        e.preventDefault();
        if (flewIn) window.history.back();
        else window.history.replaceState(null, '', HOME);
        flewIn = false;
      }}
    >
      <span aria-hidden="true">‹ </span>
      {children}
    </Link>
  );
}

/** The whole sky with a close-up behind it: `?look=sun` zooms into the sun. */
export function Flight({ sky, sun }: { sky: ReactNode; sun: ReactNode }) {
  const close = useSearchParams().get('look') === 'sun';
  const far = useRef<HTMLDivElement>(null);
  const near = useRef<HTMLDivElement>(null);
  const was = useRef(close);

  // Keyboard and screen reader users travel along.
  useEffect(() => {
    if (was.current === close) return;
    was.current = close;
    (close ? near : far).current?.focus({ preventScroll: true });
  }, [close]);

  return (
    <div className={`${styles.stage} ${close ? styles.close : ''}`}>
      <div ref={far} className={styles.far} inert={close} tabIndex={-1}>
        {sky}
      </div>
      <div ref={near} className={styles.near} inert={!close} tabIndex={-1}>
        {sun}
      </div>
    </div>
  );
}
