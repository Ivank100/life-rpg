/**
 * The single SQLite connection the app uses.
 *
 * The database is one file (default ./data/life-rpg.db, override with
 * DATABASE_PATH). It opens lazily on first use and applies any pending
 * migrations, so a fresh checkout works after `npm run db:seed` or on first
 * page load with no extra step.
 */
import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { drizzle, type BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { backupsEnabled, ensureDailyBackup, labelledBackup, pendingMigrationCount } from './backup';
import * as schema from './schema';

/** The Drizzle database, plus `$client`: the raw better-sqlite3 connection (used for backups). */
export type DB = BetterSQLite3Database<typeof schema> & { $client: Database.Database };

// The turbopackIgnore comments tell the bundler these are runtime paths on
// this machine, not project files it should copy into the build output.
export const DATABASE_PATH = path.resolve(
  /*turbopackIgnore: true*/ process.env.DATABASE_PATH ?? path.join(process.cwd(), 'data', 'life-rpg.db'),
);
const MIGRATIONS_DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), 'drizzle');
/** Where backups go: data/backups unless BACKUP_DIR says otherwise (see backup.ts). */
export const BACKUP_DIR = path.resolve(
  /*turbopackIgnore: true*/ process.env.BACKUP_DIR ?? path.join(path.dirname(DATABASE_PATH), 'backups'),
);

/**
 * Open (and migrate) a database. Pass ':memory:' for a throwaway database,
 * which is what the tests use. With `backupDir`, an existing save is backed
 * up first: a safety copy if migrations are about to change it, and the
 * daily copy if today's doesn't exist yet.
 */
export function openDb(file: string, opts: { backupDir?: string } = {}): DB {
  const existed = file !== ':memory:' && fs.existsSync(file);
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const sqlite = new Database(file);
  sqlite.pragma('journal_mode = WAL'); // readers don't block the writer
  sqlite.pragma('foreign_keys = ON'); // SQLite leaves these off unless asked

  if (existed && opts.backupDir && backupsEnabled()) {
    if (pendingMigrationCount(sqlite, MIGRATIONS_DIR) > 0) labelledBackup(sqlite, file, opts.backupDir, 'before-migration');
    ensureDailyBackup(sqlite, file, opts.backupDir);
  }

  const db = drizzle({ client: sqlite, schema });
  migrate(db, { migrationsFolder: MIGRATIONS_DIR });
  return db;
}

// In development Next.js reloads modules on every edit; keeping the
// connection on globalThis stops each reload from opening another one.
const globalForDb = globalThis as unknown as { lifeRpgDb?: DB };

/** The app's database (data/life-rpg.db unless DATABASE_PATH says otherwise). */
export function getDb(): DB {
  if (!globalForDb.lifeRpgDb) {
    globalForDb.lifeRpgDb = openDb(DATABASE_PATH, { backupDir: BACKUP_DIR });
  } else if (process.env.NODE_ENV !== 'production') {
    // In development the connection outlives code changes, so a migration
    // added while the dev server runs is applied here (after a safety copy).
    const db = globalForDb.lifeRpgDb;
    if (pendingMigrationCount(db.$client, MIGRATIONS_DIR) > 0) {
      if (backupsEnabled()) labelledBackup(db.$client, DATABASE_PATH, BACKUP_DIR, 'before-migration');
      migrate(db, { migrationsFolder: MIGRATIONS_DIR });
    }
  }
  return globalForDb.lifeRpgDb;
}

/**
 * Call before changing the save: makes today's daily backup if it doesn't
 * exist yet, so each day's backup holds the previous day's final state.
 * A failed backup is logged but doesn't block the change.
 */
export function backupBeforeChange(): void {
  if (!backupsEnabled()) return;
  try {
    ensureDailyBackup(getDb().$client, DATABASE_PATH, BACKUP_DIR);
  } catch (error) {
    console.error('[life-rpg] Daily backup failed:', error);
  }
}
