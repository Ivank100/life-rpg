import type { SkillPath } from '@/lib/game/skills';

export interface Wording {
  title: string;
  detail: string;
  button: string;
}

/** Navigation's goals are long, so its scene shows a short title with the rest below. */
const NAVIGATION: Record<string, readonly (readonly [title: string, detail: string, button: string])[]> = {
  'navigation-stars': [
    ['Find three constellations', 'Spot the Big Dipper, Cassiopeia and Orion in the real sky.', 'I found them'],
    ['Find the North Star', 'It shows you where north is.', 'I found it'],
    ['Find the Southern Cross', 'Use it to find south.', 'I found it'],
    ['Work out your latitude', 'Use the height of the North Star.', 'I did it'],
  ],
  'navigation-sun': [
    ['Find east and west', 'Point to them at sunrise or sunset.', 'I did it'],
    ['Use a stick and its shadow', 'Find all four directions with it.', 'I did it'],
    ['Tell the time from the sun', 'To within 30 minutes.', 'I did it'],
    ['Find your way with no tools', 'Point to all four directions, morning and afternoon, then check with a compass.', 'I did it'],
  ],
  'navigation-map': [
    ['Line up a map', 'Turn it to match the land around you.', 'I did it'],
    ['Measure a distance', 'Work out a real one using the scale.', 'I did it'],
    ['Read contour lines', 'Find a hill, a valley and the steepest slope.', 'I did it'],
    ['Find your home’s coordinates', 'Work them out from a paper map.', 'I did it'],
    ['Find a spot by coordinates', 'Say which way it is and how far.', 'I did it'],
  ],
};

const lowerFirst = (text: string) => text[0].toLowerCase() + text.slice(1);

/** How a scene asks for a step. Step numbers start at 1. */
export function wording(path: SkillPath, step: number): Wording {
  const { goal } = path.steps[step - 1];
  const special = NAVIGATION[path.id]?.[step - 1];
  if (special) return { title: special[0], detail: special[1], button: special[2] };

  const detail = `${path.about}.`;
  const comma = goal.lastIndexOf(', ');
  const [place, count] = comma < 0 ? [goal, ''] : [goal.slice(0, comma), goal.slice(comma + 2)];
  switch (path.id) {
    case 'running-distance': {
      const distance = goal.endsWith('marathon') ? `a ${lowerFirst(goal)}` : goal;
      return { title: `Run ${distance}`, detail: 'Without stopping, at any pace.', button: `I ran ${distance}` };
    }
    case 'running-speed':
      return { title: `Run ${goal}`, detail, button: 'I did it' };
    case 'swimming-distance':
      return { title: `Swim ${place}`, detail: count ? 'Without stopping. It’s the Ironman swim.' : detail, button: `I swam ${place}` };
    case 'swimming-strokes':
      return { title: `Swim ${goal}`, detail, button: 'I did it' };
    case 'geography-countries':
      return { title: `Name ${place.replace(/^The /, 'the ')}`, detail: `All ${count} countries on a blank map, no mistakes.`, button: 'I named them all' };
    case 'geography-capitals':
      return { title: place.startsWith('Every') ? `Name ${lowerFirst(place)}` : `Capitals of ${place.replace(/^The /, 'the ')}`, detail: `Name all ${count}.`, button: 'I named them all' };
    default:
      return { title: goal, detail, button: 'I did it' };
  }
}
