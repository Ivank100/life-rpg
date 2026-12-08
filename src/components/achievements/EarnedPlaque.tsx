'use client';

import type { EarnedView } from '@/server/hero';
import { Plaque } from './Plaque';
import { useRewards } from './Rewards';

/** An achievement's place on its page. Empty while the same one is dropping in at the top. */
export function EarnedPlaque({ earned, className }: { earned: EarnedView; className?: string }) {
  const { showing } = useRewards();
  return (
    <section aria-label="Achievement" className={className} style={{ visibility: showing.includes(earned.id) ? 'hidden' : undefined }}>
      <Plaque {...earned} />
    </section>
  );
}
