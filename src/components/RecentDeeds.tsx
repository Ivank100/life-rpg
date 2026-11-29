import { addDays, toDayKey } from '@/lib/game/days';
import type { DeedEntry } from '@/lib/game/deeds';
import type { ChronicleEntry } from '@/lib/game/sheet';
import { STAT_BY_KEY } from '@/lib/game/stats';
import { PageSection } from './PageSection';
import styles from './RecentDeeds.module.css';
import { statStyle } from './statStyle';

interface RecentDeedsProps {
  entries: readonly ChronicleEntry[];
  timeZone: string;
  today: string;
  title?: string;
  emptyText?: string;
  /** How many to show. */
  limit?: number;
  className?: string;
}

/** "Today, 7:05", "Yesterday" or "21 Nov", in the hero's time zone. */
export function deedTime(at: Date, timeZone: string, today: string): string {
  const day = toDayKey(at, timeZone);
  if (day === today) {
    return `Today, ${new Intl.DateTimeFormat('en-GB', { timeZone, hour: 'numeric', minute: '2-digit' }).format(at)}`;
  }
  if (day === addDays(today, -1)) return 'Yesterday';
  return new Intl.DateTimeFormat('en-GB', { timeZone, day: 'numeric', month: 'short' }).format(at);
}

/** Where a deed came from, in words: a path step, a finished path, or nothing for the hero's own quests. */
export function deedOrigin(d: DeedEntry): string | null {
  if (d.source === 'path-step' && d.pathName) return `${d.pathName}, step ${d.pathStep}`;
  if (d.source === 'path-finish') return 'Path finished';
  return null;
}

/** One line of the record: when, what, where it came from, and the XP. */
export function DeedRow({ deed, timeZone, today }: { deed: ChronicleEntry; timeZone: string; today: string }) {
  const time = (
    <time dateTime={deed.at.toISOString()} className={styles.time}>
      {deedTime(deed.at, timeZone, today)}
    </time>
  );
  if (deed.kind === 'begin') {
    return (
      <li className={styles.entry}>
        {time}
        <span className={styles.text}>A new hero arrives.</span>
      </li>
    );
  }
  const stat = STAT_BY_KEY[deed.stat];
  const origin = deedOrigin(deed);
  return (
    <li className={`${styles.entry} ${deed.forfeited ? styles.forfeited : ''}`} style={statStyle(deed.stat)}>
      {time}
      <span className={styles.text}>
        <span className={styles.title}>{deed.title}</span>
        {origin ? <span className={styles.origin}>{origin}</span> : null}
        {deed.forfeited ? <span className={styles.forfeitNote}>Forfeited when the path was abandoned.</span> : null}
        {deed.levelUp ? (
          <span className={styles.levelUp}>
            {stat.name} reached level {deed.levelUp}.
          </span>
        ) : null}
      </span>
      <span className={`num ${styles.xp}`}>
        {deed.forfeited ? <span className="sr-only">Forfeited: </span> : null}+{deed.xp} <span className={styles.abbr}>{stat.abbr}</span>
      </span>
    </li>
  );
}

/** The latest entries of the record: what the hero has done, newest first. */
export function RecentDeeds({
  entries,
  timeZone,
  today,
  title = 'Recent deeds',
  emptyText = 'Nothing recorded yet. Finished quests are written here.',
  limit = 8,
  className,
}: RecentDeedsProps) {
  const shown = entries.slice(0, limit);
  return (
    <PageSection title={title} className={className}>
      {shown.length === 0 ? (
        <p className="empty">{emptyText}</p>
      ) : (
        <ol className={styles.log}>
          {shown.map((e) => (
            <DeedRow key={e.id} deed={e} timeZone={timeZone} today={today} />
          ))}
        </ol>
      )}
    </PageSection>
  );
}
