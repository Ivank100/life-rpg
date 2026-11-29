import { formatLongDay } from '@/lib/game/days';
import type { CharacterSheet } from '@/lib/game/sheet';
import { Attributes } from './Attributes';
import styles from './CharacterSheetView.module.css';
import { Effects } from './Effects';
import { HeroHeader } from './HeroHeader';
import { QuestLog } from './quests/QuestLog';
import { RecentDeeds } from './RecentDeeds';

/**
 * The hero's journal: an open book. The left page is who the hero is, the
 * right page is today. On phones the book closes to one page and the order
 * becomes: name, today's quests, attributes, blessings, deeds.
 */
export function CharacterSheetView({ sheet }: { sheet: CharacterSheet }) {
  return (
    <main className={styles.desk}>
      <div className={styles.book}>
        <div className={styles.pages}>
          <div className={`${styles.page} ${styles.left}`}>
            <HeroHeader sheet={sheet} className={styles.hero} />
            <Attributes sheet={sheet} className={styles.attributes} />
            <Effects effects={sheet.effects} className={styles.effects} />
            <RecentDeeds
              entries={sheet.chronicle}
              timeZone={sheet.timeZone}
              today={sheet.today}
              className={styles.deeds}
            />
          </div>
          <div className={`${styles.page} ${styles.right}`}>
            <QuestLog
              dayTitle={formatLongDay(sheet.today)}
              dailies={sheet.dailies}
              openQuests={sheet.openQuests}
              levels={sheet.levels}
              className={styles.today}
            />
            <span className={styles.ribbon} aria-hidden="true" />
          </div>
        </div>
      </div>
    </main>
  );
}
