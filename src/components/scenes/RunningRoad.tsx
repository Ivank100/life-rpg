import { ROAD } from "./runningRoad";
import styles from "./runningRoad.module.css";

type Point = readonly [x: number, y: number];

const INK = "#3a2a18";
const RED = "#8e2f25";

/** A name on a small ribbon with folded ends. */
export function Ribbon({
  at: [x, y],
  text,
  reached,
  phone,
  last = false,
}: {
  at: Point;
  text: string;
  reached: boolean;
  /** Kept on phones, where most names are hidden. */ phone: boolean;
  last?: boolean;
}) {
  const w = text.length * 7.4 + 22;
  return (
    <g
      transform={`translate(${x} ${y})`}
      className={phone ? undefined : styles.wideOnly}
    >
      <g className={last ? styles.last : undefined}>
        <g className={styles.ribbon} stroke={INK} strokeWidth="1">
          <path
            d={`M${-w / 2 - 12} 4l8 -7l-8 -7h14v14zM${w / 2 + 12} 4l-8 -7l8 -7h-14v14z`}
            fill="#c2a874"
          />
          <path
            d={`M${-w / 2} -12Q0 -16 ${w / 2} -12V5Q0 1 ${-w / 2} 5Z`}
            fill="#efe1bd"
          />
          <text y="-0.5" stroke="none" fill={reached ? RED : INK}>
            {text}
          </text>
        </g>
      </g>
    </g>
  );
}

/** The courier, mid-stride, in a red tunic with a horn at the hip. */
function Courier({ at: [x, y] }: { at: Point }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g
        className={styles.courier}
        stroke={INK}
        strokeWidth="1.1"
        strokeLinejoin="round"
      >
        <ellipse
          cx="6"
          cy="2"
          rx="20"
          ry="5"
          fill="#000"
          opacity=".25"
          stroke="none"
        />
        <path
          d="M-2 -18L-12 -2L-9 0L1 -14ZM2 -18L10 -4L14 -1L16 -4L6 -18Z"
          fill="#3a2a1c"
        />
        <path d="M-8 -20Q-9 -34 -4 -44L6 -44Q10 -34 9 -20Z" fill="#8f3f3a" />
        <path d="M-8 -28H9" stroke="#3a2a1c" strokeWidth="2" />
        <path
          d="M-6 -42Q-14 -36 -16 -28M5 -42Q12 -40 16 -34"
          fill="none"
          stroke="#8f3f3a"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path d="M8 -28q8 2 6 8q-5 -1 -6 -8z" fill="#c9a24a" />
        <circle cy="-51" r="5.2" fill="#e5d3a8" />
        <path d="M-6 -54Q0 -60 6 -54L5 -52H-5Z" fill="#5a3d1f" />
      </g>
    </g>
  );
}

/**
 * Running's road in golden-hour light, from home to the walled town. The land is a sketch, and each distance run
 * paints it in as far as that stop; the courier stands at the last place reached, and the road on is dotted.
 * Phones and tablets get the same road with more land above and below, cut to fill the room under the title.
 */
export function RunningRoad({ names, done }: { /** The distances, one per stop. */ names: readonly string[]; done: number }) {
  return (
    <>
      {/* CSS shows the one that suits the screen */}
      <Road names={names} done={done} />
      <Road names={names} done={done} tall />
    </>
  );
}

function Road({ names, done, tall = false }: { names: readonly string[]; done: number; tall?: boolean }) {
  const [w, h] = ROAD.view;
  const { stops, home } = ROAD;
  const you = done ? stops[done - 1].at : home;
  const t = ROAD.tall;
  // Wide: cut to the shape of the other old maps (1136 by 560), so the page fits the window. Tall: the box sets the shape.
  const view = tall ? `0 ${-t} ${w} ${h + 2 * t}` : `0 0 ${w} ${((w * 560) / 1136).toFixed(1)}`;
  return (
    <svg
      className={tall ? styles.tall : styles.wide}
      viewBox={view}
      preserveAspectRatio={tall ? 'xMidYMid slice' : undefined}
      role="img"
      aria-label={`A painted road from home to a walled town, ${done} of ${stops.length} places reached.`}
    >
      {tall ? <image href={`/running/tall-${done}.svg`} y={-t} width={w} height={h + 2 * t} /> : <image href={`/running/land-${done}.svg`} width={w} height={h} />}
      <path d={ROAD.road} fill="none" stroke={RED} strokeWidth="2" strokeDasharray="3 7" opacity=".45" />
      {done > 0 && <path d={stops[done - 1].reached} fill="none" stroke={RED} strokeWidth="3.2" strokeDasharray="10 5" strokeLinecap="round" />}
      <g transform={`translate(${w - 90} 64)`} stroke="#6b4a2b" fill="none" strokeWidth="1.2">
        <circle r="30" />
        <circle r="24" />
        <path d="M0 -42L6 -6L0 0L-6 -6ZM0 42L6 6L0 0L-6 6Z" fill={RED} />
        <path d="M-42 0L-6 6L0 0L-6 -6ZM42 0L6 6L0 0L6 -6Z" fill="#6b4a2b" />
      </g>
      <Ribbon at={[home[0], home[1] + 30]} text="Home" reached phone={done === 0} />
      {stops.map(({ at }, i) =>
        // The last name flies over the town, clear of the one before it and of the map's edge
        i <= done ? (
          <Ribbon
            key={names[i]}
            at={i === stops.length - 1 ? [at[0] - 35, at[1] - 72] : [at[0], at[1] + 34]}
            text={names[i]}
            reached={i < done}
            phone={i === done || i === done - 1}
            last={i === stops.length - 1}
          />
        ) : null,
      )}
      <Courier at={[you[0] + 26, you[1] - 2]} />
    </svg>
  );
}
