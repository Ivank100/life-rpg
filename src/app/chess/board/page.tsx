import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Book } from '@/components/book/Book';
import { BoardChess } from '@/components/chess/BoardChess';
import { EmptySave } from '@/components/EmptySave';
import { SheetLoading } from '@/components/SheetLoading';
import { getHero } from '@/server/hero';

export const metadata: Metadata = { title: 'Chess over the board – Life RPG' };

export default function Page() {
  return (
    <Suspense fallback={<SheetLoading />}>
      <Board />
    </Suspense>
  );
}

async function Board() {
  const data = await getHero();
  if (!data) return <EmptySave />;
  return (
    <Book>
      <BoardChess board={data.chess.board} earned={data.earned.get('chess-board')} />
    </Book>
  );
}
