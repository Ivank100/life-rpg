import { describe, expect, it } from 'vitest';
import { findPath } from '@/lib/game/skills';
import { SCRIPT, SIGNS, SURVIVAL, WORDS } from './lessons';

describe('Thai lessons', () => {
  it('have one entry per step', () => {
    expect(WORDS).toHaveLength(findPath(SURVIVAL)!.path.steps.length);
    expect(SIGNS).toHaveLength(findPath(SCRIPT)!.path.steps.length);
  });
});
