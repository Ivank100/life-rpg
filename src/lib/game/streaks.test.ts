import { describe, expect, it } from 'vitest';
import { currentStreak } from './streaks';

const today = '2026-11-29';

describe('currentStreak', () => {
  it('is 0 with no activity', () => {
    expect(currentStreak([], today)).toBe(0);
  });

  it('counts consecutive days ending today', () => {
    expect(currentStreak(['2026-11-27', '2026-11-28', '2026-11-29'], today)).toBe(3);
  });

  it('keeps yesterday’s streak alive until today is over', () => {
    expect(currentStreak(['2026-11-27', '2026-11-28'], today)).toBe(2);
  });

  it('breaks after a missed day', () => {
    expect(currentStreak(['2026-11-27'], today)).toBe(0);
    expect(currentStreak(['2026-11-24', '2026-11-25', '2026-11-28', '2026-11-29'], today)).toBe(2);
  });

  it('ignores duplicate days and order', () => {
    expect(currentStreak(['2026-11-29', '2026-11-28', '2026-11-29', '2026-11-28'], today)).toBe(2);
  });
});
