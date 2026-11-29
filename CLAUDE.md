@AGENTS.md

# Life RPG

A personal "life as a fantasy RPG" tracker: six attributes (Body, Mind, Wealth,
Bonds, Discipline, Adventure), daily and one-time quests, XP and levels, streaks,
catch-up bonuses and rust. Single user, runs locally, data in SQLite. A phone app
comes later, so game rules stay framework-free.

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

## Layout

- `src/lib/game/`: pure game rules (XP curve, levels, classes, streaks, days, `buildSheet`). No React, no DB, no Next imports. Every rule has a test beside it.
- `src/db/`: Drizzle schema, connection (`getDb()`, `openDb(':memory:')` for tests), migrate and seed scripts, and `*Store.ts` modules with the write operations (each takes the db as a parameter and returns `{ ok, value } | { ok: false, error }`). DB file: `data/life-rpg.db` (gitignored), override with `DATABASE_PATH`.
- `src/server/`: server-only data loaders (`sheet.ts`) and Server Actions (`actions/*.ts`, `'use server'`).
- `src/components/`: Server Components by default, each with a `*.module.css`. Interactive parts are Client Components (`'use client'`), currently `components/quests/*` and `Toast`.
- `src/app/`: routes, root layout (fonts), `globals.css` (design tokens + shared primitives like `.tag`).

## Rules that matter

- **Completions are an event log.** Never store XP totals, levels or streaks; derive them in `buildSheet`. A completion stores the reward as awarded (with multiplier) plus a snapshot of the quest title.
- **Days are the hero's local calendar days** (`profile.time_zone`), as `YYYY-MM-DD` strings via `lib/game/days.ts`. Never use `new Date().toDateString()` or server-local dates for game logic.
- **Next.js 16 with Cache Components**: better-sqlite3 is synchronous, so any DB read in a render path must `await io()` (from `next/cache`) first and sit under a `<Suspense>`, or it gets frozen into the build. See `src/server/sheet.ts`.
- Mutations: Client Component → Server Action (`src/server/actions`) → store function (`src/db/*Store.ts`) → `refresh()` from `next/cache`. Actions validate every argument (they're public POST endpoints) with the same pure validators the client uses for instant feedback (`validateQuestDraft`). Actions return `{ ok: true } | { ok: false, error, fieldErrors? }`; they don't throw for expected failures.
- Interactive lists use `useOptimistic` (reducers in e.g. `components/quests/optimistic.ts`, unit-tested) so changes show instantly; the refreshed server data replaces the optimistic state.
- Quests are never deleted: "remove" sets `archived_at` (Undo restores it), so completions keep pointing at them. A quest's type (daily/once) is fixed once it has completions.
- Every new user-facing feature gets an e2e test in `e2e/`. Find elements by role and accessible name; use `exact: true` when one name contains another ("Move" vs "Remove").
- Read `node_modules/next/dist/docs/` before using a Next.js API; this version differs from older training data.
- Design: "the Hero's Journal", an open oxblood-leather book on a walnut desk (redesigned with the project's `frontend-design` skill in `.claude/skills/`). Left page = the hero (`HeroHeader`, `Attributes`, `Effects`, `RecentDeeds`); right page = today (`QuestLog`). Under 900px the book closes to one page ordered name → today → attributes → effects → deeds. Fonts: Grenze (display: names, headings) and Alegreya (everything else); Grenze Gotisch was rejected because its N reads as "ll". Headings are rubric red (`--rubric`); each attribute has a pigment (`var(--body)` etc., passed to components as `--c` via `statStyle()`); the illuminated initial is the one bold element. Avoid the generic tells the skill lists: no ALL-CAPS labels, no "A · B · C" meta strings, no eyebrow labels, no identical framed cards. Use the tokens and type scale (`--step-*`) in `globals.css`.
- Schema change = edit `schema.ts`, then `npm run db:generate`, and commit the generated migration.

## Milestones

1. ✅ Setup, design system, game rules + tests, SQLite schema, read-only character sheet
2. ✅ Quest management: add, edit, remove (with Undo), reorder by drag or keyboard; e2e tests
3. Next, per the owner: tailor the app to them and rethink the pillars in depth; character creation becomes a questionnaire that assesses each pillar's starting level (not 1–10 sliders)
4. Complete/undo quests (the checkbox is display-only today), name + main quest editing
5. History: chronicle paging, per-attribute history chart, weekly review
6. Quest giver (Claude API, server-side key, usage limits)
7. Installable app (PWA), offline, reminders
8. Phone app (reuse `lib/game` + Drizzle schema with expo-sqlite)
