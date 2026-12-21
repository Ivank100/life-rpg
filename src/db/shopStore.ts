/** Buying and wearing items. Coins are derived: what the hero's XP brought minus what was paid (lib/game/shop.ts). */
import { eq } from 'drizzle-orm';
import { boardView, chessView } from '@/lib/game/chess';
import { findItem, paidFor, purse, readGear, SLOTS, type Gear } from '@/lib/game/shop';
import { buildHero } from '@/lib/game/skills';
import { boardStepsDone, chessRatings } from './chessStore';
import type { DB } from './client';
import { fail, ok, type StoreResult } from './result';
import { ownedItems, profile } from './schema';
import { coinsFined } from './fineStore';
import { doneSteps } from './skillStore';

const UNKNOWN = 'The shop doesn’t have that. Reload the page and try again.';
const NOT_YOURS = 'You don’t own that yet.';

type Conn = Pick<DB, 'select'>;

export const ownedIds = (conn: Conn): Set<string> => new Set(conn.select({ item: ownedItems.item }).from(ownedItems).all().map((r) => r.item));

/** Coins spent so far. */
export const coinsPaid = (conn: Conn): number => conn.select().from(ownedItems).all().reduce((sum, r) => sum + paidFor(r.price, r.boughtAt), 0);

function coinsNow(conn: Conn): number {
  const { xp } = buildHero(doneSteps(conn), chessView(chessRatings(conn)).xp + boardView(boardStepsDone(conn)).xp);
  return purse(xp, coinsPaid(conn), coinsFined(conn));
}

function changeGear(conn: Pick<DB, 'select' | 'update'>, change: (gear: Gear) => Gear): void {
  const row = conn.select({ gear: profile.gear }).from(profile).where(eq(profile.id, 1)).get();
  conn.update(profile).set({ gear: change(readGear(row?.gear, ownedIds(conn))) }).where(eq(profile.id, 1)).run();
}

/** Buys an item and puts it on. */
export function buyItem(db: DB, id: unknown, now = new Date()): StoreResult {
  const item = findItem(id);
  if (!item) return fail(UNKNOWN);
  return db.transaction((tx) => {
    if (ownedIds(tx).has(item.id)) return fail('You already own that.');
    const missing = item.price - coinsNow(tx);
    if (missing > 0) return fail(`You need ${missing} more coins for that.`);
    tx.insert(ownedItems).values({ item: item.id, price: item.price, boughtAt: now }).run();
    changeGear(tx, (gear) => ({ ...gear, [item.slot]: item.id }));
    return ok(null);
  });
}

export function wearItem(db: DB, id: unknown): StoreResult {
  const item = findItem(id);
  if (!item) return fail(UNKNOWN);
  return db.transaction((tx) => {
    if (!ownedIds(tx).has(item.id)) return fail(NOT_YOURS);
    changeGear(tx, (gear) => ({ ...gear, [item.slot]: item.id }));
    return ok(null);
  });
}

/** Back to the starting clothes in one slot. */
export function takeOff(db: DB, slot: unknown): StoreResult {
  if (!SLOTS.some((s) => s === slot)) return fail(UNKNOWN);
  db.transaction((tx) => changeGear(tx, (gear) => Object.fromEntries(Object.entries(gear).filter(([s]) => s !== slot))));
  return ok(null);
}
