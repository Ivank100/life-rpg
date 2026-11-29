'use client';

import { useOptimistic, useState, useTransition } from 'react';
import type { ActionResult } from '@/lib/actionResult';
import type { ActivePathView, AvailablePathView, PathStepView } from '@/lib/game/pathView';
import { STAT_BY_KEY, type StatKey } from '@/lib/game/stats';
import { abandonPathAction, completePathStepAction, startPathAction, undoPathStepAction } from '@/server/actions/paths';
import { CheckIcon } from '../icons';
import { PageSection } from '../PageSection';
import { statStyle } from '../statStyle';
import { Toast, useToast } from '../Toast';
import { XpBar } from '../XpBar';
import styles from './PathsBoard.module.css';
import { applyPathChange, type PathChange } from './pathsOptimistic';

const OFFLINE = 'Couldn’t reach the app server. Is it still running?';

interface PathsBoardProps {
  pillar: StatKey;
  active: ActivePathView[];
  available: AvailablePathView[];
  className?: string;
}

/**
 * A pillar's paths: the ones under way, each with its steps (only the
 * current step can be ticked), and the ones that can be started.
 */
export function PathsBoard({ pillar, active: serverActive, available, className }: PathsBoardProps) {
  const pillarName = STAT_BY_KEY[pillar].name;
  const [active, applyChange] = useOptimistic<ActivePathView[], PathChange>(serverActive, applyPathChange);
  const [isPending, startTransition] = useTransition();
  const [confirmingRun, setConfirmingRun] = useState<string | null>(null);
  const [startingPath, setStartingPath] = useState<string | null>(null);
  const [stamped, setStamped] = useState<string | null>(null);
  const toast = useToast();

  function run<T>(change: PathChange | null, action: () => Promise<ActionResult<T>>, onSuccess?: (data: T) => void, onSettled?: () => void) {
    startTransition(async () => {
      if (change) applyChange(change);
      try {
        const result = await action();
        if (result.ok) onSuccess?.(result.data);
        else toast.show(result.error);
      } catch {
        toast.show(OFFLINE);
      } finally {
        onSettled?.();
      }
    });
  }

  function tick(path: ActivePathView, step: PathStepView) {
    setStamped(`${path.runId}:${step.step}`);
    run({ type: 'tick', runId: path.runId, step: step.step }, () => completePathStepAction(path.runId, step.step), (r) => {
      const undo = { label: 'Undo', run: () => run(null, () => undoPathStepAction(r.completionId)) };
      if (r.finished) {
        toast.show(`Path finished! “${r.pathName}” is complete: +${r.xp + r.finishXp} XP.`, undo, 'triumph');
      } else if (r.levelUp) {
        toast.show(`Level up! ${pillarName} reached level ${r.levelUp}.`, undo, 'triumph');
      } else {
        toast.show(`+${r.xp} ${pillarName} XP for “${r.stepTitle}”`, undo);
      }
    });
  }

  function start(item: AvailablePathView) {
    setStartingPath(item.path.id);
    run(
      null,
      () => startPathAction(item.path.id),
      (r) => toast.show(`Started “${r.pathName}”. First step: ${item.path.steps[0]}.`),
      () => setStartingPath(null),
    );
  }

  function abandon(path: ActivePathView) {
    setConfirmingRun(null);
    run(null, () => abandonPathAction(path.runId), (r) =>
      toast.show(r.xpLost ? `Abandoned “${r.pathName}”: ${r.xpLost} XP forfeited.` : `Abandoned “${r.pathName}”.`),
    );
  }

  return (
    <section className={`${styles.board} ${className ?? ''}`} style={statStyle(pillar)} aria-label={`${pillarName} paths`}>
      <PageSection title="Paths under way" aside={active.length ? 'Tick the current step once you’ve done it' : undefined}>
        {active.length === 0 ? (
          <p className="empty">No path under way. Choose one below to begin.</p>
        ) : (
          <div className={styles.activeList}>
            {active.map((path) => (
              <ActivePath
                key={path.runId}
                path={path}
                disabled={isPending}
                stamped={stamped}
                confirming={confirmingRun === path.runId}
                onTick={(step) => tick(path, step)}
                onAskAbandon={() => setConfirmingRun(path.runId)}
                onCancelAbandon={() => setConfirmingRun(null)}
                onAbandon={() => abandon(path)}
              />
            ))}
          </div>
        )}
      </PageSection>

      <PageSection title="Paths to begin" aside={`${available.length} in the ${pillarName} library`}>
        {available.length === 0 ? (
          <p className="empty">You’re on every {pillarName} path there is. More arrive with updates.</p>
        ) : (
          <ul className={styles.available}>
            {available.map((item) => (
              <li key={item.path.id} className={styles.availableItem}>
                <div className={styles.availableText}>
                  <h3 className={styles.availableName}>{item.path.name}</h3>
                  <p className={styles.summary}>{item.path.summary}</p>
                  <p className={styles.availableMeta}>
                    {item.stepCount} steps, from “{item.path.steps[0]}” to “{item.path.steps.at(-1)}”.{' '}
                    <span className="num">{item.totalXp}</span> XP in all.
                    {item.timesFinished ? ` You’ve finished it ${item.timesFinished === 1 ? 'once' : `${item.timesFinished} times`}.` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-small"
                  onClick={() => start(item)}
                  disabled={isPending}
                  aria-label={`Start “${item.path.name}”`}
                >
                  {startingPath === item.path.id ? 'Starting…' : 'Start path'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </PageSection>

      <Toast toast={toast.toast} onDismiss={toast.dismiss} />
    </section>
  );
}

interface ActivePathProps {
  path: ActivePathView;
  disabled: boolean;
  stamped: string | null;
  confirming: boolean;
  onTick: (step: PathStepView) => void;
  onAskAbandon: () => void;
  onCancelAbandon: () => void;
  onAbandon: () => void;
}

function ActivePath({ path, disabled, stamped, confirming, onTick, onAskAbandon, onCancelAbandon, onAbandon }: ActivePathProps) {
  const headingId = `path-${path.runId}`;
  return (
    <article className={styles.path} aria-labelledby={headingId}>
      <header className={styles.pathHeader}>
        <h3 id={headingId} className={styles.pathName}>
          {path.path.name}
        </h3>
        <p className={styles.summary}>{path.path.summary}</p>
        <div className={styles.progress}>
          <XpBar value={path.done} max={path.total} label={`${path.path.name}: ${path.done} of ${path.total} steps done`} />
          <span className={styles.progressText}>
            {path.done} of {path.total} steps
          </span>
        </div>
      </header>

      <ol className={styles.steps} aria-label={`Steps of ${path.path.name}`}>
        {path.steps.map((step) => (
          <li key={step.step} className={`${styles.step} ${styles[step.state]}`}>
            <StepMarker
              step={step}
              disabled={disabled}
              stamped={stamped === `${path.runId}:${step.step}`}
              onTick={() => onTick(step)}
            />
            <span className={styles.stepTitle}>
              {step.state === 'locked' ? <span className="sr-only">Locked: </span> : null}
              {step.state === 'done' ? <span className="sr-only">Done: </span> : null}
              {step.title}
            </span>
            <span className={`num ${styles.stepXp}`}>+{step.xp} XP</span>
          </li>
        ))}
      </ol>

      <footer className={styles.pathFooter}>
        {confirming ? (
          <div className={styles.confirm} role="group" aria-label={`Abandon “${path.path.name}”?`}>
            <p>
              Abandon “{path.path.name}”?{' '}
              {path.xpEarned
                ? `You lose the ${path.xpEarned} XP it has given you, which can cost a level, and its progress starts over.`
                : 'Its progress starts over.'}
            </p>
            <div className={styles.confirmActions}>
              <button type="button" className="btn btn-quiet btn-small" onClick={onCancelAbandon} autoFocus>
                Keep going
              </button>
              <button type="button" className="btn btn-small" onClick={onAbandon} disabled={disabled}>
                Abandon path
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className={styles.abandonLink} onClick={onAskAbandon} disabled={disabled}>
            Abandon this path
          </button>
        )}
      </footer>
    </article>
  );
}

function StepMarker({ step, disabled, stamped, onTick }: { step: PathStepView; disabled: boolean; stamped: boolean; onTick: () => void }) {
  if (step.state === 'current') {
    return (
      <button type="button" className={styles.tick} onClick={onTick} disabled={disabled} aria-label={`Complete step ${step.step}: ${step.title}`}>
        <CheckIcon />
      </button>
    );
  }
  if (step.state === 'done') {
    return (
      <span className={`${styles.seal} ${stamped ? styles.stamp : ''}`} aria-hidden="true">
        <CheckIcon />
      </span>
    );
  }
  return (
    <span className={styles.lock} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <rect x="5.5" y="10.5" width="13" height="9.5" rx="1.5" />
        <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
      </svg>
    </span>
  );
}
