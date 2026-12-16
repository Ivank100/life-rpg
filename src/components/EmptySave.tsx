import Link from 'next/link';
import styles from './EmptySave.module.css';

/** Shown on the inner pages when the save has no hero yet. */
export function EmptySave() {
  return (
    <main className={styles.desk}>
      <section className={styles.page} aria-labelledby="empty-title">
        <h1 id="empty-title" className={styles.title}>
          This journal is empty
        </h1>
        <p>
          <Link href="/hero">Create your hero</Link> first, then come back.
        </p>
      </section>
    </main>
  );
}
