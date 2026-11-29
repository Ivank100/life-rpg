import type { StatKey } from '@/lib/game/stats';

/** Line icons for each attribute: heart, book, coin, rings, hourglass, compass star. */
const PATHS: Record<StatKey, React.ReactNode> = {
  body: <path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z" />,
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
  bonds: (
    <>
      <circle cx="9" cy="12" r="5" />
      <circle cx="15" cy="12" r="5" />
    </>
  ),
  will: (
    <>
      <path d="M6.5 3.5h11M6.5 20.5h11" />
      <path d="M8 3.5c0 4.5 8 5 8 8.5s-8 4-8 8.5M16 3.5c0 4.5-8 5-8 8.5s8 4 8 8.5" />
    </>
  ),
  adventure: (
    <>
      <path d="M12 2.5l2.3 7.2 7.2 2.3-7.2 2.3-2.3 7.2-2.3-7.2L2.5 12l7.2-2.3z" />
      <circle cx="12" cy="12" r="1.2" />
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
