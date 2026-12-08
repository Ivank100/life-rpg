'use client';

import { useState, useTransition } from 'react';
import { preload } from 'react-dom';
import { BOARD_STEPS, type BoardView } from '@/lib/game/chess';
import { completeBoardStepAction, undoBoardStepAction } from '@/server/actions/chess';
import { Toast, useToast } from '../Toast';
import styles from './chess.module.css';
import { OFFLINE, paintedText, PathScreen, showPainting } from './PathScreen';

const LABELS = BOARD_STEPS.map((s) => s.coin);

/** Chess over the board: eight steps, ticked in order. */
export function BoardChess({ board }: { board: BoardView }) {
  preload('/chess/board/painting.webp', { as: 'image' });
  const { done, next } = board;
  const [settled, setSettled] = useState(done);
  const [pending, startTransition] = useTransition();
  const { toast, show, dismiss } = useToast();

  function undo(step: number) {
    startTransition(async () => {
      try {
        const r = await undoBoardStepAction(step);
        show(r.ok ? `Took back “${BOARD_STEPS[step - 1].goal}”` : r.error);
      } catch {
        show(OFFLINE);
      }
    });
  }

  function complete() {
    setSettled(done);
    startTransition(async () => {
      try {
        const r = await completeBoardStepAction(done + 1);
        if (!r.ok) {
          show(r.error);
          return;
        }
        show(paintedText(1, r.data.xp, r.data.levelUp), { label: 'Undo', run: () => undo(r.data.step) }, 'triumph');
        showPainting();
      } catch {
        show(OFFLINE);
      }
    });
  }

  return (
    <PathScreen
      name="Over the board"
      picture="board"
      labels={LABELS}
      done={done}
      settled={settled}
      goal={next?.goal ?? 'Finished!'}
      detail={next ? `It paints ${next.paints}.` : 'You’re a FIDE Master, and the whole page is painted.'}
    >
      <div className={styles.actions}>
        {next ? (
          <button type="button" className={`btn ${styles.update}`} onClick={complete} disabled={pending}>
            {next.claim}
          </button>
        ) : null}
        <span>{next ? `${next.difficulty}, ${next.xp.toLocaleString('en-US')} XP` : `${board.xp.toLocaleString('en-US')} XP earned`}</span>
      </div>
      <Toast toast={toast} onDismiss={dismiss} />
    </PathScreen>
  );
}
