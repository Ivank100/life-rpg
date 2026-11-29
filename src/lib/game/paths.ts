/**
 * Paths: fixed, ordered lists of steps inside one pillar (see
 * docs/spec-pillars-and-paths.md). The library is part of the code and only
 * changes in development. These are mock paths until the real ones are
 * designed with the owner.
 */
import type { StatKey } from './stats';

export const PATH_RUN_STATUSES = ['active', 'completed', 'abandoned'] as const;
export type PathRunStatus = (typeof PATH_RUN_STATUSES)[number];

export const COMPLETION_SOURCES = ['quest', 'path-step', 'path-finish'] as const;
export type CompletionSource = (typeof COMPLETION_SOURCES)[number];

export interface PathDef {
  /** Stable id, stored in the save; never change it once released. */
  id: string;
  pillar: StatKey;
  name: string;
  summary: string;
  /** Each step is one quest you tick once, in this order. */
  steps: readonly string[];
}

// XP for paths is a placeholder until the owner tunes it: each step pays
// more than the one before, and finishing pays a flat bonus.
export const pathStepXp = (step: number): number => 25 * step;
export const PATH_FINISH_XP = 100;

export function pathTotalXp(path: PathDef): number {
  return path.steps.reduce((sum, _, i) => sum + pathStepXp(i + 1), 0) + PATH_FINISH_XP;
}

export const PATHS: readonly PathDef[] = [
  {
    id: 'body-marathon',
    pillar: 'body',
    name: 'From 1 km to the marathon',
    summary: 'Build up to running a full marathon, one distance at a time.',
    steps: ['Run 1 km', 'Run 3 km without stopping', 'Run 5 km', 'Run 10 km', 'Run a half marathon (21 km)', 'Run a marathon (42 km)'],
  },
  {
    id: 'body-push-ups',
    pillar: 'body',
    name: 'The push-up ladder',
    summary: 'From a handful of push-ups to fifty in a single set.',
    steps: ['Do 5 push-ups in a row', 'Do 10 push-ups in a row', 'Do 20 push-ups in a row', 'Do 30 push-ups in a row', 'Do 50 push-ups in a row'],
  },
  {
    id: 'mind-bookshelf',
    pillar: 'mind',
    name: 'A shelf of books',
    summary: 'Read widely: new genres, a classic, and books you put to use.',
    steps: [
      'Finish a book',
      'Read a book outside your usual genre',
      'Read a classic',
      'Write a one-page review of a book',
      'Read a non-fiction book and put one idea from it into practice',
    ],
  },
  {
    id: 'mind-language',
    pillar: 'mind',
    name: 'First steps in a new language',
    summary: 'From your first fifty words to a real conversation.',
    steps: [
      'Learn 50 words',
      'Introduce yourself out loud without notes',
      'Read a children’s book in the language',
      'Hold a 5-minute conversation',
      'Watch a film without subtitles',
    ],
  },
  {
    id: 'wealth-emergency-fund',
    pillar: 'wealth',
    name: 'The emergency fund',
    summary: 'Know where your money goes, then build a cushion for bad months.',
    steps: [
      'Track every expense for a week',
      'Write a monthly budget',
      'Save one week of expenses',
      'Save one month of expenses',
      'Save three months of expenses',
    ],
  },
  {
    id: 'wealth-next-rung',
    pillar: 'wealth',
    name: 'The next rung',
    summary: 'Take a deliberate step forward in your career.',
    steps: [
      'Update your CV',
      'Ask your manager or a mentor for honest feedback',
      'Learn one skill your next role needs',
      'Apply for a promotion or a new role',
    ],
  },
  {
    id: 'social-reconnect',
    pillar: 'social',
    name: 'Reconnect',
    summary: 'Bring back a friendship that faded.',
    steps: ['Message an old friend', 'Have a proper call with them', 'Meet them in person', 'Plan something together'],
  },
  {
    id: 'social-new-faces',
    pillar: 'social',
    name: 'New faces',
    summary: 'Widen your circle, one slightly uncomfortable step at a time.',
    steps: ['Start a conversation with a stranger', 'Join a club or meetup', 'Go to an event alone', 'Host a dinner'],
  },
  {
    id: 'spirit-stillness',
    pillar: 'spirit',
    name: 'Stillness',
    summary: 'Learn to sit with your own mind for longer each time.',
    steps: ['Meditate for 2 minutes', 'Meditate for 5 minutes', 'Meditate for 10 minutes', 'Meditate for 20 minutes', 'Spend a silent hour'],
  },
  {
    id: 'spirit-journal',
    pillar: 'spirit',
    name: 'The journal habit',
    summary: 'Write your way to a clearer head.',
    steps: [
      'Write one line about today',
      'Fill a page',
      'Write every day for a week',
      'Write a letter to yourself a year from now',
      'Look back on a month of entries',
    ],
  },
  {
    id: 'adventure-explorer',
    pillar: 'adventure',
    name: 'Explorer of home',
    summary: 'Discover what is close by before going far.',
    steps: [
      'Visit a park you have never been to',
      'Eat a cuisine you have never tried',
      'Take a day trip to a nearby town',
      'Stay a night somewhere new',
      'Travel abroad',
    ],
  },
  {
    id: 'adventure-wild',
    pillar: 'adventure',
    name: 'Into the wild',
    summary: 'Longer walks, wilder places.',
    steps: ['Hike 5 km', 'Hike 15 km', 'Sleep outdoors', 'Reach a summit', 'Do a multi-day trek'],
  },
  {
    id: 'creative-guitar',
    pillar: 'creative',
    name: 'First steps on the guitar',
    summary: 'From your first chords to a song of your own.',
    steps: [
      'Learn three chords',
      'Switch cleanly between them',
      'Play a whole song',
      'Play a barre chord',
      'Play a song for someone',
      'Write a song of your own',
    ],
  },
  {
    id: 'creative-sketchbook',
    pillar: 'creative',
    name: 'The sketchbook',
    summary: 'Draw from life until a sketchbook is full.',
    steps: [
      'Draw a cup from life',
      'Fill a page with hands',
      'Draw a portrait of a friend',
      'Draw a landscape outdoors',
      'Fill a whole sketchbook',
    ],
  },
];

export const PATH_BY_ID: ReadonlyMap<string, PathDef> = new Map(PATHS.map((p) => [p.id, p]));

export function isPathId(value: unknown): value is string {
  return typeof value === 'string' && PATH_BY_ID.has(value);
}

export function pathsForPillar(pillar: StatKey): PathDef[] {
  return PATHS.filter((p) => p.pillar === pillar);
}
