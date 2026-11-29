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
  { title: 'Message someone you care about', stat: 'social', tier: 'easy', kind: 'daily' },
  { title: 'First hour of the day without your phone', stat: 'spirit', tier: 'medium', kind: 'daily' },
  { title: 'Write down what you spent today', stat: 'wealth', tier: 'easy', kind: 'daily' },
  { title: 'Practise an instrument for 20 minutes', stat: 'creative', tier: 'easy', kind: 'daily' },
  { title: 'Go somewhere you have never been', stat: 'adventure', tier: 'medium', kind: 'once' },
  { title: 'Call a family member', stat: 'social', tier: 'medium', kind: 'once' },
  { title: 'Ship a side project', stat: 'mind', tier: 'hard', kind: 'once' },
  { title: 'Finish a drawing you are proud of', stat: 'creative', tier: 'hard', kind: 'once' },
  { title: 'Save one month of expenses', stat: 'wealth', tier: 'boss', kind: 'once' },
  { title: 'Spend a whole weekend day offline', stat: 'spirit', tier: 'hard', kind: 'once' },
];
