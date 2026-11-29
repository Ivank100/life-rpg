import type { StatKey } from '@/lib/game/stats';

/** Line icons for each pillar: dumbbell, book, coin, linked rings, flame, compass star, music note. */
const PATHS: Record<StatKey, React.ReactNode> = {
  body: (
    <>
      <path d="M8 12h8" />
      <path d="M8 7.5v9M16 7.5v9" />
      <path d="M4.5 9.5v5M19.5 9.5v5" />
      <path d="M4.5 12H3M21 12h-1.5" />
    </>
  ),
  mind: (
    <>
      <path d="M3.5 6c2.8-1.2 5.6-1 8.5 1 2.9-2 5.7-2.2 8.5-1v12.5c-2.8-1.2-5.6-1-8.5 1-2.9-2-5.7-2.2-8.5-1z" />
      <path d="M12 7v12.5" />
    </>
  ),
  wealth: (
    <>
      <circle cx="12" cy="12" r="7.5" />
      <circle cx="12" cy="12" r="5" />
      <path d="M12 9.2l2.8 2.8-2.8 2.8-2.8-2.8z" />
    </>
  ),
  social: (
    <>
      <circle cx="9" cy="12" r="5" />
      <circle cx="15" cy="12" r="5" />
    </>
  ),
  spirit: (
    <>
      <path d="M12 3c.8 3.2 5.5 5.6 5.5 10.2a5.5 5.5 0 0 1-11 0C6.5 10.4 8.4 8.6 9.6 7c.3 1.9 1.2 3 2.4 3.4C11.4 8 11.4 5.3 12 3z" />
      <path d="M12 20.7c-1.6 0-2.7-1.2-2.7-2.7 0-1.9 1.7-2.8 2.7-4.5 1 1.7 2.7 2.6 2.7 4.5 0 1.5-1.1 2.7-2.7 2.7z" />
    </>
  ),
  adventure: (
    <>
      <path d="M12 2.5l2.3 7.2 7.2 2.3-7.2 2.3-2.3 7.2-2.3-7.2L2.5 12l7.2-2.3z" />
      <circle cx="12" cy="12" r="1.2" />
    </>
  ),
  creative: (
    <>
      <path d="M9 17.5V5.5l10-2v11.5" />
      <circle cx="6.5" cy="17.5" r="2.5" />
      <circle cx="16.5" cy="15" r="2.5" />
    </>
  ),
};

export function StatIcon({ stat, className }: { stat: StatKey; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {PATHS[stat]}
    </svg>
  );
}
