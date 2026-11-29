import type { AttributeView } from '@/lib/game/sheet';
import { STAT_BY_KEY } from '@/lib/game/stats';
import { StatIcon } from '../StatIcon';
import { statStyle } from '../statStyle';
import { XpBar } from '../XpBar';
import styles from './PillarHeader.module.css';

/** The top of a pillar's page: its sign, name, level and what it's about. */
export function PillarHeader({ attribute: a }: { attribute: AttributeView }) {
  const meta = STAT_BY_KEY[a.key];
  return (
    <header className={styles.header} style={statStyle(a.key)}>
      <div className={styles.titleRow}>
        <span className={styles.roundel}>
          <StatIcon stat={a.key} />
        </span>
        <div>
          <h1 className={styles.name}>{meta.name}</h1>
          <p className={styles.level}>
            Level <span className="num">{a.level}</span> <span className={styles.abbr}>{meta.abbr}</span>
          </p>
        </div>
      </div>
      <div>
        <XpBar value={a.xpIntoLevel} max={a.xpForNext} label={`${meta.name} XP toward level ${a.level + 1}`} />
        <p className={styles.xpLine}>
          <span className="num">{a.xpIntoLevel}</span> of <span className="num">{a.xpForNext}</span> XP toward level {a.level + 1}
        </p>
      </div>
      <p className={styles.description}>{meta.description}</p>
      {a.catchUp || a.rustyDays !== null ? (
        <ul className={styles.effects}>
          {a.catchUp ? (
            <li className={styles.blessed}>Catch-up: this pillar is 2+ levels behind your best, so it earns half as much XP again.</li>
          ) : null}
          {a.rustyDays !== null ? <li className={styles.cursed}>Rusty: {a.rustyDays} days without XP.</li> : null}
        </ul>
      ) : null}
    </header>
  );
}
