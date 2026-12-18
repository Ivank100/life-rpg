/**
 * The shop: what it sells, and the coins to pay with. Every step pays as many
 * coins as XP, so big feats pay more; coins are never stored, only purchases.
 *
 * Any piece goes with any other. Some armour belongs to a set, most doesn't,
 * and weapons never do (the owner's rules, 16 Dec). Saves keep item ids: never
 * rename one. Pictures: public/shop/<id>.webp, a chest piece has one for men
 * (-m) and one for women (-f).
 */
import type { HeroArt } from '@/lib/heroArt';
import type { Sex } from './look';

export const SLOTS = ['head', 'body', 'gloves', 'boots', 'weapon'] as const;
export type Slot = (typeof SLOTS)[number];
export const SLOT_NAMES: Readonly<Record<Slot, string>> = { head: 'Head', body: 'Chest', gloves: 'Gloves', boots: 'Boots', weapon: 'Weapons' };

/** The sets, by the name their pieces have in the drawing. */
export const SETS = { knight: 'Knight', mage: 'Mage', plague: 'Plague doctor', dragon: 'Red dragon', wyvern: 'Green dragon', doom: 'Dark knight' } as const;
export type SetKey = keyof typeof SETS;

export interface ShopItem {
  id: string;
  slot: Slot;
  /** Its name in the drawing (heroArt.js). */
  art: string;
  name: string;
  price: number;
  set?: SetKey;
}

/** By slot, the cheapest first: name in the drawing, name in the shop, price. */
const STOCK: Readonly<Record<Slot, readonly (readonly [art: string, name: string, price: number])[]>> = {
  head: [
    ['ranger', 'Archer’s leather cap', 75],
    ['knight', 'Plumed helm', 200],
    ['shadow', 'Nightblade coif', 200],
    ['mage', 'Star hat', 250],
    ['wolf', 'Wolf’s head', 250],
    ['plague', 'Plague mask', 300],
    ['antlers', 'Antler crown', 300],
    ['paladin', 'Winged helm', 450],
    ['dragon', 'Horned helm', 500],
    ['wyvern', 'Wyvern helm', 500],
    ['doom', 'Doom crown', 600],
    ['crown', 'King’s crown', 1000],
  ],
  body: [
    ['ranger', 'Forest jerkin', 150],
    ['wolf', 'Wolf hunter’s furs', 300],
    ['autumn', 'Autumn mantle', 300],
    ['coat', 'Captain’s coat', 350],
    ['shadow', 'Nightblade leathers', 400],
    ['knight', 'Steel plate', 500],
    ['mage', 'Star robe', 500],
    ['plague', 'Waxed coat', 500],
    ['paladin', 'Dawn plate', 800],
    ['dragon', 'Crimson dragon', 900],
    ['wyvern', 'Wyvern wings', 900],
    ['doom', 'Doomplate', 1000],
    ['king', 'Royal robe', 1500],
  ],
  gloves: [
    ['ranger', 'Forest gloves', 50],
    ['wolf', 'Fur gloves', 75],
    ['shadow', 'Nightblade gloves', 100],
    ['mage', 'Star gloves', 125],
    ['plague', 'Doctor’s gloves', 125],
    ['knight', 'Steel gauntlets', 150],
    ['paladin', 'Dawn gauntlets', 250],
    ['dragon', 'Dragon gauntlets', 300],
    ['wyvern', 'Wyvern gloves', 300],
    ['doom', 'Doom gauntlets', 350],
    ['ember', 'Ember fists', 500],
    ['midas', 'Golden touch', 750],
  ],
  boots: [
    ['ranger', 'Forest boots', 50],
    ['wolf', 'Fur boots', 75],
    ['shadow', 'Nightblade boots', 100],
    ['mage', 'Star slippers', 125],
    ['plague', 'Buckled boots', 125],
    ['knight', 'Steel greaves', 150],
    ['league', 'Seven-league boots', 200],
    ['paladin', 'Winged greaves', 250],
    ['dragon', 'Dragon claws', 300],
    ['wyvern', 'Wyvern boots', 300],
    ['doom', 'Doom greaves', 350],
    ['frost', 'Frostwalkers', 500],
  ],
  weapon: [
    ['ranger', 'Longbow', 75],
    ['knight', 'Longsword', 150],
    ['wolf', 'Great axe', 200],
    ['flail', 'Morning star', 200],
    ['shadow', 'Shadow daggers', 250],
    ['paladin', 'War hammer', 300],
    ['rapier', 'Rose rapier', 350],
    ['wyvern', 'Viper glaive', 400],
    ['dragon', 'Fire fang', 450],
    ['mage', 'Crystal sceptre', 500],
    ['trident', 'Sea trident', 500],
    ['tome', 'Watching tome', 550],
    ['storm', 'Storm spear', 600],
    ['scythe', 'Soul scythe', 700],
    ['doom', 'Cursed blade', 800],
    ['frostbite', 'Frostbite', 900],
    ['phoenix', 'Phoenix bow', 1200],
  ],
};

export const SHOP: readonly ShopItem[] = SLOTS.flatMap((slot) =>
  STOCK[slot].map(([art, name, price]) => ({ id: `${slot}-${art}`, slot, art, name, price, set: slot !== 'weapon' && art in SETS ? (art as SetKey) : undefined })),
);

export const findItem = (id: unknown) => SHOP.find((item) => item.id === id);

export const itemPicture = ({ id, slot }: ShopItem, sex: Sex) => `/shop/${id}${slot === 'body' ? `-${sex}` : ''}.webp`;

/** The coins XP brings. */
export const coinsFor = (xp: number) => xp;

/** What's in the purse. Taking a step back after spending its coins leaves it empty, never below. */
export const purse = (xp: number, paid: number) => Math.max(0, coinsFor(xp) - paid);

/** What the hero wears from the shop: an item's id for each slot that isn't empty. */
export type Gear = Partial<Record<Slot, string>>;

/** Gear from the save, with only known items the hero owns, each in its own slot. */
export function readGear(value: unknown, owned: ReadonlySet<string>): Gear {
  const gear: Gear = {};
  if (typeof value !== 'object' || value === null) return gear;
  for (const slot of SLOTS) {
    const item = findItem((value as Record<string, unknown>)[slot]);
    if (item?.slot === slot && owned.has(item.id)) gear[slot] = item.id;
  }
  return gear;
}

/** What the drawing needs. */
export const gearArt = (gear: Gear): NonNullable<HeroArt['wear']> =>
  Object.fromEntries(
    SLOTS.flatMap((slot) => {
      const item = findItem(gear[slot]);
      return item ? [[slot, item.art]] : [];
    }),
  );
