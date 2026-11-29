/** `npm run db:migrate`: create or update the database file. */
import { DATABASE_PATH, getDb } from './client';

getDb();
console.log(`Database is up to date: ${DATABASE_PATH}`);
