/**
 * A test (18 Dec): gear painted by Gemini onto our base figure, then cut out
 * (public/shop/gemini, see HANDOFF.md). Shown in its own shop tab to try on for
 * free; if the owner likes it, these move into STOCK in shop.ts with prices.
 * Painted on the man's figure only, so far; hers are narrowed copies.
 */
import type { Sex } from './look';
import type { Slot } from './shop';

export interface TestItem {
  id: string;
  name: string;
  /** The slot it takes the place of. */
  slot: Extract<Slot, 'head' | 'body' | 'weapon'>;
  /** How the hand closes round a weapon: straight unless it says slanted (axes). */
  grip?: 'grip' | 'slant';
  /** Reaches out so far that the picture has to be wider. */
  wide?: boolean;
}

/**
 * Weapons are painted on `base-man-holding.png`, with the arm hanging. The hand is
 * always our own drawing, over the handle, so gloves and skin match the hero.
 */
export const GEMINI_TEST: readonly TestItem[] = [
  { id: 'kettle-hat', name: 'Kettle hat', slot: 'head' },
  { id: 'brigandine', name: 'Leather brigandine', slot: 'body' },
  { id: 'quilted-jack', name: 'Quilted jack', slot: 'body' },
  { id: 'padded-gambeson', name: 'Padded gambeson', slot: 'body' },
  { id: 'riveted-brigandine', name: 'Riveted brigandine', slot: 'body' },
  { id: 'dark-scale', name: 'Dark scale armour', slot: 'body' },
  { id: 'winged-plate', name: 'Winged plate', slot: 'body' },
  { id: 'strap-club', name: 'Club with a strap', slot: 'weapon' },
  { id: 'studded-club', name: 'Studded club', slot: 'weapon' },
  { id: 'rusty-sword', name: 'Rusty sword', slot: 'weapon' },
  { id: 'hatchet', name: 'Hatchet', slot: 'weapon', grip: 'slant', wide: true },
  { id: 'bearded-axe', name: 'Bearded axe', slot: 'weapon', wide: true },
  { id: 'flanged-mace', name: 'Flanged mace', slot: 'weapon' },
  { id: 'crossbow', name: 'Crossbow', slot: 'weapon', wide: true },
  { id: 'crystal-sword', name: 'Crystal sword', slot: 'weapon' },
];

/** The shelf's picture: the piece trimmed close. */
export const testPicture = (item: TestItem, sex: Sex) => `/shop/gemini/${item.id}-tile${item.slot === 'body' ? `-${sex}` : ''}.webp`;

/**
 * The cut-out as a part of the hero's SVG: the pictures are the 1024px base figure,
 * drawn with viewBox "-250 -90 900 900". A chest piece goes to `hero()` as `paint`,
 * which puts it between the body and the gloves, with no tunic under it; hers is the
 * man's picture already narrowed (cut-chest.py). A weapon goes to `hero()` as `held`,
 * under the fingers, and only moves across to her hand. A helmet goes as `topped`, with
 * the hero's own face in its opening.
 */
export function testLayer(item: TestItem, sex: Sex = 'm'): string {
  const file = item.slot === 'body' ? `${item.id}-${sex}` : item.id;
  const toHerHand = item.slot === 'weapon' && sex === 'f' ? ' transform="translate(7.2 0)"' : '';
  return `<image href="/shop/gemini/${file}.webp" x="-250" y="-90" width="900" height="900"${toHerHand}/>`;
}
