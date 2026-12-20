/**
 * Shop pieces painted with Gemini on our base figure and cut out (public/shop/gemini, made by the scripts in
 * ~/Documents/gemini-kit, see HANDOFF.md). The rest of the shop is drawn in code (heroArt.js). Painted on the man;
 * a chest piece has a narrowed copy for her.
 */
import type { HeroArt } from '@/lib/heroArt';
import type { Sex } from './look';
import type { Slot } from './shop';

export interface Painted {
  /** How the hand closes round a weapon: straight unless it says slanted (axes). A staff is straight too, and passes in front of the shoulder. */
  grip?: 'grip' | 'slant' | 'staff';
  /** A hood rather than a helmet: open down to the collar, with the hero's own hair and neck in it. */
  hood?: boolean;
  /** Reaches out so far that the hero's picture has to be wider. */
  wide?: boolean;
  /** Gloves: the main colour, for the fist we draw round a slanted handle. */
  hand?: string;
  /** Gloves without fingertips: where the hero's own skin shows, under the open and the closed hand. */
  skin?: { open: string; hold: string };
  /** A chest piece with an open collar: where the hero's own skin shows under it. */
  neck?: string;
}

/** By the item's `art` in shop.ts, which is also its file name. */
export const PAINTED: Readonly<Record<string, Painted>> = {
  'ragged-hood': { hood: true },
  'kettle-hat': {},
  brigandine: {},
  'quilted-jack': {},
  'padded-gambeson': {},
  'riveted-brigandine': {},
  'dark-scale': {},
  'winged-plate': {},
  'strap-club': {},
  'studded-club': {},
  'rusty-sword': {},
  hatchet: { grip: 'slant', wide: true },
  'bearded-axe': { wide: true },
  'flanged-mace': {},
  crossbow: { wide: true },
  'steel-arbalest': { wide: true },
  'dragonhead-crossbow': { wide: true },
  'crystal-sword': {},
  'leather-apron': { neck: 'M162.5 175.3L166.4 174.2L173.0 174.6L200.0 191.0L228.5 174.6L231.5 174.2L238.3 175.3L227.9 186.3L222.4 192.9L208.7 195.1L207.0 204.4L202.6 215.4L198.8 218.2L193.8 216.0L189.5 204.4L187.3 194.5L180.7 195.1L173.0 189.1L168.0 186.9Z' },
  'pilgrims-habit': { neck: 'M166 178L182 171H224L238 178L203 208Z' },
  'shepherds-crook': { grip: 'staff' },
  'foot-wraps': {},
  'ankle-boots': {},
  'riding-boots': {},
  'patched-gloves': {
    hand: '#6b4c36',
    skin: {
      open: 'M276.7 424L286.9 428L284.2 438L279.2 439.4L276.1 435.5ZM289.3 442.4L308.2 442.4L305.2 451.7L295 456.8L288.2 459.2L284.2 456Z',
      hold: 'M105.1 427.6L114.4 424.9L112 439.2L107.7 440.6L104.2 437.6ZM82.6 439.7L92.5 438.5L92.5 447.8L88.2 446Z',
    },
  },
  'polished-gauntlets': { hand: '#97a4ae' },
};

const image = (name: string, more = '') => `<image href="/shop/gemini/${name}.webp" x="-250" y="-90" width="900" height="900"${more}/>`;

const file = (art: string, slot: Slot, sex: Sex) => `${art}${slot === 'body' ? `-${sex}` : ''}`;

/** The shelf's picture: the piece trimmed close. */
export const paintedTile = (art: string, slot: Slot, sex: Sex) => `/shop/gemini/${slot === 'body' ? `${art}-tile-${sex}` : `${art}-tile`}.webp`;

/**
 * The piece as a part of the hero's SVG. The pictures are the 1024px base figure, drawn with viewBox "-250 -90 900 900".
 * Only a weapon needs moving for her: across to her hand. (`hero()` narrows boots and gloves itself.)
 */
export function paintedLayer(art: string, slot: Slot, sex: Sex): string {
  if (slot === 'gloves') throw new Error('Gloves have two pictures: use paintedGloves');
  const toHerHand = slot === 'weapon' && sex === 'f' ? ' transform="translate(7.2 0)"' : '';
  const { neck } = PAINTED[art];
  return (neck ? `<path d="${neck}" fill="{skin}"/>` : '') + image(file(art, slot, sex), toHerHand);
}

/** Gloves, with the hand open and closed round a handle. */
export function paintedGloves(art: string): NonNullable<HeroArt['gloved']> {
  const { hand = '#6b4426', skin } = PAINTED[art];
  const layer = (pose: 'open' | 'hold') => (skin ? `<path d="${skin[pose]}" fill="{skin}"/>` : '') + image(`${art}-${pose}`);
  return { open: layer('open'), hold: layer('hold'), hand, bare: Boolean(skin) };
}
