import type { Stop } from './sceneData';
import styles from './scenes.module.css';

const BOX = '28 28 1136 560';
const INK = '#2f2214';
const RED = '#8f2b1c';

const Gold = () => (
  <linearGradient id="map-gold" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stopColor="#f3dc94" />
    <stop offset=".45" stopColor="#c9992f" />
    <stop offset=".6" stopColor="#e9c869" />
    <stop offset="1" stopColor="#a97a1f" />
  </linearGradient>
);

/** An old map with a road. The stretch you've covered is solid red, and the places you've reached are gold. */
export function RouteMap({ picture, stops, done }: { picture: string; stops: readonly Stop[]; done: number }) {
  return (
    <svg viewBox={BOX} role="img" aria-label={`An old map with a route from ${stops[0].label} to ${stops[stops.length - 1].label}. ${done} of ${stops.length} places reached.`}>
      <defs>
        <Gold />
      </defs>
      <image href={`/maps/${picture}.svg`} x="28" y="28" width="1136" height="560" />
      <g fill="none" strokeLinecap="butt">
        {stops.map((s, i) => (
          <g key={s.label}>
            <path d={s.road} stroke="#f1e4c4" strokeWidth="11" opacity=".75" />
            <path d={s.road} stroke={RED} strokeWidth={i < done ? 6 : 4} strokeDasharray={i < done ? undefined : '12 8'} />
          </g>
        ))}
      </g>
      {stops.map((s, i) => {
        const last = i === stops.length - 1;
        const bright = i === done || last;
        const fill = i < done || last ? 'url(#map-gold)' : '#cdb27a';
        return (
          <g key={s.label}>
            {s.icon ? (
              <g transform={`translate(${s.x - s.size / 2} ${s.y - s.size / 2}) scale(${s.size / 512})`} strokeLinejoin="round">
                <path d={s.icon} fill="#efe0b8" stroke="#eedfbd" strokeWidth="46" />
                <path d={s.icon} fill={fill} stroke={i === done ? RED : INK} strokeWidth={i === done ? 14 : 8} />
              </g>
            ) : (
              <circle cx={s.x} cy={s.y} r={i === done ? 11 : 9} fill={i < done ? 'url(#map-gold)' : '#efdfb6'} stroke={RED} strokeWidth="3.5" />
            )}
            <text className={`${styles.place} ${bright ? styles.bright : ''} ${last && s.label.length > 8 ? styles.last : ''}`} x={s.lx} y={s.ly}>
              {s.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
