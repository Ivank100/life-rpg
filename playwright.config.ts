import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests: a real browser clicking through the real app.
 *
 * They run against a production build on port 3210 with their own database
 * (data/e2e.db, re-created with demo data on every run), so your save file is
 * never touched.
 */
const PORT = 3210;

export default defineConfig({
  testDir: './e2e',
  // One browser at a time: the tests share one database.
  workers: 1,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure',
    // CHROMIUM=<path> uses a browser already on disk when the cached one doesn't match this Playwright's version.
    ...(process.env.CHROMIUM ? { launchOptions: { executablePath: process.env.CHROMIUM } } : {}),
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npm run e2e:prepare && npx next start -H 127.0.0.1 -p ${PORT}`,
    url: `http://127.0.0.1:${PORT}`,
    // A throwaway database with backups off, so tests never touch your save or its backups.
    env: { DATABASE_PATH: 'data/e2e.db', LIFE_RPG_BACKUPS: 'off' },
    reuseExistingServer: false,
    timeout: 240_000,
  },
});
