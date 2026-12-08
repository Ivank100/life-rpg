'use client';

import { useRef, useState, useTransition } from 'react';
import { preload } from 'react-dom';
import { CHESS_STEPS, isRating, MAX_RATING, MIN_RATING, type ChessView } from '@/lib/game/chess';
import { logChessRatingAction, undoChessRatingAction } from '@/server/actions/chess';
import { Toast, useToast } from '../Toast';
import styles from './chess.module.css';
import { OFFLINE, paintedText, PathScreen, showPainting } from './PathScreen';

const LABELS = CHESS_STEPS.map((s) => (s.rating === null ? null : String(s.rating)));

/** Online chess: the painting is the progress bar, the vine shows the way to the next rating. */
export function OnlineChess({ chess }: { chess: ChessView }) {
  preload('/chess/online/painting.webp', { as: 'image' }); // ready before the first part fades in
  const { rating, done, next, stretch } = chess;
  // Parts up to here were painted before the last update, so they don't animate.
  const [settled, setSettled] = useState(done);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const opener = useRef<HTMLButtonElement>(null);
  const { toast, show, dismiss } = useToast();

  function close() {
    setOpen(false);
    setError(null);
    requestAnimationFrame(() => opener.current?.focus());
  }

  function undo(logId: string) {
    startTransition(async () => {
      try {
        const r = await undoChessRatingAction(logId);
        show(r.ok ? `Took back ${r.data.rating}` : r.error);
      } catch {
        show(OFFLINE);
      }
    });
  }

  function save(form: FormData) {
    const value = Number(String(form.get('rating')).trim() || NaN);
    if (!isRating(value)) {
      setError(`Enter a whole number from ${MIN_RATING} to ${MAX_RATING}.`);
      return;
    }
    setError(null);
    setSettled(done);
    startTransition(async () => {
      try {
        const r = await logChessRatingAction(value);
        if (!r.ok) {
          setError(r.error);
          return;
        }
        const { painted, xp, levelUp, logId } = r.data;
        const text = painted ? paintedText(painted, xp, levelUp) : `Rating set to ${value}`;
        show(text, { label: 'Undo', run: () => undo(logId) }, painted ? 'triumph' : 'plain');
        close();
        if (painted) showPainting();
      } catch {
        setError(OFFLINE);
      }
    });
  }

  const goal = !next ? 'Finished!' : next.rating === null ? 'Play 10 games' : `Reach ${next.rating}`;
  let detail = 'You reached 2000 and painted the whole page.';
  if (next && rating === null) detail = `Play 10 rated rapid games on Lichess, then enter your rating. It paints ${next.paints}.`;
  else if (next?.rating && rating !== null) detail = `${next.rating - rating} to go. It paints ${next.paints}.`;

  return (
    <PathScreen
      name="Online"
      picture="online"
      labels={LABELS}
      done={done}
      settled={settled}
      tag={stretch ? { text: String(rating), fraction: stretch.fraction } : null}
      goal={goal}
      detail={detail}
    >
      {stretch ? (
        <div className={styles.stretch} aria-hidden="true">
          <span>{stretch.from}</span>
          <span className={styles.track}>
            <span className={styles.fill} style={{ width: `${stretch.fraction * 100}%` }} />
            <span className={styles.marker} style={{ left: `${8 + stretch.fraction * 84}%` }}>
              {rating}
            </span>
          </span>
          <span className={styles.target}>{stretch.to}</span>
        </div>
      ) : null}

      {open ? (
        <form
          className={styles.form}
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            save(new FormData(e.currentTarget));
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') close();
          }}
        >
          <label className="field">
            <span className="field-label">Lichess rapid rating</span>
            <input
              name="rating"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              autoFocus
              defaultValue={rating ?? ''}
              onFocus={(e) => e.currentTarget.select()}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'chess-error' : undefined}
            />
          </label>
          <button type="submit" className="btn" disabled={pending}>
            Save
          </button>
          <button type="button" className="btn btn-quiet" onClick={close}>
            Cancel
          </button>
          {error ? (
            <p id="chess-error" className={`field-error ${styles.error}`} role="alert">
              {error}
            </p>
          ) : null}
        </form>
      ) : (
        <div className={styles.actions}>
          <button ref={opener} type="button" className={`btn ${styles.update}`} onClick={() => setOpen(true)}>
            {rating === null ? 'Enter my rating' : 'Update my rating'}
          </button>
          <span>
            {next ? `${next.difficulty}, ${next.xp} XP` : `${chess.xp.toLocaleString('en-US')} XP earned`}
          </span>
        </div>
      )}
      <Toast toast={toast} onDismiss={dismiss} />
    </PathScreen>
  );
}
