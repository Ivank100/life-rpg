import { STAT_BY_KEY, type StatKey } from '@/lib/game/stats';
import type { BackupStatus } from '@/server/backups';
import type { PillarPageData } from '@/server/game';
import { Journal, JournalPage } from '../journal/Journal';
import { PageSection } from '../PageSection';
import { RecentDeeds } from '../RecentDeeds';
import { PathsBoard } from './PathsBoard';
import { PillarHeader } from './PillarHeader';
import styles from './PillarView.module.css';

/**
 * A pillar's chapter. Left page: the pillar itself, its recent deeds and
 * finished paths. Right page: its paths under way and the ones to begin.
 */
export function PillarView({ pillar, data, backup }: { pillar: StatKey; data: PillarPageData; backup: BackupStatus }) {
  const { sheet, attribute, paths, deeds } = data;
  const name = STAT_BY_KEY[pillar].name;
  const day = new Intl.DateTimeFormat('en-GB', { timeZone: sheet.timeZone, day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <Journal chapter={pillar} backup={backup} timeZone={sheet.timeZone} today={sheet.today}>
      <JournalPage side="left">
        <PillarHeader attribute={attribute} />
        <RecentDeeds
          entries={deeds}
          timeZone={sheet.timeZone}
          today={sheet.today}
          title={`Recent deeds in ${name}`}
          emptyText={`Nothing done in ${name} yet. Start a path, or add a ${name} quest on the Today page.`}
          limit={10}
          className={styles.deeds}
        />
        <PageSection title="Finished paths" className={styles.finished}>
          {paths.finished.length === 0 ? (
            <p className="empty">None yet. Finish every step of a path and it is recorded here.</p>
          ) : (
            <ul className={styles.finishedList}>
              {paths.finished.map((f) => (
                <li key={f.runId}>
                  <span className={styles.finishedName}>{f.path.name}</span>
                  <span className={styles.finishedMeta}>
                    Finished {day.format(f.endedAt)}, <span className="num">{f.xpEarned}</span> XP
                  </span>
                </li>
              ))}
            </ul>
          )}
        </PageSection>
      </JournalPage>
      <JournalPage side="right" ribbon>
        <PathsBoard pillar={pillar} active={paths.active} available={paths.available} className={styles.paths} />
      </JournalPage>
    </Journal>
  );
}
