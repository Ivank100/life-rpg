'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import Image from 'next/image';
import type { Reward } from '@/lib/game/achievements';
import { coinsFor } from '@/lib/game/shop';
import type { LevelInfo } from '@/lib/game/xp';
import { Coin } from '../shop/Coin';
import { Toast, useToast, type ToastAction } from '../Toast';
import { Plaque } from './Plaque';
import styles from './Rewards.module.css';

interface Notice {
  key: number;
  reward: Reward;
  undo: () => void;
  wait: number;
}

interface RewardsContext {
  /** Shows the XP gained at the top of the screen, with any achievements under it, after `wait` seconds. */
  announce: (reward: Reward, undo: () => void, wait?: number) => void;
  /** A plain note at the bottom: something was taken back, or went wrong. */
  note: (text: string, action?: ToastAction) => void;
  /** Ids of the achievements dropping in right now. */
  showing: readonly string[];
}

const Context = createContext<RewardsContext | null>(null);
const NONE: readonly string[] = [];

export function useRewards(): RewardsContext {
  const value = useContext(Context);
  if (!value) throw new Error('useRewards needs <Rewards> around it');
  return value;
}

/** Wraps the whole app, so a notice outlives the page that caused it. */
export function Rewards({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<Notice | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const nextKey = useRef(0);
  const { toast, show, dismiss } = useToast();

  const clear = useCallback(() => {
    clearTimeout(timer.current);
    setNotice(null);
  }, []);

  const announce = useCallback(
    (reward: Reward, undo: () => void, wait = 0) => {
      dismiss();
      clearTimeout(timer.current);
      nextKey.current += 1;
      setNotice({ key: nextKey.current, reward, undo, wait });
      timer.current = setTimeout(() => setNotice(null), (reward.earned.length ? 8000 : 5500) + wait * 1000);
    },
    [dismiss],
  );

  const note = useCallback(
    (text: string, action?: ToastAction) => {
      clear();
      show(text, action);
    },
    [clear, show],
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  const value = useMemo(() => ({ announce, note, showing: notice ? notice.reward.earned.map((e) => e.id) : NONE }), [announce, note, notice]);

  return (
    <Context value={value}>
      {children}
      <div className={styles.layer}>
        <div className={styles.notices} role="status">
          {notice ? (
            <div key={notice.key} className={styles.stack} style={{ '--wait': `${notice.wait}s` } as CSSProperties}>
              <XpNotice
                reward={notice.reward}
                onUndo={() => {
                  clear();
                  notice.undo();
                }}
              />
              {notice.reward.earned.map((e, i) => (
                <div key={e.id} className={styles.drop} style={{ '--delay': `${notice.wait + 0.5 + i * 0.9}s` } as CSSProperties}>
                  <Plaque id={e.id} xp={e.xp} />
                </div>
              ))}
            </div>
          ) : null}
        </div>
        <Toast toast={toast} onDismiss={dismiss} />
      </div>
    </Context>
  );
}

const percent = (level: LevelInfo) => `${(level.xpIntoLevel / level.xpForNext) * 100}%`;

function XpNotice({ reward: { skill, stat, xp, before, after }, onUndo }: { reward: Reward; onUndo: () => void }) {
  const levelUp = after.level > before.level;
  return (
    <div className={`${styles.xp} ${levelUp ? styles.levelUp : ''}`}>
      <span className={styles.icon}>
        <Image src={`/hero/${stat}.png`} alt="" width={480} height={480} loading="eager" unoptimized />
      </span>
      <div>
        <p className={styles.gain}>+{xp.toLocaleString('en-US')} XP</p>
        <p className={styles.coins}>
          <Coin /> +{coinsFor(xp).toLocaleString('en-US')} coins
        </p>
      </div>
      <div className={styles.progress}>
        <p>{levelUp ? `${skill} level ${after.level}!` : `${skill} level ${after.level}`}</p>
        <span className={styles.bar} aria-hidden="true">
          <span style={{ width: percent(after), '--from': percent(before) } as CSSProperties} />
        </span>
      </div>
      <button type="button" onClick={onUndo}>
        Undo
      </button>
    </div>
  );
}
