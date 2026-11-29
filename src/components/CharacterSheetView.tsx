import { formatLongDay } from '@/lib/game/days';
import type { CharacterSheet } from '@/lib/game/sheet';
import type { BackupStatus } from '@/server/backups';
import { Attributes } from './Attributes';
import styles from './CharacterSheetView.module.css';
import { Effects } from './Effects';
import { HeroHeader } from './HeroHeader';
import { Journal, JournalPage } from './journal/Journal';
import { QuestLog } from './quests/QuestLog';
import { RecentDeeds } from './RecentDeeds';

/**
 * The Today chapter: the left page is who the hero is, the right page is
 * today's quests. On phones the order becomes: name, today's quests,
 * attributes, blessings, deeds.
 */
export function CharacterSheetView({ sheet, backup }: { sheet: CharacterSheet; backup: BackupStatus }) {
  return (
    <Journal chapter="today" backup={backup} timeZone={sheet.timeZone} today={sheet.today}>
      <JournalPage side="left">
        <HeroHeader sheet={sheet} className={styles.hero} />
        <Attributes sheet={sheet} className={styles.attributes} />
        <Effects effects={sheet.effects} className={styles.effects} />
        <RecentDeeds entries={sheet.chronicle} timeZone={sheet.timeZone} today={sheet.today} className={styles.deeds} />
      </JournalPage>
      <JournalPage side="right" ribbon>
        <QuestLog
          dayTitle={formatLongDay(sheet.today)}
          dailies={sheet.dailies}
          openQuests={sheet.openQuests}
          levels={sheet.levels}
          className={styles.today}
        />
      </JournalPage>
    </Journal>
  );
}
