import Link from 'next/link';
import { achievement } from '@/lib/game/achievements';
import { isFinished } from '@/lib/game/skills';
import { EarnedPlaque } from '../achievements/EarnedPlaque';
import { Seal } from '../achievements/Plaque';
import { Back, Book } from '../book/Book';
import type { SkillPageProps } from '../hero/HeroPages';
import { Jerome } from './Jerome';
import { SURVIVAL, WORDS } from './lessons';
import styles from './thai.module.css';
import { Hall, Woodcut } from './Woodcut';

/** The way into Thai: its two paths as pictures, the second locked until the first is finished. */
export function ThaiMenu({ stat, view: { skill, level }, done, earned }: SkillPageProps) {
  return (
    <Book>
      <div className={styles.menu}>
        <header>
          <Back href={`/stats/${stat.key}`}>{stat.name}</Back>
          <h1 aria-label={skill.name}>
            <span className={styles.initial}>{skill.name[0]}</span>
            {skill.name.slice(1)}
          </h1>
          <p>
            Level {level.level}, {(level.xpForNext - level.xpIntoLevel).toLocaleString('en-US')} XP to level {level.level + 1}
          </p>
          {earned ? <EarnedPlaque earned={earned} className={styles.menuWon} /> : null}
        </header>
        {skill.paths.map((path) => {
          const count = (done.get(path.id) ?? []).length;
          const finished = isFinished(path, done.get(path.id) ?? []);
          const first = skill.paths.find((p) => p.id === path.requires);
          const locked = Boolean(first && !isFinished(first, done.get(first.id) ?? []));
          let state = `${count} of ${path.steps.length}`;
          if (finished) state = achievement(path.id).title;
          else if (locked) state = `Locked, finish ${first!.name} first`;
          return (
            <Link key={path.id} href={`/paths/${path.id}`} className={`${styles.card} ${locked ? styles.shutCard : ''}`} aria-label={`${path.name}, ${state}`}>
              <span className={styles.view}>
                {path.id === SURVIVAL ? (
                  <>
                    <Hall warmth={count / WORDS.length} />
                    <span className={styles.tiles}>
                      {WORDS.map((w, i) => (
                        <span key={w.name}>
                          <Woodcut step={i + 1} painted={i < count} />
                        </span>
                      ))}
                    </span>
                  </>
                ) : (
                  <Jerome cut="wide" mini done={count} locked={locked} className={styles.miniJerome} />
                )}
                {locked ? (
                  <svg viewBox="0 0 24 24" className={styles.lock} aria-hidden="true">
                    <path d="M6 10V7a6 6 0 0 1 12 0v3h1.500v12h-15V10zM9 10h6V7a3 3 0 0 0-6 0zM11 15v4h2v-4z" fillRule="evenodd" />
                  </svg>
                ) : null}
              </span>
              {finished ? <Seal id={path.id} className={styles.cardSeal} /> : null}
              <h2>{path.name}</h2>
              <span>{finished ? <strong>{state}</strong> : state}</span>
            </Link>
          );
        })}
      </div>
    </Book>
  );
}
