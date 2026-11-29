import 'server-only';
import { asc, eq, isNull } from 'drizzle-orm';
import { io } from 'next/cache';
import { getDb } from '@/db/client';
import { attributeBase, completions, profile, quests } from '@/db/schema';
import { buildSheet, type CharacterSheet } from '@/lib/game/sheet';
import { statRecord } from '@/lib/game/stats';

/**
 * Loads the hero's save and builds the character sheet, or returns null when
 * there is no save yet.
 *
 * better-sqlite3 answers synchronously, so without `io()` Next.js would run
 * this query once at build time and serve that frozen result forever.
 * `await io()` marks everything after it as per-request.
 */
export async function getCharacterSheet(): Promise<CharacterSheet | null> {
  await io();
  const db = getDb();

  const hero = db.select().from(profile).where(eq(profile.id, 1)).get();
  if (!hero) return null;

  const bases = db.select().from(attributeBase).all();
  const baseXp = statRecord((k) => bases.find((b) => b.stat === k)?.baseXp ?? 0);

  const activeQuests = db
    .select({ id: quests.id, title: quests.title, stat: quests.stat, tier: quests.tier, kind: quests.kind })
    .from(quests)
    .where(isNull(quests.archivedAt))
    .orderBy(asc(quests.sortOrder), asc(quests.createdAt))
    .all();

  const log = db.select().from(completions).all();

  return buildSheet({
    profile: hero,
    baseXp,
    quests: activeQuests,
    completions: log,
    now: new Date(),
  });
}
