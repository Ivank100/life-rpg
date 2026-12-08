import type { CSSProperties } from 'react';
import { BOARD_STEPS, CHESS_STEPS } from '@/lib/game/chess';
import styles from './Painting.module.css';

/**
 * A medieval painting that colours itself in: an ink sketch with the painted
 * version laid over it through masks. Mask n shows parts 1 to n together, so
 * neighbouring parts meet without a seam. Files: public/chess/<picture>.
 * Layers above `settled` are new and fade in one after another.
 */
const PICTURES = {
  online: { total: CHESS_STEPS.length, height: 1.444, wholeAtEnd: true, label: 'A nobleman and a lady playing chess above four musicians, painted about 1310.' },
  // Around the tent there's only bare parchment, so its last mask leaves that alone.
  board: { total: BOARD_STEPS.length, height: 1, wholeAtEnd: false, label: 'Two men playing chess in a tent, painted in 1283.' },
} as const;

export type Picture = keyof typeof PICTURES;

export function Painting({ picture, done, settled = done }: { picture: Picture; done: number; settled?: number }) {
  const { total, height, wholeAtEnd, label } = PICTURES[picture];
  return (
    <div
      className={styles.painting}
      style={{ aspectRatio: 1 / height, backgroundImage: `url(/chess/${picture}/sketch.webp)` }}
      role="img"
      aria-label={`${label} ${done} of ${total} parts are coloured in.`}
    >
      {Array.from({ length: done }, (_, i) => i + 1).map((n) => {
        const style: CSSProperties = { backgroundImage: `url(/chess/${picture}/painting.webp)` };
        if (n < total || !wholeAtEnd) style.maskImage = `url(/chess/${picture}/mask-${n}.webp)`;
        if (n > settled) style.animationDelay = `${(n - settled - 1) * 0.6 + 0.2}s`;
        return <div key={n} className={`${styles.layer} ${n > settled ? styles.fresh : ''}`} style={style} />;
      })}
    </div>
  );
}
