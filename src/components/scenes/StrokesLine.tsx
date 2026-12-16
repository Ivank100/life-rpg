import { Ribbon } from './RunningRoad';
import { Buoy } from './SwimmingRiver';

type Point = readonly [x: number, y: number];

const INK = '#3a2a18';
const BLUE = '#2f5d73';
const SKIN = '#d8bf94';
const FOAM = '#eef2e6';

const STROKES = ['Breaststroke', 'Backstroke', 'Butterfly', 'Medley'];
/** One buoy per stroke, from the jetty across the open water on the right. Phones show less of the painting there, so theirs turns back. */
const WIDE: readonly Point[] = [[1175, 1075], [1345, 1000], [1510, 925], [1690, 850]];
const TALL: readonly Point[] = [[1160, 1085], [1300, 1015], [1405, 935], [1390, 850]];

/** Nearer things are drawn bigger. */
const near = (y: number) => 0.8 + (0.75 * (y - 800)) / 300;
const line = (points: readonly Point[]) => `M${points.map((p) => p.join(' ')).join('L')}`;

const Limb = ({ d, width = 5 }: { d: string; width?: number }) => (
  <g fill="none">
    <path d={d} strokeWidth={width + 1.6} />
    <path d={d} stroke={SKIN} strokeWidth={width} />
  </g>
);

/** The swimmer on this line, doing the stroke being learned. */
function StrokeSwimmer({ stroke }: { stroke: number }) {
  return (
    <g stroke={INK} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
      {stroke === 0 && (
        <>
          <Limb d="M-5 4Q-20 -6 -27 6" />
          <Limb d="M5 4Q20 -6 27 6" />
          <circle cy="-3" r="7" fill={SKIN} />
          <path d="M-7 -4Q0 -14 7 -4Z" fill={BLUE} />
        </>
      )}
      {stroke === 1 && (
        <>
          <Limb d="M4 3Q10 -14 5 -31" />
          <Limb d="M-30 3L-38 -5" width={4} />
          <path d="M-34 5Q-14 -4 6 2L6 8H-34Z" fill={SKIN} />
          <circle cx="13" cy="1" r="7" fill={SKIN} />
          <path d="M13 -6A7 7 0 0 1 13 8Z" fill={BLUE} />
        </>
      )}
      {stroke === 2 && (
        <>
          <Limb d="M-4 -2Q-18 -24 -37 -15" />
          <Limb d="M4 -2Q18 -24 37 -15" />
          <path d="M-8 6Q0 -8 8 6Z" fill={SKIN} />
          <circle cy="-6" r="7" fill={SKIN} />
          <path d="M-7 -7Q0 -17 7 -7Z" fill={BLUE} />
          <path d="M-41 -4l-5 -7M-36 1l-8 -2M41 -4l5 -7M36 1l8 -2" stroke={FOAM} strokeWidth="2" />
        </>
      )}
      {stroke === 3 && (
        <>
          <Limb d="M2 0Q12 -22 29 -11" />
          <path d="M-32 6Q-12 -3 4 2L4 8H-32Z" fill={SKIN} />
          <circle cx="8" cy="0" r="7" fill={SKIN} />
          <path d="M1 -1Q8 -12 15 -1Z" fill={BLUE} />
        </>
      )}
      <path d="M-34 9Q-17 2 0 8T34 8M-24 15Q-10 10 4 14T26 14" fill="none" stroke={FOAM} strokeWidth="2" opacity=".8" />
    </g>
  );
}

/** Swimming's second progression (the owner's pick, 16 Dec): the strokes, as a line of blue buoys beside the red one. */
export function StrokesLine({ start, done, tall }: { /** The jetty. */ start: Point; done: number; tall: boolean }) {
  const buoys = tall ? TALL : WIDE;
  const points = [start, ...buoys];
  const big = tall ? 1.15 : 1;
  const [x, y] = points[done];
  const [nx, ny] = points[Math.min(done + 1, buoys.length)];
  // Halfway to the next buoy, or beside the last one
  const swimmer: Point = done === buoys.length ? [x + (tall ? -60 : 62), y + 8] : [(x + nx) / 2, (y + ny) / 2];
  return (
    <g>
      <path d={line(points)} fill="none" stroke="#f3e6c4" strokeWidth="3.5" strokeDasharray="4 13" strokeLinecap="round" opacity=".85" />
      {done > 0 && (
        <>
          <path d={line(points.slice(0, done + 1))} fill="none" stroke="#1a120a" strokeWidth="8.4" strokeLinecap="round" opacity=".25" />
          <path d={line(points.slice(0, done + 1))} fill="none" stroke={BLUE} strokeWidth="5.4" strokeDasharray="19 11" strokeLinecap="round" />
        </>
      )}
      {buoys.map((at, i) => (
        <Buoy key={STROKES[i]} at={at} state={i < done ? 'done' : 'next'} k={2.2 * big * near(at[1])} colour={BLUE} />
      ))}
      <g transform={`translate(${swimmer[0]} ${swimmer[1]}) scale(${1.15 * big * near(y)})`}>
        <StrokeSwimmer stroke={Math.min(done, STROKES.length - 1)} />
      </g>
      {buoys.map(([bx, by], i) => {
        // Phones draw ribbons 1.7 times bigger (runningRoad.module.css); keep them inside the picture
        const half = (STROKES[i].length * 3.7 + 23) * 1.6 * 1.7;
        return (
          <g key={STROKES[i]} transform={`translate(${tall ? Math.min(bx, 1465 - half) : bx} ${by - (tall ? 66 : 58) * near(by)}) scale(1.6)`}>
            <Ribbon at={[0, 0]} text={STROKES[i]} reached={i < done} phone={i === done || i === done - 1} />
          </g>
        );
      })}
    </g>
  );
}
