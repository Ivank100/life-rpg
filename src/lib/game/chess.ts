/**
 * Online chess: the Lichess rapid rating, from the first ten games to 2000.
 *
 * Ratings are logged as events. A step counts from the first time the rating
 * reaches it and stays done if the rating drops later, so progress follows
 * the highest rating ever logged. Each step paints one more part of a
 * medieval painting (Codex Manesse, about 1310; public domain).
 */
import { levelInfo, type LevelInfo } from './xp';

export interface ChessStep {
  /** Rating that completes the step; null for the first ten games. */
  rating: number | null;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Epic';
  xp: number;
  /** The part of the painting it colours in. */
  paints: string;
}

/** In order: the mask files in public/chess are numbered to match. */
export const CHESS_STEPS: readonly ChessStep[] = [
  { rating: null, difficulty: 'Easy', xp: 25, paints: 'the drummer' },
  { rating: 1000, difficulty: 'Easy', xp: 25, paints: 'the bagpiper' },
  { rating: 1200, difficulty: 'Medium', xp: 75, paints: 'the trumpeters' },
  { rating: 1400, difficulty: 'Medium', xp: 75, paints: 'the bench' },
  { rating: 1500, difficulty: 'Medium', xp: 75, paints: 'the chessboard' },
  { rating: 1600, difficulty: 'Medium', xp: 75, paints: 'the feathered helmet' },
  { rating: 1700, difficulty: 'Hard', xp: 250, paints: 'the shield' },
  { rating: 1800, difficulty: 'Hard', xp: 250, paints: 'the lady' },
  { rating: 1900, difficulty: 'Hard', xp: 250, paints: 'the nobleman' },
  { rating: 2000, difficulty: 'Epic', xp: 800, paints: 'the blue and gold frame' },
];

/** Lichess ratings never go outside these. */
export const MIN_RATING = 400;
export const MAX_RATING = 4000;

export function isRating(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= MIN_RATING && value <= MAX_RATING;
}

export interface ChessView {
  /** The latest rating, or null before the first one. */
  rating: number | null;
  /** Steps done, which is also how many parts are painted. */
  done: number;
  xp: number;
  level: LevelInfo;
  next: ChessStep | null;
  /** The stretch between the last rating reached and the next one. */
  stretch: { from: number; to: number; fraction: number } | null;
}

/** `ratings` is every logged rating, oldest first. */
export function chessView(ratings: readonly number[]): ChessView {
  const rating = ratings.at(-1) ?? null;
  const peak = ratings.reduce((a, b) => Math.max(a, b), 0);
  // Having a rating at all means the first ten games are played.
  const done = rating === null ? 0 : CHESS_STEPS.filter((s) => s.rating === null || s.rating <= peak).length;
  const xp = CHESS_STEPS.slice(0, done).reduce((sum, s) => sum + s.xp, 0);
  const next = CHESS_STEPS[done] ?? null;

  let stretch: ChessView['stretch'] = null;
  if (rating !== null && next?.rating) {
    const from = CHESS_STEPS[done - 1].rating ?? MIN_RATING;
    const fraction = Math.min(1, Math.max(0, (rating - from) / (next.rating - from)));
    stretch = { from, to: next.rating, fraction };
  }
  return { rating, done, xp, level: levelInfo(xp), next, stretch };
}
