import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { EmptySave } from '@/components/EmptySave';
import { PillarView } from '@/components/pillar/PillarView';
import { SheetLoading } from '@/components/SheetLoading';
import { isStatKey, STAT_BY_KEY, STAT_KEYS } from '@/lib/game/stats';
import { getBackupStatus } from '@/server/backups';
import { getPillarPage } from '@/server/game';

type Params = Promise<{ pillar: string }>;

// The seven pillars are known at build time, so each page's frame is prerendered.
export function generateStaticParams() {
  return STAT_KEYS.map((pillar) => ({ pillar }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { pillar } = await params;
  return { title: isStatKey(pillar) ? `${STAT_BY_KEY[pillar].name} – Life RPG` : 'Life RPG' };
}

// Every pillar link shares one prefetched shell, so the shell can't depend on which
// pillar was clicked: `params` is read inside Suspense, like the history page's query.
export default function PillarPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<SheetLoading />}>
      <Pillar params={params} />
    </Suspense>
  );
}

async function Pillar({ params }: { params: Params }) {
  const { pillar } = await params;
  if (!isStatKey(pillar)) notFound();
  const [data, backup] = await Promise.all([getPillarPage(pillar), getBackupStatus()]);
  return data ? <PillarView pillar={pillar} data={data} backup={backup} /> : <EmptySave />;
}
