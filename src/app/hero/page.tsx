import type { Metadata } from 'next';
import { Suspense } from 'react';
import { HeroBook } from '@/components/creation/HeroBook';
import { SheetLoading } from '@/components/SheetLoading';
import { NAMELESS } from '@/lib/game/look';
import { getHero } from '@/server/hero';

export const metadata: Metadata = { title: 'Your hero – Life RPG' };

/** Character creation the first time; after that the hero's picture, with a way to change it. */
export default function Page() {
  return (
    <Suspense fallback={<SheetLoading />}>
      <Creation />
    </Suspense>
  );
}

async function Creation() {
  const data = await getHero();
  return <HeroBook name={!data || data.name === NAMELESS ? '' : data.name} look={data?.look ?? null} gear={data?.gear ?? {}} heroClass={data?.hero.heroClass ?? ''} level={data?.hero.level.level ?? 1} started={!!data && (data.hero.level.level > 1 || data.hero.level.xpIntoLevel > 0)} />;
}
