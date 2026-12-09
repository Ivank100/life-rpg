import Image from 'next/image';
import { achievement } from '@/lib/game/achievements';
import styles from './Plaque.module.css';

/** Navigation's achievements take the blues of its night sky. */
const theme = (id: string) => (id.startsWith('navigation') ? styles.night : '');

/**
 * The achievement's badge: a picture painted on parchment and pressed into red sealing wax, with a laurel round it
 * for a whole skill. The wax is drawn in the badge itself (Strength's figures, the others' motifs).
 */
export function Seal({ id, className = '' }: { id: string; className?: string }) {
  return (
    <span className={`${styles.seal} ${className}`}>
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

/**
 * An achievement written on a parchment scroll between two rolls, ruled in red ink like a page of a chronicle, its
 * seal pressed on with red ribbon tails (owner's pick, 9 Dec: look C1 of Scroll-Cards.png, after a leather banner).
 */
export function Plaque({ id, xp, date, look }: PlaqueProps) {
  const { title, deed, grand } = achievement(id);
  return (
    <div className={`${styles.plaque} ${theme(id)} ${look ? styles[look] : ''}`}>
      <span className={styles.roll} aria-hidden="true" />
      <span className={styles.roll} aria-hidden="true" />
      <span className={styles.badge}>
        <svg className={styles.tails} viewBox="0 0 40 40" aria-hidden="true">
          <path d="M14 0L6 34L12 30L16 38L22 4ZM26 0L34 34L28 30L24 38L18 4Z" />
        </svg>
        <Seal id={id} />
      </span>
      <div className={styles.text}>
        <p>{grand ? 'Skill mastered' : 'Achievement earned'}</p>
        <h2>{title}</h2>
        <p>{deed}</p>
        {date ? <p className={styles.date}>{date}</p> : null}
      </div>
      <p className={styles.shield}>
        <svg className={styles.flourish} viewBox="0 0 30 10" aria-hidden="true">
          <path d="M1 5Q8 0 15 5T29 5" />
        </svg>
        <svg className={styles.crest} viewBox="0 0 80 92" aria-hidden="true">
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
