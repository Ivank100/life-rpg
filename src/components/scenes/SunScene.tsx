'use client';

import type { CSSProperties } from 'react';
import { CloseUp, type CloseUpProps } from './CloseUp';
import { SunArt } from './SunArt';
import styles from './sun.module.css';

/** How far round its arc the sun is after each step, in degrees: below the horizon, sunrise, then up to noon. */
const ANGLES = [-28, 14, 39, 64, 90];
/** The arc's radius in the drawing. CSS decides how big that is on screen. */
const R = 387;

/** Navigation's Sun path up close: every step lifts the sun, from before dawn to high noon, and leaves a star behind it. */
export function SunScene(props: CloseUpProps) {
  const height = props.done.length;
  return (
    <CloseUp {...props} className={styles.scene} label={`The sun over the hills, ${height} of ${props.path.steps.length} steps up`}>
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
    </CloseUp>
  );
}
