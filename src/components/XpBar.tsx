import styles from './XpBar.module.css';

/** A progress bar drawn in ink: a fine track, the filled part hatched in the pillar's pigment (var(--c)). */
export function XpBar({ value, max, label, className }: { value: number; max: number; label: string; className?: string }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div
      className={`${styles.bar} ${className ?? ''}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
    >
      <span style={{ width: `${pct.toFixed(1)}%` }} />
    </div>
  );
}
