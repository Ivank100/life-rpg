import { ROAD } from "./runningRoad";
import styles from "./runningRoad.module.css";
import { Runner } from "./Runner";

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

/**
 * Running's road in golden-hour light, from home to the walled town. The land is a sketch, and each distance run
 * paints it in as far as that stop; the courier stands at the last place reached, and the road on is dotted. Every time beaten makes him faster (Runner).
 * Phones and tablets get the same road with more land above and below, cut to fill the room under the title.
 */
export function RunningRoad(props: { /** The distances, one per stop. */ names: readonly string[]; done: number; /** Times beaten. */ speed: number }) {
  return (
    <>
      {/* CSS shows the one that suits the screen */}
      <Road {...props} />
      <Road {...props} tall />
    </>
  );
}

function Road({ names, done, speed, tall = false }: { names: readonly string[]; done: number; speed: number; tall?: boolean }) {
  const [w, h] = ROAD.view;
  const { stops, home } = ROAD;
  // Beside the last stop; at first just outside home, clear of the first name
  const [x, y] = done ? [stops[done - 1].at[0] + 26, stops[done - 1].at[1] - 2] : [home[0] + 38, home[1] - 22];
  const t = ROAD.tall;
  // Wide: cut to the shape of the other old maps (1136 by 560), so the page fits the window. Tall: the box sets the shape.
  const view = tall ? `0 ${-t} ${w} ${h + 2 * t}` : `0 0 ${w} ${((w * 560) / 1136).toFixed(1)}`;
  return (
    <svg
      className={tall ? styles.tall : styles.wide}
      viewBox={view}
      preserveAspectRatio={tall ? 'xMidYMid slice' : undefined}
      role="img"
      aria-label={`A painted road from home to a walled town, ${done} of ${stops.length} places reached and ${speed} of 5 times beaten.`}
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
        // The last name flies over the town, clear of the one before it, of the map's edge and of the courier's banner
        i <= done ? (
          <Ribbon
            key={names[i]}
            at={i === stops.length - 1 ? [at[0] - (speed === 0 ? 35 : tall ? 185 : 155), at[1] - 72] : [at[0], at[1] + 34]}
            text={names[i]}
            reached={i < done}
            phone={i === done || i === done - 1}
            last={i === stops.length - 1}
          />
        ) : null,
      )}
      {/* Bigger on phones, and clear of the map's edge there */}
      <g transform={`translate(${tall ? Math.min(x, 985) : x} ${y}) scale(${tall ? 1.9 : 1.2})`}>
        <Runner speed={speed} />
      </g>
    </svg>
  );
}
