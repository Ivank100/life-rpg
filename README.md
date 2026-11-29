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

Everything lives in `data/life-rpg.db`. To look inside it, run `npm run db:studio`
or open it with any SQLite browser.

### Backups

The app backs up your save by itself, into `data/backups/`:

- **Daily:** before your first change each day (and when the app starts). The last 30 are kept.
- **Safety copies:** before a database update (migration), before `db:seed --reset`, and before a restore. These are never deleted automatically.

```bash
npm run db:backup                      # make a backup now
npm run db:backups                     # list backups
npm run db:restore -- <backup name>    # see what restoring would do
npm run db:restore -- <backup name> --yes   # restore it (stop the app first)
```

A restore copies your current save first, so it can be undone too. The note under the
journal shows when the last backup was made.

Backups in `data/backups/` protect you from mistakes, not from a dead disk. To keep them
somewhere safer, point `BACKUP_DIR` at a synced folder or another drive, e.g.
`BACKUP_DIR=~/Sync/life-rpg npm run dev`.

To start over: `npm run db:seed -- --reset` (your old save is backed up first).

## Development

```bash
npm run check              # typecheck, lint and unit tests
npm run test:watch         # rerun unit tests as you edit
npm run test:e2e           # click through the real app in a browser (uses its own test database)
npm run db:generate        # after changing src/db/schema.ts
```

See `CLAUDE.md` for how the project is organised and the rules it follows.
