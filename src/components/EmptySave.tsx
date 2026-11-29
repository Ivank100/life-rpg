import styles from './EmptySave.module.css';

/** Shown when the database has no hero yet. Character creation will replace this. */
export function EmptySave() {
  return (
    <main className={styles.desk}>
      <section className={styles.page} aria-labelledby="empty-title">
        <h1 id="empty-title" className={styles.title}>
          This journal is empty
        </h1>
        <p>No hero has been created yet. In a terminal in the project folder, run:</p>
        <pre className={styles.code}>npm run db:seed</pre>
        <p className={styles.note}>
          Or run <code>npm run db:seed -- --demo</code> for a sample hero with three weeks of history. Then reload this page.
        </p>
      </section>
    </main>
  );
}
