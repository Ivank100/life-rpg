/**
 * How a pillar's paths look while a tick is still on its way to the server:
 * the step gets its seal and the next one unlocks at once. The server's
 * answer then replaces this.
 */
import type { ActivePathView } from '@/lib/game/pathView';

export type PathChange = { type: 'tick'; runId: string; step: number };

export function applyPathChange(active: ActivePathView[], change: PathChange): ActivePathView[] {
  return active.map((run) => {
    if (run.runId !== change.runId) return run;
    const target = run.steps.find((s) => s.step === change.step);
    if (!target || target.state !== 'current') return run;
    const steps = run.steps.map((s) => {
      if (s.step === change.step) return { ...s, state: 'done' as const };
      if (s.step === change.step + 1) return { ...s, state: 'current' as const };
      return s;
    });
    return { ...run, steps, done: run.done + 1, xpEarned: run.xpEarned + target.xp };
  });
}
