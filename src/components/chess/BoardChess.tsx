'use client';

import { useState, useTransition } from 'react';
import { preload } from 'react-dom';
import { BOARD_STEPS, type BoardView } from '@/lib/game/chess';
import { finedNote } from '@/lib/game/shop';
import { completeBoardStepAction, undoBoardStepAction } from '@/server/actions/chess';
import type { EarnedView } from '@/server/hero';
import { useRewards } from '../achievements/Rewards';
import styles from './chess.module.css';
import { OFFLINE, PathScreen, showPainting } from './PathScreen';

const LABELS = BOARD_STEPS.map((s) => s.coin);

/** Chess over the board: eight steps, ticked in order. */
export function BoardChess({ board, earned }: { board: BoardView; earned?: EarnedView }) {
  preload('/chess/board/painting.webp', { as: 'image' });
  const { done, next } = board;
  const [settled, setSettled] = useState(done);
  const [pending, startTransition] = useTransition();
  const { announce, note } = useRewards();

  function undo(step: number) {
    startTransition(async () => {
      try {
        const r = await undoBoardStepAction(step);
        note(r.ok ? `Took back “${BOARD_STEPS[step - 1].goal}”${finedNote(r.data.fined)}` : r.error);
      } catch {
        note(OFFLINE);
      }
    });
  }

  function complete() {
    setSettled(done);
    startTransition(async () => {
      try {
        const r = await completeBoardStepAction(done + 1);
        if (!r.ok) {
          note(r.error);
          return;
        }
        announce(r.data.reward, () => undo(r.data.step));
        showPainting();
      } catch {
        note(OFFLINE);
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
      goal={next?.goal}
      detail={next ? `It paints ${next.paints}.` : undefined}
      earned={earned}
    >
      {next ? (
        <div className={styles.actions}>
          <button type="button" className={`btn ${styles.update}`} onClick={complete} disabled={pending}>
            {next.claim}
          </button>
          <span>
            {next.difficulty}, {next.xp.toLocaleString('en-US')} XP
          </span>
        </div>
      ) : null}
    </PathScreen>
  );
}
