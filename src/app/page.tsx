import { Suspense } from 'react';
import { EmptySave } from '@/components/EmptySave';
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
  return data ? <HeroPage name={data.name} hero={data.hero} earned={[...data.earned.keys()]} /> : <EmptySave />;
}
