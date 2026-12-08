import type { Metadata } from 'next';
import { Suspense } from 'react';
import { OnlineChess } from '@/components/chess/OnlineChess';
import { EmptySave } from '@/components/EmptySave';
import { Journal } from '@/components/journal/Journal';
import { SheetLoading } from '@/components/SheetLoading';
import { getBackupStatus } from '@/server/backups';
import { getChessPage } from '@/server/game';

export const metadata: Metadata = { title: 'Online chess – Life RPG' };

export default function Page() {
  return (
    <Suspense fallback={<SheetLoading />}>
      <Online />
    </Suspense>
  );
}

async function Online() {
  const [data, backup] = await Promise.all([getChessPage(), getBackupStatus()]);
  if (!data) return <EmptySave />;
  return (
    <Journal chapter="chess" backup={backup} timeZone={data.sheet.timeZone} today={data.sheet.today} wide>
      <OnlineChess chess={data.online} />
    </Journal>
  );
}
