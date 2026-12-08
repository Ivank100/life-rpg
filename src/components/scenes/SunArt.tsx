const PALE = '#f7e0a0';
const GOLD = '#e7c873';
const INK = { stroke: '#1b2757', strokeWidth: 1.5, strokeLinejoin: 'round' } as const;

/** A wavy flame that tapers from the disc (46 out) to its tip (118 out). */
function flame() {
  const edge = (side: number) =>
    Array.from({ length: 25 }, (_, i) => {
      const t = i / 24;
      const x = 6 * Math.sin(t * Math.PI * 2) * (0.55 + 0.45 * t) + side * 9 * (1 - t) ** 0.8;
      return `${x.toFixed(1)} ${-(46 + 72 * t)}`;
    });
  return `M${edge(-1).join('L')}L${edge(1).reverse().join('L')}Z`;
}

const FLAME = flame();
const TWELVE = Array.from({ length: 12 }, (_, i) => i);

/** Navigation's sun: an engraving in pale gold and midnight-blue ink, 118 from its centre (0, 0) to its tips. `id` must be unique on the page. */
export function SunArt({ id }: { id: string }) {
  return (
    <>
      <g fill={GOLD} {...INK}>
        {TWELVE.map((i) => (
          <path key={i} d="M-6 -46L0 -88L6 -46Z" transform={`rotate(${15 + i * 30})`} />
        ))}
      </g>
      <g fill={PALE} {...INK}>
        {TWELVE.map((i) => (
          <path key={i} d={FLAME} transform={`rotate(${i * 30})`} />
        ))}
        <circle r="50" />
      </g>
      <clipPath id={id}>
        <circle r="45" />
      </clipPath>
      {/* Engraver's shading, heavier towards the lower right */}
      <g clipPath={`url(#${id})`} fill="none" stroke={INK.stroke}>
        {TWELVE.map((i) => (
          <circle key={i} cx="-34" cy="-34" r={48.6 + i * 4.5} strokeWidth={0.5 + i * 0.2} />
        ))}
      </g>
      <circle r="45" fill="none" {...INK} />
    </>
  );
}
