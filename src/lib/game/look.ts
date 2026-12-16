/**
 * What the hero looks like, as chosen in character creation. Saves keep the
 * names ("Two braids"), not their place in a list, so the lists can grow.
 * Never rename one that's in use: an unknown name falls back to the first.
 */
import { BEARDS, EYES, HAIRS, MARKS, type HeroArt } from '@/lib/heroArt';

export const NAMELESS = 'Nameless Hero';
export const MAX_NAME = 24;

export const HAIR_COLOURS = [
  ['Black', '#1f1712'],
  ['Dark brown', '#3c2616'],
  ['Brown', '#5a3a20'],
  ['Chestnut', '#7a4a24'],
  ['Red', '#8a4420'],
  ['Fair', '#b98d48'],
  ['Grey', '#8b8378'],
  ['White', '#d8d0c0'],
] as const;
export const SKINS = [
  ['Pale', '#efcda8'],
  ['Tanned', '#dcae86'],
  ['Brown', '#b27c52'],
  ['Dark', '#7a4e31'],
] as const;
/** Name, his shirt, her dress. */
export const CLOTHES = [
  ['Plain', '#e3d6b8', '#7c3b2c'],
  ['Green', '#8a9a7a', '#4f6236'],
  ['Blue', '#8fa0ad', '#2f4a6a'],
  ['Ochre', '#c9a45e', '#8a6428'],
] as const;

export type Sex = 'm' | 'f';

export interface HeroLook {
  sex: Sex;
  hair: string;
  hairColour: string;
  /** Only men's faces show it. */
  beard: string;
  /** Freckles, a scar and so on; only women's faces show it. */
  mark: string;
  eyes: string;
  skin: string;
  clothes: string;
}

export const defaultLook = (sex: Sex): HeroLook => ({
  sex,
  hair: HAIRS[sex][0],
  hairColour: sex === 'm' ? 'Brown' : 'Red',
  beard: 'None',
  mark: 'None',
  eyes: 'Brown',
  skin: 'Tanned',
  clothes: 'Plain',
});

const names = (list: readonly (readonly [string, ...string[]])[]) => list.map(([name]) => name);

/** The choices for each part of a look. */
export function lookOptions(sex: Sex): Record<Exclude<keyof HeroLook, 'sex'>, readonly string[]> {
  return { hair: HAIRS[sex], hairColour: names(HAIR_COLOURS), beard: BEARDS, mark: MARKS, eyes: names(EYES), skin: names(SKINS), clothes: names(CLOTHES) };
}

/** A look from outside (the save, or a request), with only known names in it; null when it isn't one. */
export function readLook(value: unknown): HeroLook | null {
  if (typeof value !== 'object' || value === null) return null;
  const given = value as Record<string, unknown>;
  if (given.sex !== 'm' && given.sex !== 'f') return null;
  const look = defaultLook(given.sex);
  for (const [part, options] of Object.entries(lookOptions(given.sex)) as [Exclude<keyof HeroLook, 'sex'>, readonly string[]][]) {
    const name = given[part];
    if (typeof name === 'string' && options.includes(name)) look[part] = name;
  }
  return look;
}

/** The name as it's saved: tidy spaces, '' for a hero without one. Null when it's too long or not text. */
export function readName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const name = value.replace(/\s+/g, ' ').trim();
  return name.length <= MAX_NAME ? name : null;
}

const colour = (list: readonly (readonly [string, ...string[]])[], name: string, column = 1) => (list.find(([n]) => n === name) ?? list[0])[column];
const place = (list: readonly string[], name: string) => Math.max(0, list.indexOf(name));

/** What the drawing needs. Colours come from the lists above, never from the save itself. */
export const lookArt = (look: HeroLook): HeroArt => ({
  sex: look.sex,
  hair: colour(HAIR_COLOURS, look.hairColour),
  skin: colour(SKINS, look.skin),
  eyes: colour(EYES, look.eyes),
  cut: place(HAIRS[look.sex], look.hair),
  beard: place(BEARDS, look.beard),
  mark: place(MARKS, look.mark),
  cloth: { shirt: look.sex === 'm' ? colour(CLOTHES, look.clothes, 1) : CLOTHES[0][1], dress: colour(CLOTHES, look.clothes, 2) },
});
