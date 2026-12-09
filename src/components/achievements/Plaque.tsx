import Image from 'next/image';
import { achievement } from '@/lib/game/achievements';
import { findPath, findSkill } from '@/lib/game/skills';
import styles from './Plaque.module.css';

/** Navigation's achievements take the blues of its night sky. */
const theme = (id: string) => (id.startsWith('navigation') ? styles.night : '');

/** Strength's badges are painted figures doing the feat (a laurel round them for a whole group), not wax seals. */
const painted = (id: string) => (findPath(id) ?? findSkill(id))?.stat.key === 'strength';

/** The achievement's badge pressed into sealing wax, or into gold for a whole skill; Strength's are painted. */
export function Seal({ id, className = '' }: { id: string; className?: string }) {
  const look = painted(id) ? styles.painted : achievement(id).grand ? styles.gold : theme(id);
  return (
    <span className={`${styles.seal} ${look} ${className}`}>
      <Image src={`/achievements/${id}.svg`} alt="" width={512} height={512} loading="eager" unoptimized />
    </span>
  );
}

/**
 * On big screens an achievement can lose its box: `open` lies straight on a
 * leather strip, `medal` is a large seal on the page with its title below.
 */
export type PlaqueLook = 'open' | 'medal';

interface PlaqueProps {
  /** Path or skill id. */
  id: string;
  /** What its steps were worth. */
  xp: number;
  date?: string;
  look?: PlaqueLook;
}

/** World of Warcraft's achievement banner, made of tooled leather, sealing wax and a painted shield. */
export function Plaque({ id, xp, date, look }: PlaqueProps) {
  const { title, deed, grand } = achievement(id);
  return (
    <div className={`${styles.plaque} ${grand ? styles.grand : ''} ${theme(id)} ${look ? styles[look] : ''}`}>
      <Seal id={id} />
      <div className={styles.text}>
        <p>{grand ? 'Skill mastered' : 'Achievement earned'}</p>
        <h2>{title}</h2>
        <p>{deed}</p>
        {date ? <p className={styles.date}>{date}</p> : null}
      </div>
      <p className={styles.shield}>
        <svg viewBox="0 0 80 92" aria-hidden="true">
          <path d="M4 4H76V44Q74 74 40 89Q6 74 4 44Z" className={styles.field} stroke="#c9a24a" strokeWidth="4" strokeLinejoin="round" />
          <path d="M40 4H76V44Q74 74 40 89Z" fill="#000" opacity=".18" />
        </svg>
        <span>
          <b>{xp.toLocaleString('en-US')}</b> XP
        </span>
      </p>
    </div>
  );
}
