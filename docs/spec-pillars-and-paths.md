# Spec: pillars, paths and history

Status: **approved** (29 Nov 2026). XP numbers in 2.3 are placeholders; the owner will tune them later.

## 1. Pillars

Pillars are **fixed**: they change only in development, never from inside the app.
A quest feeds **the one pillar whose result it serves**.

| Pillar | Abbr. | What it's about | Example quests |
|---|---|---|---|
| Body | STR | What your body can do: strength, calisthenics skills, flexibility | A pull-up with +20 kg, hold a tuck front lever |
| Health | CON | How you look after your body: sleep, food, sugar, steps, check-ups | Sleep 7+ hours, no sugary drinks for a week |
| Mind | INT | Intellectual work that activates the brain: learning, books, study | Read 30 pages, finish a course module |
| Wealth | GLD | Money and career | Save 10% of this month's pay |
| Social | CHA | Relationships and connections | Call a family member, meet a friend |
| Spirit | WIS | Inner life: calm, reflection, handling stress | Meditate for 10 minutes, journal |
| Adventure | ADV | New experiences, and going or doing something outside | Visit a town you've never been to, a day hike |
| Creative | ART | Making things and practising a creative skill: guitar, drawing… | Practise guitar for 30 minutes |

**Amended 30 Nov 2026: Health is the eighth pillar.** Body keeps training (what the body can do); Health takes the habits that look after it (sleep, food, sugar, steps), so the "Sleep 7+ hours" quest moves from Body to Health. Spirit no longer lists rest. The chart becomes eight-sided, and a migration (with a backup first) moves existing quests. Classes are in `docs/spec-classes.md`.

Changes made on 29 Nov (abbreviations are a suggestion, easy to change):
- **Bonds is renamed Social.**
- **Discipline is replaced by Spirit**; discipline shows up as streaks across every pillar instead.
- **Creative is new**; guitar at home no longer raises Adventure.
- Existing quests and history move with the renames (Bonds → Social, Discipline → Spirit). The migration backs up the save first.
- The attribute chart becomes seven-sided.

## 2. Paths

A path is a fixed, ordered list of steps inside one pillar, e.g. *Body: "From 1 km to the marathon"*: run 1 km, 3 km, 5 km, 10 km, 21 km, 42 km.

### 2.1 Rules
- Every step is **one quest you tick once**. No counters or repeats; steps get harder as the path goes on.
- Steps unlock **in order**: only the current step can be ticked.
- A path **ends when all its steps are done**, and finishing pays XP.
- **Any number of paths can run at once**, including several in the same pillar.
- Path quests appear **on their pillar's page** (not on the Today page).
- **Abandoning** a path removes all XP that came from that path (which can drop the pillar a level) and resets its progress to 0%. It can be started again later from step 1. Forfeited steps stay in history, crossed out and marked "forfeited".
- Paths come from a **starter library written in development**: mock paths for now, real ones designed with the owner later.

### 2.2 Starting a path
For now every path **starts at step 1**. (Later, some paths may evaluate where you already are and let you start further in, but not in pillars that are hard to measure, like Social. To be designed separately.)

### 2.3 XP (proposal)
The further you get in a path, the more each step pays. A path's difficulty or length doesn't change the rate.
- Step *k* pays **25 × k XP**: 25, 50, 75, 100, …
- Finishing the path pays a **flat 100 XP** bonus, the same for every path.
- The catch-up bonus (×1.5 for attributes 2+ levels behind your best) applies to path steps like any other quest.

Example: the six-step marathon path pays 25 + 50 + 75 + 100 + 125 + 150 = 525 XP, plus 100 for finishing.

### 2.4 Designing the real paths (agreed 30 Nov 2026, in progress)
- **Length varies by path.** Some take weeks, others months or years, but every path has a last step and ends.
- **Series, where it fits.** Some paths form a series: finishing one unlocks the next (e.g. "First 5 km" → "10 km"). Others stand alone. Decided per path. *Not built yet: paths need a "requires" link.*
- **Step kinds can mix.** One-off moments ("Run 5 km without stopping") and over-time steps ("Meditate every day for a week") are both a single tick.
- **Process:** one pillar at a time, starting with Body. Claude drafts 2–3 paths from the owner's answers, the owner edits them, and the agreed paths are written into `docs/path-library.md` before anything is built.
- **A path is one thing that grows**: more weight, a longer hold, a longer streak, a bigger count, the next section of a book. Not a checklist of different one-off activities ("cook together, then a date somewhere new"): once each is done it's over, and nothing builds.
- **Steps follow a natural order.** Don't mix effort you control (applications sent) with outcomes you don't (interviews, offers) in one path: they don't happen in a fixed order. Split them into paths that each have their own order and run side by side.
- **Day one:** every path still starts at step 1. If you can already do some steps, you tick through them on your first day and get their XP; this stands in for a placement test.

### 2.5 Path kinds (agreed 30 Nov 2026)
Every path is one of four kinds.

| Kind | Examples | How you use it | Milestones |
|---|---|---|---|
| **Steps** | calisthenics, Thai, the Bible, Water | Tick each step when you've done it | Ticked by you |
| **Count** | Bookworm, Good company, Out of your shell | **Log** each one (a book gets its title) | Tick themselves when the total reaches them (1, 5, 10…) |
| **Do-streak** | Date night (weekly), Wind-down (nightly) | **Log** each time you do it | Tick themselves as the unbroken run reaches them |
| **Abstain-streak** | Sugar-free drinks, Sugar-free food | Nothing to log; press **"I slipped"** if you break it | Tick themselves as the days since the start or last slip pass |

**Remembering when you last did it.** Count and do-streak paths show the run and how long ago the last one was: *"4 weeks in a row, last date: 2 days ago"*. When you skip, that line keeps growing (*"last date: 3 weeks ago"*) and gets more urgent the longer it goes. Abstain-streaks show the day count (*"day 23"*).

**Periods.** A weekly do-streak needs one log in each calendar week (Monday to Sunday, in the hero's time zone); a nightly or daily one needs one each day.

**Logging late.** You can log something up to **2 days** after the day it happened (you had the date but forgot to tap). A period only counts as missed once that window has closed.

**Slips.** A slip happens **automatically** when a do-streak period is missed, or when you press "I slipped" on an abstain-streak.
- A slip sends the path **back to step 1**: every milestone resets, and **all the XP this run of the path has given drops to 15%**. So 85% is lost, and the pillar can drop a level. The path stays active, and the run starts again.
- Each slip only touches XP earned since the last reset. The 15% kept from an earlier slip stays.
- Reset milestones stay in history, marked as broken, with the 15% they kept.
- Streaks can run for years. Once the last milestone is reached the path is finished, and nothing after that breaks it.

Steps and count paths have no slip: what you've done stays done. Abandoning any path still removes 100% of its XP.

**Steps you've already done (2 Dec 2026):** when you start a path, you can tick the steps you've already passed (e.g. a 1941 chess rating ticks every rung up to 1900), and they **give their full XP**, so a pillar starts at your real level. The app trusts the player: it's built for the owner, and would be refined before any public release.

**Build order (2 Dec 2026):** every do-streak path is parked (see the end of `docs/path-library.md`), so steps, count and abstain-streak come first. Do-streaks and their slip rule come back once the solid paths are in use; the slip rule may be softened then.

*Not built yet:* path kinds, the log (with an optional title), the run and "last done" view, automatic milestones and slips, and partial forfeits in the XP sums.

## 3. Pillar pages

Each pillar gets its own page (`/pillars/body`, …), reached by clicking the pillar anywhere it appears.
- The pillar's name, icon, level, XP bar and what it's about.
- **Active paths**: each with its steps (done, current, locked), progress, the current step's tick box, and *Abandon path* (asks first and says how much XP would be lost).
- **Available paths** from the library: name, number of steps, total XP, *Start path*.
- **Finished paths**, with the date.
- Recent deeds in this pillar.

## 4. History page

`/history`: every completion ever, newest first, paged. Each entry shows the date, the quest, XP, and where it came from: *your quest* or *path name, step n*. Level-ups are marked; forfeited steps are crossed out. Filter by pillar and by path.

## 5. Navigation

The journal gets chapters: **Today** (the current two-page spread), **one chapter per pillar**, and **History**.
Desktop: ribbon tabs along the book's edge. Phone: a bar at the bottom with Today, Pillars and History.

## 6. Book log (agreed 30 Nov 2026)

The Bookworm path is a count path whose log entries carry a book title, so its log is the book log: the list of books you've finished, each with its date, and the running total. Its milestones (1, 5, 10, 25…) tick themselves.

## Not in this round

Placement evaluation when starting a path, the character-creation questionnaire, real path content, flexible schedules, the coin shop, the AI quest giver.
