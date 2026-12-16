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
  /** 0 the clothes you start in, 1 ranger, 2 knight, 3 champion. */
  gear?: 0 | 1 | 2 | 3;
  cloth?: { shirt?: string; dress?: string };
}
/** The inside of an <svg> whose viewBox is `heroView(...)`. */
export function hero(art?: HeroArt): string;
/** The whole body, or the head and shoulders. */
export function heroView(style: 'story' | 'dark', near?: boolean): [number, number, number, number];
export const HAIRS: { m: readonly string[]; f: readonly string[] };
export const BEARDS: readonly string[];
export const MARKS: readonly string[];
/** Name and colour. */
export const EYES: readonly (readonly [string, string])[];
