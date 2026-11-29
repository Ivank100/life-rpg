import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import Database from 'better-sqlite3';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  dailyBackupPath,
  ensureDailyBackup,
  isSaveFile,
  labelledBackup,
  listBackups,
  pendingMigrationCount,
  pruneDailyBackups,
  restoreBackup,
} from './backup';
import { openDb } from './client';
import { profile } from './schema';

let dir: string;
let dbFile: string;
let backups: string;

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'life-rpg-test-'));
  dbFile = path.join(dir, 'life-rpg.db');
  backups = path.join(dir, 'backups');
});

afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});

/** A save on disk with a hero named `name`; returns the open connection. */
function makeSave(name: string) {
  const db = openDb(dbFile);
  db.insert(profile).values({ id: 1, name, timeZone: 'UTC', createdAt: new Date() }).run();
  return db;
}

function heroNameIn(file: string): string {
  const db = new Database(file, { readonly: true });
  try {
    return (db.prepare('SELECT name FROM profile').get() as { name: string }).name;
  } finally {
    db.close();
  }
}

const DAY1 = new Date(2026, 10, 29, 9, 0);
const DAY1_LATER = new Date(2026, 10, 29, 21, 0);
const DAY2 = new Date(2026, 10, 30, 9, 0);

describe('daily backups', () => {
  it('writes one per day, holding the save as it was', () => {
    const db = makeSave('Aldric');
    expect(ensureDailyBackup(db.$client, dbFile, backups, DAY1)).toBe(dailyBackupPath(backups, dbFile, DAY1));
    expect(ensureDailyBackup(db.$client, dbFile, backups, DAY1_LATER)).toBeNull();
    expect(ensureDailyBackup(db.$client, dbFile, backups, DAY2)).not.toBeNull();
    expect(listBackups(backups, dbFile).map((b) => b.name).sort()).toEqual(['life-rpg-2026-11-29.db', 'life-rpg-2026-11-30.db']);
    expect(heroNameIn(dailyBackupPath(backups, dbFile, DAY1))).toBe('Aldric');
    expect(fs.readdirSync(backups).some((f) => f.endsWith('.partial'))).toBe(false);
  });

  it('keeps only the newest daily backups, never the labelled ones', () => {
    const db = makeSave('Aldric');
    for (let d = 1; d <= 5; d++) ensureDailyBackup(db.$client, dbFile, backups, new Date(2026, 10, d, 9));
    labelledBackup(db.$client, dbFile, backups, 'before-reset', new Date(2026, 9, 1, 9));
    const removed = pruneDailyBackups(backups, dbFile, 2);
    expect(removed).toEqual(['life-rpg-2026-11-01.db', 'life-rpg-2026-11-02.db', 'life-rpg-2026-11-03.db']);
    const left = fs.readdirSync(backups).sort();
    expect(left).toEqual(['life-rpg-2026-10-01-090000-before-reset.db', 'life-rpg-2026-11-04.db', 'life-rpg-2026-11-05.db']);
  });
});

describe('restoreBackup', () => {
  it('replaces the save and keeps a copy of the one it replaced', () => {
    const db = makeSave('Aldric');
    const old = labelledBackup(db.$client, dbFile, backups, 'manual', DAY1);
    db.$client.prepare("UPDATE profile SET name = 'Changed'").run();
    db.$client.close();

    const result = restoreBackup(dbFile, old, backups);
    expect(result.ok).toBe(true);
    expect(heroNameIn(dbFile)).toBe('Aldric');
    expect(result.ok && result.safetyCopy && heroNameIn(result.safetyCopy)).toBe('Changed');
  });

  it('refuses while the app has the database open', () => {
    const db = makeSave('Aldric');
    const old = labelledBackup(db.$client, dbFile, backups, 'manual', DAY1);
    // db is still open, so its -wal / -shm files exist
    expect(restoreBackup(dbFile, old, backups)).toMatchObject({ ok: false });
    db.$client.close();
  });

  it('refuses files that aren’t a save', () => {
    const junk = path.join(dir, 'notes.txt');
    fs.writeFileSync(junk, 'not a database');
    expect(isSaveFile(junk)).toBe(false);
    expect(restoreBackup(dbFile, junk, backups)).toMatchObject({ ok: false });
    expect(restoreBackup(dbFile, path.join(dir, 'missing.db'), backups)).toMatchObject({ ok: false });
  });
});

describe('opening a save', () => {
  it('backs up an existing save, but not a brand-new one', () => {
    openDb(dbFile, { backupDir: backups }).$client.close(); // new file: nothing to back up
    expect(listBackups(backups, dbFile)).toEqual([]);
    openDb(dbFile, { backupDir: backups }).$client.close(); // existing file: today's daily copy
    expect(listBackups(backups, dbFile)).toHaveLength(1);
  });

  it('counts migrations the database hasn’t run', () => {
    const raw = new Database(':memory:');
    const migrations = path.join(process.cwd(), 'drizzle');
    expect(pendingMigrationCount(raw, migrations)).toBeGreaterThan(0);
    const db = openDb(':memory:');
    expect(pendingMigrationCount(db.$client, migrations)).toBe(0);
  });
});
