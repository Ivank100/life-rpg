import Link from 'next/link';
import { STAT_BY_KEY } from '@/lib/game/stats';
import type { CharacterSheet } from '@/lib/game/sheet';
import { AttributeChart } from './AttributeChart';
import styles from './Attributes.module.css';
import { PageSection } from './PageSection';
import { StatIcon } from './StatIcon';
import { statStyle } from './statStyle';
import { XpBar } from './XpBar';

export function Attributes({ sheet, className }: { sheet: CharacterSheet; className?: string }) {
  const next = sheet.nextLevelUp;
  return (
    <PageSection
      title="Attributes"
      aside={`${STAT_BY_KEY[next.stat].name} levels up in ${next.xpNeeded} XP`}
      className={className}
    >
      <AttributeChart levels={sheet.levels} />
      <ul className={styles.list}>
        {sheet.attributes.map((a) => {
          return (
            <li key={a.key} className={styles.row} style={statStyle(a.key)}>
              <span className={styles.roundel}>
                <StatIcon stat={a.key} />
              </span>
              <div className={styles.body}>
                <div className={styles.top}>
                  <Link href={`/pillars/${a.key}`} className={styles.name}>
                    {a.name}
                  </Link>
                  <span className={styles.abbr}>{a.abbr}</span>
                  {a.catchUp ? <span className={styles.blessed}>catch-up ×1.5</span> : null}
                  {a.rustyDays !== null ? <span className={styles.cursed}>rusty</span> : null}
                  <span className={styles.level}>
                    <span className={styles.levelWord}>level</span> <span className="num">{a.level}</span>
                  </span>
                </div>
                <XpBar
                  label={`${a.name} XP toward level ${a.level + 1}`}
                  value={a.xpIntoLevel}
                  max={a.xpForNext}
                  className={styles.bar}
                />
                <div className={styles.foot}>
                  <span>{a.blurb}</span>
                  <span className={`num ${styles.xp}`}>
                    {a.xpIntoLevel} of {a.xpForNext} XP
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </PageSection>
  );
}
