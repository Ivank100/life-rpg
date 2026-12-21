import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { hero } from '@/lib/heroArt';
import { gearArt, gearView } from './dress';
import { PAINTED } from './painted';
import { coinsFor, findItem, fineFor, itemPicture, paidFor, purse, readGear, SETS, SHOP, SLOTS } from './shop';

describe('the shop', () => {
  it('sells 92 items with their own ids and names, the cheapest first', () => {
    expect(SHOP).toHaveLength(92);
    expect(new Set(SHOP.map((i) => i.id)).size).toBe(92);
    expect(new Set(SHOP.map((i) => i.name)).size).toBe(92);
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
        const svg = hero({ sex, ...gearArt({ [item.slot]: item.id }, sex) });
        for (const [, file] of svg.matchAll(/<image href="([^"]+)"/g)) expect(existsSync(`public${file}`), file).toBe(true);
        expect(svg.includes('<image')).toBe(item.art in PAINTED);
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
    expect(gearArt({ head: 'head-crown', weapon: 'weapon-tome' }, 'm')).toEqual({ wear: { head: 'crown', weapon: 'tome' } });
    expect(gearArt({}, 'm')).toEqual({ wear: {} });
  });

  it('mixes painted and drawn pieces', () => {
    const art = gearArt({ head: 'head-kettle-hat', body: 'body-brigandine', boots: 'boots-ranger', weapon: 'weapon-hatchet' }, 'f');
    expect(art.wear).toEqual({ head: 'painted', boots: 'ranger', weapon: 'slant' });
    expect(art.paint).toContain('brigandine-f.webp');
    expect(art.topped).toContain('kettle-hat.webp');
    expect(gearArt({ head: 'head-ragged-hood' }, 'm').wear.head).toBe('hooded');
    expect(gearArt({ weapon: 'weapon-shepherds-crook' }, 'm').wear.weapon).toBe('staff');
    expect(art.held).toContain('translate(7.2 0)');
    const worn = gearArt({ body: 'body-leather-apron', gloves: 'gloves-patched-gloves', boots: 'boots-riding-boots' }, 'f');
    expect(worn.shod).toContain('riding-boots.webp');
    expect(worn.gloved?.hold).toContain('patched-gloves-hold.webp');
    expect(hero({ sex: 'f', skin: '#123456', ...worn })).not.toContain('{skin}');
  });

  it('widens the picture for weapons that reach far out', () => {
    expect(gearView({ weapon: 'weapon-crossbow' })[2]).toBeGreaterThan(gearView({ weapon: 'weapon-studded-club' })[2]);
    expect(gearView({})).toEqual([36, -30, 328, 846]);
  });
});

it('goes into debt when spent coins are taken back or fined', () => {
  expect(purse(500, 200)).toBe(50);
  expect(purse(100, 200)).toBe(-150);
  expect(purse(500, 200, 30)).toBe(20);
  expect(findItem('nothing')).toBeUndefined();
});

it('pays a coin for two XP, and halves what was bought before that', () => {
  expect(coinsFor(2000)).toBe(1000);
  expect(coinsFor(25)).toBe(12);
  expect(paidFor(400, new Date('2026-12-17'))).toBe(200);
  expect(paidFor(400, new Date('2026-12-19'))).toBe(400);
  expect(paidFor(25, new Date('2026-12-17'))).toBe(12);
});

it('fines a step taken back on a later day half its coins, rounded up', () => {
  expect(fineFor(100, '2026-12-21', '2026-12-21')).toBe(0);
  expect(fineFor(100, '2026-12-20', '2026-12-21')).toBe(25);
  expect(fineFor(30, '2026-12-01', '2026-12-21')).toBe(8);
  expect(fineFor(1, '2026-12-01', '2026-12-21')).toBe(0);
});
