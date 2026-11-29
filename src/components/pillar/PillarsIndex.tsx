import Link from 'next/link';
import { STAT_BY_KEY } from '@/lib/game/stats';
import type { BackupStatus } from '@/server/backups';
import type { PillarsIndexData } from '@/server/game';
import { AttributeChart } from '../AttributeChart';
import { Journal, JournalPage } from '../journal/Journal';
import { StatIcon } from '../StatIcon';
import { statStyle } from '../statStyle';
import { XpBar } from '../XpBar';
import styles from './PillarsIndex.module.css';

/** All seven pillars at a glance, each leading to its own chapter. */
export function PillarsIndex({ data, backup }: { data: PillarsIndexData; backup: BackupStatus }) {
  const { sheet, activePaths } = data;
  return (
    <Journal chapter="pillars" backup={backup} timeZone={sheet.timeZone} today={sheet.today}>
      <JournalPage side="left">
        <header className={styles.intro}>
          <h1 className={styles.title}>The seven pillars</h1>
          <p className={styles.lede}>
            Every quest feeds the one pillar whose result it serves. Open a pillar to see how far you’ve come and to take up
            one of its paths.
          </p>
        </header>
        <AttributeChart levels={sheet.levels} />
      </JournalPage>
      <JournalPage side="right">
        <ul className={styles.list}>
          {sheet.attributes.map((a) => {
            const paths = activePaths[a.key] ?? 0;
            return (
              <li key={a.key} style={statStyle(a.key)}>
                <Link href={`/pillars/${a.key}`} className={styles.card}>
                  <span className={styles.roundel}>
                    <StatIcon stat={a.key} />
                  </span>
                  <span className={styles.body}>
                    <span className={styles.top}>
                      <span className={styles.name}>{a.name}</span>
                      <span className={styles.level}>
                        level <span className="num">{a.level}</span>
                      </span>
                    </span>
                    <XpBar value={a.xpIntoLevel} max={a.xpForNext} label={`${a.name} XP toward level ${a.level + 1}`} />
                    <span className={styles.meta}>
                      {STAT_BY_KEY[a.key].blurb}. {paths ? `${paths} ${paths === 1 ? 'path' : 'paths'} under way.` : 'No path under way.'}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </JournalPage>
    </Journal>
  );
}
