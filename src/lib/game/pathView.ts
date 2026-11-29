/**
 * What a pillar page shows about paths: the ones under way (with each step
 * done, current or locked), the ones that can be started, and the finished
 * ones. Pure: it works from the path library, the hero's runs and the
 * completion log.
 */
import { catchUpMultiplier, type Award } from './character';
import type { DeedSource } from './deeds';
import { PATH_BY_ID, pathStepXp, pathsForPillar, pathTotalXp, type PathDef, type PathRunStatus } from './paths';
import type { StatKey, StatRecord } from './stats';

export interface PathRunInput {
  id: string;
  pathId: string;
  status: PathRunStatus;
  startedAt: Date;
  endedAt: Date | null;
}

export type StepState = 'done' | 'current' | 'locked';

export interface PathStepView {
  step: number;
  title: string;
  state: StepState;
  /** XP earned (done) or on offer now (current, locked). */
  xp: number;
  completionId: string | null;
  completedAt: Date | null;
}

export interface ActivePathView {
  runId: string;
  path: PathDef;
  steps: PathStepView[];
  done: number;
  total: number;
  /** XP from this path so far: what abandoning it would take away. */
  xpEarned: number;
  startedAt: Date;
}

export interface AvailablePathView {
  path: PathDef;
  stepCount: number;
  totalXp: number;
  timesFinished: number;
}

export interface FinishedPathView {
  runId: string;
  path: PathDef;
  endedAt: Date;
  xpEarned: number;
}

export interface PathsView {
  active: ActivePathView[];
  available: AvailablePathView[];
  finished: FinishedPathView[];
}

/** What ticking step `step` of a path in `stat` is worth now (catch-up bonus included). */
export function pathStepAward(step: number, stat: StatKey, levels: StatRecord<number>): Award {
  const baseXp = pathStepXp(step);
  const multiplier = catchUpMultiplier(stat, levels);
  return { baseXp, multiplier, xp: Math.round(baseXp * multiplier) };
}

export function buildPathsView(input: {
  pillar: StatKey;
  runs: readonly PathRunInput[];
  completions: readonly DeedSource[];
  levels: StatRecord<number>;
}): PathsView {
  const { pillar, runs, completions, levels } = input;
  const ofRun = (runId: string) => completions.filter((c) => c.pathRunId === runId && !c.forfeitedAt);
  const xpOf = (runId: string) => ofRun(runId).reduce((sum, c) => sum + c.xp, 0);
  const pillarRuns = runs.filter((r) => PATH_BY_ID.get(r.pathId)?.pillar === pillar);

  const active = pillarRuns
    .filter((r) => r.status === 'active')
    .sort((a, b) => a.startedAt.getTime() - b.startedAt.getTime())
    .map((run): ActivePathView => {
      const path = PATH_BY_ID.get(run.pathId)!;
      const doneSteps = new Map(
        ofRun(run.id)
          .filter((c) => c.source === 'path-step' && c.pathStep)
          .map((c) => [c.pathStep as number, c]),
      );
      const done = doneSteps.size;
      const steps = path.steps.map((title, i): PathStepView => {
        const step = i + 1;
        const completion = doneSteps.get(step);
        if (completion) {
          return { step, title, state: 'done', xp: completion.xp, completionId: completion.id, completedAt: completion.completedAt };
        }
        return {
          step,
          title,
          state: step === done + 1 ? 'current' : 'locked',
          xp: pathStepAward(step, pillar, levels).xp,
          completionId: null,
          completedAt: null,
        };
      });
      return { runId: run.id, path, steps, done, total: path.steps.length, xpEarned: xpOf(run.id), startedAt: run.startedAt };
    });

  const activeIds = new Set(active.map((a) => a.path.id));
  const available = pathsForPillar(pillar)
    .filter((p) => !activeIds.has(p.id))
    .map((path) => ({
      path,
      stepCount: path.steps.length,
      totalXp: pathTotalXp(path),
      timesFinished: pillarRuns.filter((r) => r.pathId === path.id && r.status === 'completed').length,
    }));

  const finished = pillarRuns
    .filter((r) => r.status === 'completed' && r.endedAt)
    .sort((a, b) => (b.endedAt as Date).getTime() - (a.endedAt as Date).getTime())
    .map((run) => ({ runId: run.id, path: PATH_BY_ID.get(run.pathId)!, endedAt: run.endedAt as Date, xpEarned: xpOf(run.id) }));

  return { active, available, finished };
}
