import { beforeEach, describe, expect, it } from 'vitest';
import { chessRatings, logChessRating, undoChessRating } from './chessStore';
import { openDb, type DB } from './client';

let db: DB;
const NOW = new Date('2026-12-08T15:00:00Z');

beforeEach(() => {
  db = openDb(':memory:');
});

describe('logChessRating', () => {
  it('reports what a rating painted, and nothing twice', () => {
    expect(logChessRating(db, 1941, NOW)).toMatchObject({ ok: true, value: { painted: 9, xp: 1100, levelUp: 7 } });
    expect(logChessRating(db, 1880, NOW)).toMatchObject({ ok: true, value: { painted: 0, xp: 0, levelUp: null } });
    expect(logChessRating(db, 1950, NOW)).toMatchObject({ ok: true, value: { painted: 0 } });
    expect(logChessRating(db, 2003, NOW)).toMatchObject({ ok: true, value: { painted: 1, xp: 800, levelUp: 9 } });
    expect(chessRatings(db)).toEqual([1941, 1880, 1950, 2003]);
  });

  it('refuses impossible ratings', () => {
    expect(logChessRating(db, 19410, NOW).ok).toBe(false);
    expect(chessRatings(db)).toEqual([]);
  });
});

describe('undoChessRating', () => {
  it('takes a rating back once', () => {
    const r = logChessRating(db, 1500, NOW);
    if (!r.ok) throw new Error(r.error);
    expect(undoChessRating(db, r.value.logId)).toMatchObject({ ok: true, value: { rating: 1500 } });
    expect(undoChessRating(db, r.value.logId).ok).toBe(false);
    expect(chessRatings(db)).toEqual([]);
  });
});
