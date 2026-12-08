'use client';

import type { CSSProperties } from 'react';
import { CloseUp, type CloseUpProps } from './CloseUp';
import scenes from './scenes.module.css';
import { TALL, WIDE, type Chart } from './starChart';
import styles from './stars.module.css';

type Point = readonly [number, number];
type Glow = 'lit' | 'next' | 'dim';

const SPARK = 'M0 -13Q1.7 -1.7 13 0Q1.7 1.7 0 13Q-1.7 1.7 -13 0Q-1.7 -1.7 0 -13Z';
const through = (points: readonly Point[]) => `M${points.map((p) => p.join(' ')).join('L')}`;

/** A constellation that draws itself in gold, star by star. `delay` is in seconds. */
function Figure({ name, at, stars, lines, glow, delay = 0, small = [] }: { name: string; at: Point; stars: readonly Point[]; lines: readonly number[][]; glow: Glow; delay?: number; /** Stars that stand too close together for a full-size spark. */ small?: readonly number[] }) {
  return (
    <g className={styles[glow]} style={{ '--delay': `${delay}s` } as CSSProperties}>
      {lines.map((line) => {
        const d = through(line.map((i) => stars[i]));
        return (
          <g key={d}>
            <path className={styles.faint} d={d} />
            <path className={styles.gold} d={d} pathLength="1" />
          </g>
        );
      })}
      {stars.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`} style={{ '--i': i } as CSSProperties}>
          <Star size={small.includes(i) ? 'small' : undefined} />
        </g>
      ))}
      <text className={`${scenes.starName} ${styles.name}`} x={at[0]} y={at[1]}>
        {name}
      </text>
    </g>
  );
}

function Star({ size }: { size?: 'big' | 'small' }) {
  return (
    <g className={`${styles.star} ${size ? styles[size] : ''}`}>
      <circle r="20" className={styles.halo} />
      <circle r="4" className={styles.dot} />
      <path d={SPARK} className={styles.spark} />
    </g>
  );
}

const beside = ([x, y]: Point, dx: number, dy: number): Point => [x + dx, y + dy];

function StarMap({ chart, done, tall = false }: { chart: Chart; done: readonly number[]; tall?: boolean }) {
  const next = [1, 2, 3, 4].find((step) => !done.includes(step));
  const glow = (step: number): Glow => (done.includes(step) ? 'lit' : step === next ? 'next' : 'dim');
  const { pole, dipper, cassiopeia, orion, cross, near } = chart;
  const [wx, wy, wr] = chart.window;
  const id = tall ? 'southern-tall' : 'southern';
  // Where the North Star's height is measured: down its left side, clear of the Dipper
  const gauge = tall ? pole[0] : 205;
  const ground = tall ? 606 : 692;
  return (
    <svg className={tall ? styles.tall : styles.wide} viewBox={tall ? '0 0 390 844' : '0 0 1192 772'}>
      <defs>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0" stopColor="#f5d98a" stopOpacity=".6" />
          <stop offset="1" stopColor="#f5d98a" stopOpacity="0" />
        </radialGradient>
        <clipPath id={id}>
          <circle r={wr} />
        </clipPath>
      </defs>
      <g style={{ '--halo': `url(#${id}-halo)` } as CSSProperties}>
        {tall ? <image opacity=".65" href="/maps/chart-tall.svg" x="-400" width="1190" height="844" /> : <image href="/maps/chart-wide.svg" x="-300" y="-300" width="1792" height="1072" />}
        {tall
          ? null
          : chart.names.map(([name, x, y]) => (
              <text key={name} className={styles.other} x={x} y={y}>
                {name}
              </text>
            ))}

        {/* The Dipper's edge points to the North Star */}
        <g className={styles[glow(2)]}>
          <path className={styles.pointer} d={through([dipper[5], dipper[6], pole])} />
        </g>
        <Figure name="Big Dipper" at={tall ? beside(dipper[3], -14, 44) : beside(dipper[4], 20, 48)} stars={dipper} lines={[[0, 1, 2, 3, 4, 5, 6, 3]]} glow={glow(1)} />
        <Figure name="Cassiopeia" at={tall ? beside(cassiopeia[2], 48, 34) : beside(cassiopeia[2], 0, -44)} stars={cassiopeia} lines={[[0, 1, 2, 3, 4]]} glow={glow(1)} delay={0.7} />
        <Figure name="Orion" at={tall ? beside(orion[3], 72, 6) : beside(orion[1], 0, -30)} stars={orion} small={[2, 3, 4]} lines={[[0, 1, 2, 6, 5, 4, 0], [2, 3, 4]]} glow={glow(1)} delay={1.4} />

        {/* The North Star's height above the ground is your latitude */}
        <g className={styles[glow(4)]}>
          <path className={styles.gauge} d={tall ? `M${gauge} ${pole[1] + 22}V${ground}` : `M${pole[0] - 34} ${pole[1]}H${gauge}V${ground}`} />
          <text className={`${scenes.starName} ${styles.latitude}`} x={gauge - 14} y={tall ? 470 : 590}>
            Your latitude
          </text>
        </g>
        <g className={styles[glow(2)]}>
          <g transform={`translate(${pole[0]} ${pole[1]})`}>
            <Star size="big" />
          </g>
          <text className={`${scenes.starName} ${styles.name}`} x={pole[0]} y={pole[1] - (tall ? 26 : 34)}>
            North Star
          </text>
        </g>

        {/* The Southern Cross is on the other side of the world, so it gets a window of its own */}
        <g transform={`translate(${wx} ${wy})`}>
          <circle r={wr} fill="#0d1433" />
          <g clipPath={`url(#${id})`} fill="#dfe4fa" opacity=".6">
            {near.map(([x, y]) => (
              <circle key={`${x} ${y}`} cx={x} cy={y} r="1.3" />
            ))}
          </g>
          <circle r={wr} className={styles.window} />
          <circle r={wr + 5} className={styles.window} strokeWidth=".8" />
          <Figure name="Southern Cross" at={[0, wr + (tall ? 24 : 32)]} stars={cross} lines={[[0, 1], [2, 3]]} glow={glow(3)} />
        </g>
      </g>
    </svg>
  );
}

/** Navigation's Stars path up close: the real night sky round the North Star, where each step lights up what you found. */
export function StarsScene(props: CloseUpProps) {
  return (
    <CloseUp {...props} className={styles.scene} label={`Map of the night sky, ${props.done.length} of ${props.path.steps.length} steps lit`}>
      {/* CSS shows the one that suits the screen */}
      <StarMap chart={WIDE} done={props.done} />
      <StarMap chart={TALL} done={props.done} tall />
      <div className={styles.hills} />
    </CloseUp>
  );
}
