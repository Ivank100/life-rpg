'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import styles from './Toast.module.css';

export interface ToastAction {
  label: string;
  run: () => void;
}

/** 'triumph' is for level-ups: gold instead of red. */
export type ToastTone = 'plain' | 'triumph';

interface ToastMessage {
  id: number;
  text: string;
  action?: ToastAction;
  tone: ToastTone;
}

/** A short parchment note at the bottom of the screen, optionally with one action (like Undo). */
export function useToast() {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const nextId = useRef(0);

  const dismiss = useCallback(() => {
    clearTimeout(timer.current);
    setToast(null);
  }, []);

  const show = useCallback((text: string, action?: ToastAction, tone: ToastTone = 'plain') => {
    clearTimeout(timer.current);
    nextId.current += 1;
    setToast({ id: nextId.current, text, action, tone });
    timer.current = setTimeout(() => setToast(null), action ? 6000 : 3500);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return { toast, show, dismiss };
}

export function Toast({ toast, onDismiss }: { toast: ToastMessage | null; onDismiss: () => void }) {
  // The live region is always present so screen readers announce new notes.
  return (
    <div className={styles.region} role="status" aria-live="polite">
      {toast ? (
        <div key={toast.id} className={`${styles.toast} ${toast.tone === 'triumph' ? styles.triumph : ''}`}>
          <span>{toast.text}</span>
          {toast.action ? (
            <button
              type="button"
              className={styles.action}
              onClick={() => {
                const action = toast.action!;
                onDismiss();
                action.run();
              }}
            >
              {toast.action.label}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
