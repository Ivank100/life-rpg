import Link from 'next/link';
import type { ReactNode } from 'react';
import type { SkillPath } from '@/lib/game/skills';
import type { EarnedView } from '@/server/hero';
import { Book } from '../book/Book';
import { Flight, FlyTo } from './Flight';
import { NightSky } from './NightSky';
import styles from './scenes.module.css';
import { StarsScene } from './StarsScene';
import { SunScene } from './SunScene';

interface NavigationPageProps {
  paths: readonly SkillPath[];
  done: ReadonlyMap<string, readonly number[]>;
  pathsEarned?: ReadonlyMap<string, EarnedView>;
  /** Way back, title and level. */
  head: ReactNode;
  goal: ReactNode;
}

/** Navigation's night sky. Tapping the stars or the sun flies up to it; the map still opens its plain list. */
export function NavigationPage({ paths, done, pathsEarned, head, goal }: NavigationPageProps) {
  const ticked = (id: string) => done.get(id) ?? [];
  const sky = { stars: ticked('navigation-stars').length, sun: ticked('navigation-sun').length, map: ticked('navigation-map').length };
  const closeUp = (id: string) => ({ path: paths.find((p) => p.id === id)!, done: ticked(id), earned: pathsEarned?.get(id) });
  const whole = (
    <div className={`${styles.night} ${styles.skyPage}`}>
      <header className={styles.nightHead}>{head}</header>
      <div className={styles.canvas}>
        <div className={styles.skyBox}>
          {/* CSS shows the one that suits the screen */}
          <NightSky {...sky} />
          <NightSky {...sky} tall />
          <FlyTo look="stars" hidden className={styles.starSpot} />
          <FlyTo look="sun" hidden className={styles.sunSpot} />
          {paths.map((p) => {
            const look = p.id.replace('navigation-', '');
            const className = `${styles.pathLink} ${styles[look]}`;
            const text = (
              <>
                {p.name}, {ticked(p.id).length} of {p.steps.length}
                <span aria-hidden="true"> ›</span>
              </>
            );
            return look === 'map' ? (
              <Link key={p.id} href={`/paths/${p.id}`} className={className}>
                {text}
              </Link>
            ) : (
              <FlyTo key={p.id} look={look} className={className}>
                {text}
              </FlyTo>
            );
          })}
        </div>
      </div>
      {goal}
    </div>
  );
  return (
    <Book shape="night">
      <Flight sky={whole} closeUps={{ stars: <StarsScene {...closeUp('navigation-stars')} />, sun: <SunScene {...closeUp('navigation-sun')} /> }} />
    </Book>
  );
}
