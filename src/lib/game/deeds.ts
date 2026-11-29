/**
 * Deeds: the completion log as the hero reads it, newest first. Replaying
 * the log in order shows which deeds crossed a level. Forfeited deeds (from
 * an abandoned path) stay in the record but never count for XP.
 */
import { PATH_BY_ID, type CompletionSource } from './paths';
import { isStatKey, statRecord, type StatKey, type StatRecord } from './stats';
import { levelInfo } from './xp';

/** The fields of a completion the replay needs (a database row fits). */
export interface DeedSource {
  id: string;
  questTitle: string;
  stat: StatKey;
  xp: number;
  multiplier: number;
  completedAt: Date;
  source?: CompletionSource;
  pathRunId?: string | null;
  /** 1-based step number for path steps. */
  pathStep?: number | null;
  forfeitedAt?: Date | null;
}

export interface DeedEntry {
  kind: 'deed';
  id: string;
  at: Date;
  title: string;
  stat: StatKey;
  xp: number;
  bonus: boolean;
  levelUp: number | null;
  source: CompletionSource;
  pathId: string | null;
  pathName: string | null;
  pathStep: number | null;
  forfeited: boolean;
}

export function replayDeeds(
  baseXp: StatRecord<number>,
  completions: readonly DeedSource[],
  runs: readonly { id: string; pathId: string }[] = [],
): DeedEntry[] {
  const pathOfRun = new Map(runs.map((r) => [r.id, r.pathId]));
  const running = statRecord((k) => baseXp[k] ?? 0);
  const ordered = completions.filter((c) => isStatKey(c.stat)).sort((a, b) => a.completedAt.getTime() - b.completedAt.getTime());

  const deeds = ordered.map((c): DeedEntry => {
    const forfeited = !!c.forfeitedAt;
    let levelUp: number | null = null;
    if (!forfeited) {
      const before = levelInfo(running[c.stat]).level;
      running[c.stat] += c.xp;
      const after = levelInfo(running[c.stat]).level;
      if (after > before) levelUp = after;
    }
    const pathId = c.pathRunId ? (pathOfRun.get(c.pathRunId) ?? null) : null;
    return {
      kind: 'deed',
      id: c.id,
      at: c.completedAt,
      title: c.questTitle,
      stat: c.stat,
      xp: c.xp,
      bonus: c.multiplier > 1,
      levelUp,
      source: c.source ?? 'quest',
      pathId,
      pathName: pathId ? (PATH_BY_ID.get(pathId)?.name ?? null) : null,
      pathStep: c.pathStep ?? null,
      forfeited,
    };
  });
  return deeds.reverse();
}
