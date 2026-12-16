/** Creating the hero, and changing their name or looks later. Progress is never touched. */
import { eq } from 'drizzle-orm';
import { MAX_NAME, readLook, readName } from '@/lib/game/look';
import { STAT_KEYS } from '@/lib/game/stats';
import type { DB } from './client';
import { fail, ok, type StoreResult } from './result';
import { attributeBase, profile } from './schema';

export function saveHero(db: DB, rawName: unknown, rawLook: unknown, timeZone: string, now = new Date()): StoreResult {
  const name = readName(rawName);
  if (name === null) return fail(`Names can be up to ${MAX_NAME} letters long.`);
  const look = readLook(rawLook);
  if (!look) return fail('That hero couldn’t be read. Reload the page and try again.');
  db.transaction((tx) => {
    const row = tx.select({ setupAt: profile.setupAt }).from(profile).where(eq(profile.id, 1)).get();
    if (row) {
      tx.update(profile).set({ name, look, setupAt: row.setupAt ?? now }).where(eq(profile.id, 1)).run();
    } else {
      tx.insert(profile).values({ id: 1, name, look, timeZone, createdAt: now, setupAt: now }).run();
      // The old pillar pages expect a starting number for each
      tx.insert(attributeBase).values(STAT_KEYS.map((stat) => ({ stat, baseXp: 0 }))).onConflictDoNothing().run();
    }
  });
  return ok(null);
}
