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
import * as schema from './schema';

export type DB = BetterSQLite3Database<typeof schema>;

// The turbopackIgnore comments tell the bundler these are runtime paths on
// this machine, not project files it should copy into the build output.
export const DATABASE_PATH = path.resolve(
  /*turbopackIgnore: true*/ process.env.DATABASE_PATH ?? path.join(process.cwd(), 'data', 'life-rpg.db'),
);
const MIGRATIONS_DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), 'drizzle');

/**
 * Open (and migrate) a database. Pass ':memory:' for a throwaway database,
 * which is what the tests use.
 */
export function openDb(file: string): DB {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const sqlite = new Database(file);
  sqlite.pragma('journal_mode = WAL'); // readers don't block the writer
  sqlite.pragma('foreign_keys = ON'); // SQLite leaves these off unless asked
  const db = drizzle({ client: sqlite, schema });
  migrate(db, { migrationsFolder: MIGRATIONS_DIR });
  return db;
}

// In development Next.js reloads modules on every edit; keeping the
// connection on globalThis stops each reload from opening another one.
const globalForDb = globalThis as unknown as { lifeRpgDb?: DB };

/** The app's database (data/life-rpg.db unless DATABASE_PATH says otherwise). */
export function getDb(): DB {
  if (!globalForDb.lifeRpgDb) globalForDb.lifeRpgDb = openDb(DATABASE_PATH);
  return globalForDb.lifeRpgDb;
}
