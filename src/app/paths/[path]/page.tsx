import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { EmptySave } from '@/components/EmptySave';
import { FirstAidPage } from '@/components/scenes/FirstAidPage';
import { PathPage } from '@/components/hero/PathPage';
import { GeographyPath } from '@/components/scenes/GeographyPath';
import { SheetLoading } from '@/components/SheetLoading';
import { findPath, isFinished, SKILL_PATHS } from '@/lib/game/skills';
import { getHero } from '@/server/hero';

type Params = Promise<{ path: string }>;

export function generateStaticParams() {
  return SKILL_PATHS.map((p) => ({ path: p.path.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const found = findPath((await params).path);
  return { title: found ? `${found.path.name} – Life RPG` : 'Life RPG' };
}

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<SheetLoading />}>
      <Path params={params} />
    </Suspense>
  );
}

async function Path({ params }: { params: Params }) {
  const found = findPath((await params).path);
  if (!found) notFound();
  const data = await getHero();
  if (!data) return <EmptySave />;
  const { path, skill, stat } = found;
  if (skill.id === 'geography') {
    return <GeographyPath key={path.id} path={path} done={data.done.get(path.id) ?? []} earned={data.earned.get(path.id)} />;
  }
  if (path.id === 'first-aid') {
    return <FirstAidPage key={path.id} path={path} done={data.done.get(path.id) ?? []} earned={data.earned.get(path.id)} back={{ href: `/stats/${stat.key}`, name: stat.name }} />;
  }
  const first = findPath(path.requires)?.path;
  return (
    <PathPage
      key={path.id}
      path={path}
      stat={stat.key}
      earned={data.earned.get(path.id)}
      // A skill with one path has no page of its own.
      back={skill.paths.length > 1 ? { href: `/skills/${skill.id}`, name: skill.name } : { href: `/stats/${stat.key}`, name: stat.name }}
      done={data.done.get(path.id) ?? []}
      lockedBy={first && !isFinished(first, data.done.get(first.id) ?? []) ? first.name : null}
    />
  );
}
