import type { Metadata } from 'next';
import { Suspense } from 'react';
import { EmptySave } from '@/components/EmptySave';
import { HistoryView } from '@/components/history/HistoryView';
import { SheetLoading } from '@/components/SheetLoading';
import type { HistoryFilter } from '@/lib/game/history';
import { isPathId } from '@/lib/game/paths';
import { isStatKey } from '@/lib/game/stats';
import { getBackupStatus } from '@/server/backups';
import { getHistory } from '@/server/game';

export const metadata: Metadata = { title: 'History – Life RPG' };

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default function HistoryPage({ searchParams }: { searchParams: SearchParams }) {
  // The query string is only known per request, so it's read inside Suspense.
  return (
    <Suspense fallback={<SheetLoading />}>
      <History searchParams={searchParams} />
    </Suspense>
  );
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

async function History({ searchParams }: { searchParams: SearchParams }) {
  const q = await searchParams;
  const pillar = one(q.pillar);
  const path = one(q.path);
  // Unknown values are ignored rather than trusted.
  const filter: HistoryFilter = {
    pillar: isStatKey(pillar) ? pillar : undefined,
    pathId: isPathId(path) ? path : undefined,
  };
  const page = Number.parseInt(one(q.page) ?? '1', 10) || 1;

  const [data, backup] = await Promise.all([getHistory(filter, page), getBackupStatus()]);
  return data ? <HistoryView data={data} filter={filter} backup={backup} /> : <EmptySave />;
}
