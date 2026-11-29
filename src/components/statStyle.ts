import type { CSSProperties } from 'react';
import type { StatKey } from '@/lib/game/stats';

/** Sets --c to the attribute's ink so child styles can use var(--c). */
export function statStyle(stat: StatKey | 'seal'): CSSProperties {
  return { '--c': `var(--${stat})` } as CSSProperties;
}
