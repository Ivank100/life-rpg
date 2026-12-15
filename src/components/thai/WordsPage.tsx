'use client';

import { useEffect, useRef, useState } from 'react';
import type { SkillPath } from '@/lib/game/skills';
import { useSteps } from '../hero/useSteps';
import { trirong } from './font';
import { LessonPage, type LessonProps } from './LessonPage';
import { lessonFor } from './lessons';
import { Snow } from './Snow';
import lesson from './thai.module.css';
import styles from './words.module.css';
import { Backdrop, Woodcut } from './Woodcut';

/**
 * A Thai path as a picture dictionary: woodcuts from Orbis Pictus (1658), the first picture book for learning
 * languages, each coloured in once its step is done. Tapping one opens it with its phrase.
 */
export function WordsPage(props: LessonProps) {
  const { path, done, locked, other } = props;
  const { words, art, backdrop } = lessonFor(path.id);
  const { pending, tick, untick } = useSteps(path.id);
  const [open, setOpen] = useState<number | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const next = words[done.length] ?? null;

  function tickNext() {
    // On a phone the picture may be off screen: bring it into view, so you see it being coloured in.
    const word = list.current?.children[done.length];
    const box = word?.getBoundingClientRect();
    if (box && (box.top < 80 || box.bottom > innerHeight - 140)) {
      word!.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    tick(done.length + 1);
  }

  function close() {
    const step = open;
    setOpen(null);
    // Once the page can be used again, go back to the picture that was open
    requestAnimationFrame(() => list.current?.querySelectorAll('button')[step! - 1]?.focus({ preventScroll: true }));
  }

  return (
    <LessonPage
      {...props}
      next={next}
      pending={pending}
      onTick={tickNext}
      onUndo={() => untick([done.length])}
      over={open === null ? null : <OpenWord path={path} step={open} done={done.length} lockedBy={locked ? other.name : null} pending={pending} onTurn={setOpen} onTick={() => tick(open)} onClose={close} />}
    >
      <div className={styles.scene}>
        <Backdrop of={backdrop} warmth={done.length / words.length} />
        {backdrop === 'hall' ? <Snow /> : null}
        <ol ref={list} className={`${styles.words} ${words.length % 2 ? styles.odd : ''}`} aria-label="Steps">
          {words.map((w, i) => {
            const state = i < done.length ? 'done' : i === done.length && !locked ? 'next' : 'later';
            return (
              <li key={w.name}>
                <button type="button" className={`${styles.word} ${styles[state] ?? ''}`} aria-label={`${w.name}, ${{ done: 'done', next: 'next', later: 'not done yet' }[state]}`} onClick={() => setOpen(i + 1)}>
                  <Woodcut art={art} step={i + 1} painted={state === 'done'} />
                  <span className={styles.name}>{w.name}</span>
                  <span className={styles.say}>
                    <span className={styles.thai} lang="th">
                      {w.thai}
                    </span>
                    <em>{w.sound}</em>
                  </span>
                  {state === 'done' ? <Tick /> : null}
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </LessonPage>
  );
}

interface OpenWordProps {
  path: SkillPath;
  step: number;
  /** How many steps are done. */
  done: number;
  /** The path to finish first, if it isn't yet. */
  lockedBy: string | null;
  pending: boolean;
  onTurn: (step: number) => void;
  onTick: () => void;
  onClose: () => void;
}

/** One picture up close, with its phrase. Arrow keys turn to the others, Escape closes. */
function OpenWord({ path, step, done, lockedBy, pending, onTurn, onTick, onClose }: OpenWordProps) {
  const shut = useRef<HTMLButtonElement>(null);
  const { words, art } = lessonFor(path.id);
  const word = words[step - 1];
  const { difficulty, xp } = path.steps[step - 1];
  const finished = step <= done;

  useEffect(() => shut.current?.focus({ preventScroll: true }), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && step > 1) onTurn(step - 1);
      if (e.key === 'ArrowRight' && step < words.length) onTurn(step + 1);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  let note = '';
  if (finished) note = ', done';
  else if (step > done + 1) note = `, after “${words[step - 2].name}”`;
  else if (lockedBy) note = `, after ${lockedBy}`;
  const ready = step === done + 1 && !lockedBy;

  return (
    <div className={`${styles.big} ${trirong.variable}`} role="dialog" aria-modal="true" aria-label={word.name} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.sheet}>
        <button ref={shut} type="button" className={styles.shut} aria-label="Close" onClick={onClose}>
          ×
        </button>
        <div>
          {/* A fresh picture per step, so turning the page doesn't sweep the colours in again */}
          <Woodcut key={step} art={art} step={step} painted={finished} />
          <p className={styles.credit}>From Orbis Pictus, the picture book for learning languages by Comenius, 1658</p>
        </div>
        <div className={styles.text}>
          <p className={styles.where}>
            Picture {step} of {words.length}
          </p>
          <h2>{word.name}</h2>
          <p className={styles.about}>{word.about}</p>
          <p className={`${styles.thai} ${styles.phrase}`} lang="th">
            {word.thai}
          </p>
          <p className={styles.sound}>{word.sound}</p>
          <p className={styles.means}>“{word.means}”</p>
          <p className={styles.worth}>
            {difficulty}, {xp} XP{note}
          </p>
          <div className={styles.row}>
            <button type="button" className={styles.turn} aria-label="Previous picture" disabled={step === 1} onClick={() => onTurn(step - 1)}>
              ‹
            </button>
            <button type="button" className={`${lesson.claim} ${styles.claim}`} disabled={pending || !ready} onClick={onTick}>
              {finished ? 'Done' : ready ? 'I did it' : 'Not yet'}
            </button>
            <button type="button" className={styles.turn} aria-label="Next picture" disabled={step === words.length} onClick={() => onTurn(step + 1)}>
              ›
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A dab of red wax with a tick pressed in. */
function Tick() {
  return (
    <svg className={styles.tick} viewBox="-14 -14 28 28" aria-hidden="true">
      <path d="M0 -12.500C5 -13 7 -10 10 -8S12.500 -2 12 2 9 8 6 10.500 -1 13 -5 11.500 -10.500 8 -12 4 -13 -3 -10.500 -7 -5 -12 0 -12.500Z" fill="#7c2d1d" stroke="#2a0806" />
      <circle r="8" fill="none" stroke="#000" strokeOpacity=".3" />
      <path d="M-5 0l4 4.500l6.500 -9" fill="none" stroke="#f6dcc0" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
