/**
 * `npm run db:seed` creates a new save file with the starter quests.
 *
 *   --demo   also invent three weeks of history (for trying the app out)
 *   --reset  erase the existing save first (asks nothing, so be sure)
 *
 * Without --reset it refuses to touch a database that already has a hero,
 * so it can't wipe real progress by accident.
 */
import { randomUUID } from 'node:crypto';
import { awardFor, levelsFromXp } from '@/lib/game/character';
import { toDayKey } from '@/lib/game/days';
import { STARTER_QUESTS } from '@/lib/game/starter';
import { STAT_KEYS, statRecord, type StatKey } from '@/lib/game/stats';
import { totalXpForLevel } from '@/lib/game/xp';
import { DATABASE_PATH, getDb } from './client';
import { attributeBase, completions, profile, quests } from './schema';

const args = new Set(process.argv.slice(2));
const demo = args.has('--demo');
const reset = args.has('--reset');

const db = getDb();

if (db.select().from(profile).get() && !reset) {
  console.error(`A save file already exists in ${DATABASE_PATH}.`);
  console.error('Run with --reset to erase it and start over.');
  process.exit(1);
}

const DAY = 86_400_000;
const now = new Date();
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const journeyStart = demo ? new Date(now.getTime() - 21 * DAY) : null;
const startingLevels: Record<StatKey, number> = demo
  ? { body: 3, mind: 5, wealth: 2, bonds: 4, will: 3, adventure: 2 }
  : statRecord(() => 1);

// Small deterministic random generator, so --demo gives the same history every time.
let seed = 0x5eed;
function random(): number {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

db.transaction((tx) => {
  if (reset) {
    tx.delete(completions).run();
    tx.delete(quests).run();
    tx.delete(attributeBase).run();
    tx.delete(profile).run();
  }

  tx.insert(profile)
    .values({
      id: 1,
      name: demo ? 'Aldric the Unready' : '',
      mainQuest: demo ? 'Build a life I don’t need a vacation from' : '',
      timeZone,
      createdAt: journeyStart ?? now,
      setupAt: journeyStart,
    })
    .run();

  const baseXp = statRecord((k) => totalXpForLevel(startingLevels[k]));
  tx.insert(attributeBase)
    .values(STAT_KEYS.map((stat) => ({ stat, baseXp: baseXp[stat] })))
    .run();

  const questRows = STARTER_QUESTS.map((q, i) => ({
    ...q,
    id: randomUUID(),
    sortOrder: i,
    createdAt: journeyStart ?? now,
  }));
  tx.insert(quests).values(questRows).run();

  if (!demo || !journeyStart) return;

  // Invent history: each daily is done on most days, with Body the most
  // reliable and Discipline the least. Adventure is left to go rusty.
  const odds: Record<StatKey, number> = { body: 0.8, mind: 0.65, wealth: 0.5, bonds: 0.55, will: 0.4, adventure: 0 };
  const running = { ...baseXp };
  const finish = (q: (typeof questRows)[number], at: Date) => {
    const award = awardFor(q.tier, q.stat, levelsFromXp(running));
    running[q.stat] += award.xp;
    tx.insert(completions)
      .values({
        id: randomUUID(),
        questId: q.id,
        questTitle: q.title,
        stat: q.stat,
        tier: q.tier,
        ...award,
        completedAt: at,
        localDay: toDayKey(at, timeZone),
      })
      .run();
  };

  const events: { q: (typeof questRows)[number]; at: Date }[] = [];
  for (let d = 20; d >= 1; d--) {
    for (const q of questRows.filter((r) => r.kind === 'daily')) {
      if (random() < odds[q.stat]) {
        const at = new Date(now.getTime() - d * DAY + Math.floor(random() * 10) * 3_600_000 - 5 * 3_600_000);
        events.push({ q, at });
      }
    }
  }
  // Two dailies already done today, and two one-time quests finished.
  const daily = (title: string) => questRows.find((r) => r.title === title)!;
  events.push({ q: daily('Sleep 7+ hours'), at: new Date(now.getTime() - 3 * 3_600_000) });
  events.push({ q: daily('Read or study for 20 minutes'), at: new Date(now.getTime() - 3_600_000) });
  events.push({ q: daily('Go somewhere you have never been'), at: new Date(now.getTime() - 15 * DAY) });
  events.push({ q: daily('Call a family member'), at: new Date(now.getTime() - 9 * DAY) });

  events.sort((a, b) => a.at.getTime() - b.at.getTime()).forEach((e) => finish(e.q, e.at));
});

const count = db.select().from(completions).all().length;
console.log(`Save file created in ${DATABASE_PATH}`);
console.log(demo ? `Demo hero with ${count} completed quests over three weeks.` : 'Fresh hero at level 1.');
