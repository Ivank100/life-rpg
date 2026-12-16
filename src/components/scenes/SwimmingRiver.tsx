import { Ribbon } from './RunningRoad';
import { StrokesLine } from './StrokesLine';
import styles from './swimmingRiver.module.css';

type Point = readonly [x: number, y: number];

const INK = '#3a2a18';
const RED = '#8e2f25';

/** Levitan's Evening Bells (1892, public domain), 1999 by 1600. Points are in the painting's own pixels. */
const PAINTING: Point = [1999, 1600];
/** The jetty on the near bank, where the swim starts. */
const START: Point = [1010, 1165];
/** One buoy per distance, out across the river and back to the monastery's landing. */
const STOPS: readonly Point[] = [
  [900, 1120],
  [740, 1065],
  [600, 1000],
  [730, 940],
  [880, 885],
  [985, 818],
];

/** Nearer things are drawn bigger: 1 at the jetty, 0.6 at the far shore. */
const depth = (y: number) => 0.6 + (0.4 * (y - 818)) / (START[1] - 818);

/** Where the swimmer is: past the last buoy reached, towards the next (at the landing once all are swum). */
const swimmerAt = (you: Point, next: Point): Point => (you === next ? [you[0] + 40, you[1] + 6] : [you[0] + (next[0] - you[0]) / 3, you[1] + (next[1] - you[1]) / 3]);

const line = (pts: readonly Point[]) =>
  pts.reduce((d, [x, y], i) => {
    if (!i) return `M${x} ${y}`;
    const [px, py] = pts[i - 1];
    return `${d}Q${px} ${py} ${(px + x) / 2} ${(py + y) / 2}`;
  }, '') + `L${pts.at(-1)![0]} ${pts.at(-1)![1]}`;

export function Buoy({ at: [x, y], state, k, colour = RED }: { at: Point; state: 'done' | 'next' | 'later'; k: number; colour?: string }) {
  if (state === 'later')
    return <ellipse cx={x} cy={y} rx={7 * k} ry={2.4 * k} fill="none" stroke="#f3e6c4" strokeWidth={1.2 * k} strokeDasharray={`${2 * k} ${2 * k}`} />;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <ellipse cx="1" cy="1" rx="11" ry="3.4" fill="#0c1612" opacity=".45" />
      <path d="M-7 0Q0 -19 7 0Z" fill={state === 'done' ? colour : '#efe1bd'} stroke={INK} strokeWidth=".9" />
      <path d="M-4.4 -6H4.4" stroke={state === 'done' ? '#efe1bd' : colour} strokeWidth="2" />
      <ellipse rx="9" ry="2.6" fill="none" stroke="#f3e6c4" strokeWidth=".7" opacity=".7" />
    </g>
  );
}

/** The swimmer from behind, heading out: a red cap, one arm over, a wake. */
function Swimmer({ at: [x, y], k }: { at: Point; k: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} stroke={INK} strokeWidth="1" strokeLinecap="round">
      <path d="M-30 10L0 2L30 10" fill="none" stroke="#e8efe0" strokeWidth="2" opacity=".55" />
      <path d="M-18 6q18 -8 36 0" fill="none" stroke="#e8efe0" strokeWidth="2.5" opacity=".7" />
      <path d="M4 0Q14 -22 30 -16" fill="none" stroke="#d8bf94" strokeWidth="5" />
      <ellipse cx="0" cy="-2" rx="7" ry="6" fill={RED} />
      <path d="M-12 4q12 4 24 0" fill="none" stroke="#e8efe0" strokeWidth="1.6" />
    </g>
  );
}

/**
 * Swimming: Levitan's river at sunset, swum out from the jetty to the monastery on the far shore. Water swum is in
 * full colour; further off the painting is still a sepia underpainting. Phones and tablets get more of the painting
 * above and below, cut to fill the room under the title. The strokes are a second line, in blue.
 */
export function SwimmingRiver(props: { /** The distances, one per buoy. */ names: readonly string[]; done: number; /** Strokes learned. */ strokes: number }) {
  return (
    <>
      {/* CSS shows the one that suits the screen */}
      <River {...props} />
      <River {...props} tall />
    </>
  );
}

function River({ names, done, strokes, tall = false }: { names: readonly string[]; done: number; strokes: number; tall?: boolean }) {
  const [w, h] = PAINTING;
  const id = tall ? 'swimTall' : 'swimWide';
  // Wide: the shape of the other old maps (1136 by 560). Tall: the box sets the shape, around the swim.
  const view = tall ? '440 150 1040 1450' : `0 380 ${w} ${Math.round((w * 560) / 1136)}`;
  const k = tall ? 2 : 1.9; // drawn sizes, so ribbons read the same on both
  const pts = [START, ...STOPS];
  const you = done ? STOPS[done - 1] : START;
  // Colour reaches halfway to the next buoy, the far side of a ragged brushed edge
  const edge = done >= STOPS.length ? -400 : (pts[done][1] + pts[done + 1][1]) / 2;
  const state = (i: number) => (i < done ? 'done' : i === done ? 'next' : 'later');
  return (
    <svg
      className={tall ? styles.tall : styles.wide}
      viewBox={view}
      preserveAspectRatio={tall ? 'xMidYMid slice' : undefined}
      role="img"
      aria-label={`Levitan's painting Evening Bells, a river at sunset swum out towards a monastery, ${done} of ${STOPS.length} buoys reached and ${strokes} of 4 strokes learned.`}
    >
      <defs>
        {/* The brushed edge is a picture, not a live SVG filter: Chrome kept stale copies of a filtered mask after a
            tick, so the old and new edges showed at once until a reload. A new id per state makes a fresh mask too. */}
        <mask id={`${id}Ahead${done}`} maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={h}>
          <rect y="0" width={w} height={Math.max(0, edge - 150)} fill="#fff" />
          <image href="/swimming/brush-edge.png" y={edge - 200} width={w} height="400" preserveAspectRatio="none" />
        </mask>
      </defs>
      <image href="/swimming/evening-bells.jpg" width={w} height={h} />
      {done < STOPS.length && <image key={done} href="/swimming/evening-bells-sepia.jpg" width={w} height={h} mask={`url(#${id}Ahead${done})`} />}
      <path d={line(pts)} fill="none" stroke="#f3e6c4" strokeWidth={1.8 * k} strokeDasharray={`${2 * k} ${7 * k}`} strokeLinecap="round" opacity=".85" />
      {done > 0 && (
        <>
          <path d={line(pts.slice(0, done + 1))} fill="none" stroke="#1a120a" strokeWidth={4.4 * k} strokeLinecap="round" opacity=".25" />
          <path d={line(pts.slice(0, done + 1))} fill="none" stroke={RED} strokeWidth={2.8 * k} strokeDasharray={`${10 * k} ${6 * k}`} strokeLinecap="round" />
        </>
      )}
      {STOPS.map((at, i) => (
        <Buoy key={names[i]} at={at} state={state(i)} k={k * depth(at[1]) * 1.3} />
      ))}
      {/* A third of the way on to the next buoy, clear of the ribbon over the last one */}
      <Swimmer at={swimmerAt(you, pts[Math.min(done + 1, STOPS.length)])} k={k * depth(you[1]) * 1.1} />
      {STOPS.map(([x, y], i) => (
        <g key={names[i]} transform={`translate(${x} ${y - 30 * k * depth(y)}) scale(${k * Math.max(0.8, depth(y))})`}>
          <Ribbon at={[0, 0]} text={names[i]} reached={i < done} phone={i === done || i === done - 1} />
        </g>
      ))}
      <StrokesLine start={START} done={strokes} tall={tall} />
      <text className={styles.credit} x={tall ? 1500 : w - 24} y={tall ? 1580 : 380 + Math.round((w * 560) / 1136) - 20} fontSize={11 * k}>
        Evening Bells, Isaac Levitan, 1892
      </text>
    </svg>
  );
}
