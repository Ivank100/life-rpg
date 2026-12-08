import Link from 'next/link';
import { achievement } from '@/lib/game/achievements';
import { isFinished, type SkillPath } from '@/lib/game/skills';
import { EarnedPlaque } from '../achievements/EarnedPlaque';
import { Seal } from '../achievements/Plaque';
import { Back, Book } from '../book/Book';
import type { SkillPageProps } from '../hero/HeroPages';
import styles from './scenes.module.css';

/** Each branch has its own map (public/maps/geography): a base, then a layer per finished step. */
const MAPS: Record<string, { file: string; layers: number; showsNext: boolean }> = {
  'geography-countries': { file: 'countries', layers: 9, showsNext: true },
  'geography-capitals': { file: 'capitals', layers: 6, showsNext: true },
  'geography-land': { file: 'land', layers: 6, showsNext: false },
};

export function GeographyMap({ path, done }: { path: SkillPath; done: readonly number[] }) {
  const { file, layers, showsNext } = MAPS[path.id];
  const steps = Array.from({ length: layers }, (_, i) => i + 1);
  const next = steps.find((s) => !done.includes(s));
  const files = [file, ...steps.filter((s) => done.includes(s)).map((s) => `${file}-${s}`), ...(showsNext && next ? [`${file}-${next}-next`] : [])];
  return (
    <svg viewBox="28 28 1136 560" role="img" aria-label={`Old world map: ${path.name}, ${done.length} of ${path.steps.length} done`}>
      {files.map((f) => (
        <image key={f} href={`/maps/geography/${f}.svg`} x="28" y="28" width="1136" height="560" />
      ))}
    </svg>
  );
}

/** The way into Geography: three maps, one per branch. */
export function GeographyMenu({ stat, view: { skill, level }, done, earned }: SkillPageProps) {
  return (
    <Book>
      <div className={styles.atlas}>
        <header>
          <Back href={`/stats/${stat.key}`}>{stat.name}</Back>
          <h1>{skill.name}</h1>
          <p>
            Level {level.level}, {(level.xpForNext - level.xpIntoLevel).toLocaleString('en-US')} XP to level {level.level + 1}
          </p>
          {earned ? <EarnedPlaque earned={earned} className={styles.atlasEarned} /> : null}
        </header>
        {skill.paths.map((path) => {
          const ticked = done.get(path.id) ?? [];
          return (
            <Link key={path.id} href={`/paths/${path.id}`} className={styles.atlasLink} aria-label={`${path.name}, ${ticked.length} of ${path.steps.length}`}>
              <GeographyMap path={path} done={ticked} />
              {isFinished(path, ticked) ? <Seal id={path.id} className={styles.mapSeal} /> : null}
              <span className={styles.atlasName}>{path.name}</span>
              <span>{isFinished(path, ticked) ? achievement(path.id).title : `${ticked.length} of ${path.steps.length}`}</span>
            </Link>
          );
        })}
      </div>
    </Book>
  );
}
