import { STAT_BY_KEY } from '@/lib/game/stats';
import type { CharacterSheet } from '@/lib/game/sheet';
import { AttributeChart } from './AttributeChart';
import styles from './Attributes.module.css';
import { PageSection } from './PageSection';
import { StatIcon } from './StatIcon';
import { statStyle } from './statStyle';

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
          const pct = Math.min(100, (a.xpIntoLevel / a.xpForNext) * 100);
          return (
            <li key={a.key} className={styles.row} style={statStyle(a.key)}>
              <span className={styles.roundel}>
                <StatIcon stat={a.key} />
              </span>
              <div className={styles.body}>
                <div className={styles.top}>
                  <span className={styles.name}>{a.name}</span>
                  <span className={styles.abbr}>{a.abbr}</span>
                  {a.catchUp ? <span className={styles.blessed}>catch-up ×1.5</span> : null}
                  {a.rustyDays !== null ? <span className={styles.cursed}>rusty</span> : null}
                  <span className={styles.level}>
                    <span className={styles.levelWord}>level</span> <span className="num">{a.level}</span>
                  </span>
                </div>
                <div
                  className={styles.bar}
                  role="progressbar"
                  aria-label={`${a.name} XP toward level ${a.level + 1}`}
                  aria-valuemin={0}
                  aria-valuemax={a.xpForNext}
                  aria-valuenow={a.xpIntoLevel}
                >
                  <span style={{ width: `${pct.toFixed(1)}%` }} />
                </div>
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
