import { describe, expect, it } from 'vitest';
import { awardFor, catchUpMultiplier, characterLevel, heroClass } from './character';
import type { StatRecord } from './stats';

const levels = (overrides: Partial<StatRecord<number>> = {}): StatRecord<number> => ({
  body: 1,
  mind: 1,
  wealth: 1,
  bonds: 1,
  will: 1,
  adventure: 1,
  ...overrides,
});

describe('characterLevel', () => {
  it('is 1 for a fresh hero and grows by one per attribute level', () => {
    expect(characterLevel(levels())).toBe(1);
    expect(characterLevel(levels({ body: 3 }))).toBe(3);
    expect(characterLevel(levels({ body: 3, mind: 4 }))).toBe(6);
  });
});

describe('heroClass', () => {
  it('names the build', () => {
    expect(heroClass(levels())).toBe('Wanderer');
    expect(heroClass(levels({ body: 2, mind: 2, wealth: 2, bonds: 2, will: 2, adventure: 3 }))).toBe('Paladin');
    expect(heroClass(levels({ body: 5 }))).toBe('Warrior');
    expect(heroClass(levels({ body: 5, mind: 5 }))).toBe('Warrior-Scholar');
  });
});

describe('catch-up bonus', () => {
  it('applies to attributes 2+ levels behind the strongest', () => {
    const l = levels({ body: 5, mind: 3, wealth: 4 });
    expect(catchUpMultiplier('mind', l)).toBe(1.5);
    expect(catchUpMultiplier('wealth', l)).toBe(1);
    expect(catchUpMultiplier('body', l)).toBe(1);
  });

  it('rounds the boosted reward', () => {
    expect(awardFor('medium', 'mind', levels({ body: 5 }))).toEqual({ baseXp: 25, multiplier: 1.5, xp: 38 });
    expect(awardFor('medium', 'body', levels({ body: 5 }))).toEqual({ baseXp: 25, multiplier: 1, xp: 25 });
  });
});
