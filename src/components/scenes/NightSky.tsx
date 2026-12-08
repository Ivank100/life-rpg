import type { CSSProperties } from 'react';
import { SKY } from './sceneData';
import styles from './scenes.module.css';
import { SunArt } from './SunArt';

export interface SkyProgress {
  /** Steps done on each path. */
  stars: number;
  sun: number;
  map: number;
}

type Point = readonly [number, number];
type Glow = 'lit' | 'next' | 'dim';

const spark = ([x, y]: Point, r: number) => {
  const k = r * 0.13;
  return `M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z`;
};

const LINES: Record<Glow, { stroke: string; strokeWidth: number; strokeDasharray?: string }> = {
  lit: { stroke: '#e7c873', strokeWidth: 2 },
  next: { stroke: '#e7c873', strokeWidth: 1.8, strokeDasharray: '3 6' },
  dim: { stroke: '#8f9bd0', strokeWidth: 1.2, strokeDasharray: '2 7' },
};

function Constellation({ name, at, stars, lines, glow }: { name: string; at: Point; stars: readonly Point[]; lines: number[][]; glow: Glow }) {
  return (
    <g>
      <path d={lines.map((l) => `M${l.map((i) => stars[i].join(' ')).join('L')}`).join('')} fill="none" {...LINES[glow]} />
      {stars.map((p) => (
        <Star key={p.join()} at={p} glow={glow} />
      ))}
      <text className={`${styles.starName} ${glow === 'dim' ? styles.dim : ''}`} x={at[0]} y={at[1]}>
        {name}
      </text>
    </g>
  );
}

function Star({ at, glow, big = false }: { at: Point; glow: Glow; big?: boolean }) {
  const [cx, cy] = at;
  if (glow === 'dim') return <circle cx={cx} cy={cy} r={big ? 6 : 3.5} fill={big ? '#dfe4fa' : '#b9c2ea'} />;
  return (
    <>
      <circle cx={cx} cy={cy} r={(glow === 'lit' ? 20 : 15) * (big ? 2.2 : 1)} className={styles.glow} />
      {glow === 'lit' ? <path d={spark(at, big ? 26 : 13)} fill={big ? '#fff0c0' : '#f7e0a0'} /> : <circle cx={cx} cy={cy} r={big ? 8 : 5} fill="#1b2450" stroke="#f7e0a0" strokeWidth="2" />}
    </>
  );
}

/** Mixes two #rrggbb colours, t from 0 to 1. */
function mix(a: string, b: string, t: number) {
  const channel = (c: string, i: number) => parseInt(c.slice(i, i + 2), 16);
  return `rgb(${[1, 3, 5].map((i) => Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * t)).join(' ')})`;
}

const shift = (by: Point) => `translate(${by[0]} ${by[1]})`;

/** How far each part moves in the tall drawing for phones. The Dipper and the North Star move together, as one points to the other. */
const TALL = { dipper: [-60, -130], cassiopeia: [-20, -40], orion: [-281, -62], cross: [-548, -10], land: [-200, 0], trail: [7, 0] } as const;
const WIDE = { dipper: [0, 0], cassiopeia: [0, 0], orion: [0, 0], cross: [0, 0], land: [0, 0], trail: [0, -66] } as const;

/** Facing east: north on the left, south on the right. Stars light up, the sun rises and the trail turns gold. */
export function NightSky({ stars, sun, map, tall = false }: SkyProgress & { tall?: boolean }) {
  const glow = (step: number): Glow => (stars >= step ? 'lit' : stars === step - 1 ? 'next' : 'dim');
  const { dipper, cassiopeia, orion, cross, north, trail, trailRoads } = SKY;
  const move = tall ? TALL : WIDE;
  const sky = tall ? 'sky-tall' : 'sky';
  const starGlow = tall ? 'star-glow-tall' : 'star-glow';
  const dawn = sun / 4;
  return (
    <svg
      viewBox={tall ? '0 0 600 750' : '0 0 1192 772'}
      className={tall ? styles.tallSky : styles.wideSky}
      style={{ '--glow': `url(#${starGlow})` } as CSSProperties}
      role="img"
      aria-label={`Night sky facing east. Stars ${stars} of 4, sun ${sun} of 4, map ${map} of 5.`}
    >
      <defs>
        <radialGradient id={starGlow}>
          <stop offset="0" stopColor="#f5d98a" stopOpacity=".6" />
          <stop offset="1" stopColor="#f5d98a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={sky}x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#11183a" />
          <stop offset=".6" stopColor="#27346e" />
          <stop offset=".82" stopColor={mix('#3b4480', '#8a5a6e', dawn)} />
          <stop offset="1" stopColor={mix('#55548c', '#e8a25e', dawn)} />
        </linearGradient>
      </defs>
      {/* The tall sky starts further left, for phones where it runs on past its sides */}
      <rect x={tall ? -400 : 0} width={tall ? 1400 : 1192} height="600" fill={`url(#${sky})`} />
      <image href="/maps/stars.svg" x={tall ? -200 : 0} width="1192" height="772" />

      <g transform={shift(move.dipper)}>
        {/* The Dipper's edge points to the North Star */}
        <path d={`M${dipper[1].join(' ')}L${dipper[0].join(' ')}L${north.join(' ')}`} fill="none" stroke={stars >= 2 ? '#f7e0a0' : '#c3cbee'} strokeWidth="1.2" strokeDasharray="1 7" strokeLinecap="round" />
        {/* Its height above the horizon is your latitude */}
        {stars >= 4 ? <path d={`M${north[0]} ${north[1] + 58}V${540 - move.dipper[1]}`} stroke="#e7c873" strokeWidth="2" strokeDasharray="5 5" /> : null}
        <Constellation name="Big Dipper" at={[452, 236]} stars={dipper} lines={[[6, 5, 4, 3, 0, 1, 2, 3]]} glow={glow(1)} />
        <Constellation name="North Star" at={[north[0], north[1] + 46]} stars={[]} lines={[]} glow={glow(2)} />
        <Star at={north} glow={glow(2)} big />
      </g>
      <g transform={shift(move.cassiopeia)}>
        <Constellation name="Cassiopeia" at={[118, 404]} stars={cassiopeia} lines={[[0, 1, 2, 3, 4]]} glow={glow(1)} />
      </g>
      <g transform={shift(move.orion)}>
        <Constellation name="Orion" at={[792, 312]} stars={orion} lines={[[0, 1, 4, 6, 5, 2, 0], [2, 3, 4]]} glow={glow(1)} />
      </g>
      <g transform={shift(move.cross)}>
        <Constellation name="Southern Cross" at={[1042, 478]} stars={cross} lines={[[0, 1], [2, 3]]} glow={glow(3)} />
      </g>

      <g transform={shift(move.land)}>
        <circle cx="520" cy={560 - 38 * dawn} r={60 + 90 * dawn} className={styles.glow} />
        <g transform={`translate(520 ${612 - 110 * dawn}) scale(.5)`}>
          <SunArt id={tall ? 'sun-far-tall' : 'sun-far'} />
        </g>
        <image href="/maps/hills.svg" width="1192" height="772" />
      </g>

      <g transform={shift(move.trail)}>
        {trailRoads.map((d, i) => (
          <path key={d} d={d} fill="none" {...(i + 1 < map ? { stroke: '#e7c873', strokeWidth: 3, strokeDasharray: '12 7' } : { stroke: '#93a3a6', strokeWidth: 2, strokeDasharray: '2 8' })} />
        ))}
        {trail.map(([cx, cy], i) => (
          <circle key={cx} cx={cx} cy={cy} r="9" strokeWidth="2" fill={i < map ? '#e7c873' : '#101a2c'} stroke={i < map ? '#fff0c0' : '#b9c6c8'} />
        ))}
      </g>
      {tall ? null : (
        <g className={styles.skyFrame} fill="none" stroke="#c9a24a">
          <rect x="22" y="22" width="1148" height="728" strokeWidth="2" />
          <rect x="29" y="29" width="1134" height="714" strokeWidth=".8" />
        </g>
      )}
    </svg>
  );
}
