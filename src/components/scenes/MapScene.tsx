'use client';

import { CloseUp, type CloseUpProps } from './CloseUp';
import { LANDS, type LandShape } from './mapLand';
import styles from './map.module.css';
import scenes from './scenes.module.css';

type Point = readonly [x: number, y: number];

/** What's drawn in gold ink over the painted land, beyond what mapLand.ts gives. */
interface Land extends LandShape {
  name: 'wide' | 'tall';
  /** Grid squares: where column A and row 1 start, and the size. */
  grid: readonly [x: number, y: number, size: number];
  /** Names on ribbons are drawn this big. */
  ribbon: number;
  rose: readonly [x: number, y: number, radius: number];
  /** The scale bar, 4 km long. */
  scale: Point;
  /** Where each ribbon goes: its middle and its top. */
  names: { measure: Point; peak: Point; valley: Point; steepest: Point; home: Point; spot: Point; far: Point };
}

const WIDE: Land = {
  ...LANDS.wide,
  name: 'wide',
  grid: [1, -9, 119],
  ribbon: 1,
  rose: [1060, 150, 62],
  scale: [80, 612],
  names: { measure: [723, 478], peak: [725, 284], valley: [470, 140], steepest: [575, 275], home: [287, 378], spot: [960, 458], far: [740, 388] },
};

const TALL: Land = {
  ...LANDS.tall,
  name: 'tall',
  grid: [26.4, 17.2, 71.4],
  ribbon: 0.78,
  rose: [330, 625, 33],
  scale: [24, 640],
  names: { measure: [205, 552], peak: [280, 262], valley: [180, 296], steepest: [150, 254], home: [62, 380], spot: [338, 427], far: [205, 372] },
};

/** The grid square a place is in, like C4. */
function square([gx, gy, size]: Land['grid'], [x, y]: Point) {
  return `${String.fromCharCode(65 + Math.floor((x - gx) / size))}${Math.floor((y - gy) / size) + 1}`;
}

const km = (land: Land, [a, b]: readonly [Point, Point]) => Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / land.km);

/** A name on a painted ribbon with folded ends, like the old maps. */
function Ribbon({ text, at: [x, y], size }: { text: string; at: Point; size: number }) {
  const w = text.length * 10.5 + 26;
  const h = 25;
  const end = (side: number) => {
    const e = (side * w) / 2;
    return `M${e - side * 8} 4L${e + side * 17} 8L${e + side * 9} ${h / 2 + 8}L${e + side * 17} ${h + 8}L${e - side * 8} ${h + 3}Z`;
  };
  return (
    <g className={styles.name} transform={`translate(${x} ${y}) scale(${size})`}>
      {/* Grows round its own middle on split screens */}
      <g className={styles.grow}>
        <path className={styles.fold} d={end(-1) + end(1)} />
        <path className={styles.band} d={`M${-w / 2} 0Q0 -10 ${w / 2} 0V${h}Q0 ${h - 10} ${-w / 2} ${h}Z`} />
        <text className={scenes.starName} y={h / 2 + 7.5}>
          {text}
        </text>
      </g>
    </g>
  );
}

/** A compass rose of radius 100, with a fleur-de-lis for north. */
function Rose() {
  return (
    <>
      <circle r="72" className={styles.ring} />
      <circle r="79" className={styles.ring} />
      {[45, 135, 225, 315, 0, 90, 180, 270].map((turn) => {
        const [tip, side] = turn % 90 ? [-66, 13] : [-100, 17];
        return (
          <g key={turn} transform={`rotate(${turn})`}>
            <path d={`M0 ${tip}L${-side} ${-side}L0 0Z`} />
            <path className={styles.solid} d={`M0 ${tip}L${side} ${-side}L0 0Z`} />
          </g>
        );
      })}
      <path className={styles.solid} transform="translate(0 -104) scale(1.5)" d="M0 -24Q7 -13 2 -5Q8 -6 8 -13Q15 -8 8 -2H4V3H-4V-2H-8Q-15 -8 -8 -13Q-8 -6 -2 -5Q-7 -13 0 -24Z" />
    </>
  );
}

const X_MARK = 'M-22 -26Q-4 -8 22 16M20 -28Q2 -6 -22 18';

function LandMap({ land, done }: { land: Land; done: readonly number[] }) {
  const step = (n: number) => (done.includes(n) ? styles.lit : styles.dim);
  const { k, home, spot, peak, measure, view, box, ribbon, names } = land;
  const [x, y, width, height] = box;
  const [gx, gy, size] = land.grid;
  const [barX, barY] = land.scale;
  const glow = `map-glow-${land.name}`;
  const turned = `${styles.turned} ${done.includes(1) ? '' : styles.crooked}`;
  const paint = (layer: number | 'worn') => `/maps/paint-${land.name}-${layer}.svg`;

  let grid = '';
  for (let at = gx - size * Math.ceil((gx - x) / size); at < x + width; at += size) grid += `M${at} ${y}v${height}`;
  for (let at = gy - size * Math.ceil((gy - y) / size); at < y + height; at += size) grid += `M${x} ${at}h${width}`;
  const columns = Array.from({ length: Math.floor((view[0] - gx) / size) }, (_, i) => gx + size * (i + 0.5)).filter((c) => c > 0);
  const rows = Array.from({ length: Math.floor((view[1] - gy) / size) }, (_, i) => gy + size * (i + 0.5)).filter((r) => r > 0);

  const ring = (i: number) => {
    const rx = (70 + i * 34) * k;
    return <ellipse key={i} className={i % 2 ? styles.dashed : undefined} cx={peak[0] + i * 16 * k} cy={peak[1] + (8 + i * 4) * k} rx={rx} ry={rx / 2} />;
  };
  const [from, to] = [
    [home[0] + 44 * k, home[1] - 18 * k],
    [spot[0] - 42 * k, spot[1] + 2 * k],
  ];

  return (
    <svg className={styles[land.name]} viewBox={`0 0 ${view[0]} ${view[1]}`}>
      <defs>
        <radialGradient id={glow}>
          <stop offset="0" stopColor="#f8dc92" stopOpacity=".55" />
          <stop offset=".4" stopColor="#f5cf80" stopOpacity=".2" />
          <stop offset="1" stopColor="#f5d98a" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* The whole map lies crooked until it's lined up with the land */}
      <g className={turned}>
        {/* A sketch, and each step paints its part of the land over it */}
        <image href={paint(0)} x={x} y={y} width={width} height={height} />
        {[1, 2, 3, 4].map((n) => (
          <image key={n} className={`${styles.paint} ${done.includes(n) ? styles.painted : ''}`} href={paint(n)} x={x} y={y} width={width} height={height} />
        ))}
        <image href={paint('worn')} x={x} y={y} width={width} height={height} />

        <g className={step(4)}>
          <path className={styles.grid} d={grid} />
          <g className={styles.later}>
            {columns.map((c, i) => (
              <text key={c} className={`${scenes.starName} ${styles.figure}`} x={c} y={22 * k + 6}>
                {String.fromCharCode(65 + Math.round((c - gx) / size - 0.5))}
              </text>
            ))}
            {rows.map((r) => (
              <text key={r} className={`${scenes.starName} ${styles.figure}`} x={view[0] - 18 * k - 6} y={r + 7}>
                {Math.round((r - gy) / size + 0.5)}
              </text>
            ))}
          </g>
          <circle cx={home[0]} cy={home[1] - 14 * k} r={70 * k} fill={`url(#${glow})`} className={styles.later} />
        </g>

        {/* Step 3: contour rings round the peak, bunched on the west side where it's steepest */}
        <g className={step(3)}>
          <g className={`${styles.rings} ${styles.later}`}>{[0, 1, 2, 3, 4].map(ring)}</g>
          <g className={`${styles.arrow} ${styles.later}`} transform={`translate(${peak[0] - 72 * k} ${peak[1] + 6 * k}) scale(${k})`}>
            <path d="M0 0L-56 20" />
            <path className={styles.solid} d="M-64 23l14 -13l-1 12z" />
          </g>
        </g>

        {/* Step 2: a distance measured with the scale, from the church to the hamlet */}
        <g className={step(2)}>
          <g className={`${styles.measure} ${styles.later}`}>
            <path d={`M${measure[0]}L${measure[1]}`} />
            <path className={styles.tick} d={`M${measure[0][0]} ${measure[0][1] - 10 * k}v${20 * k}M${measure[1][0]} ${measure[1][1] - 10 * k}v${20 * k}`} />
          </g>
        </g>

        {/* Step 5: from home's square and the spot's alone, which way and how far, and X marks the spot */}
        <g className={step(5)}>
          <path className={styles.bearing} d={`M${from}L${to}`} pathLength="1" />
          <g className={styles.mark} transform={`translate(${spot[0]} ${spot[1]}) scale(${k})`}>
            <g className={styles.pop}>
              <circle r="80" cy="-20" fill={`url(#${glow})`} />
              <ellipse className={styles.inkRing} cy="-4" rx="40" ry="30" transform="rotate(-8)" />
              <path className={styles.xShade} d={X_MARK} />
              <path className={styles.x} d={X_MARK} />
            </g>
          </g>
        </g>

        <g className={step(2)}>
          <Ribbon text={`${km(land, measure)} km`} at={names.measure} size={ribbon} />
        </g>
        <g className={step(3)}>
          <Ribbon text="Valley" at={names.valley} size={ribbon} />
          <Ribbon text="Steepest" at={names.steepest} size={ribbon} />
          <Ribbon text="Peak" at={names.peak} size={ribbon} />
        </g>
        <g className={step(4)}>
          <Ribbon text={`Home, ${square(land.grid, home)}`} at={names.home} size={ribbon} />
        </g>
        <g className={step(5)}>
          <Ribbon text={square(land.grid, spot)} at={names.spot} size={ribbon} />
          <Ribbon text={`East, ${km(land, [home, spot])} km`} at={names.far} size={ribbon} />
        </g>
      </g>

      <g className={step(1)} transform={`translate(${land.rose[0]} ${land.rose[1]})`}>
        <g className={`${turned} ${styles.rose}`}>
          <g transform={`scale(${land.rose[2] / 100})`}>
            <g className={styles.drawn}>
              <Rose />
            </g>
          </g>
        </g>
      </g>
      <g className={step(2)} transform={`translate(${barX} ${barY})`}>
        <g className={styles.drawn}>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={i * land.km} width={land.km} height={9 * k} className={i % 2 ? undefined : styles.solid} />
          ))}
        </g>
        <text className={`${scenes.starName} ${styles.figure}`} y="-7">
          0
        </text>
        <text className={`${scenes.starName} ${styles.figure}`} x={4 * land.km} y="-7">
          {done.includes(2) ? '4 km' : '?'}
        </text>
      </g>
    </svg>
  );
}

/**
 * Navigation's Map path up close: a painted map of a river valley at night, with you standing on it. It starts as a
 * sketch, and each step paints in its part and adds what you worked out for real: the map turns straight, a distance
 * gets measured, the peak gets its contour rings, home its grid square, and last the line to a spot marked with an X.
 */
export function MapScene(props: CloseUpProps) {
  return (
    <CloseUp {...props} className={styles.scene} label={`Map of hills and a river, ${props.done.length} of ${props.path.steps.length} steps drawn in`}>
      {/* CSS shows the one that suits the screen */}
      <LandMap land={WIDE} done={props.done} />
      <LandMap land={TALL} done={props.done} />
    </CloseUp>
  );
}
