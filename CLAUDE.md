@AGENTS.md

# Life RPG

**Start with `HANDOFF.md`**: where work left off and what's open. It stays short: finished work goes to `docs/handoff-log.md`, which is only for looking things up.

A personal "life as a fantasy RPG" tracker: four stats (Strength, Vitality, Intellect,
Wits), the skills under them, and each skill's paths: ladders of feats to tick for XP.
Game design is decided with the owner first; the source of truth is "Skills first" in
`docs/path-library.md`. Single user, runs locally, data in SQLite. A phone app comes
later, so game rules stay framework-free.

The earlier version (seven pillars, quests, streaks, history) still works at `/old`,
`/pillars` and `/history`, but nothing links there since 8 Dec. It stays until the owner
decides what happens to quests; don't build on it.

The owner builds this with Claude to ship fast and to learn: when introducing a
pattern they may not know (Server Actions, migrations, Suspense, etc.), explain
it in a sentence or two.

## Commands

- `npm run dev`: dev server on http://127.0.0.1:3000 (bound to localhost on purpose: there is no login)
- `npm run check`: typecheck + lint + tests; run before calling work done
- `npm test` / `npm run test:watch`: Vitest (game logic, DB store functions against an in-memory DB)
- `npm run test:e2e`: Playwright end-to-end tests in `e2e/` (builds the app, serves it on :3210 with a fresh demo DB at `data/e2e.db`; never touches the real save). Playwright 1.62.1 wants browser build 1234 but `~/.cache/ms-playwright` has 1228, so run with `CHROMIUM=~/.cache/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell` (read by `playwright.config.ts` and `hero_export.cjs`), or `npx playwright install chromium`.
- `npm run build && npm start`: production build and server
- `npm run db:generate`: after editing `src/db/schema.ts`, write a new SQL migration into `drizzle/`
- `npm run db:migrate`: apply migrations (also happens automatically when the app opens the DB)
- `npm run db:seed [-- --demo] [-- --reset]`: create a save; refuses to overwrite one without `--reset`
- `npm run db:studio`: browse the database in Drizzle Studio
- `npm run db:backup` / `db:backups` / `db:restore -- <name> [--yes]`: backups (see `src/db/backup.ts`). Never run a restore with `--yes` against the owner's real save unless they ask.

## Layout

- `src/lib/game/`: pure game rules (XP curve, levels, classes, streaks, days, `buildSheet`). No React, no DB, no Next imports. Every rule has a test beside it.
- `src/db/`: Drizzle schema, connection (`getDb()`, `openDb(':memory:')` for tests), migrate and seed scripts, and `*Store.ts` modules with the write operations (each takes the db as a parameter and returns `{ ok, value } | { ok: false, error }`). DB file: `data/life-rpg.db` (gitignored), override with `DATABASE_PATH`.
- `src/server/`: server-only data loaders (`hero.ts`: one cached `getHero()` per request feeding every new page; `game.ts` does the same for the old pages) and Server Actions (`actions/*.ts`, `'use server'`).
- Routes: `/` hero (before Prague, with their level, class and achievements, and the four stats) → `/stats/[stat]` → `/skills/[skill]` → `/paths/[path]` (the ladder). Strength's groups (Pull, Push, Core, Legs) count as skills. A skill with one path skips its skill page.
- Skills: library and rules in `src/lib/game/skills.ts` (path ids are stored in saves, never rename them); ticked steps in `skill_steps` via `src/db/skillStore.ts`. Ticking a step on an ordered path ticks everything before it too. Skill, stat and hero levels each come from summed XP on the same curve.
- `src/components/`: Server Components by default, each with a `*.module.css`. Interactive parts are Client Components (`'use client'`), currently `components/quests/*` and `Toast`.
- `src/app/`: routes, root layout (fonts), `globals.css` (design tokens + shared primitives like `.tag`).
- **Page details and the owner's design decisions are in `docs/pages.md`, one section per page. Before changing a page, read its section (`grep -A2 '^## Shop' docs/pages.md`), not the whole file.** Sections: Character creation, Shop, Strength pictures, Geography, Achievements, Big screens, Navigation close-ups, First aid, XP notice, Running, Swimming, Thai, Scenes, Chess, Old routes, Old paths.
- Always true, whatever the page: never rename ids kept in saves (shop items, paths, looks); new art is shown to the owner before it goes in; every "owner's pick" stands until they change it; a full-window page doesn't scroll (the owner's is about 1236x560) and uses `--tall`, not `vh`.
- Generated, never edit by hand: `src/lib/heroArt.js` (from `hero_gear.cjs`), `sceneData.ts`, `starChart.ts`, `mapLand.ts`, `runningRoad.ts` and the pictures in `public/`. Their scripts are outside git, in `../reports/life-rpg-mockups/source/gen`.

## Rules that matter

- **Backups:** `openDb` backs up an existing save before pending migrations (`before-migration`) and makes the daily copy; every mutating Server Action calls `backupBeforeChange()` before writing; `db:seed --reset` and restores make labelled safety copies. Copies use `VACUUM INTO` to a `.partial` file then rename. Daily copies are pruned to 30; labelled ones never. Tests and e2e run with backups off (`openDb(':memory:')` / `LIFE_RPG_BACKUPS=off`). Scripts that open the DB must close it (`db.$client.close()`), or the leftover -wal/-shm files make `db:restore` think the app is running.
- **Forfeited completions** (from an abandoned path) stay in the log and in history (crossed out) but never count for XP, streaks or levels: filter on `forfeitedAt` everywhere XP is summed.
- **Migrations:** after `db:generate`, read the SQL. drizzle-kit's SQLite table rebuilds can copy columns that don't exist in the old table (it did in `0002_paths.sql`; fixed by hand). Rehearse on a copy of a backup before it touches the real save. In development, `getDb()` applies new migrations to the running server's connection (after a `before-migration` backup).
- **Completions are an event log.** Never store XP totals, levels or streaks; derive them in `buildSheet`. A completion stores the reward as awarded (with multiplier) plus a snapshot of the quest title.
- **Days are the hero's local calendar days** (`profile.time_zone`), as `YYYY-MM-DD` strings via `lib/game/days.ts`. Never use `new Date().toDateString()` or server-local dates for game logic.
- **Next.js 16 with Cache Components**: better-sqlite3 is synchronous, so any DB read in a render path must `await io()` (from `next/cache`) first and sit under a `<Suspense>`, or it gets frozen into the build. See `src/server/game.ts`.
- **URL data goes inside Suspense too**: with Partial Prefetching, every link to a route shares one prefetched shell, so a page must not `await params` / `searchParams` at its top level. Pass the promise into a child under `<Suspense>` and await it there (see `app/pillars/[pillar]/page.tsx`, `app/history/page.tsx`). A `notFound()` there streams the not-found page with status 200 plus `noindex`, which is expected. The dev server reports these warnings through its MCP endpoint: POST `tools/call` `get_errors` to `http://127.0.0.1:3000/_next/mcp` after loading the page in a browser.
- Mutations: Client Component → Server Action (`src/server/actions`) → store function (`src/db/*Store.ts`) → `refresh()` from `next/cache`. Actions validate every argument (they're public POST endpoints) with the same pure validators the client uses for instant feedback (`validateQuestDraft`). Actions return `{ ok: true } | { ok: false, error, fieldErrors? }`; they don't throw for expected failures.
- Interactive lists use `useOptimistic` (reducers in e.g. `components/quests/optimistic.ts`, unit-tested) so changes show instantly; the refreshed server data replaces the optimistic state.
- Quests are never deleted: "remove" sets `archived_at` (Undo restores it), so completions keep pointing at them. A quest's type (daily/once) is fixed once it has completions.
- Every new user-facing feature gets an e2e test in `e2e/`. Find elements by role and accessible name; use `exact: true` when one name contains another ("Move" vs "Remove").
- Read `node_modules/next/dist/docs/` before using a Next.js API; this version differs from older training data.
- Design: Kingdom Come: Deliverance style. Every new page is a `components/book/Book`: faded parchment on near-black, brown ink, dried-blood red, rough ink bars, stat icons in worn ink (`public/hero`, see its CREDITS.md). No menu bar, only a link back at the top. Calm pages, one thing each. Grenze Gotisch for names and headings, IM Fell English for text, and Grenze where numbers or a capital I must be clear (steps, buttons, Chess coins). The owner rejected: glossy or cartoony looks, 3D renders, paintings on every page (they belong to Chess and Strength), several paths on one screen.
- Old pages' design: "the Hero's Journal", an open oxblood-leather book on a walnut desk (redesigned with the project's `frontend-design` skill in `.claude/skills/`). Left page = the hero (`HeroHeader`, `Attributes`, `Effects`, `RecentDeeds`); right page = today (`QuestLog`). Under 900px the book closes to one page ordered name → today → attributes → effects → deeds. Fonts: Grenze (display: names, headings) and Alegreya (everything else). Headings are rubric red (`--rubric`); each attribute has a pigment (`var(--body)` etc., passed to components as `--c` via `statStyle()`); the illuminated initial is the one bold element. Avoid the generic tells the skill lists: no ALL-CAPS labels, no "A · B · C" meta strings, no eyebrow labels, no identical framed cards. Use the tokens and type scale (`--step-*`) in `globals.css`.
- Schema change = edit `schema.ts`, then `npm run db:generate`, and commit the generated migration.

## Milestones

1. ✅ Setup, design system, game rules + tests, SQLite schema, read-only character sheet
2. ✅ Quest management: add, edit, remove (with Undo), reorder by drag or keyboard; e2e tests
3. ✅ Completing quests: tick to complete (dailies once per local day, one-time quests once), tick a seal again to unmark today, Undo, level-up toast. Store in `src/db/completionStore.ts`, actions in `src/server/actions/completions.ts`.
4. ✅ Backups (daily, before migrations/reset/restore, CLI).
5. ✅ Pillars v2 (seven pillars), pillar chapters, paths (mock library), history page, chapter navigation.
6. ✅ Skills (8 Dec): Chess with its paintings, then the hero page, four stats and all eight skills in the Kingdom Come look. Then the Strength paintings and the Navigation, Running, Swimming and Geography scenes. Character creation is done (16 Dec); so is the shop (16 Dec). Open: quests, pictures for single exercises. The Thai page is done (15 Dec).
   Before that, pillar by pillar (on hold): State and open questions: `docs/path-library.md` (Body, Health, Mind, Social, Spirit approved; Adventure in progress; Creative next; Wealth parked). Approved alongside: an eighth pillar Health (CON) and four path kinds with logging, "last done" and automatic slips (`docs/spec-pillars-and-paths.md` 2.4–2.5, 6), and build-based classes with titles and ranks (`docs/spec-classes.md`). When design is done, build it all; then XP tuning, the character-creation questionnaire, name + main quest editing.
7. Later: flexible schedules, per-attribute history chart and weekly review, quest giver (Claude API), installable app (PWA) with reminders, phone app (reuse `lib/game` + Drizzle schema with expo-sqlite).
