import { beforeEach, describe, expect, it } from 'vitest';
import { defaultLook } from '@/lib/game/look';
import { openDb, type DB } from './client';
import { saveHero } from './heroStore';
import { ownedItems, profile } from './schema';
import { buyItem, coinsPaid, ownedIds, takeOff, wearItem } from './shopStore';
import { tickStep, untickSteps } from './skillStore';

let db: DB;
beforeEach(() => {
  db = openDb(':memory:');
  saveHero(db, 'Ada', defaultLook('f'), 'Asia/Bangkok');
});
const gear = () => db.select({ gear: profile.gear }).from(profile).get()?.gear;

describe('buying', () => {
  it('needs enough coins, and says how many are missing', () => {
    expect(buyItem(db, 'boots-ranger')).toEqual({ ok: false, error: 'You need 25 more coins for that.' });
    tickStep(db, 'first-aid', 1); // 25 XP, so 12 coins
    expect(buyItem(db, 'boots-ranger')).toEqual({ ok: false, error: 'You need 13 more coins for that.' });
    expect(db.select().from(ownedItems).all()).toEqual([]);
  });

  it('pays, keeps the price, and puts the item on', () => {
    tickStep(db, 'first-aid', 3);
    expect(buyItem(db, 'boots-ranger').ok).toBe(true);
    expect(coinsPaid(db)).toBe(25);
    expect([...ownedIds(db)]).toEqual(['boots-ranger']);
    expect(gear()).toEqual({ boots: 'boots-ranger' });
    expect(buyItem(db, 'boots-ranger')).toEqual({ ok: false, error: 'You already own that.' });
  });

  it('keeps what was bought when its step is taken back, but the coins must be earned again', () => {
    const tick = tickStep(db, 'first-aid', 3);
    buyItem(db, 'boots-ranger');
    if (tick.ok) untickSteps(db, 'first-aid', tick.value.steps);
    expect(ownedIds(db).has('boots-ranger')).toBe(true);
    tickStep(db, 'first-aid', 1);
    expect(buyItem(db, 'gloves-ranger').ok).toBe(false);
  });

  it('counts half of what was paid before coins were halved', () => {
    db.insert(ownedItems).values([{ item: 'head-plague', price: 300, boughtAt: new Date('2026-12-17') }, { item: 'boots-wolf', price: 50, boughtAt: new Date('2026-12-19') }]).run();
    expect(coinsPaid(db)).toBe(200);
  });

  it('refuses what the shop doesn’t have', () => {
    for (const id of ['boots-crocs', '', null, {}]) expect(buyItem(db, id).ok).toBe(false);
  });
});

describe('wearing', () => {
  it('changes one slot at a time, and only to owned items', () => {
    tickStep(db, 'first-aid', 7);
    buyItem(db, 'boots-ranger');
    buyItem(db, 'gloves-ranger');
    expect(gear()).toEqual({ boots: 'boots-ranger', gloves: 'gloves-ranger' });
    expect(takeOff(db, 'boots').ok).toBe(true);
    expect(gear()).toEqual({ gloves: 'gloves-ranger' });
    expect(wearItem(db, 'boots-ranger').ok).toBe(true);
    expect(gear()).toEqual({ boots: 'boots-ranger', gloves: 'gloves-ranger' });
    expect(wearItem(db, 'head-crown')).toEqual({ ok: false, error: 'You don’t own that yet.' });
    expect(takeOff(db, 'tail').ok).toBe(false);
  });

  it('survives changing the hero’s looks', () => {
    tickStep(db, 'first-aid', 7);
    buyItem(db, 'boots-ranger');
    saveHero(db, 'Bo', defaultLook('m'), 'Asia/Bangkok');
    expect(gear()).toEqual({ boots: 'boots-ranger' });
  });
});
