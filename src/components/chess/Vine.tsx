import styles from './chess.module.css';

type Point = readonly [number, number];

const PER_KNOT = 16;

/** The coins snake right along the top row and back along the bottom one. */
function layCoins(perRow: number): Point[] {
  const row = Array.from({ length: perRow }, (_, i) => i);
  const gap = 392 / (perRow - 1);
  return [...row.map((i): Point => [48 + i * gap, i % 2 ? 57 : 75]), ...row.map((i): Point => [440 - i * (gap + 1), i % 2 ? 185 : 203])];
}

/** Points along a smooth curve through the coins (Catmull-Rom), PER_KNOT for each stretch. */
function layStem(coins: Point[], perRow: number): Point[] {
  const knots: Point[] = [[10, 40], ...coins.slice(0, perRow), [500, 139], ...coins.slice(perRow)];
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

function Coin({ at: [x, y], label, index, done, r }: { at: Point; label: string | null; index: number; done: number; r: number }) {
  const state = index < done ? styles.coinDone : index === done ? styles.coinNext : styles.coin;
  return (
    <g className={state} transform={`translate(${x} ${y})`}>
      <circle r={r} />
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
  /** One label per step, an even number of them; null draws a pawn. */
  labels: readonly (string | null)[];
  done: number;
  /** A tag part of the way to the next coin. */
  tag?: { text: string; fraction: number } | null;
}

/** Wide screens: the steps as coins on a painted vine. */
export function Vine({ labels, done, tag }: VineProps) {
  const perRow = labels.length / 2;
  const coins = layCoins(perRow);
  const whole = layStem(coins, perRow);
  // Where a coin sits on the stem. The curve has an extra knot at each bend.
  const stemIndex = (coin: number) => (coin < perRow ? coin + 1 : coin + 2) * PER_KNOT;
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
    if (i + 1 >= done || i === perRow - 1) return null;
    const x = (c[0] + coins[i + 1][0]) / 2;
    return <Leaf key={i} at={[x, i < perRow ? 66 : 194]} turn={i < perRow ? 180 : 0} blue={i % 2 === 0} />;
  });
  return (
    <svg className={styles.vine} viewBox="0 0 548 250" aria-hidden="true">
      <path className={styles.trail} d={line(whole)} />
      {done > 0 ? (
        <>
          <path className={styles.stemEdge} d={line(whole.slice(0, grown + 1))} />
          <path className={styles.stem} d={line(whole.slice(0, grown + 1))} />
        </>
      ) : null}
      {leaves}
      {done > perRow ? <Leaf at={[500, 139]} turn={-90} /> : null}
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

/** Phones: the same coins, bigger and plainer. */
export function Coins({ labels, done }: Omit<VineProps, 'tag'>) {
  const perRow = labels.length / 2;
  const gap = 288 / (perRow - 1);
  const at = (i: number): Point => (i < perRow ? [35 + i * gap, 34] : [323 - (i - perRow) * gap, 116]);
  const bend = 'M35 34H323C366 34 366 116 323 116H';
  const reached = done > 0 ? at(done - 1)[0] : 0;
  const path = done > perRow ? `${bend}${reached}` : `M35 34H${reached}`;
  return (
    <svg className={styles.coins} viewBox="0 0 358 150" aria-hidden="true">
      <path className={styles.trail} d={`${bend}35`} />
      {done > 0 ? (
        <>
          <path className={styles.stemEdge} d={path} />
          <path className={styles.stem} d={path} />
        </>
      ) : null}
      {labels.map((label, i) => (
        <Coin key={i} at={at(i)} label={label} index={i} done={done} r={28} />
      ))}
    </svg>
  );
}
