import { describe, expect, it } from 'vitest';
import { normalizeTitle, QUEST_TITLE_MAX, validateQuestDraft } from './quests';

const good = { title: 'Cook dinner at home', stat: 'body', tier: 'easy', kind: 'daily' };

describe('validateQuestDraft', () => {
  it('accepts a complete quest', () => {
    expect(validateQuestDraft(good)).toEqual({ ok: true, value: good });
  });

  it('tidies the title', () => {
    const r = validateQuestDraft({ ...good, title: '  Cook \n dinner\tat   home ' });
    expect(r.ok && r.value.title).toBe('Cook dinner at home');
  });

  it('reports every problem at once', () => {
    const r = validateQuestDraft({ title: '   ', stat: 'luck', tier: 'legendary', kind: 'weekly' });
    expect(r).toEqual({
      ok: false,
      errors: {
        title: 'Give the quest a name.',
        stat: 'Pick an attribute.',
        tier: 'Pick a difficulty.',
        kind: 'Pick daily or one-time.',
      },
    });
  });

  it('limits title length', () => {
    const r = validateQuestDraft({ ...good, title: 'x'.repeat(QUEST_TITLE_MAX + 1) });
    expect(r.ok).toBe(false);
    expect(validateQuestDraft({ ...good, title: 'x'.repeat(QUEST_TITLE_MAX) }).ok).toBe(true);
  });

  it('survives junk input', () => {
    for (const junk of [null, undefined, 42, 'quest', [], { title: 7 }]) {
      expect(validateQuestDraft(junk).ok).toBe(false);
    }
  });
});

describe('normalizeTitle', () => {
  it('removes control characters', () => {
    expect(normalizeTitle('Read\u0000 a\u0007 book')).toBe('Read a book');
  });
});
