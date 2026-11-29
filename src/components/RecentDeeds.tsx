import { addDays, toDayKey } from '@/lib/game/days';
import type { ChronicleEntry } from '@/lib/game/sheet';
import { STAT_BY_KEY } from '@/lib/game/stats';
import { PageSection } from './PageSection';
import styles from './RecentDeeds.module.css';
import { statStyle } from './statStyle';

const SHOWN = 8;

interface RecentDeedsProps {
  entries: ChronicleEntry[];
  timeZone: string;
  today: string;
  className?: string;
}

/** "Today, 7:05", "Yesterday" or "21 Nov", in the hero's time zone. */
function when(at: Date, timeZone: string, today: string): string {
  const day = toDayKey(at, timeZone);
  if (day === today) {
    return `Today, ${new Intl.DateTimeFormat('en-GB', { timeZone, hour: 'numeric', minute: '2-digit' }).format(at)}`;
  }
  if (day === addDays(today, -1)) return 'Yesterday';
  return new Intl.DateTimeFormat('en-GB', { timeZone, day: 'numeric', month: 'short' }).format(at);
}

/** The latest entries of the chronicle: what the hero has done, newest first. */
export function RecentDeeds({ entries, timeZone, today, className }: RecentDeedsProps) {
  const shown = entries.slice(0, SHOWN);
  return (
    <PageSection title="Recent deeds" className={className}>
      {shown.length === 0 ? (
        <p className="empty">Nothing recorded yet. Finished quests are written here.</p>
      ) : (
        <ol className={styles.log}>
          {shown.map((e) => {
            const time = (
              <time dateTime={e.at.toISOString()} className={styles.time}>
                {when(e.at, timeZone, today)}
              </time>
            );
            if (e.kind === 'begin') {
              return (
                <li key={e.id} className={styles.entry}>
                  {time}
                  <span className={styles.text}>A new hero arrives.</span>
                </li>
              );
            }
            const stat = STAT_BY_KEY[e.stat];
            return (
              <li key={e.id} className={styles.entry} style={statStyle(e.stat)}>
                {time}
                <span className={styles.text}>
                  {e.title}
                  {e.levelUp ? (
                    <span className={styles.levelUp}>
                      {stat.name} reached level {e.levelUp}.
                    </span>
                  ) : null}
                </span>
                <span className={`num ${styles.xp}`}>
                  +{e.xp} <span className={styles.abbr}>{stat.abbr}</span>
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </PageSection>
  );
}
