import { describe, expect, it } from 'vitest';
import { levelInfo, totalXpForLevel, xpToNext } from './xp';

describe('xpToNext', () => {
  it('follows the curve, rounded to multiples of 5', () => {
    expect(xpToNext(1)).toBe(25);
    expect(xpToNext(2)).toBe(65);
    expect(xpToNext(9)).toBe(540);
    for (let l = 1; l <= 50; l++) expect(xpToNext(l) % 5).toBe(0);
  });

  it('never gets cheaper as levels rise', () => {
    for (let l = 1; l < 100; l++) expect(xpToNext(l + 1)).toBeGreaterThan(xpToNext(l));
  });
});

describe('levelInfo', () => {
  it('starts every attribute at level 1', () => {
    expect(levelInfo(0)).toEqual({ level: 1, xpIntoLevel: 0, xpForNext: 25 });
  });

  it('levels up exactly at the threshold', () => {
    expect(levelInfo(24).level).toBe(1);
    expect(levelInfo(25)).toEqual({ level: 2, xpIntoLevel: 0, xpForNext: 65 });
    expect(levelInfo(totalXpForLevel(10)).level).toBe(10);
    expect(totalXpForLevel(10)).toBe(2305);
  });

  it('round-trips with totalXpForLevel', () => {
    for (let l = 2; l <= 40; l++) {
      expect(levelInfo(totalXpForLevel(l)).level).toBe(l);
      expect(levelInfo(totalXpForLevel(l) - 1).level).toBe(l - 1);
    }
  });

  it('treats bad input as zero XP', () => {
    expect(levelInfo(-50).level).toBe(1);
    expect(levelInfo(Number.NaN).level).toBe(1);
  });
});
