import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Book } from '@/components/book/Book';
import { ChessMenu } from '@/components/chess/ChessMenu';
import { EmptySave } from '@/components/EmptySave';
import { SheetLoading } from '@/components/SheetLoading';
import { getHero } from '@/server/hero';

export const metadata: Metadata = { title: 'Chess – Life RPG' };

export default function Page() {
  return (
    <Suspense fallback={<SheetLoading />}>
      <Chess />
    </Suspense>
  );
}

async function Chess() {
  const data = await getHero();
  if (!data) return <EmptySave />;
  return (
    <Book>
      <ChessMenu data={data.chess} earned={data.earned.get('chess')} />
    </Book>
  );
}
