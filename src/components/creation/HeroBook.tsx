'use client';
/**
 * Character creation, an open book: the hero before Prague in 1493 on the left, the choices on the right (the owner's
 * pick, 16 Dec). Changing the face zooms in on it. Once created, the same book shows the hero with their name.
 */
import Link from 'next/link';
import { useEffect, useRef, useState, useTransition } from 'react';
import { CLOTHES, defaultLook, HAIR_COLOURS, lookArt, lookOptions, MAX_NAME, NAMELESS, SKINS, type HeroLook, type Sex } from '@/lib/game/look';
import { gearArt, type Gear } from '@/lib/game/shop';
import { hero, heroView, type HeroArt } from '@/lib/heroArt';
import { saveHeroAction } from '@/server/actions/hero';
import styles from './HeroBook.module.css';

const FACE = heroView('story', true);

interface Props {
  name: string;
  /** Null before the hero exists. */
  look: HeroLook | null;
  /** Worn except while changing looks, so a helmet never hides the hair being chosen. */
  gear: Gear;
  heroClass: string;
  level: number;
  /** Has any progress already. */
  started: boolean;
}

export function HeroBook({ name: savedName, look: savedLook, gear, heroClass, level, started }: Props) {
  const [look, setLook] = useState(savedLook ?? defaultLook('m'));
  const [name, setName] = useState(savedName);
  const [editing, setEditing] = useState(!savedLook);
  const [near, setNear] = useState(false);
  const [error, setError] = useState('');
  const [saving, startSaving] = useTransition();
  const heading = useRef<HTMLHeadingElement>(null);
  const turned = useRef(false);

  // After turning the page, start reading at its heading
  useEffect(() => {
    if (!turned.current) return;
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [editing]);

  const turnTo = (edit: boolean) => {
    turned.current = true;
    setNear(false);
    setError('');
    setEditing(edit);
  };
  const change = (part: Partial<HeroLook>, face: boolean) => {
    setLook((l) => ({ ...l, ...part }));
    setNear(face);
  };
  // Hair differs for men and women, so the rest is kept and the hair starts over
  const setSex = (sex: Sex) => {
    if (sex === look.sex) return;
    const { hair, hairColour } = defaultLook(sex);
    change({ sex, hair, hairColour }, false);
  };
  const save = () =>
    startSaving(async () => {
      const result = await saveHeroAction(name, look).catch(() => ({ ok: false as const, error: 'Couldn’t reach the app. Check the connection and try again.' }));
      if (result.ok) turnTo(false);
      else setError(result.error);
    });
  const cancel = () => {
    if (savedLook) setLook(savedLook);
    setName(savedName);
    turnTo(false);
  };

  const options = lookOptions(look.sex);
  const shownName = name.replace(/\s+/g, ' ').trim() || NAMELESS;
  const [initial, ...rest] = [...shownName];
  return (
    <main className={`${styles.book} ${editing ? '' : styles.done}`}>
      <div className={styles.picture}>
        <div className={styles.prague} />
        <Portrait look={look} wear={editing ? {} : gearArt(gear)} near={near} onTap={() => setNear(!near)} />
      </div>
      {editing ? (
        <form
          key="edit"
          className={styles.side}
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <Ornament />
          <h1 ref={heading} tabIndex={-1} aria-label={savedLook ? 'Change your hero' : 'Create your hero'}>
            <i>C</i>
            {savedLook ? 'hange your hero' : 'reate your hero'}
          </h1>
          <div className={styles.options}>
            <label>
              <span className={styles.label}>Name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder={NAMELESS} maxLength={MAX_NAME} autoComplete="off" enterKeyHint="done" onKeyDown={blurOnEnter} />
            </label>
            <div className={styles.segments} role="group" aria-label="Man or woman">
              {(['m', 'f'] as const).map((sex) => (
                <button key={sex} type="button" aria-pressed={look.sex === sex} onClick={() => setSex(sex)}>
                  {sex === 'm' ? 'Man' : 'Woman'}
                </button>
              ))}
            </div>
            <div className={styles.three}>
              <Pick label="Hair" value={look.hair} options={options.hair} onPick={(hair) => change({ hair }, true)} />
              {look.sex === 'm' ? (
                <Pick label="Beard" value={look.beard} options={options.beard} onPick={(beard) => change({ beard }, true)} />
              ) : (
                <Pick label="Face" value={look.mark} options={options.mark} onPick={(mark) => change({ mark }, true)} />
              )}
              <Pick label="Eyes" value={look.eyes} options={options.eyes} onPick={(eyes) => change({ eyes }, true)} />
            </div>
            <Swatches label="Hair colour" value={look.hairColour} colours={HAIR_COLOURS} onPick={(hairColour) => change({ hairColour }, true)} />
            <div className={styles.two}>
              <Swatches label="Skin" value={look.skin} colours={SKINS} onPick={(skin) => change({ skin }, true)} />
              <Swatches label="Clothes" value={look.clothes} colours={CLOTHES.map(([n, his, hers]) => [n, look.sex === 'm' ? his : hers] as const)} onPick={(clothes) => change({ clothes }, false)} />
            </div>
          </div>
          <div className={`${styles.end} ${savedLook ? styles.beside : ''}`}>
            {error && <p role="alert">{error}</p>}
            <button className={styles.go} disabled={saving}>
              {savedLook ? 'Save' : 'Begin'}
            </button>
            {savedLook && (
              <button type="button" className={styles.plain} onClick={cancel}>
                Cancel
              </button>
            )}
          </div>
        </form>
      ) : (
        <div key="hero" className={styles.side}>
          <Ornament />
          <div className={styles.start}>
            <h1 ref={heading} tabIndex={-1} aria-label={shownName}>
              <i>{initial.toUpperCase()}</i>
              <span>{rest.join('')}</span>
            </h1>
            <p className={styles.level}>
              {heroClass ? `${heroClass}, level ${level}` : `Level ${level}`}
            </p>
            {!started && <p>Every legend has a first day. This is yours.</p>}
          </div>
          <div className={styles.end}>
            <Link href="/" className={styles.go}>
              Open the journal
            </Link>
            <button type="button" className={styles.plain} onClick={() => turnTo(true)}>
              Change my hero
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

/** Enter on a phone's keyboard closes it instead of starting the game. */
function blurOnEnter(e: React.KeyboardEvent<HTMLInputElement>) {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  e.currentTarget.blur();
}

/** The hero, whole or only the face. Tapping moves between the two. */
function Portrait({ look, wear, near, onTap }: { look: HeroLook; wear: NonNullable<HeroArt['wear']>; near: boolean; onTap: () => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const full = heroView('story', false, wear).join(' ');
  const box = useRef<number[]>([...heroView('story', false, wear)]);
  useEffect(() => {
    const from = [...box.current];
    const to = near ? FACE : full.split(' ').map(Number);
    if (from.every((v, i) => v === to[i])) return;
    const time = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 420;
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const t = Math.min(1, Math.max(0, (now - start) / time));
      const eased = 1 - (1 - t) ** 3;
      box.current = from.map((v, i) => v + (to[i] - v) * eased);
      svg.current?.setAttribute('viewBox', box.current.join(' '));
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [near, full]);
  return (
    <button type="button" className={styles.portrait} onClick={onTap} aria-label={near ? 'Show the whole hero' : 'Look at the face'}>
      {/* Our own drawing: lookArt only hands it colours and numbers from fixed lists */}
      <svg ref={svg} viewBox={full} aria-hidden="true" dangerouslySetInnerHTML={{ __html: hero({ ...lookArt(look), wear }) }} />
    </button>
  );
}

function Pick({ label, value, options, onPick }: { label: string; value: string; options: readonly string[]; onPick: (value: string) => void }) {
  return (
    <label>
      <span className={styles.label}>{label}</span>
      <select value={value} onChange={(e) => onPick(e.target.value)}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

function Swatches({ label, value, colours, onPick }: { label: string; value: string; colours: readonly (readonly [string, string])[]; onPick: (value: string) => void }) {
  return (
    <div role="group" aria-label={label}>
      <span className={styles.label} aria-hidden="true">
        {label}
      </span>
      <div className={styles.swatches}>
        {colours.map(([name, colour]) => (
          <button key={name} type="button" aria-label={name} aria-pressed={name === value} style={{ backgroundColor: colour }} onClick={() => onPick(name)} />
        ))}
      </div>
    </div>
  );
}

/** Ink tendrils in the page's corner. */
function Ornament() {
  return (
    <svg className={styles.ornament} viewBox="0 0 74 74" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <path d="M72 2C50 4 34 12 26 26C20 38 30 48 38 41C44 35 37 27 31 31M72 2C70 24 62 40 48 48C36 54 26 44 33 36M52 9C44 2 34 3 30 10M65 22C72 30 71 40 64 44M26 26C16 24 8 16 4 4M48 48C50 58 58 66 70 70" />
      <path d="M4 4c5 1 7 4 7 8c-5 0 -7 -4 -7 -8ZM70 70c-1 -5 -4 -7 -8 -7c0 5 4 7 8 7ZM30 10c-5 -1 -8 1 -9 5c5 1 8 -1 9 -5ZM64 44c1 5 -1 8 -5 9c-1 -5 1 -8 5 -9Z" fill="currentColor" fillOpacity=".6" />
    </svg>
  );
}
