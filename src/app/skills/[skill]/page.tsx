import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { EmptySave } from '@/components/EmptySave';
import { SkillPage } from '@/components/hero/HeroPages';
import { GeographyMenu } from '@/components/scenes/Geography';
import { hasScene, ScenePage } from '@/components/scenes/ScenePage';
import { ThaiMenu } from '@/components/thai/ThaiMenu';
import { SheetLoading } from '@/components/SheetLoading';
import { findSkill, SKILL_PATHS } from '@/lib/game/skills';
import { getHero } from '@/server/hero';

type Params = Promise<{ skill: string }>;

export function generateStaticParams() {
  return [...new Set(SKILL_PATHS.map((p) => p.skill.id))].map((skill) => ({ skill }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const found = findSkill((await params).skill);
  return { title: found ? `${found.skill.name} – Life RPG` : 'Life RPG' };
}

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<SheetLoading />}>
      <Skill params={params} />
    </Suspense>
  );
}

async function Skill({ params }: { params: Params }) {
  const found = findSkill((await params).skill);
  // Chess has no paths here: it has its own pages.
  if (!found?.skill.paths.length) notFound();
  const data = await getHero();
  if (!data) return <EmptySave />;
  const view = data.hero.stats.flatMap((s) => s.skills).find((s) => s.skill.id === found.skill.id)!;
  const props = { stat: found.stat, view, done: data.done, earned: data.earned.get(found.skill.id) };
  if (found.skill.id === 'geography') return <GeographyMenu {...props} />;
  if (found.skill.id === 'thai') return <ThaiMenu {...props} />;
  return hasScene(found.skill.id) ? <ScenePage {...props} pathsEarned={data.earned} /> : <SkillPage {...props} />;
}
