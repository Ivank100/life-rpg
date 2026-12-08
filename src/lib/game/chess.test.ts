import { describe, expect, it } from 'vitest';
import { BOARD_STEPS, boardView, CHESS_STEPS, chessLevel, chessView, isRating } from './chess';

describe('chessView', () => {
  it('starts with a bare sketch', () => {
    expect(chessView([])).toMatchObject({ rating: null, done: 0, xp: 0, next: CHESS_STEPS[0], stretch: null });
  });

  it('counts the first ten games as soon as there is a rating', () => {
    expect(chessView([850])).toMatchObject({ done: 1, xp: 25, stretch: { from: 400, to: 1000, fraction: 0.75 } });
  });

  it('puts 1941 at nine parts, 1,100 XP and level 7', () => {
    const v = chessView([1941]);
    expect(v).toMatchObject({ done: 9, xp: 1100, stretch: { from: 1900, to: 2000 } });
    expect(chessLevel(v, boardView(0))).toEqual({ level: 7, xpIntoLevel: 175, xpForNext: 380 });
    expect(v.stretch!.fraction).toBeCloseTo(0.41);
  });

  it('keeps what is painted when the rating drops', () => {
    expect(chessView([1941, 1850])).toMatchObject({ rating: 1850, done: 9, xp: 1100, stretch: { from: 1900, fraction: 0 } });
  });

  it('finishes at 2000', () => {
    expect(chessView([1941, 2000, 1990])).toMatchObject({ done: 10, xp: 1900, next: null, stretch: null });
  });
});

describe('boardView', () => {
  it('goes from a club to FIDE Master for 6,200 XP', () => {
    expect(boardView(0)).toEqual({ done: 0, xp: 0, next: BOARD_STEPS[0] });
    expect(boardView(8)).toEqual({ done: 8, xp: 6200, next: null });
  });

  it('adds to the same Chess level as online play', () => {
    expect(chessLevel(chessView([1941]), boardView(1))).toMatchObject({ level: 7, xpIntoLevel: 200 });
    expect(chessLevel(chessView([1941]), boardView(3)).level).toBe(8);
  });
});

describe('isRating', () => {
  it('accepts whole Lichess ratings only', () => {
    expect([400, 1941, 4000].every(isRating)).toBe(true);
    expect([399, 4001, 1500.5, NaN, '1500', null].some(isRating)).toBe(false);
  });
});
