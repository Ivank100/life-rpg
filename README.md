# Life RPG

Your life as a fantasy RPG character sheet. Level up six attributes by finishing
real-life quests. Runs on your own computer, with your save in a local SQLite file.

## Run it

```bash
npm install
npm run db:seed            # create your save (add -- --demo for a sample hero)
npm run dev                # open http://127.0.0.1:3000
```

The app only accepts connections from this computer, since it has no login.

## Your data

Everything lives in `data/life-rpg.db`. Back it up by copying that file. To look
inside it, run `npm run db:studio` or open it with any SQLite browser.

To start over: `npm run db:seed -- --reset` (this erases your save).

## Development

```bash
npm run check              # typecheck, lint and unit tests
npm run test:watch         # rerun unit tests as you edit
npm run test:e2e           # click through the real app in a browser (uses its own test database)
npm run db:generate        # after changing src/db/schema.ts
```

See `CLAUDE.md` for how the project is organised and the rules it follows.
