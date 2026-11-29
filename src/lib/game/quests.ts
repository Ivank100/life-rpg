/**
 * What a quest is made of, and the rules for accepting one from the user.
 * The server runs `validateQuestDraft` on everything a form sends, because a
 * Server Action can be called with any data, not only what the UI allows.
 */
import { isStatKey, type StatKey } from './stats';
import { isTierKey, type TierKey } from './xp';

export const QUEST_KINDS = ['daily', 'once'] as const;
export type QuestKind = (typeof QUEST_KINDS)[number];

export const QUEST_KIND_LABELS: Record<QuestKind, string> = { daily: 'Daily', once: 'One-time' };

export const QUEST_TITLE_MAX = 80;
/** Active quests at most; a guard against runaway lists, not a game rule. */
export const MAX_ACTIVE_QUESTS = 100;

export function isQuestKind(value: unknown): value is QuestKind {
  return typeof value === 'string' && (QUEST_KINDS as readonly string[]).includes(value);
}

export interface QuestDraft {
  title: string;
  stat: StatKey;
  tier: TierKey;
  kind: QuestKind;
}

export type DraftErrors = Partial<Record<keyof QuestDraft, string>>;

export type DraftResult = { ok: true; value: QuestDraft } | { ok: false; errors: DraftErrors };

/** Trim, collapse runs of whitespace, and drop control characters. */
export function normalizeTitle(raw: string): string {
  return raw
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function validateQuestDraft(input: unknown): DraftResult {
  const data = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>;
  const errors: DraftErrors = {};

  const title = typeof data.title === 'string' ? normalizeTitle(data.title) : '';
  if (!title) errors.title = 'Give the quest a name.';
  else if (title.length > QUEST_TITLE_MAX) errors.title = `Keep it under ${QUEST_TITLE_MAX} characters.`;

  if (!isStatKey(data.stat)) errors.stat = 'Pick an attribute.';
  if (!isTierKey(data.tier)) errors.tier = 'Pick a difficulty.';
  if (!isQuestKind(data.kind)) errors.kind = 'Pick daily or one-time.';

  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    value: { title, stat: data.stat as StatKey, tier: data.tier as TierKey, kind: data.kind as QuestKind },
  };
}
