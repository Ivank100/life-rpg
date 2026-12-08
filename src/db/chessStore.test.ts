import { beforeEach, describe, expect, it } from 'vitest';
import { boardStepsDone, chessRatings, completeBoardStep, logChessRating, onlineFinishedAt, undoBoardStep, undoChessRating } from './chessStore';
import { openDb, type DB } from './client';

let db: DB;
const NOW = new Date('2026-12-08T15:00:00Z');

beforeEach(() => {
  db = openDb(':memory:');
});

describe('logChessRating', () => {
  it('reports what a rating painted, and nothing twice', () => {
    expect(logChessRating(db, 1941, NOW)).toMatchObject({ ok: true, value: { painted: 9, reward: { xp: 1100, before: { level: 1 }, after: { level: 7 } } } });
    expect(logChessRating(db, 1880, NOW)).toMatchObject({ ok: true, value: { painted: 0, reward: { xp: 0, earned: [] } } });
    expect(logChessRating(db, 1950, NOW)).toMatchObject({ ok: true, value: { painted: 0 } });
    expect(onlineFinishedAt(db)).toBeNull();
    expect(logChessRating(db, 2003, NOW)).toMatchObject({ ok: true, value: { painted: 1, reward: { xp: 800, after: { level: 9 }, earned: [{ id: 'chess-online' }] } } });
    expect(chessRatings(db)).toEqual([1941, 1880, 1950, 2003]);
    logChessRating(db, 2050, new Date('2026-12-20T15:00:00Z'));
    expect(onlineFinishedAt(db)).toEqual(NOW);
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

describe('over the board', () => {
  it('ticks steps in order and shares the Chess level', () => {
    logChessRating(db, 1941, NOW);
    expect(completeBoardStep(db, 2, NOW).ok).toBe(false);
    expect(completeBoardStep(db, 1, NOW)).toMatchObject({ ok: true, value: { reward: { xp: 25, before: { level: 7 }, after: { level: 7 } } } });
    expect(completeBoardStep(db, 1, NOW).ok).toBe(false);
    completeBoardStep(db, 2, NOW);
    expect(completeBoardStep(db, 3, NOW)).toMatchObject({ ok: true, value: { reward: { xp: 250, after: { level: 8 } } } });
  });

  it('takes back only the last step', () => {
    completeBoardStep(db, 1, NOW);
    completeBoardStep(db, 2, NOW);
    expect(undoBoardStep(db, 1).ok).toBe(false);
    expect(undoBoardStep(db, 2).ok).toBe(true);
    expect(boardStepsDone(db)).toBe(1);
  });

  it('stops after the last step', () => {
    for (let s = 1; s <= 8; s++) expect(completeBoardStep(db, s, NOW).ok).toBe(true);
    expect(completeBoardStep(db, 9, NOW).ok).toBe(false);
  });
});
