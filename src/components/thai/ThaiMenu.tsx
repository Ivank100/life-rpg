import { isFinished } from '@/lib/game/skills';
import { Back, Book } from '../book/Book';
import type { SkillPageProps } from '../hero/HeroPages';
import styles from './menu.module.css';
import { PathWall } from './PathWall';
import lesson from './thai.module.css';

/** The way into Thai: its two paths as framed pictures, one hung in the library, one in Saint Jerome's study. */
export function ThaiMenu({ stat, view: { skill, level }, done }: SkillPageProps) {
  return (
    <Book shape="walls">
      <div className={styles.menu}>
        <header>
          <Back href={`/stats/${stat.key}`}>{stat.name}</Back>
          <h1 aria-label={skill.name}>
            <span className={lesson.initial}>{skill.name[0]}</span>
            {skill.name.slice(1)}
          </h1>
          <p>
            Level {level.level}, {(level.xpForNext - level.xpIntoLevel).toLocaleString('en-US')} XP to level {level.level + 1}
          </p>
        </header>
        {skill.paths.map((path) => {
          const count = (done.get(path.id) ?? []).length;
          const first = skill.paths.find((p) => p.id === path.requires);
          const lockedBy = first && !isFinished(first, done.get(first.id) ?? []) ? first.name : null;
          // A new key after each step, so the big picture moves on to the next one
          return <PathWall key={`${path.id}-${count}`} id={path.id} name={path.name} count={count} lockedBy={lockedBy} />;
        })}
      </div>
    </Book>
  );
}
