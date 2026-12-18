import { beforeEach, describe, expect, it } from 'vitest';
import { defaultLook } from '@/lib/game/look';
import { openDb, type DB } from './client';
import { saveHero } from './heroStore';
import { profile } from './schema';
import { doneSteps, tickStep } from './skillStore';

let db: DB;
beforeEach(() => {
  db = openDb(':memory:');
});

const T1 = new Date('2026-12-16T08:00:00Z');
const T2 = new Date('2026-12-17T08:00:00Z');
const saved = () => db.select().from(profile).all();

describe('saveHero', () => {
  it('creates the hero in an empty save', () => {
    expect(saveHero(db, ' Ada ', defaultLook('f'), 'Asia/Bangkok', T1).ok).toBe(true);
    expect(saved()).toEqual([{ id: 1, name: 'Ada', mainQuest: '', timeZone: 'Asia/Bangkok', createdAt: T1, setupAt: T1, look: defaultLook('f'), gear: null }]);
  });

  it('gives an older save its looks and keeps its progress, days and time zone', () => {
    db.insert(profile).values({ id: 1, name: '', timeZone: 'Asia/Bangkok', createdAt: T1 }).run();
    tickStep(db, 'running-distance', 3, T1);
    expect(saveHero(db, '', defaultLook('m'), 'Europe/London', T2).ok).toBe(true);
    expect(saved()[0]).toMatchObject({ name: '', timeZone: 'Asia/Bangkok', createdAt: T1, setupAt: T2, look: defaultLook('m') });
    expect(doneSteps(db).get('running-distance')).toEqual([1, 2, 3]);
  });

  it('changes the hero later without moving the day they were created', () => {
    saveHero(db, 'Ada', defaultLook('f'), 'Asia/Bangkok', T1);
    saveHero(db, 'Bea', { ...defaultLook('f'), hair: 'Bun' }, 'Asia/Bangkok', T2);
    expect(saved()[0]).toMatchObject({ name: 'Bea', setupAt: T1, look: { hair: 'Bun' } });
  });

  it('refuses a bad name or look and writes nothing', () => {
    expect(saveHero(db, 'x'.repeat(25), defaultLook('m'), 'UTC').ok).toBe(false);
    expect(saveHero(db, 'Ada', { sex: 'dragon' }, 'UTC').ok).toBe(false);
    expect(saved()).toEqual([]);
  });
});
