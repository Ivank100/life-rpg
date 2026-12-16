/**
 * Achievements, and what finishing a step brings: XP, levels and any
 * achievement it earned.
 *
 * There's one for finishing each path, and a grand one for finishing every
 * path of a skill (a skill with one path has just the one). Nothing is stored:
 * you have one while its path or skill is finished. They pay no extra XP; the
 * number shown is what the steps were worth.
 */
import type { BoardView, ChessView } from './chess';
import { CHESS, findPath, findSkill, isFinished, pathXp, skillHref, STAT_LIST, type DoneSteps, type HeroStat, type Skill } from './skills';
import { levelInfo, type LevelInfo } from './xp';

/** Titles by path id, then by skill id. Each has a badge: public/achievements/<id>.svg. */
const TITLES: Readonly<Record<string, string>> = {
  'body-weighted-pull-ups': 'Raise the Drawbridge',
  'body-one-arm-pull-up': 'Single-Handed',
  'body-muscle-up': 'Over the Bar',
  'body-front-lever': 'Straight as a Lance',
  'body-back-lever': 'Hawk in Flight',
  'body-weighted-dips': 'Pillar of the Keep',
  'body-handstand': 'World Upside Down',
  'body-handstand-push-up': 'Court Acrobat',
  'body-planche': 'Defying Gravity',
  'body-l-sit': 'Take a Seat',
  'body-v-sit-manna': 'Manna from Heaven',
  'body-dragon-flag': 'Under the Dragon Banner',
  'body-pistol-squat': 'One Leg to Stand On',
  'body-flexibility': 'Split Decision',
  'running-distance': 'Run, Forrest, Run!',
  'running-speed': 'Fleet of Foot',
  'swimming-distance': 'Across the Aegean',
  'swimming-strokes': 'Friend of the Merfolk',
  'mind-thai-survival': 'Guest of Siam',
  'mind-thai-script': 'Royal Scribe',
  'geography-countries': 'Royal Cartographer',
  'geography-capitals': 'All Roads Lead to Rome',
  'geography-land': 'Terra Cognita',
  'navigation-sun': 'Shadow Reader',
  'navigation-map': 'Pathfinder',
  'navigation-stars': 'Written in the Stars',
  'first-aid': 'Barber-Surgeon',
  'chess-online': 'Champion of the Court',
  'chess-board': 'Victor of the Tourney',

  pull: 'Strong as an Ox',
  push: 'Shoulders of Atlas',
  core: 'Hydra Slayer',
  legs: 'Against the Current',
  running: 'The King’s Courier',
  swimming: 'Lord of the Tides',
  chess: 'King of Both Courts',
  thai: 'Voice of Siam',
  geography: 'It’s a Small World',
  navigation: 'Not All Who Wander Are Lost',
};

/** Where the last step's goal alone doesn't say what was done. */
const DEEDS: Readonly<Record<string, string>> = {
  'body-weighted-pull-ups': 'Pull up with +60 kg',
  'body-weighted-dips': 'Dip with +80 kg',
  'body-one-arm-pull-up': 'Do 3 one-arm pull-ups each side',
  'running-distance': 'Run a full marathon',
  'running-speed': 'Run 5 km in under 20 minutes',
  'swimming-distance': 'Swim 3.8 km without stopping',
  'swimming-strokes': 'Swim a 100 m medley',
  'mind-thai-survival': 'Buy something at a market and haggle',
  'geography-countries': 'Name all 195 countries in one sitting',
  'geography-capitals': 'Name all 195 capitals in one sitting',
  'navigation-sun': 'Find all four directions with no tools',
  'navigation-map': 'Find any spot from its coordinates',
  'navigation-stars': 'Work out your latitude from the North Star',
  'chess-online': 'Reach 2000 on Lichess',
  'chess-board': 'Become a FIDE Master',
};

export interface Achievement {
  title: string;
  deed: string;
  /** For a whole skill. */
  grand: boolean;
}

/** Every achievement, stat by stat: each skill's paths, then its grand one. */
export const ACHIEVEMENT_IDS: readonly string[] = STAT_LIST.flatMap((s) => s.skills).flatMap((skill) => {
  const paths = skill.id === CHESS.id ? ['chess-online', 'chess-board'] : skill.paths.map((p) => p.id);
  return paths.length > 1 ? [...paths, skill.id] : paths;
});

/** The page where an achievement is earned. */
export function achievementHref(id: string): string {
  if (id === 'chess-online') return '/chess/online';
  if (id === 'chess-board') return '/chess/board';
  return findPath(id) ? `/paths/${id}` : skillHref(findSkill(id)!.skill);
}

export function achievement(id: string): Achievement {
  const path = findPath(id)?.path;
  const deed = DEEDS[id] ?? path?.steps.at(-1)?.goal;
  return { title: TITLES[id], deed: deed ?? `Finish every ${findSkill(id)?.skill.name} path`, grand: !deed };
}

/** How far along one path of a skill is. */
export interface PathProgress {
  id: string;
  xp: number;
  finished: boolean;
}

export function skillProgress(skill: Skill, done: DoneSteps): PathProgress[] {
  return skill.paths.map((path) => {
    const ticked = done.get(path.id) ?? [];
    return { id: path.id, xp: pathXp(path, ticked), finished: isFinished(path, ticked) };
  });
}

export function chessProgress(online: ChessView, board: BoardView): PathProgress[] {
  return [
    { id: 'chess-online', xp: online.xp, finished: !online.next },
    { id: 'chess-board', xp: board.xp, finished: !board.next },
  ];
}

export interface Earned {
  id: string;
  xp: number;
  /** The paths that had to be finished. */
  paths: string[];
}

const totalXp = (progress: readonly PathProgress[]) => progress.reduce((sum, p) => sum + p.xp, 0);

/** The achievements a skill's progress has earned, the grand one last. */
export function earnedIn(skillId: string, progress: readonly PathProgress[]): Earned[] {
  const finished = progress.filter((p) => p.finished);
  const earned = finished.map(({ id, xp }) => ({ id, xp, paths: [id] }));
  if (progress.length > 1 && finished.length === progress.length) earned.push({ id: skillId, xp: totalXp(progress), paths: progress.map((p) => p.id) });
  return earned;
}

/** What finishing something brought, for the notice on screen. */
export interface Reward {
  skill: string;
  stat: HeroStat;
  xp: number;
  before: LevelInfo;
  after: LevelInfo;
  earned: Earned[];
}

export function rewardFor(skillId: string, before: readonly PathProgress[], after: readonly PathProgress[]): Reward {
  const { skill, stat } = findSkill(skillId)!;
  const had = new Set(earnedIn(skillId, before).map((e) => e.id));
  return {
    skill: skill.name,
    stat: stat.key,
    xp: totalXp(after) - totalXp(before),
    before: levelInfo(totalXp(before)),
    after: levelInfo(totalXp(after)),
    earned: earnedIn(skillId, after).filter((e) => !had.has(e.id)),
  };
}
