import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { achievement, ACHIEVEMENT_IDS, earnedIn, rewardFor, skillProgress } from './achievements';
import { findSkill, SKILL_PATHS, STAT_LIST } from './skills';

const all = (count: number) => Array.from({ length: count }, (_, i) => i + 1);

describe('achievements', () => {
  it('cover every path and every skill, each with a badge', () => {
    const skills = STAT_LIST.flatMap((s) => s.skills);
    const ids = new Set([...SKILL_PATHS.map((p) => p.path.id), 'chess-online', 'chess-board', ...skills.map((s) => s.id)]);
    expect(new Set(ACHIEVEMENT_IDS)).toEqual(ids);
    for (const id of ids) {
      expect(achievement(id).title, id).toBeTruthy();
      expect(existsSync(`public/achievements/${id}.svg`), id).toBe(true);
    }
  });

  it('only whole skills are grand, and First aid, with one path, isn’t', () => {
    expect(achievement('pull')).toEqual({ title: 'Strong as an Ox', deed: 'Finish every Pull path', grand: true });
    expect(achievement('first-aid')).toMatchObject({ deed: 'Pass a certified first aid course', grand: false });
    const { skill } = findSkill('first-aid')!;
    expect(earnedIn('first-aid', skillProgress(skill, new Map([['first-aid', all(7)]])))).toHaveLength(1);
  });
});

describe('rewardFor', () => {
  const { skill } = findSkill('running')!;
  const progress = (distance: number, speed: number) => skillProgress(skill, new Map([['running-distance', all(distance)], ['running-speed', all(speed)]]));

  it('counts the XP and levels', () => {
    expect(rewardFor('running', progress(0, 0), progress(3, 0))).toMatchObject({ skill: 'Running', stat: 'vitality', xp: 175, before: { level: 1 }, after: { level: 3 }, earned: [] });
  });

  it('brings the path’s achievement, and the skill’s once every path is finished', () => {
    expect(rewardFor('running', progress(7, 0), progress(8, 0)).earned.map((e) => e.id)).toEqual(['running-distance']);
    expect(rewardFor('running', progress(8, 4), progress(8, 5)).earned.map((e) => e.id)).toEqual(['running-speed', 'running']);
  });
});
