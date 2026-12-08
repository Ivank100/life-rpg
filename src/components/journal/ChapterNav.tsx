import Link from 'next/link';
import { STATS, type StatKey } from '@/lib/game/stats';
import { statStyle } from '../statStyle';
import styles from './ChapterNav.module.css';

export type Chapter = 'today' | 'pillars' | 'history' | StatKey;

/**
 * The old pillar pages' chapters (the new pages have no menu). On wide screens: a
 * running header across the top of the open book. The left page carries Today,
 * Pillars, the way back to the new Hero page, and History; the right page the
 * seven pillars by their abbreviation (STR, INT, ...), each in its pigment.
 * On phones: the left page's links as a bar at the bottom.
 */
export function ChapterNav({ chapter }: { chapter: Chapter }) {
  const isPillar = chapter !== 'today' && chapter !== 'history';
  const current = (match: boolean) => (match ? ('page' as const) : undefined);

  return (
    <nav aria-label="Chapters" className={styles.nav}>
      <div className={styles.head}>
        <ul className={styles.verso}>
          <li>
            <Link href="/old" className={styles.chapter} aria-current={current(chapter === 'today')}>
              Today
            </Link>
          </li>
          <li>
            <Link
              href="/pillars"
              className={`${styles.chapter} ${isPillar && chapter !== 'pillars' ? styles.inSection : ''}`}
              aria-current={current(chapter === 'pillars')}
            >
              Pillars
            </Link>
          </li>
          <li>
            <Link href="/" className={styles.chapter}>
              Hero
            </Link>
          </li>
          <li>
            <Link href="/history" className={styles.chapter} aria-current={current(chapter === 'history')}>
              History
            </Link>
          </li>
        </ul>
        <ul className={styles.recto}>
          {STATS.map((s) => (
            <li key={s.key}>
              <Link
                href={`/pillars/${s.key}`}
                className={styles.pillar}
                style={statStyle(s.key)}
                title={s.name}
                aria-label={`${s.name} (${s.abbr})`}
                aria-current={current(chapter === s.key)}
              >
                {s.abbr}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <ul className={styles.bar}>
        <li>
          <Link href="/old" className={styles.barLink} aria-current={current(chapter === 'today')}>
            <TodayIcon />
            Today
          </Link>
        </li>
        <li>
          <Link href="/pillars" className={styles.barLink} aria-current={current(isPillar)}>
            <PillarsIcon />
            Pillars
          </Link>
        </li>
        <li>
          <Link href="/" className={styles.barLink}>
            <HeroIcon />
            Hero
          </Link>
        </li>
        <li>
          <Link href="/history" className={styles.barLink} aria-current={current(chapter === 'history')}>
            <HistoryIcon />
            History
          </Link>
        </li>
      </ul>
    </nav>
  );
}

const iconProps = {
  viewBox: '0 0 24 24',
  'aria-hidden': true,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

function TodayIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" />
    </svg>
  );
}

function PillarsIcon() {
  return (
    <svg {...iconProps}>
      <path d="M3 20h18M4 6h16M12 3l8 3H4z" />
      <path d="M6.5 8v10M10.5 8v10M14.5 8v10M18.5 8v10" />
    </svg>
  );
}

function HeroIcon() {
  return (
    <svg {...iconProps}>
      <path d="M5 4h14v7c0 5-3 8-7 10-4-2-7-5-7-10z" />
    </svg>
  );
}

function HistoryIcon() {
  return (
    <svg {...iconProps}>
      <path d="M7 4h11a2 2 0 0 1 2 2v1H9" />
      <path d="M7 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8" />
      <path d="M9 11h7M9 14h7M9 17h4" />
    </svg>
  );
}
