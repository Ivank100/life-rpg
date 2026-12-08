import type { StatKey } from '@/lib/game/stats';
import type { BackupStatus } from '@/server/backups';
import { BackupNote } from '../BackupNote';
import { ChapterNav, type Chapter } from './ChapterNav';
import styles from './Journal.module.css';

interface JournalProps {
  /** Which chapter is open, for the running header. */
  chapter: Chapter;
  backup?: BackupStatus;
  timeZone: string;
  today: string;
  /** On phones, let the page run almost to the screen's edges (for pages with a big picture). */
  wide?: boolean;
  children: React.ReactNode;
}

/**
 * The hero's journal: an open book on a walnut desk, with a running header for
 * the chapters (Today, Pillars, History, the seven pillars). Pages go inside as
 * <JournalPage side="left|right">. On phones the book closes to one page
 * and the chapters move to a bar at the bottom of the screen.
 */
export function Journal({ chapter, backup, timeZone, today, wide, children }: JournalProps) {
  return (
    <div className={`${styles.desk} ${wide ? styles.wide : ''}`}>
      <div className={styles.bookWrap}>
        <ChapterNav chapter={chapter} />
        <main className={styles.book}>
          <div className={styles.pages}>{children}</div>
        </main>
      </div>
      {backup ? <BackupNote status={backup} timeZone={timeZone} today={today} className={styles.backupNote} /> : null}
    </div>
  );
}

export function JournalPage({ side, children, ribbon }: { side: 'left' | 'right'; children: React.ReactNode; ribbon?: boolean }) {
  return (
    <div className={`${styles.page} ${side === 'left' ? styles.left : styles.right}`}>
      {children}
      {ribbon ? <span className={styles.ribbon} aria-hidden="true" /> : null}
    </div>
  );
}

export type { Chapter, StatKey };
