import Image from 'next/image';
import styles from './words.module.css';

/** A woodcut from Orbis Pictus. Its colours, painted underneath, sweep in when `painted`. */
export function Woodcut({ step, painted }: { step: number; painted: boolean }) {
  return (
    <span className={`${styles.plate} ${painted ? styles.painted : ''}`}>
      <Image className={styles.wash} src={`/thai/word-${step}-wash.webp`} alt="" width={372} height={255} loading="eager" unoptimized />
      <Image src={`/thai/word-${step}-ink.webp`} alt="" width={744} height={510} loading="eager" unoptimized />
    </span>
  );
}

/** Boullée's library behind the pictures: moonlit at first, warmer with every step (`warmth` 0 to 1). */
export function Hall({ warmth }: { warmth: number }) {
  return (
    <span className={styles.hall} aria-hidden="true">
      <span />
      <span style={{ opacity: warmth }} />
    </span>
  );
}
