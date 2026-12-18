import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { HeroPage } from '@/components/hero/HeroPages';
import { SheetLoading } from '@/components/SheetLoading';
import { getHero } from '@/server/hero';

export default function Home() {
  return (
    // The fallback is part of the instant static shell; the hero is read
    // from the database on every request and streams in.
    <Suspense fallback={<SheetLoading />}>
      <Hero />
    </Suspense>
  );
}

async function Hero() {
  const data = await getHero();
  if (!data?.look) redirect('/hero'); // character creation comes first
  return <HeroPage name={data.name} look={data.look} gear={data.gear} hero={data.hero} earned={[...data.earned.keys()]} coins={data.coins} />;
}
