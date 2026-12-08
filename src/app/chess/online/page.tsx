import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Book } from '@/components/book/Book';
import { OnlineChess } from '@/components/chess/OnlineChess';
import { EmptySave } from '@/components/EmptySave';
import { SheetLoading } from '@/components/SheetLoading';
import { getHero } from '@/server/hero';

export const metadata: Metadata = { title: 'Online chess – Life RPG' };

export default function Page() {
  return (
    <Suspense fallback={<SheetLoading />}>
      <Online />
    </Suspense>
  );
}

async function Online() {
  const data = await getHero();
  if (!data) return <EmptySave />;
  return (
    <Book>
      <OnlineChess chess={data.chess.online} earned={data.earned.get('chess-online')} />
    </Book>
  );
}
