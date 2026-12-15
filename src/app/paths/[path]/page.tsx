import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { EmptySave } from '@/components/EmptySave';
import { FirstAidPage } from '@/components/scenes/FirstAidPage';
import { PathPage } from '@/components/hero/PathPage';
import { GeographyPath } from '@/components/scenes/GeographyPath';
import { SheetLoading } from '@/components/SheetLoading';
import { SURVIVAL } from '@/components/thai/lessons';
import { ScriptPage } from '@/components/thai/ScriptPage';
import { WordsPage } from '@/components/thai/WordsPage';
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
  const lockedBy = first && !isFinished(first, data.done.get(first.id) ?? []) ? first.name : null;
  if (skill.id === 'thai') {
    const { level } = data.hero.stats.flatMap((s) => s.skills).find((s) => s.skill.id === skill.id)!;
    const other = skill.paths.find((p) => p.id !== path.id)!;
    const Lesson = path.id === SURVIVAL ? WordsPage : ScriptPage;
    return (
      <Lesson
        key={path.id}
        path={path}
        done={data.done.get(path.id) ?? []}
        level={level}
        other={{ id: other.id, name: other.name, finished: isFinished(other, data.done.get(other.id) ?? []) }}
        locked={Boolean(lockedBy)}
      />
    );
  }
  return (
    <PathPage
      key={path.id}
      path={path}
      stat={stat.key}
      earned={data.earned.get(path.id)}
      // A skill with one path has no page of its own.
      back={skill.paths.length > 1 ? { href: `/skills/${skill.id}`, name: skill.name } : { href: `/stats/${stat.key}`, name: stat.name }}
      done={data.done.get(path.id) ?? []}
      lockedBy={lockedBy}
    />
  );
}
