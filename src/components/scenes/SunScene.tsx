'use client';

import type { CSSProperties } from 'react';
import type { SkillPath } from '@/lib/game/skills';
import type { EarnedView } from '@/server/hero';
import { EarnedPlaque } from '../achievements/EarnedPlaque';
import { StepList } from '../hero/StepList';
import { useSteps } from '../hero/useSteps';
import { FlyBack } from './Flight';
import { Goal } from './Goal';
import scenes from './scenes.module.css';
import { SunArt } from './SunArt';
import styles from './sun.module.css';

/** How far round its arc the sun is after each step, in degrees: below the horizon, sunrise, then up to noon. */
const ANGLES = [-28, 14, 39, 64, 90];
/** The arc's radius in the drawing. CSS decides how big that is on screen. */
const R = 387;
/** Seconds to watch the last climb before the achievement drops in. */
const CLIMB = 3;

/** Navigation's Sun path up close: every step lifts the sun, from before dawn to high noon, and leaves a star behind it. */
export function SunScene({ path, done, earned }: { path: SkillPath; done: readonly number[]; earned?: EarnedView }) {
  const { pending, tick, untick } = useSteps(path.id, CLIMB);
  const height = done.length;
  const next = path.steps.findIndex((_, i) => !done.includes(i + 1)) + 1;
  return (
    <div className={`${scenes.night} ${styles.scene}`} data-height={height}>
      <div role="img" aria-label={`The sun over the hills, ${height} of ${path.steps.length} steps up`} className={styles.picture}>
        {ANGLES.map((angle, i) => (
          <div key={angle} className={`${styles.sky} ${styles[`sky${i}`]}`} style={{ opacity: i <= height ? 1 : 0 }} />
        ))}
        <div className={styles.nightStars} />
        {/* Drawn around (0, 0), the middle of the horizon */}
        <svg className={styles.chart} viewBox="0 0 800 800" style={{ '--angle': `${ANGLES[height]}deg` } as CSSProperties}>
          <defs>
            <radialGradient id="sun-light">
              <stop offset="0" stopColor="#f8dc92" stopOpacity=".75" />
              <stop offset=".4" stopColor="#f5cf80" stopOpacity=".25" />
              <stop offset="1" stopColor="#f5d98a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path className={styles.way} d={`M${-R} 0A${R} ${R} 0 0 1 ${R} 0`} />
          <path className={styles.climbed} d={`M${-R} 0A${R} ${R} 0 0 1 0 ${-R}`} pathLength="90" style={{ strokeDasharray: `${Math.max(ANGLES[height], 0)} 200` }} />
          {ANGLES.slice(1).map((angle, i) => (
            <g key={angle} transform={`rotate(${angle}) translate(${-R} 0) rotate(${-angle})`}>
              <g className={`${styles.mark} ${i + 1 < height ? styles.passed : i === height ? styles.next : ''}`}>
                <circle r="6" />
                <path d="M0 -15Q2 -2 15 0Q2 2 0 15Q-2 2 -15 0Q-2 -2 0 -15Z" />
              </g>
            </g>
          ))}
          <g className={styles.sun}>
            <circle r="330" fill="url(#sun-light)" />
            <g className={styles.disc}>
              <SunArt id="sun-near" />
            </g>
          </g>
        </svg>
        <div className={styles.hills} />
        <div className={styles.frame} />
      </div>

      <header className={`${scenes.nightHead} ${styles.head}`}>
        <FlyBack className={styles.back}>Navigation</FlyBack>
        <h1>{path.name}</h1>
        <details>
          <summary>
            {height} of {path.steps.length} done
          </summary>
          <div className={styles.list}>
            <StepList path={path} done={done} pending={pending} onTick={tick} onUntick={(s) => untick([s])} />
          </div>
        </details>
      </header>
      {next ? <Goal path={path} step={next} wait={CLIMB} /> : null}
      {earned ? <EarnedPlaque earned={earned} className={scenes.sceneEarned} /> : null}
    </div>
  );
}
