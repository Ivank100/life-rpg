/** Types for the hero's drawing (heroArt.js). */
export interface HeroArt {
  /** Prefix for the drawing's own ids: give each hero on a page a different one, like 'h1', 'h2'. */
  uid?: `h${number}`;
  sex?: 'm' | 'f';
  style?: 'story' | 'dark';
  /** Colours, like '#dcae86'. They go into the SVG as they are, so never pass anything a person typed. */
  skin?: string;
  hair?: string;
  eyes?: string;
  /** Places in HAIRS, BEARDS and MARKS. */
  cut?: number;
  beard?: number;
  mark?: number;
  /** Pieces by name (`art` in lib/game/shop.ts); what's left out keeps the starting clothes. An unknown name throws. */
  wear?: { head?: string; body?: string; gloves?: string; boots?: string; weapon?: string };
  /** A painted chest piece, as SVG from our own code, worn instead of a drawn one (lib/game/painted.ts). '{skin}' becomes the hero's own colour. */
  paint?: string;
  /** A painted weapon, the same way: drawn under the fingers of `wear.weapon` 'grip' (straight), 'slant' (axes) or 'staff' (tall: in front of the shoulder). */
  held?: string;
  /** A painted helmet, the same way, for `wear.head` 'painted' (a helmet) or 'hooded' (a hood). */
  topped?: string;
  /** Painted boots, instead of drawn ones. */
  shod?: string;
  /** Painted gloves: the open and the closed hand ('{skin}' becomes the hero's own colour), the colour of our fist in them, and whether its fingers are bare. */
  gloved?: { open: string; hold: string; hand: string; bare?: boolean };
  cloth?: { shirt?: string; dress?: string };
}
/** The inside of an <svg> whose viewBox is `heroView(...)`. */
export function hero(art?: HeroArt): string;
/** The whole body, or the head and shoulders. Pass `wear` to make room for tall hats. */
export function heroView(style: 'story' | 'dark', near?: boolean, wear?: HeroArt['wear']): [number, number, number, number];
export const HAIRS: { m: readonly string[]; f: readonly string[] };
export const BEARDS: readonly string[];
export const MARKS: readonly string[];
/** Name and colour. */
export const EYES: readonly (readonly [string, string])[];
