import Link from 'next/link';
import { ACHIEVEMENT_IDS } from '@/lib/game/achievements';
import { lookArt, type HeroLook } from '@/lib/game/look';
import type { HeroView } from '@/lib/game/skills';
import { hero as drawHero, heroView } from '@/lib/heroArt';
import { Seal } from '../achievements/Plaque';
import { NextLevel } from '../book/Book';
import styles from './HeroScene.module.css';

/** The hero before Prague, as in character creation, with a card for their name, level and achievements. The hero opens their own page. */
export function HeroScene({ name, look, hero, earned }: { name: string; look: HeroLook; hero: HeroView; earned: readonly string[] }) {
  return (
    <section className={styles.scene} aria-label="Hero">
      <div className={styles.prague} />
      <div className={styles.shade} />
      <Link href="/hero" className={styles.hero} aria-label="See or change your hero" title="See or change your hero">
        {/* Our own drawing: lookArt only hands it colours and numbers from fixed lists */}
        <svg viewBox={heroView('story').join(' ')} aria-hidden="true" dangerouslySetInnerHTML={{ __html: drawHero(lookArt(look)) }} />
      </Link>
      <div className={styles.card}>
        <LevelShield level={hero.level.level} />
        <h1 className={name.length > 11 ? styles.long : ''}>{name}</h1>
        <p className={styles.rank}>{hero.heroClass}</p>
        <NextLevel level={hero.level} />
        <AchievementsLink earned={earned} />
      </div>
    </section>
  );
}

function LevelShield({ level }: { level: number }) {
  const digits = String(level).length;
  return (
    <p className={`${styles.shield} ${digits === 1 ? '' : digits === 2 ? styles.twoDigits : styles.threeDigits}`}>
      <svg viewBox="0 0 100 118" aria-hidden="true">
        <path d="M6 6Q50 14 94 6V56Q92 92 50 113Q8 92 6 56Z" fill="#7b2a22" stroke="#2b1a10" strokeWidth="5" strokeLinejoin="round" />
        <path d="M13 14Q50 21 87 14V56Q85 87 50 105Q15 87 13 56Z" fill="none" stroke="#c39a45" strokeWidth="2.5" />
      </svg>
      <b>
        <span className="sr-only">Level </span>
        {level}
      </b>
    </p>
  );
}

/** The way to the achievements: the three newest, or the first three in grey before there are any. */
function AchievementsLink({ earned }: { earned: readonly string[] }) {
  const shown = (earned.length ? earned : ACHIEVEMENT_IDS).slice(0, 3);
  return (
    <Link href="/achievements" className={styles.achievements}>
      <span className={`${styles.newest} ${earned.length ? '' : styles.noneYet}`}>
        {shown.map((id) => (
          <Seal key={id} id={id} />
        ))}
      </span>
      <strong>Achievements</strong>{' '}
      <span>
        {earned.length} of {ACHIEVEMENT_IDS.length}
      </span>
    </Link>
  );
}
