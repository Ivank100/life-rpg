import { describe, expect, it } from 'vitest';
import { findPath, findSkill } from '@/lib/game/skills';
import { wording } from './wording';

const say = (id: string, step: number) => wording(findPath(id)!.path, step);

describe('wording', () => {
  it('turns short goals into sentences', () => {
    expect(say('running-distance', 1)).toEqual({ title: 'Run 1 km', detail: 'Without stopping, at any pace.', button: 'I ran 1 km' });
    expect(say('running-distance', 6).title).toBe('Run a half marathon');
    expect(say('swimming-distance', 6)).toMatchObject({ title: 'Swim 3.8 km', button: 'I swam 3.8 km' });
    expect(say('geography-countries', 1)).toMatchObject({ title: 'Name Southeast Asia', detail: 'All 11 countries on a blank map, no mistakes.' });
    expect(say('geography-capitals', 3).title).toBe('Capitals of the Americas');
    expect(say('geography-land', 2).title).toBe('10 great rivers');
  });

  it('reads the count after goals with several commas', () => {
    expect(say('geography-countries', 4)).toMatchObject({ title: 'Name East, South and Central Asia', detail: 'All 18 countries on a blank map, no mistakes.' });
  });

  it('has a short version of every Navigation step', () => {
    for (const path of findSkill('navigation')!.skill.paths) {
      path.steps.forEach((s, i) => expect(wording(path, i + 1).title, s.goal).not.toBe(s.goal));
    }
  });
});
