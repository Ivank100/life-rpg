import Form from 'next/form';
import Link from 'next/link';
import type { HistoryFilter } from '@/lib/game/history';
import { STATS, STAT_BY_KEY } from '@/lib/game/stats';
import { statStyle } from '../statStyle';
import type { BackupStatus } from '@/server/backups';
import type { HistoryPageData } from '@/server/game';
import { Journal, JournalPage } from '../journal/Journal';
import { PageSection } from '../PageSection';
import { DeedRow } from '../RecentDeeds';
import styles from './HistoryView.module.css';

function historyHref(filter: HistoryFilter, page: number): string {
  const q = new URLSearchParams();
  if (filter.pillar) q.set('pillar', filter.pillar);
  if (filter.pathId) q.set('path', filter.pathId);
  if (page > 1) q.set('page', String(page));
  const s = q.toString();
  return s ? `/history?${s}` : '/history';
}

/** Every deed ever done, newest first, filterable by pillar and path. */
export function HistoryView({ data, filter, backup }: { data: HistoryPageData; filter: HistoryFilter; backup: BackupStatus }) {
  const { sheet, history, pathsWalked } = data;
  const filtered = !!(filter.pillar || filter.pathId);
  const scope = [
    filter.pillar ? `in ${STAT_BY_KEY[filter.pillar].name}` : null,
    filter.pathId ? `on “${pathsWalked.find((p) => p.id === filter.pathId)?.name ?? 'that path'}”` : null,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Journal chapter="history" backup={backup} timeZone={sheet.timeZone} today={sheet.today}>
      <JournalPage side="left">
        <header className={styles.intro}>
          <h1 className={styles.title}>History</h1>
          <p className={styles.summary}>
            {history.total === 0
              ? `No deeds ${scope || 'yet'}.`
              : `${history.total} ${history.total === 1 ? 'deed' : 'deeds'}${scope ? ` ${scope}` : ''}, worth ${history.xpEarned.toLocaleString('en-US')} XP.`}
            {history.forfeited
              ? ` ${history.forfeited} more ${history.forfeited === 1 ? 'was' : 'were'} forfeited when a path was abandoned.`
              : ''}
          </p>
        </header>

        <PageSection title="Show">
          <Form action="/history" className={styles.filters}>
            <div className="field">
              <label className="field-label" htmlFor="history-pillar">
                Pillar
              </label>
              <select id="history-pillar" name="pillar" defaultValue={filter.pillar ?? ''}>
                <option value="">All pillars</option>
                {STATS.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="history-path">
                Path
              </label>
              <select id="history-path" name="path" defaultValue={filter.pathId ?? ''}>
                <option value="">Any source</option>
                {pathsWalked.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.filterActions}>
              {filtered ? (
                <Link href="/history" className={styles.clear}>
                  Show everything
                </Link>
              ) : null}
              <button type="submit" className="btn btn-small">
                Show deeds
              </button>
            </div>
          </Form>
        </PageSection>

        <PageSection title="By pillar">
          <ul className={styles.tally}>
            {STATS.map((s) => {
              const t = history.byPillar[s.key];
              return (
                <li key={s.key} style={statStyle(s.key)}>
                  <Link href={historyHref({ ...filter, pillar: s.key }, 1)} className={styles.tallyName}>
                    {s.name}
                  </Link>
                  <span className={styles.tallyCount}>{t ? `${t.count} ${t.count === 1 ? 'deed' : 'deeds'}` : 'nothing yet'}</span>
                  <span className={`num ${styles.tallyXp}`}>{t ? `${t.xp.toLocaleString('en-US')} XP` : ''}</span>
                </li>
              );
            })}
          </ul>
        </PageSection>
      </JournalPage>

      <JournalPage side="right">
        <PageSection title="Deeds" aside={history.pages > 1 ? `Page ${history.page} of ${history.pages}` : undefined}>
          {history.entries.length === 0 ? (
            <p className="empty">{filtered ? 'Nothing matches. Try another pillar or path.' : 'Finished quests and path steps are recorded here.'}</p>
          ) : (
            <ol className={styles.list} aria-label="Deeds, newest first">
              {history.entries.map((d) => (
                <DeedRow key={d.id} deed={d} timeZone={sheet.timeZone} today={sheet.today} />
              ))}
            </ol>
          )}
          {history.pages > 1 ? (
            <nav className={styles.pager} aria-label="History pages">
              {history.page > 1 ? (
                <Link href={historyHref(filter, history.page - 1)} rel="prev">
                  Newer deeds
                </Link>
              ) : (
                <span />
              )}
              {history.page < history.pages ? (
                <Link href={historyHref(filter, history.page + 1)} rel="next">
                  Older deeds
                </Link>
              ) : null}
            </nav>
          ) : null}
        </PageSection>
      </JournalPage>
    </Journal>
  );
}
