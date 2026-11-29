/** Small line icons used by controls. All inherit `currentColor`. */
type IconProps = { className?: string };

const base = {
  'aria-hidden': true,
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

export function CheckIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} {...base} strokeWidth={2.6}>
      <path d="M3 8.5l3 3 7-7" />
    </svg>
  );
}

/** Six dots: the handle you drag a quest by. */
export function GripIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 12 20" className={className} aria-hidden="true" fill="currentColor">
      {[4, 10, 16].map((y) => (
        <g key={y}>
          <circle cx="3.5" cy={y} r="1.6" />
          <circle cx="8.5" cy={y} r="1.6" />
        </g>
      ))}
    </svg>
  );
}

/** A quill, for editing. */
export function QuillIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={1.7}>
      <path d="M20.5 3.5C13 4.5 8.5 9 6.5 15.5l-1 4 4-1.5c6-2.5 10-7 11-14.5z" />
      <path d="M5.5 19.5L14 11" />
    </svg>
  );
}

export function CrossIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={1.9}>
      <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
    </svg>
  );
}
