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
import { defaultLook } from '@/lib/game/look';
import { STARTER_QUESTS } from '@/lib/game/starter';
import { STAT_KEYS, statRecord, type StatKey } from '@/lib/game/stats';
import { totalXpForLevel } from '@/lib/game/xp';
import { backupsEnabled, labelledBackup } from './backup';
import { BACKUP_DIR, DATABASE_PATH, getDb } from './client';
import { abandonPath, completePathStep, startPath } from './pathStore';
import { attributeBase, completions, pathRuns, profile, quests, ratingLogs, skillSteps } from './schema';

const args = new Set(process.argv.slice(2));
const demo = args.has('--demo');
const reset = args.has('--reset');

const db = getDb();

const hasSave = !!db.select().from(profile).get();
if (hasSave && !reset) {
  console.error(`A save file already exists in ${DATABASE_PATH}.`);
  console.error('Run with --reset to erase it and start over.');
  db.$client.close();
  process.exit(1);
}
if (hasSave && backupsEnabled()) {
  const copy = labelledBackup(db.$client, DATABASE_PATH, BACKUP_DIR, 'before-reset');
  console.log(`Your previous save was copied to ${copy}`);
}

const DAY = 86_400_000;
const now = new Date();
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const journeyStart = demo ? new Date(now.getTime() - 21 * DAY) : null;
const startingLevels: Record<StatKey, number> = demo
  ? { body: 3, mind: 5, wealth: 2, social: 4, spirit: 3, adventure: 2, creative: 3 }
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
    tx.delete(skillSteps).run();
    tx.delete(ratingLogs).run();
    tx.delete(completions).run();
    tx.delete(pathRuns).run();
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
      look: demo ? defaultLook('m') : null, // without one, the app opens on character creation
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
  const odds: Record<StatKey, number> = { body: 0.8, mind: 0.65, wealth: 0.5, social: 0.55, spirit: 0.45, adventure: 0, creative: 0.5 };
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

// Demo paths: one under way, one just begun, one finished and one abandoned.
if (demo) {
  const at = (daysAgo: number) => new Date(now.getTime() - daysAgo * DAY);
  const must = <T>(r: { ok: true; value: T } | { ok: false; error: string }): T => {
    if (!r.ok) throw new Error(r.error);
    return r.value;
  };
  const walk = (pathId: string, startedDaysAgo: number, stepDaysAgo: number[]) => {
    const { runId } = must(startPath(db, pathId, at(startedDaysAgo)));
    stepDaysAgo.forEach((d, i) => must(completePathStep(db, runId, i + 1, at(d))));
    return runId;
  };
  walk('spirit-stillness', 20, [19, 17, 15, 13, 12]); // finished
  walk('body-marathon', 18, [17, 10]); // two steps in
  walk('creative-guitar', 6, [5]); // just begun
  must(abandonPath(db, walk('social-reconnect', 15, [14]), at(9))); // given up
}

const count = db.select().from(completions).all().length;
console.log(`Save file created in ${DATABASE_PATH}`);
console.log(demo ? `Demo hero with ${count} completed quests over three weeks.` : 'Fresh hero at level 1.');
db.$client.close();
