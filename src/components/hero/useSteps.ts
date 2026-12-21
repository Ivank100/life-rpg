'use client';

import { useTransition } from 'react';
import { tickStepAction, untickStepsAction } from '@/server/actions/skills';
import { finedNote } from '@/lib/game/shop';
import { useRewards } from '../achievements/Rewards';

const OFFLINE = 'Couldn’t reach the journal. Check that the app is running, then try again.';

/**
 * Ticking steps (which shows the XP gained, with Undo) and unticking them.
 * `wait` holds an achievement back for that many seconds, so a scene can finish moving first.
 */
export function useSteps(pathId: string, wait = 0) {
  const [pending, startTransition] = useTransition();
  const { announce, note } = useRewards();

  function untick(steps: number[]) {
    startTransition(async () => {
      try {
        const r = await untickStepsAction(pathId, steps);
        note(r.ok ? `${steps.length === 1 ? 'Took back 1 step' : `Took back ${steps.length} steps`}${finedNote(r.data.fined)}` : r.error);
      } catch {
        note(OFFLINE);
      }
    });
  }

  function tick(step: number) {
    startTransition(async () => {
      try {
        const r = await tickStepAction(pathId, step);
        if (r.ok) announce(r.data.reward, () => untick(r.data.steps), r.data.reward.earned.length ? wait : 0);
        else note(r.error);
      } catch {
        note(OFFLINE);
      }
    });
  }

  return { pending, tick, untick };
}
