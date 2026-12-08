import type { CSSProperties } from 'react';
import styles from './Painting.module.css';

/**
 * A medieval painting that colours itself in: an ink sketch with the painted
 * version laid over it through masks. Mask n shows parts 1 to n together, so
 * neighbouring parts meet without a seam; the last layer is the whole picture.
 * Layers above `settled` are new and fade in one after another.
 */
export function Painting({ done, total, settled }: { done: number; total: number; settled: number }) {
  return (
    <div
      className={styles.painting}
      role="img"
      aria-label={`A nobleman and a lady playing chess above four musicians, painted about 1310. ${done} of ${total} parts are coloured in.`}
    >
      {Array.from({ length: done }, (_, i) => i + 1).map((n) => {
        const style: CSSProperties = {};
        if (n < total) style.maskImage = `url(/chess/mask-${n}.webp)`;
        if (n > settled) style.animationDelay = `${(n - settled - 1) * 0.6 + 0.2}s`;
        return <div key={n} className={`${styles.layer} ${n > settled ? styles.fresh : ''}`} style={style} />;
      })}
    </div>
  );
}
