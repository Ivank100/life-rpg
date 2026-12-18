import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { hero } from '@/lib/heroArt';
import { findItem, gearArt, itemPicture, purse, readGear, SETS, SHOP, SLOTS } from './shop';

describe('the shop', () => {
  it('sells 66 items with their own ids and names, the cheapest first', () => {
    expect(SHOP).toHaveLength(66);
    expect(new Set(SHOP.map((i) => i.id)).size).toBe(66);
    expect(new Set(SHOP.map((i) => i.name)).size).toBe(66);
    for (const slot of SLOTS) {
      const prices = SHOP.filter((i) => i.slot === slot).map((i) => i.price);
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
    }
  });

  it('has four pieces in every set, no weapon in any, and more loose armour than sets', () => {
    for (const set of Object.keys(SETS)) expect(SHOP.filter((i) => i.set === set).map((i) => i.slot)).toEqual(['head', 'body', 'gloves', 'boots']);
    const armour = SHOP.filter((i) => i.slot !== 'weapon');
    expect(armour.filter((i) => !i.set).length).toBeGreaterThan(armour.filter((i) => i.set).length);
  });

  it('has a picture and a drawing for every item, for men and women', () => {
    for (const sex of ['m', 'f'] as const) {
      const plain = hero({ sex });
      for (const item of SHOP) {
        expect(existsSync(`public${itemPicture(item, sex)}`), itemPicture(item, sex)).toBe(true);
        const svg = hero({ sex, wear: gearArt({ [item.slot]: item.id }) });
        expect(svg).not.toBe(plain);
        expect(svg).not.toMatch(/undefined|NaN/);
      }
    }
  }, 30_000);
});

describe('gear', () => {
  const owned = new Set(['head-crown', 'boots-frost']);
  it('keeps only known items the hero owns, in their own slot', () => {
    expect(readGear({ head: 'head-crown', boots: 'boots-frost', body: 'body-king', weapon: 'head-crown', gloves: 5, tail: 'x' }, owned)).toEqual({ head: 'head-crown', boots: 'boots-frost' });
    expect(readGear({ head: 'boots-frost' }, owned)).toEqual({});
    expect(readGear(null, owned)).toEqual({});
  });

  it('turns into names for the drawing', () => {
    expect(gearArt({ head: 'head-crown', weapon: 'weapon-tome' })).toEqual({ head: 'crown', weapon: 'tome' });
    expect(gearArt({})).toEqual({});
  });
});

it('never shows less than an empty purse', () => {
  expect(purse(500, 200)).toBe(300);
  expect(purse(100, 200)).toBe(0);
  expect(findItem('nothing')).toBeUndefined();
});
