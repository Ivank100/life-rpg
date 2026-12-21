/** Fines for taking back steps on a later day than they were ticked (rule in lib/game/shop.ts). */
import { randomUUID } from 'node:crypto';
import { eq, sum } from 'drizzle-orm';
import { toDayKey } from '@/lib/game/days';
import { fineFor } from '@/lib/game/shop';
import type { DB } from './client';
import { fines, profile } from './schema';

type Conn = Pick<DB, 'select'>;

/** Coins taken in fines so far. */
export const coinsFined = (conn: Conn): number => Number(conn.select({ n: sum(fines.coins) }).from(fines).get()?.n ?? 0);

export interface TakenStep {
  step: number;
  xp: number;
  doneAt: Date;
}

/** Charges the fines for steps being taken back now, by the hero's own calendar, and returns the total. */
export function fineSteps(conn: Pick<DB, 'select' | 'insert'>, path: string, taken: readonly TakenStep[], now: Date): number {
  const timeZone = conn.select({ tz: profile.timeZone }).from(profile).where(eq(profile.id, 1)).get()?.tz ?? 'UTC';
  const today = toDayKey(now, timeZone);
  const rows = taken
    .map(({ step, xp, doneAt }) => ({ id: randomUUID(), path, step, coins: fineFor(xp, toDayKey(doneAt, timeZone), today), at: now }))
    .filter((r) => r.coins > 0);
  if (rows.length) conn.insert(fines).values(rows).run();
  return rows.reduce((total, r) => total + r.coins, 0);
}
