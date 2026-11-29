import 'server-only';
import path from 'node:path';
import { io } from 'next/cache';
import { backupsEnabled, listBackups } from '@/db/backup';
import { BACKUP_DIR, DATABASE_PATH } from '@/db/client';

export type BackupStatus = { enabled: false } | { enabled: true; latest: Date | null; folder: string };

/** When the save was last backed up, for the note under the journal. */
export async function getBackupStatus(): Promise<BackupStatus> {
  await io(); // read the folder on every request, not once at build time
  if (!backupsEnabled()) return { enabled: false };
  const latest = listBackups(BACKUP_DIR, DATABASE_PATH)[0]?.createdAt ?? null;
  return { enabled: true, latest, folder: path.relative(process.cwd(), BACKUP_DIR) || BACKUP_DIR };
}
