'use client';

import { useId } from 'react';
import { SIGNS } from './lessons';
import styles from './jerome.module.css';

interface Layout {
  image: string;
  size: readonly [width: number, height: number];
  /** The way through the picture: rightwards, or up from the bottom. */
  up: boolean;
  /** How big the seals and ribbons are drawn, and how near the edges a ribbon may come. */
  scale: number;
  margin: number;
  stops: readonly (readonly [x: number, y: number])[];
  /** Each ribbon's place beside its stop. */
  ribbons: readonly (readonly [dx: number, dy: number])[];
}

const WIDE_STOPS = [[75, 92], [140, 300], [262, 240], [418, 62], [478, 352], [550, 246], [652, 44], [760, 250], [852, 58]] as const;

export const JEROME = {
  wide: { image: 'wide', size: [1040, 388], up: false, scale: 1, margin: 4, stops: WIDE_STOPS, ribbons: [[0, -24], [0, -24], [0, -24], [0, 40], [0, -24], [0, -24], [0, 40], [0, -24], [0, 40]] },
  half: { image: 'wide', size: [1040, 388], up: false, scale: 1.5, margin: 8, stops: WIDE_STOPS, ribbons: [[0, -34], [0, -32], [20, -32], [0, 46], [0, -32], [0, -32], [0, 46], [0, -32], [0, 46]] },
  tall: {
    image: 'tall',
    size: [600, 761],
    up: true,
    scale: 1.38,
    margin: 58,
    stops: [[178, 712], [372, 690], [330, 604], [226, 546], [292, 470], [152, 410], [300, 372], [508, 262], [292, 158]],
    ribbons: [[0, -38], [48, -38], [118, 0], [-46, 44], [-132, 30], [0, -38], [80, -37], [-63, -40], [0, -40]],
  },
} as const satisfies Record<string, Layout>;

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
const WAX = 'M0 -12.500C5 -13 7 -10 10 -8S12.500 -2 12 2 9 8 6 10.500 -1 13 -5 11.500 -10.500 8 -12 4 -13 -3 -10.500 -7 -5 -12 0 -12.500Z';

/** A soft line through the stops. */
function wayThrough(stops: Layout['stops']): string {
  const bends = stops.slice(1).map(([x, y], i) => {
    const [px, py] = stops[i];
    return `Q${px} ${py} ${(px + x) / 2} ${(py + y) / 2}`;
  });
  return `M${stops[0].join(' ')}${bends.join('')}L${stops.at(-1)!.join(' ')}`;
}

/** Where the colour ends, between the last stop done and the next. */
function edgeAt({ stops, up }: Layout, done: number): number {
  const [axis, ahead] = up ? [1, -1] : [0, 1];
  if (done >= stops.length) return ahead * 2000;
  if (done === 0) return stops[0][axis] - ahead * 50;
  return (stops[done - 1][axis] + stops[done][axis]) / 2 + ahead * 10;
}

/** The painting in one of its cuts. `mini` leaves out the names, for the menu. `locked` marks no next step. */
export function Jerome({ cut, done, locked = false, mini = false, className = '', onPoint }: { cut: keyof typeof JEROME; done: number; locked?: boolean; mini?: boolean; className?: string; onPoint?: (step: number | null) => void }) {
  const id = useId();
  const layout: Layout = JEROME[cut];
  const { image, size: [width, height], up, scale, margin, stops, ribbons } = layout;
  const way = wayThrough(stops);
  const move = (by: number) => ({ transform: up ? `translateY(${by}px)` : `translateX(${by}px)` });
  const whole = { width, height, preserveAspectRatio: 'none' };
  let reached = up ? height + 100 : -100;
  if (done >= stops.length) reached = up ? -100 : 2000;
  else if (done) reached = stops[done][up ? 1 : 0] + (up ? -4 : 4);

  return (
    <svg className={className} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio={cut === 'half' ? 'xMidYMid meet' : 'xMidYMax slice'} aria-hidden="true">
      <defs>
        <filter id={`${id}rag`} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="3" seed="5" />
          <feDisplacementMap in="SourceGraphic" scale="60" xChannelSelector="R" yChannelSelector="G" />
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <mask id={`${id}ahead`} maskUnits="userSpaceOnUse" x="-300" y="-300" width={width + 600} height={height + 600}>
          <g filter={`url(#${id}rag)`}>
            <rect className={styles.edge} style={move(edgeAt(layout, done))} {...(up ? { x: -200, y: -2000, width: width + 400, height: 2000 } : { x: 0, y: -60, width: 2000, height: height + 120 })} fill="#fff" />
          </g>
        </mask>
        <clipPath id={`${id}route`}>
          <rect className={styles.route} style={move(reached)} {...(up ? { x: -50, y: 0, width: width + 100, height: 2000 } : { x: -2000, y: -20, width: 2000, height: height + 40 })} />
        </clipPath>
      </defs>
      <image href={`/thai/jerome-${image}.webp`} {...whole} />
      <image href={`/thai/jerome-${image}-sepia.webp`} {...whole} mask={`url(#${id}ahead)`} />
      <rect width={width} height={height} fill="none" stroke="#1a120a" strokeWidth="10" opacity=".35" />
      <path d={way} fill="none" stroke="#f3e6c4" strokeWidth={1.8 * scale} strokeDasharray={`${2 * scale} ${7 * scale}`} strokeLinecap="round" opacity=".85" />
      <g clipPath={`url(#${id}route)`} fill="none" strokeLinecap="round">
        <path d={way} stroke="#1a120a" strokeWidth={4.4 * scale} opacity=".25" />
        <path d={way} stroke="#8e2f25" strokeWidth={2.8 * scale} strokeDasharray={`${10 * scale} ${6 * scale}`} />
      </g>
      {stops.map(([x, y], i) => {
        const next = i === done && !locked;
        const { name } = SIGNS[i];
        const half = name.length * 3.6 + 11;
        const room = (half + 14) * scale + margin;
        const ribbonX = Math.min(Math.max(x + ribbons[i][0], room), width - room);
        return (
          <g key={name} className={styles.hit} onPointerEnter={() => onPoint?.(i + 1)} onPointerLeave={() => onPoint?.(null)} onClick={() => onPoint?.(i + 1)}>
            <g transform={`translate(${x} ${y}) scale(${mini ? 1.25 : scale})`}>
              <circle r="20" fill="transparent" />
              {next ? <circle className={styles.now} r="21" fill="none" stroke="#f3e6c4" strokeWidth="1.6" strokeDasharray="4 3" /> : null}
              {i < done || next ? (
                <g className={i < done ? styles.fresh : ''}>
                  <path d={WAX} fill="#7c2d1d" stroke="#2a0806" />
                  <text y="4" textAnchor="middle" fill="#f6dcc0" style={{ font: `700 ${ROMAN[i].length > 2 ? 8.5 : 10.5}px var(--font-almendra), serif` }}>
                    {ROMAN[i]}
                  </text>
                </g>
              ) : (
                <circle r="9" fill="none" stroke="#f3e6c4" strokeWidth="1.3" strokeDasharray="2 2.500" />
              )}
            </g>
            {mini ? null : (
              <g transform={`translate(${ribbonX} ${y + ribbons[i][1]}) scale(${scale})`} stroke="#3a2a18">
                <path d={`M${-half - 12} 4l8 -7l-8 -7h14v14zM${half + 12} 4l-8 -7l8 -7h-14v14z`} fill="#c2a874" />
                <path d={`M${-half} -12Q0 -16 ${half} -12V5Q0 1 ${-half} 5Z`} fill={next ? '#fff3d6' : '#efe1bd'} />
                <text y="-.5" textAnchor="middle" stroke="none" fill={i < done || next ? '#7c2d1d' : '#3a2a18'} style={{ font: '700 14.500px var(--font-almendra), serif' }}>
                  {name}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
