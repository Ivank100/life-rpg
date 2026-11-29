/**
 * Calendar days in the hero's own time zone.
 *
 * Daily quests, streaks and rust all work in whole days. A "day" is a
 * 'YYYY-MM-DD' string in the hero's time zone, so a quest done at 23:30 counts
 * for that evening, wherever the server's clock happens to be. Day arithmetic
 * works on the calendar date itself (not on instants), so daylight-saving
 * changes can never skip or repeat a day.
 */
export type DayKey = string;

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatterFor(timeZone: string): Intl.DateTimeFormat {
  let f = formatters.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' });
    formatters.set(timeZone, f);
  }
  return f;
}

export function isValidTimeZone(timeZone: string): boolean {
  try {
    formatterFor(timeZone);
    return true;
  } catch {
    return false;
  }
}

/** The calendar day `instant` falls on in `timeZone`. */
export function toDayKey(instant: Date, timeZone: string): DayKey {
  const parts = formatterFor(timeZone).formatToParts(instant);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

function parse(day: DayKey): [number, number, number] {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  if (!m) throw new Error(`Not a day key: ${day}`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

export function addDays(day: DayKey, n: number): DayKey {
  const [y, mo, d] = parse(day);
  const date = new Date(Date.UTC(y, mo - 1, d + n));
  return date.toISOString().slice(0, 10);
}

const longDay = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' });

/** "Sunday, 29 November": a day key written out, for page headings. */
export function formatLongDay(day: DayKey): string {
  const [y, m, d] = parse(day);
  const parts = longDay.formatToParts(new Date(Date.UTC(y, m - 1, d)));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('weekday')}, ${get('day')} ${get('month')}`;
}

/** Whole days from `from` to `to` (positive when `to` is later). */
export function daysBetween(from: DayKey, to: DayKey): number {
  const [y1, m1, d1] = parse(from);
  const [y2, m2, d2] = parse(to);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
}
