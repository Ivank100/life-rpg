import styles from './chess.module.css';

type Point = readonly [number, number];

const PER_KNOT = 16;

interface Layout {
  width: number;
  gold: string;
  start: Point;
  left: number;
  span: number;
  /** The middle of the first row, and the distance to each row below it. */
  top: number;
  rowGap: number;
  /** Space under the middle of the last row. */
  foot: number;
  /** How far the stem swings out past the end coins between rows. */
  swing: number;
}

const WIDE: Layout = { width: 548, gold: 'vine-gold', start: [10, 40], left: 48, span: 392, top: 66, rowGap: 128, foot: 56, swing: 60 };
/** Three coins to a row, so the leaves fit between them. */
const PHONE: Layout = { width: 358, gold: 'coins-gold', start: [30, 34], left: 70, span: 218, top: 60, rowGap: 106, foot: 48, swing: 24 };
const PHONE_ROW = 3;

const WAVE = 9;
const rowY = (l: Layout, row: number) => l.top + row * l.rowGap;

/** The coins snake right along one row and back along the next. A last coin on its own sits in the middle. */
function layCoins(l: Layout, count: number, perRow: number): Point[] {
  return Array.from({ length: count }, (_, i): Point => {
    const row = Math.floor(i / perRow);
    const place = i % perRow;
    const alone = place === 0 && i === count - 1;
    const along = alone ? l.span / 2 : (place * l.span) / (perRow - 1);
    return [row % 2 ? l.left + l.span - along : l.left + along, rowY(l, row) + (place % 2 ? -WAVE : WAVE)];
  });
}

/** Where the stem turns from this row to the next: on the right, then the left, and so on. */
const bendAfter = (l: Layout, row: number): Point => [row % 2 ? l.left - l.swing : l.left + l.span + l.swing, rowY(l, row + 0.5) + WAVE];

/** Points along a smooth curve through the coins (Catmull-Rom), PER_KNOT for each stretch. */
function layStem(l: Layout, coins: Point[], perRow: number): Point[] {
  const knots: Point[] = [l.start];
  coins.forEach((coin, i) => {
    if (i > 0 && i % perRow === 0) knots.push(bendAfter(l, i / perRow - 1));
    knots.push(coin);
  });
  const k = [knots[0], ...knots, knots[knots.length - 1]];
  const out: Point[] = [];
  for (let i = 1; i < k.length - 2; i++) {
    for (let j = 0; j < PER_KNOT; j++) {
      const t = j / PER_KNOT;
      const at = (d: 0 | 1) => {
        const [a, b, c, e] = [k[i - 1][d], k[i][d], k[i + 1][d], k[i + 2][d]];
        return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t * t + (3 * b - a - 3 * c + e) * t ** 3);
      };
      out.push([Math.round(at(0) * 10) / 10, Math.round(at(1) * 10) / 10]);
    }
  }
  out.push(knots[knots.length - 1]);
  return out;
}

const line = (points: readonly Point[]) => 'M' + points.map((p) => p.join(' ')).join('L');

/** Gold leaf, catching the light. Each drawing needs its own id. */
function Gold({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#f3dc94" />
      <stop offset=".45" stopColor="#c9992f" />
      <stop offset=".6" stopColor="#e9c869" />
      <stop offset="1" stopColor="#a97a1f" />
    </linearGradient>
  );
}

function Coin({ at: [x, y], label, index, done, r }: { at: Point; label: string | null; index: number; done: number; r: number }) {
  const state = index < done ? styles.coinDone : index === done ? styles.coinNext : styles.coin;
  return (
    <g className={state} transform={`translate(${x} ${y})`}>
      <circle r={r} />
      {index < done ? <circle className={styles.rim} r={r - 4.5} /> : null}
      {label === null ? (
        <path d="M0-14a6 6 0 0 1 4 10.5h3v3H3c0 5 2 7.5 5 9.5v4H-8v-4c3-2 5-4.5 5-9.5h-4v-3h3A6 6 0 0 1 0-14z" />
      ) : (
        <text y="6" fontSize={18}>
          {label}
        </text>
      )}
    </g>
  );
}

function Leaf({ at: [x, y], turn, blue }: { at: Point; turn: number; blue?: boolean }) {
  return (
    <g className={blue ? styles.trefoil : styles.heart} transform={`translate(${x} ${y}) rotate(${turn})`}>
      <path className={styles.stalk} d="M0 0V14" />
      {blue ? (
        <>
          <circle cx="-8" cy="18" r="8" />
          <circle cx="8" cy="18" r="8" />
          <circle cx="0" cy="30" r="8" />
        </>
      ) : (
        <path d="M0 12C-6 4-17 8-14 19C-12 27-4 31 1 42C5 31 13 27 14 18C16 8 6 4 0 12Z" />
      )}
      <path className={styles.vein} d="M0 14Q1 24 0 33" />
    </g>
  );
}

interface VineProps {
  /** One label per step, an even number of them (wide screens use two rows); null draws a pawn. */
  labels: readonly (string | null)[];
  done: number;
  /** A tag part of the way to the next coin. */
  tag?: { text: string; fraction: number } | null;
}

/** Wide screens: the vine, with a tag at today's rating. */
export function Vine(props: VineProps) {
  return <Drawing {...props} layout={WIDE} perRow={props.labels.length / 2} className={styles.vine} />;
}

/** Phones: the same vine on more rows. The bar above it shows today's rating, so there's no tag. */
export function Coins(props: Omit<VineProps, 'tag'>) {
  return <Drawing {...props} layout={PHONE} perRow={PHONE_ROW} className={styles.coins} />;
}

/** The steps as gold coins on a painted vine, which grows leaves as it goes. */
function Drawing({ labels, done, tag, layout, perRow, className }: VineProps & { layout: Layout; perRow: number; className: string }) {
  const coins = layCoins(layout, labels.length, perRow);
  const rows = Math.ceil(labels.length / perRow);
  const whole = layStem(layout, coins, perRow);
  // Where a coin sits on the stem. The curve has an extra knot at each bend.
  const stemIndex = (coin: number) => (coin + 1 + Math.floor(coin / perRow)) * PER_KNOT;
  let grown = 0;
  if (done > 0) {
    grown = stemIndex(done - 1);
    if (tag && done < coins.length) {
      const span = stemIndex(done) - grown;
      // Keep the tag in the gap between the two coins.
      grown = Math.round(grown + span * (0.28 + 0.4 * tag.fraction));
    }
  }
  const tip = whole[grown];
  const leaves = coins.map((c, i) => {
    if (i + 1 >= done) return null;
    const row = Math.floor(i / perRow);
    if (i % perRow === perRow - 1) return <Leaf key={i} at={bendAfter(layout, row)} turn={row % 2 ? 90 : -90} />;
    // Leaves point up, except along the bottom of a two-row vine.
    const up = row === 0 || rows > 2;
    return <Leaf key={i} at={[(c[0] + coins[i + 1][0]) / 2, rowY(layout, row)]} turn={up ? 180 : 0} blue={i % 2 === 0} />;
  });
  return (
    <svg className={className} viewBox={`0 0 ${layout.width} ${rowY(layout, rows - 1) + layout.foot}`} aria-hidden="true">
      <Gold id={layout.gold} />
      <path className={styles.trail} d={line(whole)} />
      {done > 0 ? (
        <>
          <path className={styles.stemEdge} d={line(whole.slice(0, grown + 1))} />
          <path className={styles.stem} d={line(whole.slice(0, grown + 1))} />
        </>
      ) : null}
      {leaves}
      {coins.map((c, i) => (
        <Coin key={i} at={c} label={labels[i]} index={i} done={done} r={i === coins.length - 1 ? 33 : 27} />
      ))}
      {tag && done > 0 && done < coins.length ? (
        <g className={styles.tag} transform={`translate(${tip[0]} ${tip[1]})`}>
          <path d="M0-5l-7-12h14z" />
          <rect x="-27" y="-43" width="54" height="27" rx="3" />
          <text y="-23" fontSize={19}>
            {tag.text}
          </text>
        </g>
      ) : null}
    </svg>
  );
}
