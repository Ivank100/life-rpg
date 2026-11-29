# Spec: pillars, paths and history

Status: **approved** (29 Nov 2026). XP numbers in 2.3 are placeholders; the owner will tune them later.

## 1. Pillars

Pillars are **fixed**: they change only in development, never from inside the app.
A quest feeds **the one pillar whose result it serves**.

| Pillar | Abbr. | What it's about | Example quests |
|---|---|---|---|
| Body | STR | Physical challenges | Run 5 km, 20 push-ups |
| Mind | INT | Intellectual work that activates the brain: learning, books, study | Read 30 pages, finish a course module |
| Wealth | GLD | Money and career | Save 10% of this month's pay |
| Social | CHA | Relationships and connections | Call a family member, meet a friend |
| Spirit | WIS | Inner life: calm, rest, reflection, handling stress | Meditate for 10 minutes, journal |
| Adventure | ADV | New experiences, and going or doing something outside | Visit a town you've never been to, a day hike |
| Creative | ART | Making things and practising a creative skill: guitar, drawing… | Practise guitar for 30 minutes |

Changes from the current app (abbreviations are a suggestion, easy to change):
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

## Not in this round

Placement evaluation when starting a path, the character-creation questionnaire, real path content, flexible schedules, the coin shop, the AI quest giver.
