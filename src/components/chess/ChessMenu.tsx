import Link from 'next/link';
import type { ChessPageData, EarnedView } from '@/server/hero';
import { BOARD_STEPS, CHESS_STEPS } from '@/lib/game/chess';
import { EarnedPlaque } from '../achievements/EarnedPlaque';
import { Back, BookPage } from '../book/Book';
import styles from './chess.module.css';
import { Painting, type Picture } from './Painting';

/** The way into Chess: one painting per path, as far along as you are. */
export function ChessMenu({ data: { online, board, level }, earned }: { data: ChessPageData; earned?: EarnedView }) {
  const tall = earned ? styles.menuEarned : '';
  return (
    <>
      <BookPage>
        <header className={`${styles.header} ${styles.menuTitle} ${tall}`}>
          <Back href="/stats/intellect">Intellect</Back>
          <h1 className={styles.title}>Chess</h1>
        </header>
        <Door href="/chess/online" name="Online" picture="online" done={online.done} total={CHESS_STEPS.length} />
      </BookPage>
      <BookPage>
        <div className={`${styles.level} ${styles.menuLevel} ${tall}`}>
          {earned ? <EarnedPlaque earned={earned} /> : null}
          <span>
            Level <strong>{level.level}</strong>, {level.xpForNext - level.xpIntoLevel} XP to level {level.level + 1}
          </span>
        </div>
        <Door href="/chess/board" name="Over the board" picture="board" done={board.done} total={BOARD_STEPS.length} />
      </BookPage>
    </>
  );
}

function Door({ href, name, picture, done, total }: { href: string; name: string; picture: Picture; done: number; total: number }) {
  return (
    <Link href={href} className={styles.door} aria-label={`${name}, ${done} of ${total} painted`}>
      <span className={`${styles.glimpse} ${styles[picture]}`} aria-hidden="true">
        <Painting picture={picture} done={done} />
      </span>
      <span className={styles.doorText}>
        <span className={styles.doorName}>{name}</span>
        <span>
          {done} of {total} painted
        </span>
      </span>
    </Link>
  );
}
