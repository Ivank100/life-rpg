import { addDays, toDayKey } from '@/lib/game/days';
import type { BackupStatus } from '@/server/backups';

/** A quiet line on the desk under the journal: when the save was last backed up. */
export function BackupNote({ status, timeZone, today, className }: { status: BackupStatus; timeZone: string; today: string; className?: string }) {
  if (!status.enabled) return <p className={className}>Backups are turned off.</p>;
  if (!status.latest) return <p className={className}>No backup yet. One is made before your first change of the day.</p>;

  const at = status.latest;
  const day = toDayKey(at, timeZone);
  const time = new Intl.DateTimeFormat('en-GB', { timeZone, hour: 'numeric', minute: '2-digit' }).format(at);
  const when =
    day === today
      ? `today at ${time}`
      : day === addDays(today, -1)
        ? `yesterday at ${time}`
        : new Intl.DateTimeFormat('en-GB', { timeZone, day: 'numeric', month: 'long' }).format(at);

  return (
    <p className={className}>
      Last backup {when}, in <code>{status.folder}</code>.
    </p>
  );
}
