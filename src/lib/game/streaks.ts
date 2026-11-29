import { addDays, type DayKey } from './days';

/**
 * Consecutive active days ending today, or ending yesterday when today has
 * nothing yet (a streak isn't broken until the day is over).
 */
export function currentStreak(activeDays: Iterable<DayKey>, today: DayKey): number {
  const days = new Set(activeDays);
  let cursor: DayKey;
  if (days.has(today)) cursor = today;
  else if (days.has(addDays(today, -1))) cursor = addDays(today, -1);
  else return 0;

  let streak = 0;
  while (days.has(cursor)) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}
