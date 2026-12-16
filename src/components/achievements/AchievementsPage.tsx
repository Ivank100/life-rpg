import Link from 'next/link';
import { ACHIEVEMENT_IDS, achievement, achievementHref } from '@/lib/game/achievements';
import type { EarnedView } from '@/server/hero';
import { Back, Book, ProgressLine } from '../book/Book';
import styles from './AchievementsPage.module.css';
import { Seal } from './Plaque';

/**
 * Every achievement in a list, like Steam's: the earned ones with their date, the newest first, then the others in
 * grey with only their name and goal (the owner's choice, 16 Dec). Each opens the page where it's earned.
 */
export function AchievementsPage({ earned }: { /** The newest first. */ earned: readonly EarnedView[] }) {
  const total = ACHIEVEMENT_IDS.length;
  const have = new Set(earned.map((e) => e.id));
  const rest = ACHIEVEMENT_IDS.filter((id) => !have.has(id));
  return (
    <Book>
      {/* One sheet over both pages: each list runs across the fold, so neither page is left empty beside a long one */}
      <div className={styles.sheet}>
        <header>
          <Back href="/">Hero</Back>
          <h1>Achievements</h1>
        </header>
        <ProgressLine start={`${earned.length} of ${total}`} end={`${Math.floor((earned.length / total) * 100)}%`} value={earned.length / total} />
        <section>
          <h2>
            Earned <small>{earned.length}</small>
          </h2>
          {earned.length ? <Rows items={earned} label="Earned" /> : <p className={styles.none}>None yet. Finish a path to earn your first.</p>}
        </section>
        {rest.length ? (
          <section className={styles.notYet}>
            <h2>
              Not yet <small>{rest.length}</small>
            </h2>
            <Rows items={rest.map((id) => ({ id }))} label="Not yet" />
          </section>
        ) : null}
      </div>
    </Book>
  );
}

function Rows({ items, label }: { items: readonly { id: string; date?: string }[]; label: string }) {
  return (
    <ul className={styles.rows} aria-label={label}>
      {items.map(({ id, date }) => {
        const { title, deed } = achievement(id);
        return (
          <li key={id}>
            <Link href={achievementHref(id)} className={styles.row} prefetch={false}>
              <Seal id={id} className={styles.seal} />
              <span>
                <strong>{title}</strong> <span>{deed}</span>
              </span>{' '}
              {date ? <time>{date}</time> : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
