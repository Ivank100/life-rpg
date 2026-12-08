import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { findPath, isFinished, skillHref, type DoneSteps, type HeroStat, type HeroStatMeta, type HeroView, type Skill, type SkillView, type StatView } from '@/lib/game/skills';
import type { LevelInfo } from '@/lib/game/xp';
import { achievement } from '@/lib/game/achievements';
import type { EarnedView, EarnedViews } from '@/server/hero';
import { EarnedPlaque } from '../achievements/EarnedPlaque';
import { Seal } from '../achievements/Plaque';
import { Back, Book, BookPage, InkBar, levelFraction, NextLevel } from '../book/Book';
import styles from './hero.module.css';

export function StatIcon({ stat }: { stat: HeroStat }) {
  return <Image src={`/hero/${stat}.png`} alt="" width={480} height={480} loading="eager" unoptimized />;
}

/** A skill's badge in plain ink, until mastering the skill turns it into a seal. */
function SkillIcon({ id }: { id: string }) {
  return (
    <span className={styles.skillIcon}>
      <Image src={`/achievements/${id}.svg`} alt="" width={512} height={512} loading="eager" unoptimized />
    </span>
  );
}

/** The first page: the hero's level on a knight's shield, and the four stats. */
export function HeroPage({ name, hero }: { name: string; hero: HeroView }) {
  const digits = String(hero.level.level).length;
  return (
    <Book>
      <BookPage layout="center">
        <section className={styles.title} aria-label="Hero">
          <div className={styles.crest}>
            <Image src="/hero/crest.webp" alt="" width={700} height={1052} loading="eager" unoptimized />
            <p className={digits === 1 ? '' : digits === 2 ? styles.twoDigits : styles.threeDigits}>
              <span className="sr-only">Level </span>
              {hero.level.level}
            </p>
          </div>
          <h1>{name}</h1>
          <p className={styles.rank}>{hero.heroClass}</p>
          <NextLevel level={hero.level} />
        </section>
      </BookPage>
      <BookPage layout="center">
        <Rows label="Stats">
          {hero.stats.map(({ stat, level }) => (
            <Row key={stat.key} href={`/stats/${stat.key}`} name={stat.name} bar={levelFraction(level)} icon={<StatIcon stat={stat.key} />}>
              <Level level={level} />
            </Row>
          ))}
        </Rows>
      </BookPage>
    </Book>
  );
}

/** A stat and the skills under it. */
export function StatPage({ view: { stat, level, skills }, earned }: { view: StatView; earned: EarnedViews }) {
  return (
    <Book>
      <Chapter back={{ href: '/', name: 'Hero' }} stat={stat} name={stat.name} level={level} />
      <BookPage layout="center">
        <Rows label="Skills">
          {skills.map(({ skill, level: own }) => (
            <Row key={skill.id} href={skillHref(skill)} name={skill.name} about={skill.about} bar={levelFraction(own)} icon={earned.has(skill.id) ? <Seal id={skill.id} /> : <SkillIcon id={skill.id} />}>
              <Level level={own} />
            </Row>
          ))}
        </Rows>
      </BookPage>
    </Book>
  );
}

/** Strength opens on four Renaissance paintings, one per muscle group. */
export function StrengthPage({ view: { stat, level, skills }, done, earned }: { view: StatView; done: DoneSteps; earned: EarnedViews }) {
  const plates = skills.map(({ skill }) => <PlateLink key={skill.id} skill={skill} done={done} mastered={earned.has(skill.id)} />);
  return (
    <Book>
      <BookPage>
        <header className={styles.plateHead}>
          <Back href="/">Hero</Back>
          <h1>{stat.name}</h1>
        </header>
        <div className={styles.plates}>{plates.slice(0, 2)}</div>
      </BookPage>
      <BookPage>
        <p className={`${styles.plateHead} ${styles.plateLevel}`}>
          Level {level.level}, {(level.xpForNext - level.xpIntoLevel).toLocaleString('en-US')} XP to level {level.level + 1}
        </p>
        <div className={styles.plates}>{plates.slice(2)}</div>
      </BookPage>
    </Book>
  );
}

const stepCount = (skill: Skill, done: DoneSteps) => ({
  count: skill.paths.reduce((sum, p) => sum + (done.get(p.id)?.length ?? 0), 0),
  total: skill.paths.reduce((sum, p) => sum + p.steps.length, 0),
});

function PlateLink({ skill, done, mastered }: { skill: Skill; done: DoneSteps; mastered: boolean }) {
  const { count, total } = stepCount(skill, done);
  return (
    <Link href={skillHref(skill)} className={styles.plateLink}>
      <Plate id={skill.id} value={count / total} />
      {mastered ? <Seal id={skill.id} className={styles.plateSeal} /> : null}
      <span className={styles.plateName}>{skill.name}</span>{' '}
      <span>
        {count} of {total} painted
      </span>
    </Link>
  );
}

/** An ink sketch that fills with paint from the ground up, 0 to 1. */
function Plate({ id, value }: { id: string; value: number }) {
  const edge = value * 100;
  const maskImage = value < 1 ? `linear-gradient(to top, #000 ${edge - 2}%, transparent ${edge + 4}%)` : undefined;
  return (
    <span className={styles.plate}>
      <Image src={`/strength/${id}-s.webp`} alt="" width={600} height={776} loading="eager" decoding="sync" unoptimized />
      {value > 0 ? <Image src={`/strength/${id}-p.webp`} alt="" width={600} height={776} loading="eager" decoding="sync" unoptimized style={{ maskImage }} /> : null}
    </span>
  );
}

export interface SkillPageProps {
  stat: HeroStatMeta;
  view: SkillView;
  done: DoneSteps;
  /** The whole skill's achievement, once every path is finished. */
  earned?: EarnedView;
}

/** A skill and its paths. */
export function SkillPage({ stat, view: { skill, level }, done, earned }: SkillPageProps) {
  const { count, total } = stepCount(skill, done);
  return (
    <Book>
      <Chapter
        back={{ href: `/stats/${stat.key}`, name: stat.name }}
        stat={stat}
        name={skill.name}
        level={level}
        picture={stat.key === 'strength' ? <Plate id={skill.id} value={count / total} /> : undefined}
      />
      <BookPage layout="center">
        {earned ? <EarnedPlaque earned={earned} className={styles.skillEarned} /> : null}
        <Rows label="Paths" tight={Boolean(earned)}>
          {skill.paths.map((path) => {
            const count = done.get(path.id)?.length ?? 0;
            if (count === path.steps.length) {
              return (
                <Row key={path.id} href={`/paths/${path.id}`} name={path.name} about={achievement(path.id).title}>
                  <span className={styles.count}>
                    <span className="sr-only">Finished</span>
                    <Seal id={path.id} className={styles.rowSeal} />
                  </span>
                </Row>
              );
            }
            const first = findPath(path.requires)?.path;
            const locked = first && !isFinished(first, done.get(first.id) ?? []);
            return (
              <Row
                key={path.id}
                href={`/paths/${path.id}`}
                name={path.name}
                about={locked ? `Opens after ${first.name}` : path.about}
                bar={count / path.steps.length}
                faded={locked}
              >
                <span className={styles.count}>
                  {count} of {path.steps.length}
                </span>
              </Row>
            );
          })}
        </Rows>
      </BookPage>
    </Book>
  );
}

interface ChapterProps {
  back: { href: string; name: string };
  stat: HeroStatMeta;
  name: string;
  level: LevelInfo;
  /** Shown instead of the stat's icon. */
  picture?: ReactNode;
}

function Chapter({ back, stat, name, level, picture }: ChapterProps) {
  return (
    <BookPage layout="headed">
      <Back href={back.href}>{back.name}</Back>
      <header className={styles.title}>
        <div className={picture ? styles.bigPlate : styles.emblem}>{picture ?? <StatIcon stat={stat.key} />}</div>
        <h1>{name}</h1>
        <p className={styles.rank}>Level {level.level}</p>
        <NextLevel level={level} />
      </header>
    </BookPage>
  );
}

function Rows({ label, tight = false, children }: { label: string; tight?: boolean; children: ReactNode }) {
  return (
    <ul className={`${styles.rows} ${tight ? styles.tight : ''}`} aria-label={label}>
      {children}
    </ul>
  );
}

function Level({ level }: { level: LevelInfo }) {
  return (
    <span className={styles.level}>
      <span className="sr-only">Level </span>
      {level.level}
    </span>
  );
}

interface RowProps {
  href: string;
  name: string;
  about?: string;
  bar?: number;
  icon?: ReactNode;
  faded?: boolean;
  /** What stands at the end of the row. */
  children: ReactNode;
}

function Row({ href, name, about, bar, icon, faded, children }: RowProps) {
  return (
    <li>
      <Link href={href} className={`${styles.row} ${icon ? styles.withIcon : ''} ${faded ? styles.faded : ''}`}>
        {icon}
        <span>
          <span className={styles.name}>{name}</span>
          {about ? <span className={styles.about}>{about}</span> : null}
          {bar === undefined ? null : <InkBar value={bar} />}
        </span>
        {children}
      </Link>
    </li>
  );
}
