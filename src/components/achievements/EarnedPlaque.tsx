'use client';

import type { EarnedView } from '@/server/hero';
import { Plaque, type PlaqueLook } from './Plaque';
import { useRewards } from './Rewards';

/** An achievement's place on its page. Empty while the same one is dropping in at the top. */
export function EarnedPlaque({ earned, look, className }: { earned: EarnedView; look?: PlaqueLook; className?: string }) {
  const { showing } = useRewards();
  return (
    <section aria-label="Achievement" className={className} style={{ visibility: showing.includes(earned.id) ? 'hidden' : undefined }}>
      <Plaque {...earned} look={look} />
    </section>
  );
}
