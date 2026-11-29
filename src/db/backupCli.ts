/**
 * Backups from the terminal.
 *
 *   npm run db:backup                    copy the save now (kept until you delete it)
 *   npm run db:backups                   list backups, newest first
 *   npm run db:restore -- <name|path>    show what a restore would do
 *   npm run db:restore -- <name|path> --yes
 *                                        replace the save with that backup
 *                                        (your current save is copied first)
 */
import fs from 'node:fs';
import path from 'node:path';
import { labelledBackup, listBackups, restoreBackup } from './backup';
import { BACKUP_DIR, DATABASE_PATH, getDb } from './client';

const [command, ...rest] = process.argv.slice(2);
const flags = new Set(rest.filter((a) => a.startsWith('--')));
const target = rest.find((a) => !a.startsWith('--'));

const rel = (p: string) => path.relative(process.cwd(), p) || p;
const size = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.ceil(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);
const when = (d: Date) => d.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

switch (command) {
  case 'backup': {
    const db = getDb();
    const file = labelledBackup(db.$client, DATABASE_PATH, BACKUP_DIR, 'manual');
    db.$client.close();
    console.log(`Backed up to ${rel(file)}`);
    break;
  }

  case 'list': {
    const backups = listBackups(BACKUP_DIR, DATABASE_PATH);
    if (!backups.length) {
      console.log(`No backups yet in ${rel(BACKUP_DIR)}.`);
      break;
    }
    console.log(`Backups in ${rel(BACKUP_DIR)}, newest first:\n`);
    for (const b of backups) console.log(`  ${b.name.padEnd(48)} ${when(b.createdAt).padEnd(22)} ${size(b.bytes)}`);
    console.log('\nTo restore one: npm run db:restore -- <name>');
    break;
  }

  case 'restore': {
    if (!target) fail('Say which backup to restore, e.g. npm run db:restore -- life-rpg-2026-11-29.db\nSee them with npm run db:backups.');
    const file = fs.existsSync(target) ? path.resolve(target) : path.join(BACKUP_DIR, target);
    if (!fs.existsSync(file)) fail(`Couldn’t find ${target} (looked in ${rel(BACKUP_DIR)} too). See backups with npm run db:backups.`);

    if (!flags.has('--yes')) {
      console.log(`This will replace your save (${rel(DATABASE_PATH)}) with:`);
      console.log(`  ${rel(file)}, from ${when(fs.statSync(file).mtime)}`);
      console.log('Your current save is copied to the backup folder first, so this can be undone.');
      console.log('\nStop the app first, then run the same command with --yes at the end.');
      break;
    }

    const result = restoreBackup(DATABASE_PATH, file, BACKUP_DIR, { force: flags.has('--force') });
    if (!result.ok) fail(result.error);
    console.log(`Restored ${rel(file)}.`);
    if (result.safetyCopy) console.log(`Your previous save is in ${rel(result.safetyCopy)}.`);
    console.log('Start the app again with npm run dev.');
    break;
  }

  default:
    fail('Use one of: backup, list, restore. See npm run db:backups.');
}
