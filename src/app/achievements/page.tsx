import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AchievementsPage } from '@/components/achievements/AchievementsPage';
import { EmptySave } from '@/components/EmptySave';
import { SheetLoading } from '@/components/SheetLoading';
import { getHero } from '@/server/hero';

export const metadata: Metadata = { title: 'Achievements – Life RPG' };

export default function Page() {
  return (
    <Suspense fallback={<SheetLoading />}>
      <Achievements />
    </Suspense>
  );
}

async function Achievements() {
  const data = await getHero();
  return data ? <AchievementsPage earned={[...data.earned.values()]} /> : <EmptySave />;
}
