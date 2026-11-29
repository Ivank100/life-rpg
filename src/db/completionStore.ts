/**
 * Finishing quests. A completion is one row in the event log; XP, levels,
 * streaks and the chronicle are all derived from those rows, so undoing a
 * completion is simply deleting its row.
 */
import { randomUUID } from 'node:crypto';
import { and, eq, isNull, sql } from 'drizzle-orm';
import { awardFor, levelsFromXp } from '@/lib/game/character';
import { toDayKey } from '@/lib/game/days';
import { isStatKey, statRecord, type StatKey, type StatRecord } from '@/lib/game/stats';
import { levelInfo } from '@/lib/game/xp';
import type { DB } from './client';
import { fail, ok, QUEST_NOT_FOUND, type StoreResult } from './result';
import { attributeBase, completions, profile, quests } from './schema';

type Conn = Pick<DB, 'select'>;

/** Current XP per attribute: starting XP plus every completion that still counts. */
export function xpTotals(conn: Conn): StatRecord<number> {
  const xp = statRecord(() => 0);
  for (const b of conn.select().from(attributeBase).all()) if (isStatKey(b.stat)) xp[b.stat] += b.baseXp;
  const sums = conn
    .select({ stat: completions.stat, total: sql<number>`sum(${completions.xp})` })
    .from(completions)
    .where(isNull(completions.forfeitedAt))
    .groupBy(completions.stat)
    .all();
  for (const r of sums) if (isStatKey(r.stat)) xp[r.stat] += Number(r.total) || 0;
  return xp;
}

/** The hero's "today", in their own time zone. */
export function heroDay(conn: Conn, now: Date): string | null {
  const hero = conn.select({ timeZone: profile.timeZone }).from(profile).where(eq(profile.id, 1)).get();
  return hero ? toDayKey(now, hero.timeZone) : null;
}

export interface CompletionReceipt {
  completionId: string;
  questTitle: string;
  stat: StatKey;
  xp: number;
  multiplier: number;
  /** The new level, if this completion crossed one. */
  levelUp: number | null;
}

export function completeQuest(db: DB, questId: string, now = new Date()): StoreResult<CompletionReceipt> {
  return db.transaction((tx) => {
    const localDay = heroDay(tx, now);
    if (!localDay) return fail('There’s no hero yet. Create one first.');

    const quest = tx
      .select()
      .from(quests)
      .where(and(eq(quests.id, questId), isNull(quests.archivedAt)))
      .get();
    if (!quest) return fail(QUEST_NOT_FOUND);

    // A daily counts once per day; a one-time quest counts once ever.
    const already = tx
      .select({ id: completions.id })
      .from(completions)
      .where(
        quest.kind === 'daily'
          ? and(eq(completions.questId, questId), eq(completions.localDay, localDay))
          : eq(completions.questId, questId),
      )
      .get();
    if (already) {
      return fail(quest.kind === 'daily' ? `“${quest.title}” is already done today.` : `“${quest.title}” is already complete.`);
    }

    // The reward uses the levels as they are now, catch-up bonus included.
    const xp = xpTotals(tx);
    const before = levelsFromXp(xp);
    const award = awardFor(quest.tier, quest.stat, before);
    const completionId = randomUUID();
    tx.insert(completions)
      .values({
        id: completionId,
        questId,
        questTitle: quest.title,
        stat: quest.stat,
        tier: quest.tier,
        ...award,
        completedAt: now,
        localDay,
      })
      .run();

    const after = levelInfo(xp[quest.stat] + award.xp).level;
    return ok({
      completionId,
      questTitle: quest.title,
      stat: quest.stat,
      xp: award.xp,
      multiplier: award.multiplier,
      levelUp: after > before[quest.stat] ? after : null,
    });
  });
}

/** Take back one completion of the hero's own quests (the Undo after ticking one). Path steps use undoPathStep. */
export function undoCompletion(db: DB, completionId: string): StoreResult<{ questTitle: string }> {
  const row = db
    .delete(completions)
    .where(and(eq(completions.id, completionId), eq(completions.source, 'quest')))
    .returning({ questTitle: completions.questTitle })
    .get();
  return row ? ok(row) : fail('That completion was already taken back.');
}

/** Untick a daily quest for today. */
export function uncompleteToday(db: DB, questId: string, now = new Date()): StoreResult<{ questTitle: string }> {
  return db.transaction((tx) => {
    const localDay = heroDay(tx, now);
    if (!localDay) return fail('There’s no hero yet. Create one first.');
    const row = tx
      .delete(completions)
      .where(and(eq(completions.questId, questId), eq(completions.localDay, localDay)))
      .returning({ questTitle: completions.questTitle })
      .get();
    return row ? ok(row) : fail('That quest isn’t marked done today.');
  });
}
