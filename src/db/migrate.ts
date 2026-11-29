/** `npm run db:migrate`: create or update the database file (backing it up first if it changes). */
import { DATABASE_PATH, getDb } from './client';

getDb().$client.close();
console.log(`Database is up to date: ${DATABASE_PATH}`);
