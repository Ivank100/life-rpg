'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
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

/** The whole sky with its close-ups behind it: `?look=sun` zooms into the one called sun. */
export function Flight({ sky, closeUps }: { sky: ReactNode; closeUps: Record<string, ReactNode> }) {
  const param = useSearchParams().get('look');
  const look = param && Object.hasOwn(closeUps, param) ? param : null;
  // On the way back out, the sky still shrinks towards the spot it flew to.
  const [spot, setSpot] = useState(look);
  if (look && look !== spot) setSpot(look);
  const stage = useRef<HTMLDivElement>(null);
  const was = useRef(look);

  // Keyboard and screen reader users travel along.
  useEffect(() => {
    if (was.current === look) return;
    was.current = look;
    stage.current?.querySelector<HTMLElement>(':scope > :not([inert])')?.focus({ preventScroll: true });
  }, [look]);

  return (
    <div ref={stage} className={`${styles.stage} ${look ? styles.close : ''}`} data-spot={spot}>
      <div className={styles.far} inert={look !== null} tabIndex={-1}>
        {sky}
      </div>
      {Object.entries(closeUps).map(([name, scene]) => (
        <div key={name} className={`${styles.near} ${name === look ? styles.open : ''}`} inert={name !== look} tabIndex={-1}>
          {scene}
        </div>
      ))}
    </div>
  );
}
