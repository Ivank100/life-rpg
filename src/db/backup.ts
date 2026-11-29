/**
 * Backups of the save file.
 *
 * - Daily: before the first change of each day (and when the app starts),
 *   a copy of the save is written to the backup folder. The newest 30 are kept.
 * - Safety copies: before a database migration, before `db:seed --reset` and
 *   before a restore. These are never deleted automatically.
 * - Manual: `npm run db:backup`.
 *
 * Copies are made with SQLite's `VACUUM INTO`, which writes a consistent,
 * compact copy even while the app is using the database. Each copy is written
 * to a temporary file first and renamed, so a half-written backup never exists.
 *
 * The folder defaults to data/backups next to the save. Point BACKUP_DIR at a
 * synced folder (Syncthing, Dropbox, an external drive) to also survive a
 * disk failure. Set LIFE_RPG_BACKUPS=off to turn backups off (the e2e tests do).
 */
import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';

export const KEEP_DAILY = 30;

export function backupsEnabled(): boolean {
  return process.env.LIFE_RPG_BACKUPS !== 'off';
}

/** Backups of data/life-rpg.db are named life-rpg-<date>[-label].db. */
function baseName(dbFile: string): string {
  return path.basename(dbFile).replace(/\.db$/, '');
}

function localDate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function localTime(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

const sqlString = (s: string) => `'${s.replace(/'/g, "''")}'`;

/** Write a consistent copy of an open database to `target` (atomically). */
function copyTo(sqlite: Database.Database, target: string): string {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const temp = `${target}.partial`;
  fs.rmSync(temp, { force: true });
  sqlite.exec(`VACUUM INTO ${sqlString(temp)}`);
  fs.renameSync(temp, target);
  return target;
}

export function dailyBackupPath(dir: string, dbFile: string, now: Date): string {
  return path.join(dir, `${baseName(dbFile)}-${localDate(now)}.db`);
}

/**
 * Today's daily backup, unless one already exists. Returns the new file's
 * path, or null if there was nothing to do.
 */
export function ensureDailyBackup(sqlite: Database.Database, dbFile: string, dir: string, now = new Date()): string | null {
  const target = dailyBackupPath(dir, dbFile, now);
  if (fs.existsSync(target)) return null;
  copyTo(sqlite, target);
  pruneDailyBackups(dir, dbFile, KEEP_DAILY);
  return target;
}

/** A labelled backup kept until you delete it, e.g. "manual" or "before-reset". */
export function labelledBackup(sqlite: Database.Database, dbFile: string, dir: string, label: string, now = new Date()): string {
  const safe = label.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
  return copyTo(sqlite, path.join(dir, `${baseName(dbFile)}-${localDate(now)}-${localTime(now)}-${safe}.db`));
}

/** Delete the oldest daily backups beyond `keep`. Labelled backups are left alone. */
export function pruneDailyBackups(dir: string, dbFile: string, keep: number): string[] {
  const daily = new RegExp(`^${baseName(dbFile).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}-\\d{4}-\\d{2}-\\d{2}\\.db$`);
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => daily.test(f)).sort() : [];
  const remove = files.slice(0, Math.max(0, files.length - keep));
  for (const f of remove) fs.rmSync(path.join(dir, f));
  return remove;
}

export interface BackupInfo {
  file: string;
  name: string;
  createdAt: Date;
  bytes: number;
}

/** Backups of this save, newest first. */
export function listBackups(dir: string, dbFile: string): BackupInfo[] {
  if (!fs.existsSync(dir)) return [];
  const prefix = `${baseName(dbFile)}-`;
  return fs
    .readdirSync(dir)
    .filter((f) => f.startsWith(prefix) && f.endsWith('.db'))
    .map((name) => {
      const file = path.join(dir, name);
      const stat = fs.statSync(file);
      return { file, name, createdAt: stat.mtime, bytes: stat.size };
    })
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

/** Migrations in `migrationsDir` that this database hasn't run yet. */
export function pendingMigrationCount(sqlite: Database.Database, migrationsDir: string): number {
  const journal = JSON.parse(fs.readFileSync(path.join(migrationsDir, 'meta', '_journal.json'), 'utf8')) as {
    entries: unknown[];
  };
  let applied = 0;
  try {
    applied = (sqlite.prepare('SELECT count(*) AS n FROM __drizzle_migrations').get() as { n: number }).n;
  } catch {
    applied = 0; // no migrations table yet
  }
  return Math.max(0, journal.entries.length - applied);
}

/** True if the file is a SQLite database that holds a Life RPG save. */
export function isSaveFile(file: string): boolean {
  try {
    const db = new Database(file, { readonly: true, fileMustExist: true });
    try {
      const row = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'profile'").get();
      return !!row;
    } finally {
      db.close();
    }
  } catch {
    return false;
  }
}

export type RestoreResult = { ok: true; safetyCopy: string | null } | { ok: false; error: string };

/**
 * Replace the save with a backup. The current save is copied first, so a
 * restore can itself be undone. Refuses while the app seems to have the
 * database open (its -wal/-shm files exist), unless `force` is set.
 */
export function restoreBackup(dbFile: string, backupFile: string, dir: string, opts: { force?: boolean } = {}): RestoreResult {
  if (!fs.existsSync(backupFile)) return { ok: false, error: `No such file: ${backupFile}` };
  if (!isSaveFile(backupFile)) return { ok: false, error: `${backupFile} isn’t a Life RPG save file.` };
  const inUse = ['-wal', '-shm'].some((s) => fs.existsSync(dbFile + s));
  if (inUse && !opts.force) {
    return {
      ok: false,
      error: 'The app seems to be running (the database is open). Stop it first (Ctrl+C where `npm run dev` runs), then try again.',
    };
  }

  let safetyCopy: string | null = null;
  if (fs.existsSync(dbFile)) {
    const current = new Database(dbFile);
    try {
      safetyCopy = labelledBackup(current, dbFile, dir, 'before-restore');
    } finally {
      current.close();
    }
  }

  const temp = `${dbFile}.restoring`;
  fs.copyFileSync(backupFile, temp);
  for (const s of ['-wal', '-shm']) fs.rmSync(dbFile + s, { force: true });
  fs.renameSync(temp, dbFile);
  return { ok: true, safetyCopy };
}
