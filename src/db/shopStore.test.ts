import { beforeEach, describe, expect, it } from 'vitest';
import { defaultLook } from '@/lib/game/look';
import { openDb, type DB } from './client';
import { saveHero } from './heroStore';
import { ownedItems, profile } from './schema';
import { buyItem, coinsPaid, ownedIds, takeOff, wearItem } from './shopStore';
import { coinsFined } from './fineStore';
import { findItem, purse } from '@/lib/game/shop';
import { buildHero } from '@/lib/game/skills';
import { doneSteps, tickStep, untickSteps } from './skillStore';

const SHOP_PRICE = (id: string) => findItem(id)?.price ?? NaN;
const coinsNow = () => purse(buildHero(doneSteps(db), 0).xp, coinsPaid(db), coinsFined(db));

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

  it('counts the debt in what is missing', () => {
    const monday = new Date('2026-12-21T05:00:00Z'); // noon in Bangkok
    tickStep(db, 'first-aid', 2, monday);
    expect(buyItem(db, 'boots-ranger', monday).ok).toBe(true); // 25 coins
    untickSteps(db, 'first-aid', [1, 2], monday); // the same day: no fine, but the 25 spent are owed
    expect(coinsNow()).toBe(-25);
    expect(buyItem(db, 'gloves-ranger')).toEqual({ ok: false, error: `You need ${SHOP_PRICE('gloves-ranger') + 25} more coins for that.` });
  });

  it('fines a step taken back on a later day, by the hero’s own calendar', () => {
    tickStep(db, 'first-aid', 1, new Date('2026-12-21T16:30:00Z')); // 23:30 in Bangkok
    const late = untickSteps(db, 'first-aid', [1], new Date('2026-12-21T17:30:00Z')); // 00:30 the next day there
    expect(late).toEqual({ ok: true, value: { fined: 6 } }); // half of 12 coins
    expect(coinsFined(db)).toBe(6);
    expect(coinsNow()).toBe(-6);
    tickStep(db, 'first-aid', 1, new Date('2026-12-22T03:00:00Z'));
    expect(untickSteps(db, 'first-aid', [1], new Date('2026-12-22T09:00:00Z'))).toEqual({ ok: true, value: { fined: 0 } });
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
