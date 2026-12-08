import { describe, expect, it } from 'vitest';
import { buildHero, canUntick, findPath, SKILL_PATHS, STAT_LIST, stepsToTick } from './skills';

const path = (id: string) => findPath(id)!.path;
const total = (ids: (id: string) => boolean) =>
  SKILL_PATHS.filter((p) => ids(p.path.id)).reduce((sum, p) => sum + p.path.steps.reduce((a, s) => a + s.xp, 0), 0);

describe('the skill library', () => {
  it('adds up to the XP agreed in docs/path-library.md', () => {
    expect(total((id) => id.startsWith('body-'))).toBe(23_975);
    expect(total((id) => id.startsWith('geography-'))).toBe(1_625);
    expect(total((id) => id === 'mind-thai-survival')).toBe(450);
    expect(total((id) => id === 'mind-thai-script')).toBe(2_600);
  });

  it('has unique path ids, and every required path exists', () => {
    expect(new Set(SKILL_PATHS.map((p) => p.path.id)).size).toBe(SKILL_PATHS.length);
    for (const { path: p } of SKILL_PATHS) if (p.requires) expect(findPath(p.requires)).toBeDefined();
  });
});

describe('ticking steps', () => {
  it('fills in everything up to the step on an ordered path', () => {
    expect(stepsToTick(path('running-distance'), [], 3)).toEqual([1, 2, 3]);
    expect(stepsToTick(path('running-distance'), [1], 3)).toEqual([2, 3]);
    expect(stepsToTick(path('running-distance'), [1], 1)).toEqual([]);
    expect(stepsToTick(path('running-distance'), [], 9)).toEqual([]);
  });

  it('allows any order on Geography, with the last step at the end', () => {
    const land = path('geography-land');
    expect(stepsToTick(land, [], 4)).toEqual([4]);
    expect(stepsToTick(land, [4], 7)).toEqual([]);
    expect(stepsToTick(land, [1, 2, 3, 4, 5, 6], 7)).toEqual([7]);
  });

  it('unticks only from the end of an ordered path', () => {
    expect(canUntick(path('running-distance'), [1, 2, 3], [2])).toBe(false);
    expect(canUntick(path('running-distance'), [1, 2, 3], [2, 3])).toBe(true);
    expect(canUntick(path('geography-land'), [1, 4], [1])).toBe(true);
    expect(canUntick(path('geography-land'), [1, 2, 3, 4, 5, 6, 7], [1])).toBe(false);
  });
});

describe('buildHero', () => {
  it('starts as a level 1 Wanderer', () => {
    const hero = buildHero(new Map(), 0);
    expect(hero).toMatchObject({ heroClass: 'Wanderer', level: { level: 1 } });
    expect(hero.stats.map((s) => s.stat.key)).toEqual(STAT_LIST.map((s) => s.key));
  });

  it('adds all XP into one hero level', () => {
    const hero = buildHero(new Map([['running-distance', [1, 2, 3, 4]]]), 1100);
    expect(hero.heroClass).toBe('Scholar');
    expect(hero.stats[1].level.level).toBe(5);
    expect(hero.stats[2].level).toEqual({ level: 7, xpIntoLevel: 175, xpForNext: 380 });
    // 1,100 from Chess and 425 from Running
    expect(hero.level).toEqual({ level: 8, xpIntoLevel: 220, xpForNext: 460 });
  });
});
