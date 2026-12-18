import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { SheetLoading } from '@/components/SheetLoading';
import { ShopPage } from '@/components/shop/ShopPage';
import { getHero } from '@/server/hero';

export const metadata: Metadata = { title: 'Shop – Life RPG' };

export default function Page() {
  return (
    <Suspense fallback={<SheetLoading />}>
      <Shop />
    </Suspense>
  );
}

async function Shop() {
  const data = await getHero();
  if (!data?.look) redirect('/hero'); // somebody has to try things on
  return <ShopPage name={data.name} look={data.look} gear={data.gear} owned={data.owned} coins={data.coins} />;
}
