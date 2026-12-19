/** The hero's drawing in shop gear. Apart from shop.ts, so pages that only count coins don't load the drawing. */
import { heroView, type HeroArt } from '@/lib/heroArt';
import type { Sex } from './look';
import { PAINTED, paintedGloves, paintedLayer } from './painted';
import { findItem, SLOTS, type Gear } from './shop';

export type Dressed = Pick<HeroArt, 'paint' | 'held' | 'topped' | 'shod' | 'gloved'> & { wear: NonNullable<HeroArt['wear']> };

/** What `hero()` needs to draw this gear: names for drawn pieces, pictures for painted ones. */
export function gearArt(gear: Gear, sex: Sex): Dressed {
  const dressed: Dressed = { wear: {} };
  for (const slot of SLOTS) {
    const item = findItem(gear[slot]);
    if (!item) continue;
    const painted = PAINTED[item.art];
    if (!painted) {
      dressed.wear[slot] = item.art;
      continue;
    }
    if (slot === 'gloves') {
      dressed.gloved = paintedGloves(item.art);
      continue;
    }
    const layer = paintedLayer(item.art, slot, sex);
    if (slot === 'head') {
      dressed.wear.head = painted.hood ? 'hooded' : 'painted';
      dressed.topped = layer;
    } else if (slot === 'weapon') {
      dressed.wear.weapon = painted.grip ?? 'grip';
      dressed.held = layer;
    } else if (slot === 'body') dressed.paint = layer;
    else dressed.shod = layer;
  }
  return dressed;
}

/** The viewBox for the whole hero, wider for what reaches far out. */
export function gearView(gear: Gear): number[] {
  const [x, y, width, height] = heroView('story', false, gearArt(gear, 'm').wear);
  const more = SLOTS.some((slot) => PAINTED[findItem(gear[slot])?.art ?? '']?.wide) ? 56 : 0;
  return [x - more, y, width + more * 2, height];
}
