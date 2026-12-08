import Link from 'next/link';
import type { ChessPageData } from '@/server/game';
import { BOARD_STEPS, CHESS_STEPS } from '@/lib/game/chess';
import { JournalPage } from '../journal/Journal';
import styles from './chess.module.css';
import { Painting, type Picture } from './Painting';

/** The way into Chess: one painting per path, as far along as you are. */
export function ChessMenu({ data: { online, board, level } }: { data: ChessPageData }) {
  return (
    <>
      <JournalPage side="left">
        <h1 className={`${styles.title} ${styles.menuTitle}`}>Chess</h1>
        <Door href="/chess/online" name="Online" picture="online" done={online.done} total={CHESS_STEPS.length} />
      </JournalPage>
      <JournalPage side="right">
        <p className={`${styles.level} ${styles.menuLevel}`}>
          <span>
            Level <strong>{level.level}</strong>, {level.xpForNext - level.xpIntoLevel} XP to level {level.level + 1}
          </span>
        </p>
        <Door href="/chess/board" name="Over the board" picture="board" done={board.done} total={BOARD_STEPS.length} />
      </JournalPage>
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
