import { CHESS_STEPS } from '@/lib/game/chess';
import styles from './ChessPage.module.css';

type Point = readonly [number, number];

/* The ten coins snake right along the top row and back along the bottom one. */
const COINS: Point[] = [
  ...[0, 1, 2, 3, 4].map((i): Point => [48 + i * 98, i % 2 ? 57 : 75]),
  ...[0, 1, 2, 3, 4].map((i): Point => [440 - i * 99, i % 2 ? 185 : 203]),
];
const KNOTS: Point[] = [[10, 40], ...COINS.slice(0, 5), [500, 139], ...COINS.slice(5)];
const PER_KNOT = 16;

/** Points along a smooth curve through the knots (Catmull-Rom), PER_KNOT for each stretch. */
const STEM: Point[] = (() => {
  const k = [KNOTS[0], ...KNOTS, KNOTS[KNOTS.length - 1]];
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
  out.push(KNOTS[KNOTS.length - 1]);
  return out;
})();

/** Where a coin sits on the stem. The curve has an extra knot at each bend. */
const stemIndex = (coin: number) => (coin < 5 ? coin + 1 : coin + 2) * PER_KNOT;
const line = (points: readonly Point[]) => 'M' + points.map((p) => p.join(' ')).join('L');

function Coin({ at: [x, y], index, done, r }: { at: Point; index: number; done: number; r: number }) {
  const state = index < done ? styles.coinDone : index === done ? styles.coinNext : styles.coin;
  const { rating } = CHESS_STEPS[index];
  return (
    <g className={state} transform={`translate(${x} ${y})`}>
      <circle r={r} />
      {rating === null ? (
        <path d="M0-14a6 6 0 0 1 4 10.5h3v3H3c0 5 2 7.5 5 9.5v4H-8v-4c3-2 5-4.5 5-9.5h-4v-3h3A6 6 0 0 1 0-14z" />
      ) : (
        <text y="6" fontSize={18}>
          {rating}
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

/** Wide screens: the ratings as coins on a painted vine, with a tag at today's rating. */
export function Vine({ done, rating, fraction }: { done: number; rating: number | null; fraction: number }) {
  let grown = 0;
  if (done > 0) {
    grown = stemIndex(done - 1);
    if (done < COINS.length) {
      const span = stemIndex(done) - grown;
      // Keep the tag in the gap between the two coins.
      grown = Math.round(grown + span * (0.28 + 0.4 * fraction));
    }
  }
  const tip = STEM[grown];
  const leaves = COINS.map((c, i) => {
    if (i + 1 >= done || i === 4 || i === 9) return null;
    const x = (c[0] + COINS[i + 1][0]) / 2;
    return <Leaf key={i} at={[x, i < 5 ? 66 : 194]} turn={i < 5 ? 180 : 0} blue={i % 2 === (i < 5 ? 0 : 1)} />;
  });
  return (
    <svg className={styles.vine} viewBox="0 0 548 250" aria-hidden="true">
      <path className={styles.trail} d={line(STEM)} />
      {done > 0 ? (
        <>
          <path className={styles.stemEdge} d={line(STEM.slice(0, grown + 1))} />
          <path className={styles.stem} d={line(STEM.slice(0, grown + 1))} />
        </>
      ) : null}
      {leaves}
      {done > 5 ? <Leaf at={[500, 139]} turn={-90} /> : null}
      {COINS.map((c, i) => (
        <Coin key={i} at={c} index={i} done={done} r={i === 9 ? 33 : 27} />
      ))}
      {done > 0 && done < COINS.length ? (
        <g className={styles.tag} transform={`translate(${tip[0]} ${tip[1]})`}>
          <path d="M0-5l-7-12h14z" />
          <rect x="-27" y="-43" width="54" height="27" rx="3" />
          <text y="-23" fontSize={19}>
            {rating}
          </text>
        </g>
      ) : null}
    </svg>
  );
}

/** Phones: the same ten coins, bigger and plainer. */
export function Coins({ done }: { done: number }) {
  const at = (i: number): Point => (i < 5 ? [35 + i * 72, 34] : [323 - (i - 5) * 72, 116]);
  const bend = 'M35 34H323C366 34 366 116 323 116H';
  const reached = done > 0 ? at(done - 1)[0] : 0;
  const path = done > 5 ? `${bend}${reached}` : `M35 34H${reached}`;
  return (
    <svg className={styles.coins} viewBox="0 0 358 150" aria-hidden="true">
      <path className={styles.trail} d={`${bend}35`} />
      {done > 0 ? (
        <>
          <path className={styles.stemEdge} d={path} />
          <path className={styles.stem} d={path} />
        </>
      ) : null}
      {CHESS_STEPS.map((_, i) => (
        <Coin key={i} at={at(i)} index={i} done={done} r={28} />
      ))}
    </svg>
  );
}
