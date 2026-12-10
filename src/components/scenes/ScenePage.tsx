import Link from 'next/link';
import { isFinished, type SkillPath } from '@/lib/game/skills';
import type { EarnedView } from '@/server/hero';
import { EarnedPlaque } from '../achievements/EarnedPlaque';
import { Back, Book, InkBar, levelFraction } from '../book/Book';
import type { SkillPageProps } from '../hero/HeroPages';
import { Goal } from './Goal';
import { NavigationPage } from './NavigationPage';
import { RUNNING } from './sceneData';
import styles from './scenes.module.css';
import { RunningRoad } from './RunningRoad';
import { SwimmingRiver } from './SwimmingRiver';

/** Skills with a scene of their own, and the order in which it offers their paths. */
const SCENES: Record<string, readonly string[]> = {
  running: ['running-distance', 'running-speed'],
  swimming: ['swimming-distance', 'swimming-strokes'],
  navigation: ['navigation-stars', 'navigation-sun', 'navigation-map'],
};

export const hasScene = (skillId: string) => skillId in SCENES;

/** A skill drawn as one big scene that fills in as you go. Each path's full list is one tap away. */
export function ScenePage({ stat, view: { skill, level }, done, earned, pathsEarned }: SkillPageProps & { /** Achievements by path, for Navigation's close-ups. */ pathsEarned?: ReadonlyMap<string, EarnedView> }) {
  const paths = SCENES[skill.id].map((id) => skill.paths.find((p) => p.id === id)!);
  const ticked = (path: SkillPath) => done.get(path.id) ?? [];

  const path = paths.find((p) => !isFinished(p, ticked(p)));
  const step = path ? path.steps.findIndex((_, i) => !ticked(path).includes(i + 1)) + 1 : 0;
  // The next feat, or the skill's achievement once they're all done
  const goal = path ? <Goal path={path} step={step} /> : earned ? <EarnedPlaque earned={earned} look={skill.id === 'navigation' ? undefined : 'open'} className={styles.sceneEarned} /> : null;
  const toGo = `${(level.xpForNext - level.xpIntoLevel).toLocaleString('en-US')} XP to level ${level.level + 1}`;
  const head =
    skill.id === 'running' || skill.id === 'swimming' ? (
      // Running's and Swimming's: a red capital like a manuscript's, and the level with its ink bar (the owner's mix, 10 Dec)
      <>
        <Back href={`/stats/${stat.key}`}>{stat.name}</Back>
        <h1 aria-label={skill.name} className={styles.rubric}>
          <span className={styles.initial}>{skill.name[0]}</span>
          {skill.name.slice(1)}
        </h1>
        <div className={styles.level}>
          <p className={styles.levelName}>Level {level.level}</p>
          <InkBar value={levelFraction(level)} />
          <p>{toGo}</p>
        </div>
      </>
    ) : (
      <>
        <Back href={`/stats/${stat.key}`}>{stat.name}</Back>
        <h1>{skill.name}</h1>
        <p>{`Level ${level.level}, ${toGo}`}</p>
      </>
    );

  if (skill.id === 'navigation') return <NavigationPage paths={paths} done={done} pathsEarned={pathsEarned} head={head} goal={goal} />;

  return (
    <Book shape="map">
      <div className={`${styles.chart} ${styles.fills} ${earned ? `${styles.won} ${styles.mastered}` : ''}`}>
        <div className={styles.wholeMap}>
          {skill.id === 'running' ? (
            <RunningRoad names={RUNNING.map((s) => s.label)} done={ticked(paths[0]).length} />
          ) : (
            <SwimmingRiver names={paths[0].steps.map((s) => s.goal.split(',')[0])} done={ticked(paths[0]).length} />
          )}
        </div>
        <div className={styles.strip}>
          <header>
            {head}
            <nav aria-label="Paths">
              {paths.map((p) => (
                <Link key={p.id} href={`/paths/${p.id}`} className={styles.pathLink}>
                  {p.name}, {ticked(p).length} of {p.steps.length}
                  <span aria-hidden="true"> ›</span>
                </Link>
              ))}
            </nav>
          </header>
          {goal}
        </div>
      </div>
    </Book>
  );
}
