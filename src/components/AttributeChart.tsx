import { STATS, type StatRecord } from '@/lib/game/stats';
import styles from './AttributeChart.module.css';

const CX = 170;
const CY = 152;
const R = 104;
const N = STATS.length;

function angle(i: number): number {
  return -Math.PI / 2 + (i * 2 * Math.PI) / N;
}

function point(i: number, r: number): [number, number] {
  return [CX + r * Math.cos(angle(i)), CY + r * Math.sin(angle(i))];
}

const fmt = (p: [number, number]) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

/**
 * A chart of the pillar levels, one point per pillar, drawn like ink on a
 * map. The outer ring is the scale: the next multiple of 5 at or above the
 * highest level (minimum 5). Each label links to its pillar's page.
 */
export function AttributeChart({ levels }: { levels: StatRecord<number> }) {
  const highest = Math.max(...STATS.map((s) => levels[s.key]));
  const scale = Math.max(5, Math.ceil(highest / 5) * 5);
  const values = STATS.map((s, i) => point(i, (R * Math.min(levels[s.key], scale)) / scale));
  const label = STATS.map((s) => `${s.name} level ${levels[s.key]}`).join(', ');

  return (
    <div className={styles.wrap}>
      <svg viewBox="0 0 340 300" className={styles.chart} role="img" aria-label={`Attribute chart: ${label}`}>
        {[1, 2, 3, 4, 5].map((k) => (
          <polygon
            key={k}
            className={k === 5 ? `${styles.ring} ${styles.outer}` : styles.ring}
            points={STATS.map((_, i) => fmt(point(i, (R * k) / 5))).join(' ')}
          />
        ))}
        {STATS.map((s, i) => {
          const [x, y] = point(i, R);
          return <line key={s.key} className={styles.axis} x1={CX} y1={CY} x2={x.toFixed(1)} y2={y.toFixed(1)} />;
        })}
        <path
          className={styles.rose}
          d={`M${CX} ${CY - 11}L${CX + 2.6} ${CY - 2.6}L${CX + 11} ${CY}L${CX + 2.6} ${CY + 2.6}L${CX} ${CY + 11}L${CX - 2.6} ${CY + 2.6}L${CX - 11} ${CY}L${CX - 2.6} ${CY - 2.6}Z`}
        />
        <polygon className={styles.shape} points={values.map(fmt).join(' ')} />
        {STATS.map((s, i) => (
          <circle
            key={s.key}
            className={styles.dot}
            cx={values[i][0].toFixed(1)}
            cy={values[i][1].toFixed(1)}
            r={4.5}
            style={{ fill: `var(--${s.key})` }}
          />
        ))}
        {STATS.map((s, i) => {
          const [x, y] = point(i, R + 20);
          const cos = Math.cos(angle(i));
          const sin = Math.sin(angle(i));
          const anchor = Math.abs(cos) < 0.15 ? 'middle' : cos > 0 ? 'start' : 'end';
          return (
            <a key={s.key} href={`/pillars/${s.key}`} className={styles.link} aria-hidden="true" tabIndex={-1}>
              <text className={styles.label} x={x.toFixed(1)} y={(y + 5 + 8 * sin).toFixed(1)} textAnchor={anchor}>
                <tspan style={{ fill: `var(--${s.key})` }}>{s.abbr}</tspan>
                <tspan className={styles.value} dx={5}>
                  {levels[s.key]}
                </tspan>
              </text>
            </a>
          );
        })}
      </svg>
      <p className={styles.caption}>The outer ring is level {scale}.</p>
    </div>
  );
}
