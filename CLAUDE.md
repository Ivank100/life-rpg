@AGENTS.md

# Life RPG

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
- `npm run test:e2e`: Playwright end-to-end tests in `e2e/` (builds the app, serves it on :3210 with a fresh demo DB at `data/e2e.db`; never touches the real save). Playwright is pinned to 1.62.1 because that matches the browser cached in `~/.cache/ms-playwright`.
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
- Routes: `/` hero (level on the shield, class, four stats) → `/stats/[stat]` → `/skills/[skill]` → `/paths/[path]` (the ladder). Strength's groups (Pull, Push, Core, Legs) count as skills. A skill with one path skips its skill page.
- Skills: library and rules in `src/lib/game/skills.ts` (path ids are stored in saves, never rename them); ticked steps in `skill_steps` via `src/db/skillStore.ts`. Ticking a step on an ordered path ticks everything before it too. Skill, stat and hero levels each come from summed XP on the same curve.
- Strength pictures: `/stats/strength` shows one Renaissance painting per group (`public/strength`, ink sketch `-s`, painting `-p`); paint rises with the group's ticked steps.
- Geography: `/skills/geography` is a menu of three maps, one per branch (owner's pick over tabs); each branch's `/paths/geography-*` page has its big map, next step and full list (`GeographyPath`). Map layers: `public/maps/geography/<map>-<step>.svg`, drawn by `geo_tabs.py` beside `export_scenes.py` (it runs that one too).
- Achievements (`src/lib/game/achievements.ts`, `components/achievements`): one per path and a grand one per whole skill (a laurel round its seal), Chess included. Written on a parchment scroll between two rolls, ruled in red ink, the seal pressed on with ribbon tails (the owner's pick, 9 Dec, over a red-leather banner that felt out of place; `scroll_cards.cjs` has the mockups); they drop in, then stay on the path's or skill's page with their date. Derived, not stored; no bonus XP. Badges (`public/achievements/<id>.svg`) are pictures painted on parchment and pressed into red sealing wax, the wax drawn in the SVG: Strength's are medieval figures doing the feat (`strength_badges.cjs` and `figures.cjs` beside `export_scenes.py`), the rest game-icons motifs painted the same way (`motif_badges.cjs`) in Kingdom Come's menu colours with almost no blue (the owner's picks, 9 Dec: no gold, no plain white discs; `badges.py` is retired).
- Big screens: the book fills the window and nothing scrolls (e2e-tested at four laptop sizes; the owner's is about 1236x560, or 611x560 in split-screen). Navigation picks its layout by the window's shape: upright windows get the tall sky, squarish ones under 900px the wide sky over a slim strip. `--zoom` in `globals.css` enlarges the whole book in steps, and `--tall` (Book.module.css) is its height; use that, not `vh`. Map pages run the map to the edges over a 132px strip, which turns to leather and carries the achievement when finished. `Plaque` has `look="open" | "medal"` for big screens; phones always get the boxed banner. Finished things carry a `Seal`.
- Navigation close-ups (`Flight.tsx`, shared parts in `CloseUp.tsx`): tapping the stars, the sun or the map's trail zooms into `StarsScene`, `SunScene` or `MapScene` on the same page (`?look=stars`, set with `history.pushState`, so nothing loads mid-flight). Each step lifts the sun (`SunArt`, the owner's pick: engraved flames in blue ink, also on the main sky) round its arc from before dawn to noon and leaves a gold star behind. Close-ups keep Navigation's own look: midnight blue, gold lines, contour-ring hills; the owner found flat green daylight hills ugly. The last step's popup waits for the climb (`useSteps(pathId, wait)`). Stars is the real sky round the North Star (`starChart.ts` and `public/maps/chart-*.svg`, written by `star_chart.py` beside `export_scenes.py`), with the Southern Cross in a round window. Map is a made-up river valley painted in the Kingdom Come map style at night (`paint-*.svg` layers and `mapLand.ts`, written by `map_paint.cjs` there; the owner picked it 9 Dec): a sketch that each step paints a part of, with a pilgrim figure for you (own design, not Henry). Gold ink on top does what was done for real: the map turns straight, a distance gets measured, contour rings and the steepest slope, grid and home's square, then the line to a red X (the owner's pick over a star, banner, shield or seal). Home only appears at step 4: the steps are skills, not a trip. No castle.
- XP notice: `Rewards` in the root layout shows the XP gained, level bar and Undo at the top after every finished step (`useRewards().announce`). Store functions return its `Reward`; `note` is the plain toast.
- Scenes: Running, Swimming (old maps) and Navigation (night sky) replace the plain skill page with one big drawing that fills in (`src/components/scenes`). The button ticks the next step; links open each path's full list. `sceneData.ts` and `public/maps` are written by `export_scenes.py` in the mockups folder (`../reports/life-rpg-mockups/source/gen`). On phones the maps shrink to fit (the owner didn't want to scroll them); the night sky has a second, tall arrangement for phones (`TALL` in `NightSky.tsx`).
- Chess: `/chess` is a menu of paintings, one per path; each path has its own screen (`/chess/online`, `/chess/board`), never a switch on one screen. Online ratings are logged in `rating_logs` (progress follows the highest), over-the-board steps in `skill_steps`; XP and the one shared Chess level are derived in `src/lib/game/chess.ts`, apart from the pillars. The paintings (`public/chess/<path>`, public domain) are the progress bars: `mask-n.webp` shows parts 1 to n together.
- Old routes: `/old` Today, `/pillars` overview, `/pillars/[pillar]` (pillar chapter with its paths), `/history` (filters via `?pillar=&path=&page=`). Each renders inside `components/journal/Journal` with a `chapter` prop that drives the running header across the top of the book (desktop: Today / Pillars / History on the left page, the pillars as STR, INT, ... on the right) / bottom bar (phone).
- Old paths: library in `src/lib/game/paths.ts` (code, mock content; path ids are stored in saves, never rename them), runs in the `path_runs` table, step/finish completions in `completions` (`source`, `path_run_id`, `path_step`, `forfeited_at`). Rules in `src/db/pathStore.ts`; views in `src/lib/game/pathView.ts`. XP numbers are placeholders (`pathStepXp`, `PATH_FINISH_XP`).
- `src/components/`: Server Components by default, each with a `*.module.css`. Interactive parts are Client Components (`'use client'`), currently `components/quests/*` and `Toast`.
- `src/app/`: routes, root layout (fonts), `globals.css` (design tokens + shared primitives like `.tag`).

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
6. ✅ Skills (8 Dec): Chess with its paintings, then the hero page, four stats and all eight skills in the Kingdom Come look. Then the Strength paintings and the Navigation, Running, Swimming and Geography scenes. Open: the hero's name, quests, pictures for single exercises, Thai and First aid pages.
   Before that, pillar by pillar (on hold): State and open questions: `docs/path-library.md` (Body, Health, Mind, Social, Spirit approved; Adventure in progress; Creative next; Wealth parked). Approved alongside: an eighth pillar Health (CON) and four path kinds with logging, "last done" and automatic slips (`docs/spec-pillars-and-paths.md` 2.4–2.5, 6), and build-based classes with titles and ranks (`docs/spec-classes.md`). When design is done, build it all; then XP tuning, the character-creation questionnaire, name + main quest editing.
7. Later: flexible schedules, coin shop, per-attribute history chart and weekly review, quest giver (Claude API), installable app (PWA) with reminders, phone app (reuse `lib/game` + Drizzle schema with expo-sqlite).
