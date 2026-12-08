'use client';

import { useTransition } from 'react';
import { tickStepAction, untickStepsAction } from '@/server/actions/skills';
import { useRewards } from '../achievements/Rewards';

const OFFLINE = 'Couldn’t reach the journal. Check that the app is running, then try again.';

/** Ticking steps (which shows the XP gained, with Undo) and unticking them. */
export function useSteps(pathId: string) {
  const [pending, startTransition] = useTransition();
  const { announce, note } = useRewards();

  function untick(steps: number[]) {
    startTransition(async () => {
      try {
        const r = await untickStepsAction(pathId, steps);
        note(r.ok ? (steps.length === 1 ? 'Took back 1 step' : `Took back ${steps.length} steps`) : r.error);
      } catch {
        note(OFFLINE);
      }
    });
  }

  function tick(step: number) {
    startTransition(async () => {
      try {
        const r = await tickStepAction(pathId, step);
        if (r.ok) announce(r.data.reward, () => untick(r.data.steps));
        else note(r.error);
      } catch {
        note(OFFLINE);
      }
    });
  }

  return { pending, tick, untick };
}
