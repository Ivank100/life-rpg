/**
 * The four stats, the skills under them, and each skill's paths: ladders of
 * feats you either land or don't. Designed with the owner in
 * docs/path-library.md ("Skills first"). Path ids are stored in saves, so
 * never rename them.
 *
 * XP is never stored: it's the sum of the ticked steps. A skill's XP gives its
 * level, a stat adds up its skills, and the hero adds up everything.
 * Chess has its own pages and rules (chess.ts); only its XP comes in here.
 */
import { levelInfo, type LevelInfo } from './xp';

/** How long a step usually takes from the one before: days, weeks, months, a year, years. */
const DIFFICULTIES = {
  E: { difficulty: 'Easy', xp: 25 },
  M: { difficulty: 'Medium', xp: 75 },
  H: { difficulty: 'Hard', xp: 250 },
  P: { difficulty: 'Epic', xp: 800 },
  L: { difficulty: 'Legendary', xp: 2000 },
} as const;

export interface SkillStep {
  goal: string;
  difficulty: (typeof DIFFICULTIES)[keyof typeof DIFFICULTIES]['difficulty'];
  xp: number;
}

export interface SkillPath {
  id: string;
  name: string;
  /** What counts, in a few words. */
  about: string;
  steps: readonly SkillStep[];
  /** Steps can be ticked in any order, except the last one, which needs all the others. */
  anyOrder?: boolean;
  /** Id of a path to finish first. */
  requires?: string;
}

export interface Skill {
  id: string;
  name: string;
  about: string;
  paths: readonly SkillPath[];
}

export const HERO_STATS = ['strength', 'vitality', 'intellect', 'wits'] as const;
export type HeroStat = (typeof HERO_STATS)[number];

export interface HeroStatMeta {
  key: HeroStat;
  name: string;
  /** Class of a hero with only this stat high. */
  heroClass: string;
  skills: readonly Skill[];
}

/** Pairs each goal with its difficulty letter, in order. */
function steps(letters: string, goals: readonly string[]): SkillStep[] {
  if (letters.length !== goals.length) throw new Error(`${letters.length} difficulties for ${goals.length} steps (${goals[0]})`);
  return goals.map((goal, i) => ({ goal, ...DIFFICULTIES[letters[i] as keyof typeof DIFFICULTIES] }));
}

/** +5 kg, +10 kg, ... */
const weights = (count: number) => Array.from({ length: count }, (_, i) => `+${(i + 1) * 5} kg`);

const PULL: Skill = {
  id: 'pull',
  name: 'Pull',
  about: 'Pull-ups, muscle-up, levers',
  paths: [
    { id: 'body-weighted-pull-ups', name: 'Weighted pull-ups', about: 'One clean pull-up with added weight', steps: steps('EMMMMMHHHHHP', weights(12)) },
    {
      id: 'body-one-arm-pull-up',
      name: 'One-arm pull-up',
      about: 'From archer pull-ups to one arm',
      steps: steps('MMHHPP', [
        '5 archer pull-ups each side',
        '5 typewriter pull-ups',
        'A 5-second one-arm negative on each side',
        '3 towel-assisted one-arm pull-ups each side',
        'Your first one-arm pull-up',
        '3 one-arm pull-ups each side',
      ]),
    },
    {
      id: 'body-muscle-up',
      name: 'Muscle-up',
      about: 'Up and over the bar',
      steps: steps('MHMMHH', ['8 chest-to-bar pull-ups', 'Your first bar muscle-up', '3 muscle-ups in a row', '5 in a row', '10 in a row', 'A strict muscle-up, no kip']),
    },
    {
      id: 'body-front-lever',
      name: 'Front lever',
      about: 'Holds count only with clean form',
      steps: steps('MHHHPHP', [
        'Tuck front lever, 15 s',
        'Advanced tuck, 10 s',
        'One leg, 10 s',
        'Straddle, 8 s',
        'Full front lever, 3 s',
        'Full front lever, 10 s',
        '5 front lever raises',
      ]),
    },
    {
      id: 'body-back-lever',
      name: 'Back lever',
      about: 'Holds count only with clean form',
      steps: steps('EMMHHH', ['3 skin-the-cats', 'Tuck back lever, 15 s', 'Advanced tuck, 10 s', 'Straddle, 8 s', 'Full back lever, 5 s', 'Full back lever, 15 s']),
    },
  ],
};

const PUSH: Skill = {
  id: 'push',
  name: 'Push',
  about: 'Dips, handstand, planche',
  paths: [
    { id: 'body-weighted-dips', name: 'Weighted dips', about: 'One clean dip with added weight', steps: steps('EEMMMMMMMHHHHHHP', weights(16)) },
    {
      id: 'body-handstand',
      name: 'Handstand',
      about: 'From the wall to a full minute',
      steps: steps('MHHHP', ['Chest-to-wall handstand, 60 s', 'Freestanding handstand, 5 s', 'Freestanding, 15 s', 'Freestanding, 30 s', 'Freestanding, 60 s']),
    },
    {
      id: 'body-handstand-push-up',
      name: 'Handstand push-up',
      about: 'From pike push-ups to freestanding',
      requires: 'body-handstand',
      steps: steps('MHMHP', [
        '3 sets of 8 feet-elevated pike push-ups',
        'Your first wall handstand push-up',
        '5 wall handstand push-ups',
        '10 wall handstand push-ups',
        'A freestanding handstand push-up',
      ]),
    },
    {
      id: 'body-planche',
      name: 'Planche',
      about: 'Holds count only with clean form',
      steps: steps('EMHPHL', ['Frog stand, 30 s', 'Tuck planche, 10 s', 'Advanced tuck, 10 s', 'Straddle planche, 5 s', 'Straddle planche, 10 s', 'Full planche, 3 s']),
    },
  ],
};

const CORE: Skill = {
  id: 'core',
  name: 'Core',
  about: 'L-sit, V-sit, dragon flag',
  paths: [
    { id: 'body-l-sit', name: 'L-sit', about: 'Holds count only with clean form', steps: steps('EMMMH', ['Tuck sit, 20 s', 'One-leg L-sit, 15 s', 'L-sit, 10 s', 'L-sit, 20 s', 'L-sit, 30 s']) },
    { id: 'body-v-sit-manna', name: 'V-sit and manna', about: 'Holds count only with clean form', requires: 'body-l-sit', steps: steps('PHL', ['V-sit, 5 s', 'V-sit, 10 s', 'Manna']) },
    {
      id: 'body-dragon-flag',
      name: 'Dragon flag',
      about: 'From negatives to full reps',
      steps: steps('MMMH', ['5 tuck dragon flag negatives', '5 one-leg negatives', '5 full negatives', '5 full dragon flags']),
    },
  ],
};

const LEGS: Skill = {
  id: 'legs',
  name: 'Legs and stretching',
  about: 'Pistol squat, splits',
  paths: [
    {
      id: 'body-pistol-squat',
      name: 'Pistol squat',
      about: 'One leg at a time',
      steps: steps('EMMMH', ['10 assisted pistols each leg', '1 free pistol each leg', '5 each leg', '10 each leg', '5 each leg holding +10 kg']),
    },
    {
      id: 'body-flexibility',
      name: 'Bend, don’t break',
      about: 'From touching your toes to the splits',
      steps: steps('EMMMMHH', [
        'Fingertips on the floor, legs straight',
        'Palms flat on the floor',
        'Deep squat, heels down, 1 min',
        'Stretch 10 minutes every day for two weeks',
        'Bridge, 10 s',
        'Front split on your better side',
        'Front splits on both sides',
      ]),
    },
  ],
};

const RUNNING: Skill = {
  id: 'running',
  name: 'Running',
  about: 'Distance and speed',
  paths: [
    {
      id: 'running-distance',
      name: 'Distance',
      about: 'Without stopping',
      steps: steps('EMMHMHHP', ['1 km', '3 km', '5 km', '10 km', '15 km', 'Half marathon', '30 km', 'Full marathon']),
    },
    {
      id: 'running-speed',
      name: 'Speed',
      about: 'Against the clock',
      steps: steps('MMHMP', ['5 km under 30 min', '10 km under 60 min', '5 km under 25 min', '10 km under 50 min', '5 km under 20 min']),
    },
  ],
};

const SWIMMING: Skill = {
  id: 'swimming',
  name: 'Swimming',
  about: 'Distance and strokes',
  paths: [
    { id: 'swimming-distance', name: 'Distance', about: 'Without stopping', steps: steps('MMHMHP', ['25 m', '100 m', '400 m', '1 km', '2 km', '3.8 km, the Ironman swim']) },
    {
      id: 'swimming-strokes',
      name: 'Strokes',
      about: 'Beyond freestyle',
      steps: steps('MMHH', ['50 m breaststroke', '50 m backstroke', '25 m butterfly', '100 m medley, all four strokes']),
    },
  ],
};

const THAI: Skill = {
  id: 'thai',
  name: 'Thai',
  about: 'Speaking, reading and writing',
  paths: [
    {
      id: 'mind-thai-survival',
      name: 'Survival Thai',
      about: 'From memory, no notes',
      steps: steps('EEEMMMEEEM', [
        'Manners: greet and thank someone properly',
        'Numbers: count to 100 and say any price',
        'About you: introduce yourself',
        'Food: order a meal and pay',
        'Getting around: direct a taxi home',
        'Time: arrange to meet on a day and time',
        'Weather: make small talk about it',
        'Family: describe yours',
        'Dates: say your birthday',
        'Shopping: buy something at a market and haggle',
      ]),
    },
    {
      id: 'mind-thai-script',
      name: 'Reading and writing',
      about: 'The alphabet first, then real reading',
      requires: 'mind-thai-survival',
      steps: steps('MMEMHHHPP', [
        'Write all 44 consonants from memory',
        'Write all the vowels from memory',
        'Read 20 simple words aloud',
        'Say the tone of any simple word you read',
        'Read a menu or street signs without help',
        'Write a short paragraph about your day',
        'Read a children’s book',
        'Watch an episode with Thai subtitles',
        'Read a news article',
      ]),
    },
  ],
};

const GEOGRAPHY: Skill = {
  id: 'geography',
  name: 'Geography',
  about: 'Every country on a blank map',
  paths: [
    {
      id: 'geography-countries',
      name: 'Countries',
      about: 'Name every one on a blank map, no mistakes',
      anyOrder: true,
      steps: steps('EEEEEEMMMH', [
        'Southeast Asia, 11',
        'South America, 12',
        'North and Central America, 10',
        'East, South and Central Asia, 18',
        'The Caribbean, 13',
        'Oceania, 14',
        'The Middle East and Caucasus, 19',
        'Europe, 44',
        'Africa, 54',
        'The whole world in one sitting, 195',
      ]),
    },
    {
      id: 'geography-capitals',
      name: 'Capitals',
      about: 'Name the capital of every country',
      anyOrder: true,
      steps: steps('EEMMMMH', [
        'Southeast Asia, 11',
        'Oceania, 14',
        'The Americas, 35',
        'Europe, 44',
        'The rest of Asia, 37',
        'Africa, 54',
        'Every capital in one sitting, 195',
      ]),
    },
    {
      id: 'geography-land',
      name: 'The land',
      about: 'Find each on a blank map',
      anyOrder: true,
      steps: steps('EEEEEEH', [
        'The 7 continents and 5 oceans',
        '10 great rivers',
        '10 mountain ranges',
        '10 seas',
        '5 great deserts',
        '6 choke points, and why the world fights over them',
        'Draw the world map from memory',
      ]),
    },
  ],
};

const NAVIGATION: Skill = {
  id: 'navigation',
  name: 'Navigation',
  about: 'Sun, map and stars',
  paths: [
    {
      id: 'navigation-sun',
      name: 'Sun',
      about: 'Directions from the sun',
      steps: steps('EEMM', [
        'Point to east and west at sunrise or sunset',
        'Find all four directions with a stick and its shadow',
        'Tell the time from the sun, to within 30 minutes',
        'Point to all four directions with no tools, morning and afternoon, then check with a compass',
      ]),
    },
    {
      id: 'navigation-map',
      name: 'Map',
      about: 'Reading a paper map',
      steps: steps('EEEEM', [
        'Turn a map to match the land around you',
        'Work out a real distance using the scale',
        'Read contour lines: a hill, a valley and the steepest slope',
        'Work out your home’s coordinates from a paper map',
        'From coordinates alone, find the spot and say which way it is and how far',
      ]),
    },
    {
      id: 'navigation-stars',
      name: 'Stars',
      about: 'Directions from the night sky',
      steps: steps('MEMH', [
        'Find the Big Dipper, Cassiopeia and Orion',
        'Find the North Star, and so north',
        'Find south with the Southern Cross',
        'Work out your latitude from the height of the North Star',
      ]),
    },
  ],
};

const FIRST_AID: Skill = {
  id: 'first-aid',
  name: 'First aid',
  about: 'From bandages to CPR',
  paths: [
    {
      id: 'first-aid',
      name: 'First aid',
      about: 'From memory, with a friend',
      steps: steps('EEEEEMH', [
        'Know the emergency numbers (in Thailand, 1669 is the ambulance)',
        'Put a friend in the recovery position',
        'Wrap a pressure bandage that stays on',
        'Splint and sling an arm using things around the house',
        'Show the choking steps (positions only, no real thrusts)',
        '2 minutes of CPR at the right rhythm and depth, on a manikin, never on a person',
        'Pass a certified first aid course',
      ]),
    },
  ],
};

export const CHESS: Skill = { id: 'chess', name: 'Chess', about: 'Online and over the board', paths: [] };

export const STAT_LIST: readonly HeroStatMeta[] = [
  { key: 'strength', name: 'Strength', heroClass: 'Warrior', skills: [PULL, PUSH, CORE, LEGS] },
  { key: 'vitality', name: 'Vitality', heroClass: 'Scout', skills: [RUNNING, SWIMMING] },
  { key: 'intellect', name: 'Intellect', heroClass: 'Scholar', skills: [CHESS, THAI, GEOGRAPHY] },
  { key: 'wits', name: 'Wits', heroClass: 'Ranger', skills: [NAVIGATION, FIRST_AID] },
];

export interface FoundPath {
  path: SkillPath;
  skill: Skill;
  stat: HeroStatMeta;
}

export const SKILL_PATHS: readonly FoundPath[] = STAT_LIST.flatMap((stat) =>
  stat.skills.flatMap((skill) => skill.paths.map((path) => ({ path, skill, stat }))),
);

export const findStat = (key: string) => STAT_LIST.find((s) => s.key === key);
export const findPath = (id: unknown) => SKILL_PATHS.find((p) => p.path.id === id);

export function findSkill(id: string): { skill: Skill; stat: HeroStatMeta } | undefined {
  for (const stat of STAT_LIST) {
    const skill = stat.skills.find((s) => s.id === id);
    if (skill) return { skill, stat };
  }
}

/** Where a skill opens: Chess has its own pages, and a skill with one path goes straight to it. */
export function skillHref(skill: Skill): string {
  if (skill.id === CHESS.id) return '/chess';
  return skill.paths.length === 1 ? `/paths/${skill.paths[0].id}` : `/skills/${skill.id}`;
}

/** Steps ticked on each path, by path id (1-based step numbers). */
export type DoneSteps = ReadonlyMap<string, readonly number[]>;

export const isFinished = (path: SkillPath, done: readonly number[]) => done.length === path.steps.length;

/** Whether a path can look like this: ticked in order, or (any order) with the last step only after the rest. */
export function isPossible(path: SkillPath, done: readonly number[]): boolean {
  if (path.anyOrder) return !done.includes(path.steps.length) || isFinished(path, done);
  return done.every((step) => step <= done.length);
}

/**
 * The steps that ticking `step` adds. On an ordered path that's every step up
 * to it, so you can tick the furthest one you've already done. Empty when it
 * can't be ticked.
 */
export function stepsToTick(path: SkillPath, done: readonly number[], step: number): number[] {
  if (step < 1 || step > path.steps.length || done.includes(step)) return [];
  const added = path.anyOrder ? [step] : Array.from({ length: step }, (_, i) => i + 1).filter((s) => !done.includes(s));
  return isPossible(path, [...done, ...added]) ? added : [];
}

export function canUntick(path: SkillPath, done: readonly number[], taken: readonly number[]): boolean {
  return taken.length > 0 && taken.every((s) => done.includes(s)) && isPossible(path, done.filter((s) => !taken.includes(s)));
}

export function pathXp(path: SkillPath, done: readonly number[]): number {
  return done.reduce((sum, step) => sum + (path.steps[step - 1]?.xp ?? 0), 0);
}

export function skillXp(skill: Skill, done: DoneSteps, chessXp = 0): number {
  if (skill.id === CHESS.id) return chessXp;
  return skill.paths.reduce((sum, path) => sum + pathXp(path, done.get(path.id) ?? []), 0);
}

export interface SkillView {
  skill: Skill;
  level: LevelInfo;
}

export interface StatView {
  stat: HeroStatMeta;
  level: LevelInfo;
  skills: SkillView[];
}

export interface HeroView {
  /** All XP ever earned: the hero's level and their coins both come from it. */
  xp: number;
  level: LevelInfo;
  heroClass: string;
  stats: StatView[];
}

export function buildHero(done: DoneSteps, chessXp: number): HeroView {
  let total = 0;
  const stats = STAT_LIST.map((stat): StatView => {
    const xp = stat.skills.map((skill) => skillXp(skill, done, chessXp));
    const sum = xp.reduce((a, b) => a + b, 0);
    total += sum;
    return { stat, level: levelInfo(sum), skills: stat.skills.map((skill, i) => ({ skill, level: levelInfo(xp[i]) })) };
  });
  const level = levelInfo(total);
  return { xp: total, level, heroClass: classFor(level.level, stats.map((s) => s.level.level)), stats };
}

/**
 * Classes by which stats are high, in STAT_LIST order (the owner's, 16 Dec; docs/spec-classes.md says why each fits).
 * One high stat has its own class, in STAT_LIST.
 */
const CLASSES: Readonly<Record<string, string>> = {
  'strength vitality': 'Gladiator',
  'strength intellect': 'Battlemage',
  'strength wits': 'Monster Hunter',
  'vitality intellect': 'Monk',
  'vitality wits': 'Rogue',
  'intellect wits': 'Alchemist',
  'strength vitality intellect': 'Knight',
  'strength vitality wits': 'Barbarian',
  'strength intellect wits': 'Warlord',
  'vitality intellect wits': 'Spymaster',
  'strength vitality intellect wits': 'Paladin',
};

/** Below this hero level everyone is a Peasant. */
const CLASS_LEVEL = 5;
/** A stat is high when it's at most this many levels behind the best one. */
const HIGH_WITHIN = 2;

/** The hero's class: a Peasant at first, then by the shape of the stats. `levels` in STAT_LIST order. */
export function classFor(heroLevel: number, levels: readonly number[]): string {
  if (heroLevel < CLASS_LEVEL) return 'Peasant';
  const best = Math.max(...levels);
  const high = STAT_LIST.filter((_, i) => best - levels[i] <= HIGH_WITHIN);
  return high.length === 1 ? high[0].heroClass : CLASSES[high.map((s) => s.key).join(' ')];
}
