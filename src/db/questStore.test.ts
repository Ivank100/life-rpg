import { randomUUID } from 'node:crypto';
import { asc, eq } from 'drizzle-orm';
import { beforeEach, describe, expect, it } from 'vitest';
import { MAX_ACTIVE_QUESTS, type QuestDraft } from '@/lib/game/quests';
import { openDb, type DB } from './client';
import { archiveQuest, createQuest, reorderQuests, restoreQuest, updateQuest } from './questStore';
import { completions, quests } from './schema';

let db: DB;
beforeEach(() => {
  db = openDb(':memory:');
});

const draft = (title: string, overrides: Partial<QuestDraft> = {}): QuestDraft => ({
  title,
  stat: 'body',
  tier: 'easy',
  kind: 'daily',
  ...overrides,
});

function add(title: string, overrides: Partial<QuestDraft> = {}): string {
  const r = createQuest(db, draft(title, overrides));
  if (!r.ok) throw new Error(r.error);
  return r.value.id;
}

function complete(questId: string, title = 'Old title') {
  db.insert(completions)
    .values({
      id: randomUUID(),
      questId,
      questTitle: title,
      stat: 'body',
      tier: 'easy',
      baseXp: 10,
      multiplier: 1,
      xp: 10,
      completedAt: new Date('2026-11-28T08:00:00Z'),
      localDay: '2026-11-28',
    })
    .run();
}

const order = (kind: 'daily' | 'once') =>
  db
    .select({ title: quests.title })
    .from(quests)
    .where(eq(quests.kind, kind))
    .orderBy(asc(quests.sortOrder))
    .all()
    .map((r) => r.title);

const get = (id: string) => db.select().from(quests).where(eq(quests.id, id)).get()!;

describe('createQuest', () => {
  it('appends to the end of its own list', () => {
    add('A');
    add('B');
    add('X', { kind: 'once' });
    expect(order('daily')).toEqual(['A', 'B']);
    expect(order('once')).toEqual(['X']);
    expect(get(add('C')).sortOrder).toBe(2);
  });

  it('refuses once the log is full', () => {
    for (let i = 0; i < MAX_ACTIVE_QUESTS; i++) add(`Q${i}`);
    expect(createQuest(db, draft('One too many')).ok).toBe(false);
  });
});

describe('updateQuest', () => {
  it('changes the quest but not its past completions', () => {
    const id = add('Sleep');
    complete(id, 'Sleep');
    expect(updateQuest(db, id, draft('Sleep 8 hours', { tier: 'medium' })).ok).toBe(true);
    expect(get(id)).toMatchObject({ title: 'Sleep 8 hours', tier: 'medium' });
    expect(db.select().from(completions).get()).toMatchObject({ questTitle: 'Sleep', tier: 'easy', xp: 10 });
  });

  it('moves a quest to the end of its new list when its type changes', () => {
    add('Daily A');
    const id = add('Daily B');
    add('Once A', { kind: 'once' });
    expect(updateQuest(db, id, draft('Daily B', { kind: 'once' })).ok).toBe(true);
    expect(order('once')).toEqual(['Once A', 'Daily B']);
  });

  it('keeps the type fixed once the quest has history', () => {
    const id = add('Sleep');
    complete(id);
    const r = updateQuest(db, id, draft('Sleep', { kind: 'once' }));
    expect(r.ok).toBe(false);
    expect(get(id).kind).toBe('daily');
  });

  it('can’t edit a removed or unknown quest', () => {
    const id = add('Gone');
    archiveQuest(db, id);
    expect(updateQuest(db, id, draft('Back?')).ok).toBe(false);
    expect(updateQuest(db, 'nope', draft('Who?')).ok).toBe(false);
  });
});

describe('archiveQuest / restoreQuest', () => {
  it('hides a quest, keeps its history, and can bring it back', () => {
    const id = add('Read');
    complete(id);
    expect(archiveQuest(db, id)).toEqual({ ok: true, value: { title: 'Read' } });
    expect(get(id).archivedAt).toBeInstanceOf(Date);
    expect(db.select().from(completions).all()).toHaveLength(1);

    expect(archiveQuest(db, id).ok).toBe(false); // already removed
    expect(restoreQuest(db, id).ok).toBe(true);
    expect(get(id).archivedAt).toBeNull();
    expect(restoreQuest(db, id).ok).toBe(false); // not removed
  });
});

describe('reorderQuests', () => {
  it('saves the new order', () => {
    const a = add('A');
    const b = add('B');
    const c = add('C');
    expect(reorderQuests(db, 'daily', [c, a, b]).ok).toBe(true);
    expect(order('daily')).toEqual(['C', 'A', 'B']);
  });

  it('rejects a list that is out of date', () => {
    const a = add('A');
    const b = add('B');
    const c = add('C');
    expect(reorderQuests(db, 'daily', [b, a]).ok).toBe(false); // missing C
    expect(reorderQuests(db, 'daily', [a, a, b]).ok).toBe(false); // duplicate
    expect(reorderQuests(db, 'daily', [a, b, c, 'ghost']).ok).toBe(false); // unknown id
    archiveQuest(db, c);
    expect(reorderQuests(db, 'daily', [a, b, c]).ok).toBe(false); // removed quest
    expect(reorderQuests(db, 'daily', [b, a]).ok).toBe(true);
  });

  it('only expects the one-time quests that are still open', () => {
    const done = add('Done', { kind: 'once' });
    const x = add('X', { kind: 'once' });
    const y = add('Y', { kind: 'once' });
    complete(done);
    expect(reorderQuests(db, 'once', [y, x, done]).ok).toBe(false);
    expect(reorderQuests(db, 'once', [y, x]).ok).toBe(true);
  });
});
