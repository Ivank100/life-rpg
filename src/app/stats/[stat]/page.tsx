import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { EmptySave } from '@/components/EmptySave';
import { StatPage, StrengthPage } from '@/components/hero/HeroPages';
import { SheetLoading } from '@/components/SheetLoading';
import { findStat, HERO_STATS } from '@/lib/game/skills';
import { getHero } from '@/server/hero';

type Params = Promise<{ stat: string }>;

export function generateStaticParams() {
  return HERO_STATS.map((stat) => ({ stat }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const stat = findStat((await params).stat);
  return { title: stat ? `${stat.name} – Life RPG` : 'Life RPG' };
}

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<SheetLoading />}>
      <Stat params={params} />
    </Suspense>
  );
}

async function Stat({ params }: { params: Params }) {
  const { stat } = await params;
  if (!findStat(stat)) notFound();
  const data = await getHero();
  if (!data) return <EmptySave />;
  const view = data.hero.stats.find((s) => s.stat.key === stat)!;
  return stat === 'strength' ? <StrengthPage view={view} done={data.done} earned={data.earned} /> : <StatPage view={view} earned={data.earned} />;
}
