import type { Metadata } from 'next';
import { Suspense } from 'react';
import { EmptySave } from '@/components/EmptySave';
import { PillarsIndex } from '@/components/pillar/PillarsIndex';
import { SheetLoading } from '@/components/SheetLoading';
import { getBackupStatus } from '@/server/backups';
import { getPillarsIndex } from '@/server/game';

export const metadata: Metadata = { title: 'Pillars – Life RPG' };

export default function PillarsPage() {
  return (
    <Suspense fallback={<SheetLoading />}>
      <Pillars />
    </Suspense>
  );
}

async function Pillars() {
  const [data, backup] = await Promise.all([getPillarsIndex(), getBackupStatus()]);
  return data ? <PillarsIndex data={data} backup={backup} /> : <EmptySave />;
}
