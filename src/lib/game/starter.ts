import type { QuestKind } from './quests';
import type { StatKey } from './stats';
import type { TierKey } from './xp';

export interface StarterQuest {
  title: string;
  stat: StatKey;
  tier: TierKey;
  kind: QuestKind;
}

/** The quests a new save file starts with. */
export const STARTER_QUESTS: readonly StarterQuest[] = [
  { title: 'Sleep 7+ hours', stat: 'body', tier: 'easy', kind: 'daily' },
  { title: 'Move for 30 minutes', stat: 'body', tier: 'medium', kind: 'daily' },
  { title: 'Read or study for 20 minutes', stat: 'mind', tier: 'easy', kind: 'daily' },
  { title: 'Message someone you care about', stat: 'bonds', tier: 'easy', kind: 'daily' },
  { title: 'First hour of the day without your phone', stat: 'will', tier: 'medium', kind: 'daily' },
  { title: 'Write down what you spent today', stat: 'wealth', tier: 'easy', kind: 'daily' },
  { title: 'Go somewhere you have never been', stat: 'adventure', tier: 'medium', kind: 'once' },
  { title: 'Call a family member', stat: 'bonds', tier: 'medium', kind: 'once' },
  { title: 'Ship a side project', stat: 'mind', tier: 'hard', kind: 'once' },
  { title: 'Plan a weekend trip', stat: 'adventure', tier: 'hard', kind: 'once' },
  { title: 'Save one month of expenses', stat: 'wealth', tier: 'boss', kind: 'once' },
  { title: 'Keep one habit for 30 days', stat: 'will', tier: 'boss', kind: 'once' },
];
