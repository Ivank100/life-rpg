import Image from 'next/image';
import { achievement } from '@/lib/game/achievements';
import styles from './Plaque.module.css';

interface PlaqueProps {
  /** Path or skill id. */
  id: string;
  /** What its steps were worth. */
  xp: number;
  date?: string;
}

/** World of Warcraft's achievement banner, made of tooled leather, sealing wax (gold for a whole skill) and a painted shield. */
export function Plaque({ id, xp, date }: PlaqueProps) {
  const { title, deed, grand } = achievement(id);
  return (
    <div className={`${styles.plaque} ${grand ? styles.grand : ''}`}>
      <span className={styles.seal}>
        <Image src={`/achievements/${id}.svg`} alt="" width={512} height={512} loading="eager" unoptimized />
      </span>
      <div className={styles.text}>
        <p>{grand ? 'Skill mastered' : 'Achievement earned'}</p>
        <h2>{title}</h2>
        <p>{deed}</p>
        {date ? <p className={styles.date}>{date}</p> : null}
      </div>
      <p className={styles.shield}>
        <svg viewBox="0 0 80 92" aria-hidden="true">
          <path d="M4 4H76V44Q74 74 40 89Q6 74 4 44Z" fill="#6f2216" stroke="#c9a24a" strokeWidth="4" strokeLinejoin="round" />
          <path d="M40 4H76V44Q74 74 40 89Z" fill="#000" opacity=".18" />
        </svg>
        <span>
          <b>{xp.toLocaleString('en-US')}</b> XP
        </span>
      </p>
    </div>
  );
}
