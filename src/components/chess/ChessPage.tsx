'use client';

import { useRef, useState, useTransition } from 'react';
import { preload } from 'react-dom';
import { CHESS_STEPS, isRating, MAX_RATING, MIN_RATING, type ChessView } from '@/lib/game/chess';
import { logChessRatingAction, undoChessRatingAction } from '@/server/actions/chess';
import { JournalPage } from '../journal/Journal';
import { Toast, useToast } from '../Toast';
import styles from './ChessPage.module.css';
import { Painting } from './Painting';
import { Coins, Vine } from './Vine';

const OFFLINE = 'Couldn’t reach the journal. Check that the app is running, then try again.';

/** Online chess: the painting is the progress bar, the vine shows the way to the next rating. */
export function ChessPage({ chess }: { chess: ChessView }) {
  preload('/chess/painting.webp', { as: 'image' }); // ready before the first part fades in
  const { rating, done, level, next, stretch } = chess;
  const total = CHESS_STEPS.length;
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
        const parts = painted === 1 ? '1 part painted' : `${painted} parts painted`;
        const text = painted ? `${parts}, +${xp.toLocaleString('en-US')} XP${levelUp ? `. Chess level ${levelUp}!` : ''}` : `Rating set to ${value}`;
        show(text, { label: 'Undo', run: () => undo(logId) }, painted ? 'triumph' : 'plain');
        close();
        // On a phone the form sits below the painting: bring it into view to watch the colour.
        if (painted) document.getElementById('chess-painting')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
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
    <>
      <JournalPage side="left">
        <div id="chess-painting" className={styles.picture}>
          <Painting done={done} total={total} settled={settled} />
        </div>
      </JournalPage>
      <JournalPage side="right">
        <header className={styles.header}>
          <h1 className={styles.title}>Chess</h1>
          <p className={styles.level}>
            Level <strong>{level.level}</strong>
            <span className={styles.toNext}>
              , {level.xpForNext - level.xpIntoLevel} XP to level {level.level + 1}
            </span>
          </p>
        </header>

        <Vine done={done} rating={rating} fraction={stretch?.fraction ?? 0} />

        <section className={styles.goal} aria-labelledby="chess-goal">
          <h2 id="chess-goal" className={styles.goalTitle}>
            {goal}
          </h2>
          <p className={styles.detail}>{detail}</p>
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
              <span className={styles.reward}>
                {next ? `${next.difficulty}, ${next.xp} XP` : `${chess.xp.toLocaleString('en-US')} XP earned`}
              </span>
            </div>
          )}
        </section>

        <section className={styles.ladder} aria-labelledby="chess-ladder">
          <h2 id="chess-ladder" className={styles.ladderTitle}>
            {done} of {total} painted
          </h2>
          <Coins done={done} />
        </section>
        <Toast toast={toast} onDismiss={dismiss} />
      </JournalPage>
    </>
  );
}
