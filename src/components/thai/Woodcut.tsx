import Image from 'next/image';
import type { Lesson } from './lessons';
import styles from './words.module.css';

/** A woodcut from Orbis Pictus. Its colours, painted underneath, sweep in when `painted`. */
export function Woodcut({ art, step, painted }: { art: Lesson['art']; step: number; painted: boolean }) {
  return (
    <span className={`${styles.plate} ${painted ? styles.painted : ''}`}>
      <Image className={styles.wash} src={`/thai/${art}-${step}-wash.webp`} alt="" width={372} height={255} loading="eager" unoptimized />
      <Image src={`/thai/${art}-${step}-ink.webp`} alt="" width={744} height={510} loading="eager" unoptimized />
    </span>
  );
}

/**
 * The painting behind the pictures, gaining colour with every step (`warmth` 0 to 1): Boullée's library, moonlit
 * at first, or Saint Jerome in his study, in sepia at first.
 */
export function Backdrop({ of, warmth }: { of: Lesson['backdrop']; warmth: number }) {
  return (
    <span className={`${styles.hall} ${of === 'jerome' ? styles.jerome : ''}`} aria-hidden="true">
      <span />
      <span style={{ opacity: warmth }} />
    </span>
  );
}
