import Link from 'next/link';
import { isFinished, type SkillPath } from '@/lib/game/skills';
import type { EarnedView } from '@/server/hero';
import { EarnedPlaque } from '../achievements/EarnedPlaque';
import { Back, Book } from '../book/Book';
import type { SkillPageProps } from '../hero/HeroPages';
import { Flight, FlyTo } from './Flight';
import { Goal } from './Goal';
import { NightSky, type SkyProgress } from './NightSky';
import { RUNNING, SWIMMING } from './sceneData';
import styles from './scenes.module.css';
import { RouteMap } from './SkillMaps';
import { SunScene } from './SunScene';

/** Skills with a scene of their own, and the order in which it offers their paths. */
const SCENES: Record<string, readonly string[]> = {
  running: ['running-distance', 'running-speed'],
  swimming: ['swimming-distance', 'swimming-strokes'],
  navigation: ['navigation-stars', 'navigation-sun', 'navigation-map'],
};

export const hasScene = (skillId: string) => skillId in SCENES;

/** A skill drawn as one big scene that fills in as you go. Each path's full list is one tap away. */
export function ScenePage({ stat, view: { skill, level }, done, earned, sunEarned }: SkillPageProps & { /** Navigation's Sun achievement, for its close-up. */ sunEarned?: EarnedView }) {
  const paths = SCENES[skill.id].map((id) => skill.paths.find((p) => p.id === id)!);
  const ticked = (path: SkillPath) => done.get(path.id) ?? [];
  const count = (id: string) => done.get(id)?.length ?? 0;

  const path = paths.find((p) => !isFinished(p, ticked(p)));
  const step = path ? path.steps.findIndex((_, i) => !ticked(path).includes(i + 1)) + 1 : 0;
  // The next feat, or the skill's achievement once they're all done
  const goal = path ? <Goal path={path} step={step} /> : earned ? <EarnedPlaque earned={earned} look={skill.id === 'navigation' ? undefined : 'open'} className={styles.sceneEarned} /> : null;
  const back = <Back href={`/stats/${stat.key}`}>{stat.name}</Back>;
  const levelLine = `Level ${level.level}, ${(level.xpForNext - level.xpIntoLevel).toLocaleString('en-US')} XP to level ${level.level + 1}`;
  const pathLink = (p: SkillPath, className = '') => (
    <Link key={p.id} href={`/paths/${p.id}`} className={`${styles.pathLink} ${className}`}>
      {p.name}, {ticked(p).length} of {p.steps.length}
      <span aria-hidden="true"> ›</span>
    </Link>
  );

  if (skill.id === 'navigation') {
    const sky: SkyProgress = { stars: count('navigation-stars'), sun: count('navigation-sun'), map: count('navigation-map') };
    const places: Record<string, string> = { 'navigation-stars': styles.stars, 'navigation-sun': styles.sun, 'navigation-map': styles.map };
    const sunPath = paths.find((p) => p.id === 'navigation-sun')!;
    const whole = (
        <div className={styles.night}>
          <header className={styles.nightHead}>
            {back}
            <h1>{skill.name}</h1>
            <p>{levelLine}</p>
          </header>
          <div className={styles.canvas}>
            {/* CSS shows the one that suits the screen */}
            <NightSky {...sky} />
            <NightSky {...sky} tall />
            {paths.map((p) => (p === sunPath ? null : pathLink(p, places[p.id])))}
            <FlyTo look="sun" hidden className={styles.sunSpot} />
            <FlyTo look="sun" className={`${styles.pathLink} ${styles.sun}`}>
              Sun, {sky.sun} of {sunPath.steps.length}
              <span aria-hidden="true"> ›</span>
            </FlyTo>
          </div>
          {goal}
        </div>
    );
    return (
      <Book shape="night">
        <Flight sky={whole} sun={<SunScene path={sunPath} done={ticked(sunPath)} earned={sunEarned} />} />
      </Book>
    );
  }

  return (
    <Book shape="map">
      <div className={`${styles.chart} ${earned ? `${styles.won} ${styles.mastered}` : ''}`}>
        <div className={styles.wholeMap}>
          <RouteMap picture={skill.id} stops={skill.id === 'running' ? RUNNING : SWIMMING} done={count(`${skill.id}-distance`)} />
        </div>
        <div className={styles.strip}>
          <header>
            {back}
            <h1>{skill.name}</h1>
            <p>{levelLine}</p>
            <nav aria-label="Paths">{paths.map((p) => pathLink(p))}</nav>
          </header>
          {goal}
        </div>
      </div>
    </Book>
  );
}
