/**
 * The shop: what it sells, and the coins to pay with. Every step pays one
 * coin for two XP (the owner's pick, 18 Dec; it was one for one), so big feats pay more;
 * coins are never stored, only purchases.
 *
 * Any piece goes with any other. Some armour belongs to a set, most doesn't,
 * and weapons never do (the owner's rules, 16 Dec). Saves keep item ids: never
 * rename one. Pictures: public/shop/<id>.webp, a chest piece has one for men
 * (-m) and one for women (-f). Pieces painted with Gemini are listed in painted.ts too.
 */
import type { Sex } from './look';
import { PAINTED, paintedTile } from './painted';

export const SLOTS = ['head', 'body', 'gloves', 'boots', 'weapon'] as const;
export type Slot = (typeof SLOTS)[number];
export const SLOT_NAMES: Readonly<Record<Slot, string>> = { head: 'Head', body: 'Chest', gloves: 'Gloves', boots: 'Boots', weapon: 'Weapons' };

/** The sets, by the name their pieces have in the drawing. */
export const SETS = { knight: 'Knight', mage: 'Mage', plague: 'Plague doctor', dragon: 'Red dragon', wyvern: 'Green dragon', doom: 'Dark knight' } as const;
export type SetKey = keyof typeof SETS;

export interface ShopItem {
  id: string;
  slot: Slot;
  /** Its name in the drawing (heroArt.js), or its picture's (painted.ts). */
  art: string;
  name: string;
  price: number;
  set?: SetKey;
}

/**
 * By slot, the cheapest first: name in the drawing, name in the shop, price. Basic gear costs 25 to 150, good 300 to
 * 900, great 1,500 to 2,500 and the best 3,000 to 4,500 (the owner's pick, 18 Dec). Everything in the app pays about
 * 21,600 coins, so nobody can have it all.
 */
const STOCK: Readonly<Record<Slot, readonly (readonly [art: string, name: string, price: number])[]>> = {
  head: [
    ['ragged-hood', 'Ragged hood', 25],
    ['ranger', 'Archer’s leather cap', 50],
    ['kettle-hat', 'Kettle hat', 125],
    ['shadow', 'Nightblade coif', 300],
    ['knight', 'Plumed helm', 400],
    ['wolf', 'Wolf’s head', 450],
    ['mage', 'Star hat', 500],
    ['plague', 'Plague mask', 600],
    ['antlers', 'Antler crown', 700],
    ['paladin', 'Winged helm', 1500],
    ['dragon', 'Horned helm', 1800],
    ['wyvern', 'Wyvern helm', 1800],
    ['doom', 'Doom crown', 2200],
    ['crown', 'King’s crown', 3500],
  ],
  body: [
    ['leather-apron', 'Leather apron', 50],
    ['pilgrims-habit', 'Pilgrim’s habit', 50],
    ['quilted-jack', 'Quilted jack', 75],
    ['brigandine', 'Leather brigandine', 100],
    ['ranger', 'Forest jerkin', 150],
    ['padded-gambeson', 'Padded gambeson', 150],
    ['riveted-brigandine', 'Riveted brigandine', 300],
    ['wolf', 'Wolf hunter’s furs', 400],
    ['autumn', 'Autumn mantle', 450],
    ['coat', 'Captain’s coat', 500],
    ['shadow', 'Nightblade leathers', 600],
    ['plague', 'Waxed coat', 750],
    ['knight', 'Steel plate', 800],
    ['mage', 'Star robe', 900],
    ['dark-scale', 'Dark scale armour', 1500],
    ['paladin', 'Dawn plate', 2200],
    ['dragon', 'Crimson dragon', 2400],
    ['wyvern', 'Wyvern wings', 2400],
    ['winged-plate', 'Winged plate', 3000],
    ['doom', 'Doomplate', 3500],
    ['king', 'Royal robe', 4500],
  ],
  gloves: [
    ['patched-gloves', 'Patched gloves', 25],
    ['ranger', 'Forest gloves', 25],
    ['wolf', 'Fur gloves', 50],
    ['shadow', 'Nightblade gloves', 75],
    ['mage', 'Star gloves', 100],
    ['plague', 'Doctor’s gloves', 125],
    ['knight', 'Steel gauntlets', 300],
    ['polished-gauntlets', 'Polished gauntlets', 350],
    ['paladin', 'Dawn gauntlets', 600],
    ['dragon', 'Dragon gauntlets', 800],
    ['wyvern', 'Wyvern gloves', 800],
    ['doom', 'Doom gauntlets', 900],
    ['ember', 'Ember fists', 1500],
    ['midas', 'Golden touch', 3000],
  ],
  boots: [
    ['foot-wraps', 'Foot wraps', 25],
    ['ranger', 'Forest boots', 25],
    ['ankle-boots', 'Ankle boots', 50],
    ['wolf', 'Fur boots', 50],
    ['shadow', 'Nightblade boots', 75],
    ['mage', 'Star slippers', 100],
    ['plague', 'Buckled boots', 125],
    ['riding-boots', 'Riding boots', 150],
    ['knight', 'Steel greaves', 300],
    ['league', 'Seven-league boots', 450],
    ['paladin', 'Winged greaves', 600],
    ['dragon', 'Dragon claws', 800],
    ['wyvern', 'Wyvern boots', 800],
    ['doom', 'Doom greaves', 900],
    ['frost', 'Frostwalkers', 1500],
  ],
  weapon: [
    ['strap-club', 'Club with a strap', 25],
    ['shepherds-crook', 'Shepherd’s crook', 25],
    ['studded-club', 'Studded club', 50],
    ['hatchet', 'Hatchet', 50],
    ['rusty-sword', 'Rusty sword', 75],
    ['ranger', 'Longbow', 150],
    ['knight', 'Longsword', 300],
    ['bearded-axe', 'Bearded axe', 300],
    ['flanged-mace', 'Flanged mace', 350],
    ['wolf', 'Great axe', 450],
    ['flail', 'Morning star', 450],
    ['shadow', 'Shadow daggers', 500],
    ['crossbow', 'Crossbow', 500],
    ['paladin', 'War hammer', 600],
    ['rapier', 'Rose rapier', 700],
    ['wyvern', 'Viper glaive', 800],
    ['steel-arbalest', 'Steel arbalest', 850],
    ['dragon', 'Fire fang', 900],
    ['mage', 'Crystal sceptre', 1500],
    ['trident', 'Sea trident', 1500],
    ['tome', 'Watching tome', 1600],
    ['storm', 'Storm spear', 1800],
    ['scythe', 'Soul scythe', 2000],
    ['doom', 'Cursed blade', 2300],
    ['dragonhead-crossbow', 'Dragonhead crossbow', 2400],
    ['frostbite', 'Frostbite', 2500],
    ['crystal-sword', 'Crystal sword', 3000],
    ['phoenix', 'Phoenix bow', 4500],
  ],
};

export const SHOP: readonly ShopItem[] = SLOTS.flatMap((slot) =>
  STOCK[slot].map(([art, name, price]) => ({ id: `${slot}-${art}`, slot, art, name, price, set: slot !== 'weapon' && art in SETS ? (art as SetKey) : undefined })),
);

export const findItem = (id: unknown) => SHOP.find((item) => item.id === id);

export const itemPicture = ({ id, slot, art }: ShopItem, sex: Sex) => (art in PAINTED ? paintedTile(art, slot, sex) : `/shop/${id}${slot === 'body' ? `-${sex}` : ''}.webp`);

/** The coins XP brings. */
export const coinsFor = (xp: number) => Math.floor(xp / 2);

/** When one coin for one XP became one for two. */
const HALVED_AT = Date.UTC(2026, 11, 18, 10, 32);

/** What a purchase takes from the purse. One made with the old coins counts half, as those coins now do, rounded in the hero's favour. */
export const paidFor = (price: number, boughtAt: Date) => (boughtAt.getTime() < HALVED_AT ? Math.floor(price / 2) : price);

/**
 * The fine for taking back a step (the owner's rule, 21 Dec): nothing on the day it was ticked, so a misclick
 * costs nothing; on any later day, half the coins the step brought, rounded up.
 */
export const fineFor = (stepXp: number, tickedOn: string, today: string) => (tickedOn === today ? 0 : Math.ceil(coinsFor(stepXp) / 2));

/**
 * What's in the purse. Below zero is a debt: taking back steps whose coins were spent, or a fine, keeps the
 * items but leaves the hero owing, and new coins pay that off first.
 */
export const purse = (xp: number, paid: number, fined = 0) => coinsFor(xp) - paid - fined;

/** The purse in words: "12 coins", or "owes 40 coins" in debt. */
export const purseWords = (coins: number) => `${coins < 0 ? 'owes ' : ''}${Math.abs(coins).toLocaleString('en-US')} ${Math.abs(coins) === 1 ? 'coin' : 'coins'}`;

/** Added to the note after an undo, so a fine is never a surprise found later in the purse. */
export const finedNote = (fined: number) => (fined > 0 ? `, fined ${fined} ${fined === 1 ? 'coin' : 'coins'} for an earlier day` : '');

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
