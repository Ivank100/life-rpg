import { describe, expect, it } from 'vitest';
import { addDays, daysBetween, formatLongDay, isValidTimeZone, toDayKey } from './days';

describe('toDayKey', () => {
  it('uses the hero’s time zone, not UTC', () => {
    const instant = new Date('2026-03-01T04:30:00Z');
    expect(toDayKey(instant, 'America/New_York')).toBe('2026-02-28'); // 23:30 the evening before
    expect(toDayKey(instant, 'Asia/Tokyo')).toBe('2026-03-01');
    expect(toDayKey(instant, 'UTC')).toBe('2026-03-01');
  });

  it('switches day exactly at local midnight across a DST change', () => {
    // New York springs forward on 2026-03-08 (EST -5 → EDT -4).
    expect(toDayKey(new Date('2026-03-08T04:59:00Z'), 'America/New_York')).toBe('2026-03-07');
    expect(toDayKey(new Date('2026-03-08T05:00:00Z'), 'America/New_York')).toBe('2026-03-08');
    expect(toDayKey(new Date('2026-03-09T03:59:00Z'), 'America/New_York')).toBe('2026-03-08');
    expect(toDayKey(new Date('2026-03-09T04:00:00Z'), 'America/New_York')).toBe('2026-03-09');
  });
});

describe('addDays / daysBetween', () => {
  it('handles month, year and leap-day boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2026-03-07', 2)).toBe('2026-03-09'); // across DST, no skipped day
  });

  it('counts whole days', () => {
    expect(daysBetween('2026-03-07', '2026-03-10')).toBe(3);
    expect(daysBetween('2026-03-10', '2026-03-07')).toBe(-3);
    expect(daysBetween('2026-11-29', '2026-11-29')).toBe(0);
  });

  it('rejects malformed days', () => {
    expect(() => addDays('29/11/2026', 1)).toThrow();
  });
});

describe('formatLongDay', () => {
  it('writes the day out for headings, whatever the server’s time zone', () => {
    expect(formatLongDay('2026-11-29')).toBe('Sunday, 29 November');
    expect(formatLongDay('2028-02-29')).toBe('Tuesday, 29 February');
  });
});

describe('isValidTimeZone', () => {
  it('accepts IANA zones and rejects nonsense', () => {
    expect(isValidTimeZone('Europe/Kyiv')).toBe(true);
    expect(isValidTimeZone('Mars/Olympus_Mons')).toBe(false);
  });
});
