import type { CharacterSheet } from '@/lib/game/sheet';
import styles from './HeroHeader.module.css';

/**
 * The top of the left page: the hero's name with an illuminated initial,
 * their class and level, a small ledger of totals, and the main quest
 * written beneath like an epigraph.
 */
export function HeroHeader({ sheet, className }: { sheet: CharacterSheet; className?: string }) {
  const name = sheet.name.trim() || 'Nameless Hero';
  const initial = name.charAt(0).toUpperCase();
  const rest = name.slice(1);

  return (
    <header className={`${styles.hero} ${className ?? ''}`}>
      <div className={styles.titleRow}>
        <span className={styles.initial} aria-hidden="true">
          {initial}
        </span>
        <div className={styles.titles}>
          <h1 className={styles.name}>
            <span className="sr-only">{initial}</span>
            {rest}
          </h1>
          <p className={styles.class}>
            {sheet.heroClass} of level <span className="num">{sheet.level}</span>
          </p>
        </div>
      </div>

      <figure className={styles.epigraph}>
        <blockquote>
          <p>{sheet.mainQuest ? `“${sheet.mainQuest}”` : 'No main quest chosen yet.'}</p>
        </blockquote>
        <figcaption>Your main quest</figcaption>
      </figure>

      <dl className={styles.ledger}>
        <div>
          <dt>Experience</dt>
          <dd className="num">{sheet.totalXp.toLocaleString('en-US')}</dd>
        </div>
        <div>
          <dt>Streak</dt>
          <dd>{sheet.dayStreak ? `${sheet.dayStreak} ${sheet.dayStreak === 1 ? 'day' : 'days'}` : 'Not yet begun'}</dd>
        </div>
      </dl>
    </header>
  );
}
