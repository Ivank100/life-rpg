import { STAT_BY_KEY } from '@/lib/game/stats';
import type { Effect } from '@/lib/game/sheet';
import styles from './Effects.module.css';
import { PageSection } from './PageSection';

function describe(effect: Effect): { name: string; tone: 'blessing' | 'curse'; text: string } {
  switch (effect.type) {
    case 'streak':
      return effect.days >= 2
        ? { name: 'Steadfast.', tone: 'blessing', text: `${effect.days} days in a row with at least one quest done. Keep the fire lit today.` }
        : { name: 'Kindled.', tone: 'blessing', text: 'One day down. Finish a quest tomorrow to start a streak.' };
    case 'catch-up': {
      const names = effect.stats.map((s) => STAT_BY_KEY[s].name);
      const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
      const many = names.length > 1;
      return {
        name: 'Catch-up.',
        tone: 'blessing',
        text: `${list} ${many ? 'are' : 'is'} two or more levels behind your best attribute, so ${many ? 'they earn' : 'it earns'} half as much XP again.`,
      };
    }
    case 'rust': {
      const parts = effect.stats.map((s) => `${STAT_BY_KEY[s.stat].name} (${s.days} days)`);
      return {
        name: 'Rusty.',
        tone: 'curse',
        text: `No XP lately for ${parts.join(', ')}. Skills fade when you stop using them.`,
      };
    }
  }
}

/** Blessings and curses, written as short run-in notes. */
export function Effects({ effects, className }: { effects: Effect[]; className?: string }) {
  return (
    <PageSection title="Blessings & curses" className={className}>
      {effects.length === 0 ? (
        <p className="empty">
          None yet. Streaks, catch-up bonuses for attributes that lag behind, and rust on anything you neglect for a
          week will be noted here.
        </p>
      ) : (
        <ul className={styles.list}>
          {effects.map((e) => {
            const d = describe(e);
            return (
              <li key={e.type} className={`${styles.note} ${styles[d.tone]}`}>
                <strong className={styles.lead}>{d.name}</strong> {d.text}
              </li>
            );
          })}
        </ul>
      )}
    </PageSection>
  );
}
