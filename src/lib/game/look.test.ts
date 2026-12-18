import { describe, expect, it } from 'vitest';
import { hero } from '@/lib/heroArt';
import { CLOTHES, defaultLook, lookArt, lookOptions, MAX_NAME, readLook, readName } from './look';

describe('readLook', () => {
  it('keeps a good look as it is', () => {
    const look = { ...defaultLook('f'), hair: 'Two braids', mark: 'Scar', eyes: 'Green' };
    expect(readLook(look)).toEqual(look);
  });

  it('falls back for unknown names and drops anything extra', () => {
    expect(readLook({ ...defaultLook('m'), hair: '"><script>', beard: 7, extra: 1 })).toEqual(defaultLook('m'));
  });

  it('only knows hair for the chosen hero', () => {
    expect(readLook({ ...defaultLook('m'), hair: 'Linen cap' })?.hair).toBe('Short');
  });

  it('refuses what isn’t a look', () => {
    for (const bad of [null, undefined, 'm', {}, { sex: 'x' }, []]) expect(readLook(bad)).toBeNull();
  });
});

describe('readName', () => {
  it('tidies spaces and allows no name', () => {
    expect(readName('  Sir   Bold ')).toBe('Sir Bold');
    expect(readName('   ')).toBe('');
  });

  it('refuses long names and other types', () => {
    expect(readName('x'.repeat(MAX_NAME + 1))).toBeNull();
    expect(readName(5)).toBeNull();
  });
});

describe('the drawing', () => {
  it('draws every hairstyle, beard and mark under every kind of hat', () => {
    for (const sex of ['m', 'f'] as const) {
      const { hair, beard, mark } = lookOptions(sex);
      // Nothing, a hood, a closed helmet, a brimmed hat and a crown: each hides the hair its own way
      for (const head of [undefined, 'ranger', 'doom', 'mage', 'crown']) {
        // One of each per drawing, so every choice gets drawn without trying every mix
        hair.forEach((h, i) => {
          const look = { ...defaultLook(sex), hair: h, beard: beard[i % beard.length], mark: mark[i % mark.length] };
          expect(hero({ ...lookArt(look), wear: { head } })).not.toMatch(/NaN|undefined/);
        });
      }
    }
  }, 20_000);

  it('is the same every time, so the server and the browser agree', () => {
    const art = lookArt({ ...defaultLook('m'), clothes: CLOTHES[2][0], beard: 'Braided' });
    expect(hero(art)).toBe(hero(art));
  });
});
