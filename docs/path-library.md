# Path library

The real paths, designed with the owner pillar by pillar. Rules are in `docs/spec-pillars-and-paths.md` (section 2).
The ids are stored in saves once built, so they never change after release.
Path kinds are in section 2.5 of the spec: a path is a **steps** path unless it says **count**, **do-streak** or **abstain-streak**. "Requires" means the path unlocks when that one is finished.

Status: **Body, Health, Mind, Social and Spirit approved** (30 Nov 2026; on 1 Dec Outside was added to Health and Building muscle cut from Body; on 2 Dec every daily and weekly path was parked, see the end of this file), Wealth in progress, Adventure saved for last (draft below), Creative next.

## Skills first (7 Dec 2026): the new direction

The owner put the pillars on hold: **define the skills first, then group them into pillars.** The pillar sections further down are the earlier design, kept until they're sorted into skills.

- **Strength (the Body paths below) is the model and stays as is.** A skill is made of ladders. Every step is a specific feat you either land or don't, each builds on the last, and the final one (in bold) is the mastery feat. Not vague ("critical thinking") and not a plain counter ("cook 25 dishes").
- **A big library is good:** the owner picks up skills one at a time.
- **Harder steps pay more XP.** Each step is rated by how long it usually takes to get there from the step before: Easy (days) 25 · Medium (weeks) 75 · Hard (months) 250 · Epic (about a year) 800 · Legendary (years) 2,000. Mastery feats and big milestones can be bumped up. This replaces 25 × k in spec 2.3. Rated so far: Running, Swimming, Navigation, First aid, Geography, Thai, Chess, Strength (all of them). One run or swim can tick steps in both of a skill's ladders.
- **Every skill has its own level** (approved 7 Dec), on the app's existing level curve, and all XP adds up into one hero level. No catch-up bonus and no finishing bonus for skills.
- **Skills are for life outside work** and things that must be done anyway: they should excite the owner. Coding is out for this reason; video editing, Career and the rest of Wealth need the same check.
- **Feats must be things the owner would really practise** (towing a swimmer was cut for this).

### Running
Replaces the Cardio path.

**Distance** (`running-distance`), without stopping: 1. 1 km (Easy) · 2. 3 km (Medium) · 3. 5 km (Medium) · 4. 10 km (Hard) · 5. 15 km (Medium) · 6. Half marathon (Hard) · 7. 30 km (Hard) · 8. **Full marathon** (Epic)

**Speed** (`running-speed`): 1. 5 km under 30 min (Medium) · 2. 10 km under 60 min (Medium) · 3. 5 km under 25 min (Hard) · 4. 10 km under 50 min (Medium) · 5. **5 km under 20 min** (Epic)

### Swimming
**Distance** (`swimming-distance`), without stopping: 1. 25 m (Medium) · 2. 100 m (Medium) · 3. 400 m (Hard) · 4. 1 km (Medium) · 5. 2 km (Hard) · 6. **3.8 km, the Ironman swim** (Epic)

**Strokes** (`swimming-strokes`): 1. 50 m breaststroke (Medium) · 2. 50 m backstroke (Medium) · 3. 25 m butterfly (Hard) · 4. **100 m medley, all four strokes** (Hard)

### Navigation
Knowing your directions from the sun and stars, and reading a map. No "walk there using only the sun" feats: the owner knows the local area, and somewhere new the map is what says which way to go.

**Sun** (`navigation-sun`)
1. Point to east and west at sunrise or sunset (Easy)
2. Find all four directions with a stick and its shadow (Easy)
3. Tell the time from the sun, to within 30 minutes (Medium)
4. **Point to north, south, east and west with no tools, in the morning and in the afternoon, then check with a compass** (Medium)

**Map** (`navigation-map`)
1. Turn a map to match the land around you (Easy)
2. Work out a real distance using the scale (Easy)
3. Read contour lines: point out a hill, a valley and the steepest slope (Easy)
4. Work out your home's coordinates from a paper map (Easy)
5. **Given only coordinates, find the spot on a paper map and say which direction it is and how far** (Medium)

**Stars** (`navigation-stars`). In Thailand the North Star sits low, and the constellations change with the seasons.
1. Find the Big Dipper, Cassiopeia and Orion (Medium)
2. Find the North Star, and so north (Easy)
3. Find south with the Southern Cross (Medium)
4. **Work out your latitude from the height of the North Star** (Hard)

### Cooking: on hold (7 Dec), the owner is thinking it over
Latest draft, not approved: a **Cookbook tab** with a fixed list of dishes from many cuisines (the owner eats internationally). Claude picks and rates the dishes and writes the recipes; the owner cooks them in any order and ticks them off.
- **Easy:** Thai omelette on rice, fried rice, pad kra pao, spaghetti aglio e olio, chicken tacos, shakshuka, lentil dal, chicken soup
- **Medium:** carbonara, smash burger, medium-rare steak, tom yum, green curry, pad thai, butter chicken
- **Hard:** gyoza folded by hand, sushi rolls, beef rendang, pizza with dough from scratch (needs an oven)
- **Mastery (Epic):** ramen from scratch

Rejected: technique ladders (eggs, knife, wok: too deep), one ladder mixing dishes with events, "found" and "learned" states, and the owner rating recipes.

### First aid (`first-aid`)
Practised at home, from memory, with a friend. Steps 6 and 7 may cost money.
1. Know the emergency numbers (in Thailand, 1669 is the ambulance) (Easy)
2. Put a friend in the recovery position (Easy)
3. Wrap a pressure bandage that stays on (Easy)
4. Splint and sling an arm using things around the house (Easy)
5. Show the choking steps (positions only, no real thrusts) (Easy)
6. 2 minutes of CPR at the right rhythm and depth on a manikin, never on a person (Medium)
7. **Pass a certified first aid course** (Hard)

### Geography
Approved 7 Dec. 24 steps, 1,625 XP. Any order, with the bold step last. No flags branch. Countries are the 193 UN members plus Vatican City and Palestine. Practice: Seterra.

**Countries** (`geography-countries`): name every one on a blank map, no mistakes
1. Southeast Asia, 11 (Easy)
2. South America, 12 (Easy)
3. North and Central America, 10 (Easy)
4. East, South and Central Asia, 18 (Easy)
5. The Caribbean, 13 (Easy)
6. Oceania, 14 (Easy)
7. The Middle East and Caucasus, 19, including Turkey, Cyprus and Iran (Medium)
8. Europe, 44, including Russia (Medium)
9. Africa, 54 (Medium)
10. **The whole world in one sitting, 195** (Hard)

**Capitals** (`geography-capitals`): name the capital of every country
1. Southeast Asia, 11 (Easy)
2. Oceania, 14 (Easy)
3. The Americas, 35 (Medium)
4. Europe, 44 (Medium)
5. The rest of Asia, 37 (Medium)
6. Africa, 54 (Medium)
7. **Every capital in one sitting, 195** (Hard)

**The land** (`geography-land`): find each on a blank map
1. The 7 continents and 5 oceans (Easy)
2. 10 great rivers (Easy)
3. 10 mountain ranges (Easy)
4. 10 seas (Easy)
5. 5 great deserts (Easy)
6. 6 choke points (like Suez, Hormuz and Malacca), and why the world fights over them (Easy)
7. **Draw the world map from memory** (Hard)

### Thai and Chess
In (7 Dec). Their ladders are under Mind below (Survival Thai, Reading and writing Thai, Online chess, Board chess). XP approved 7 Dec:
- **Survival Thai (450):** steps 1 to 3 Easy · 4 to 6 Medium · 7 to 9 Easy · 10 Medium
- **Reading and writing Thai (2,600):** 1 and 2 Medium · 3 Easy · 4 Medium · 5 to 7 Hard · 8 and 9 Epic
- **Online chess (1,900):** 1 and 2 Easy · 3 to 6 Medium · 7 to 9 Hard · 10 Epic. At 1941 the owner starts with 1,100 XP (level 7).
- **Board chess (6,200):** 1 Easy · 2 Medium · 3 and 4 Hard · 5 and 6 Epic · 7 and 8 Legendary

### Strength XP
The 14 Body paths below, steps unchanged. Rated 7 Dec; the owner says they look alright, so tune them in use. 93 steps, 23,975 XP. One letter per step, in order: E Easy, M Medium, H Hard, P Epic, L Legendary.

| Path | Steps | XP |
|---|---|---|
| Weighted pull-ups | E MMMMM HHHHH P | 2,450 |
| Weighted dips | EE MMMMMMM HHHHHH P | 2,875 |
| One-arm pull-up | MM HH PP | 2,250 |
| Muscle-up | M H MM HH | 975 |
| Front lever | M HHH P H P | 2,675 |
| Back lever | E MM HHH | 925 |
| L-sit | E MMM H | 500 |
| V-sit and manna | P H L | 3,050 |
| Handstand | M HHH P | 1,625 |
| Handstand push-up | M H M H P | 1,450 |
| Planche | E M H P H L | 3,400 |
| Dragon flag | MMM H | 475 |
| Pistol squat | E MMM H | 500 |
| Bend, don't break | E MMMM HH | 825 |

### Not decided yet
**Stats (open, 7 Dec).** The owner wants skills to sit under stats, replacing the pillars, and is still thinking about which stats. Latest proposal, four that come from the skills themselves:
- **Strength:** the Strength paths
- **Vitality:** Running, Swimming
- **Intellect:** Chess, Thai, Geography
- **Wits:** Navigation, First aid, Cooking (on hold)

Six stats borrowed from games (Strength, Agility, Vitality, Intellect, Speech, Craft) didn't convince the owner. Next: agree the stats, then mock up the character screen. The hero's name is to be decided later. Things that aren't skills (the Bible, books, sugar-free, saving, seeing friends) could go in a Quests tab later.

Proposed from research on game skill trees (7 Dec), not agreed: two shapes, a **ladder** (each step makes the next possible) and a **board** (separate tasks grouped by difficulty, any order, like RuneScape's diaries); as many steps as a skill really has, about 15 to 35; at most about three active skills.

Suggested but not picked: repair, riding. Cut: survival (7 Dec), speech (instinct, like fighting). Fighting is out as a ladder: the owner trains Muay Thai, and progress there is instinct (reactions, feints), not something you write down. To sort into skills: video editing, an instrument. Goals and habits that aren't skills (saving, sugar-free, the Bible) need a home. Proposed, not agreed: cutting the pillars from eight to five (Spirit and Creative dropped, Social and Adventure merged).

## Body (STR)

Weighted steps are a one-rep PR: one clean rep with that much added weight. Holds count only with clean form.

### Weighted pull-ups (`body-weighted-pull-ups`)
One clean pull-up with more added weight each time.
1. +5 kg · 2. +10 kg · 3. +15 kg · 4. +20 kg · 5. +25 kg · 6. +30 kg · 7. +35 kg · 8. +40 kg · 9. +45 kg · 10. +50 kg · 11. +55 kg · 12. +60 kg

### Weighted dips (`body-weighted-dips`)
One clean dip with more added weight each time.
1. +5 kg · 2. +10 kg · 3. +15 kg · 4. +20 kg · 5. +25 kg · 6. +30 kg · 7. +35 kg · 8. +40 kg · 9. +45 kg · 10. +50 kg · 11. +55 kg · 12. +60 kg · 13. +65 kg · 14. +70 kg · 15. +75 kg · 16. +80 kg

### One-arm pull-up (`body-one-arm-pull-up`)
1. 5 archer pull-ups each side
2. 5 typewriter pull-ups
3. A 5-second one-arm negative on each side
4. 3 towel-assisted one-arm pull-ups each side
5. Your first one-arm pull-up
6. 3 one-arm pull-ups each side

### Muscle-up (`body-muscle-up`)
1. 8 chest-to-bar pull-ups
2. Your first bar muscle-up
3. 3 muscle-ups in a row
4. 5 in a row
5. 10 in a row
6. A strict muscle-up (no kip)

### Front lever (`body-front-lever`)
1. Tuck front lever, 15 s
2. Advanced tuck, 10 s
3. One leg, 10 s
4. Straddle, 8 s
5. Full front lever, 3 s
6. Full front lever, 10 s
7. 5 front lever raises

### Back lever (`body-back-lever`)
1. 3 skin-the-cats
2. Tuck back lever, 15 s
3. Advanced tuck, 10 s
4. Straddle, 8 s
5. Full back lever, 5 s
6. Full back lever, 15 s

### L-sit (`body-l-sit`)
1. Tuck sit, 20 s
2. One-leg L-sit, 15 s
3. L-sit, 10 s
4. L-sit, 20 s
5. L-sit, 30 s

### V-sit and manna (`body-v-sit-manna`), requires L-sit
1. V-sit, 5 s
2. V-sit, 10 s
3. Manna

### Handstand (`body-handstand`)
1. Chest-to-wall handstand, 60 s
2. Freestanding handstand, 5 s
3. Freestanding, 15 s
4. Freestanding, 30 s
5. Freestanding, 60 s

### Handstand push-up (`body-handstand-push-up`), requires Handstand
1. 3 sets of 8 feet-elevated pike push-ups
2. Your first wall handstand push-up
3. 5 wall handstand push-ups
4. 10 wall handstand push-ups
5. A freestanding handstand push-up

### Planche (`body-planche`)
1. Frog stand, 30 s
2. Tuck planche, 10 s
3. Advanced tuck, 10 s
4. Straddle planche, 5 s
5. Straddle planche, 10 s
6. Full planche, 3 s

### Dragon flag (`body-dragon-flag`)
1. 5 tuck dragon flag negatives
2. 5 one-leg negatives
3. 5 full negatives
4. 5 full dragon flags

### Pistol squat (`body-pistol-squat`)
1. 10 assisted pistols each leg
2. 1 free pistol each leg
3. 5 each leg
4. 10 each leg
5. 5 each leg holding +10 kg

### Bend, don't break (`body-flexibility`)
1. Fingertips on the floor, legs straight
2. Palms flat on the floor
3. Deep squat, heels down, 1 min
4. Stretch 10 minutes every day for two weeks
5. Bridge, 10 s
6. Front split on your better side
7. Front splits on both sides

## Health (CON)

### Sugar-free drinks (`health-sugar-free-drinks`), abstain-streak
No sugary drinks (Thai tea, soda, juice…) for: 1. 3 days · 2. 1 week · 3. 2 weeks · 4. 1 month · 5. 3 months · 6. 6 months · 7. 1 year · 8. 2 years · 9. 5 years · 10. 10 years

### Sugar-free food (`health-sugar-free-food`), abstain-streak
No sweets, desserts or snacks with added sugar for: 1. 3 days · 2. 1 week · 3. 2 weeks · 4. 1 month · 5. 3 months · 6. 6 months · 7. 1 year · 8. 2 years · 9. 5 years · 10. 10 years

### Cardio (`health-cardio`)
*Replaced by the Running skill (7 Dec).*
1. Run 1 km without stopping
2. Run 5 km without stopping
3. 5 km in under 30 minutes
4. 10 km
5. 5 km in under 25 minutes
6. A half marathon

### Resting heart rate (`health-resting-heart-rate`)
Measure right after waking, before getting up or having coffee: count your pulse for 60 seconds, or use a phone app or watch. A step counts when you hit the number on 3 mornings in the same week; you only measure when going for a step. Steps already reached are ticked when you start. Over 100 at rest, or dizziness with a very low one, is a reason to see a doctor, not a step.
1. Measure it on 3 mornings to find your starting point
2. Under 70 on 3 mornings in a week
3. Under 65 · 4. Under 60 · 5. Under 55 · 6. Under 50

## Mind (INT)

### Survival Thai (`mind-thai-survival`)
Starts from zero, one topic at a time (revised 2 Dec). A step is done when you can say every word in the topic from memory, with no notes, and pass its test.
1. **Greetings and manners** (hello, thank you, sorry, khrap, yes/no). Test: greet someone and thank them properly
2. **Numbers** (0 to 100, then hundreds and thousands). Test: count to 100 and say any price, like 350 baht
3. **About you** (name, where you're from, what you do, "I don't understand", "speak slowly please"). Test: introduce yourself without notes
4. **Food and ordering** (common dishes, spicy or not, no sugar, the bill). Test: order a meal and pay, all in Thai
5. **Getting around** (left, right, straight, stop here, near and far). Test: give a taxi directions to your home
6. **Time and days** (days of the week, telling the time, today, tomorrow, yesterday). Test: arrange to meet on a given day and time
7. **Weather** (hot, rain, cold, sunny, "will it rain today?"). Test: small talk about the weather
8. **Family** (mother, father, brother, partner, kids). Test: describe your family
9. **Months and dates** (the 12 months, a full date). Test: say your birthday
10. **Shopping** (how much, too expensive, a discount, colours and sizes). Test: buy something at a market and haggle

### Reading and writing Thai (`mind-thai-script`), requires Survival Thai
Revised 2 Dec: the alphabet first, then real reading.
1. Learn the 44 consonants: write them all from memory
2. Learn the vowels: write them all from memory
3. Read 20 simple words aloud
4. Learn the tone rules (consonant classes): say the tone of any simple word you read
5. Read a menu or street signs without help
6. Write a short paragraph about your day
7. Read a children's book
8. Watch an episode of a Thai series with Thai subtitles
9. Read a news article

### Bookworm (`mind-bookworm`), count
Log each book you finish, with its title: this is the book log (spec section 6). A book only counts once you've written a summary of it in your paper notebook (the app doesn't store it; it's on your honour). Books since you started the path: 1. 1 book · 2. 5 · 3. 10 · 4. 25 · 5. 50 · 6. 100 · 7. 200

### Online chess (`mind-chess-online`)
Lichess rapid rating, from your first game to 2000. A step ticks the first time your rating reaches it, even if it drops back below afterwards. Steps you've already passed are ticked when you start the path (the owner starts at 1941, so steps 1 to 9 are done on day one). Later the app could read the rating from Lichess's public API and tick steps by itself.
1. Play 10 rated games, to get a real rating
2. 1000 · 3. 1200 · 4. 1400 · 5. 1500 · 6. 1600 · 7. 1700 · 8. 1800 · 9. 1900 · 10. 2000

### Board chess (`mind-chess-board`)
Real boards, real opponents, and the chase for a title.
1. Join a chess club
2. Play your first over-the-board tournament
3. Get a FIDE rating
4. FIDE 1600
5. FIDE 1800
6. FIDE 2000
7. Candidate Master (CM): FIDE 2200
8. FIDE Master (FM): FIDE 2300

## Wealth (GLD): in progress (2 Dec)

Amounts are in US dollars to keep it universal. Steps never untick: spending savings in an emergency is what they're for, and rebuilding is stage 2 (accountability). The owner has no debt, so there's no debt path.

### Financial literacy (`wealth-literacy`)
Concepts and books, easy to hard. A concept is done when you've explained it in your own words, with a real example, in your paper notebook. A book is done when its summary is in the notebook (the Bookworm rule), and it counts for Bookworm too.
1. **Compound interest**: work out what $100 a month at 7% grows to after 30 years, and why
2. ***The Psychology of Money*** (Morgan Housel)
3. **Inflation**: why cash sitting in a bank loses value
4. ***I Will Teach You to Be Rich*** (Ramit Sethi)
5. **Index funds, diversification and fees**: why a cheap index fund beats most stock pickers
6. ***The Simple Path to Wealth*** (JL Collins)
7. **Risk, return and dollar-cost averaging**: why a set amount every month beats timing the market
8. ***The Little Book of Common Sense Investing*** (John Bogle)
9. **Taxes on investing where you live**
10. ***The Intelligent Investor*** (Benjamin Graham)

### Safety net (`wealth-safety-net`) (draft)
1. Go through last month's bank statement and work out what you spend in a month
2. Set up an automatic transfer to savings
3. $500 saved · 4. $1,000 · 5. $2,500 · 6. $5,000 · 7. $10,000

### Side hustle (`wealth-side-hustle`)
Total you've ever earned on your own, outside a job (the owner has earned about $5 from clipping, so step 1 is done on day one).
1. $1 · 2. $10 · 3. $50 · 4. $100 · 5. $500 · 6. $1,000 · 7. $5,000 · 8. $10,000

### Investor (`wealth-investor`) (draft)
Open from the start; Financial literacy is recommended first but not required.
1. Open an investment account
2. Make your first investment
3. Set up automatic monthly investing
4. $1,000 invested · 5. $5,000 · 6. $10,000 · 7. $50,000

### Career: still to design
The owner isn't working yet, so this may matter most in Wealth. Idea on the table: three side-by-side paths, *Job-ready* (CV reviewed, tests and CI in a portfolio project, LinkedIn), *The hunt* (10, 25, 50, 100 applications) and *Breaking in* (first callback, first interview, final round, offer, start the job).

## Social (CHA)

### Good company (`social-good-company`), count
Log each meet-up with friends: 1. 5 · 2. 10 · 3. 25 · 4. 50 · 5. 100

### Out of your shell (`social-strangers`), count
Log each real conversation you start with a stranger: 1. 1 · 2. 5 · 3. 10 · 4. 25 · 5. 50 · 6. 100

## Spirit (WIS)

### Through the Bible (`spirit-bible`)
Read cover to cover, starting at Genesis.
1. The first five books (Genesis to Deuteronomy)
2. The history books (Joshua to Esther)
3. The wisdom books (Job to Song of Songs)
4. The prophets: the Old Testament is done
5. The Gospels
6. Acts and the letters
7. Revelation: the whole Bible, cover to cover

### Scripture memory (`spirit-scripture-memory`), count (draft, 2 Dec)
Log each verse once you can recite it word-perfect without looking: 1. 1 verse · 2. 5 · 3. 10 · 4. 25 · 5. 50 · 6. 100

### Fasting (`spirit-fasting`) (draft, 2 Dec)
Water, tea or black coffee only.
1. A 16-hour fast
2. A 24-hour fast
3. A 36-hour fast
4. A 48-hour fast
5. A 3-day fast

### Silence (`spirit-silence`) (draft, 2 Dec)
Phone off, no talking, no media: time alone with God and your thoughts.
1. Half a day in silence
2. A full day
3. A weekend retreat in silence
4. A week-long silent retreat

## Adventure (ADV): in progress, not approved yet

Adventure is the one pillar where a checklist is the point: adventure is a collection of firsts. Proposed so far:

- **New ground** (`adventure-new-ground`), count: log each place you've never been (a neighbourhood, park, market, temple, town): 1 · 5 · 10 · 25 · 50 · 100. The casual, everyday side of Adventure.
- **"Last adventure: 5 weeks ago"** shows on the page, using the "last done" system (spec 2.5).
- **Homebound:** the hero gets the title "the Homebound" when nothing new has been logged for a set time, regardless of levels. Adventure doesn't use the level-gap title rule. A hero carries one title at a time; Homebound wins over a level-gap title because it is the quickest to fix.

Decided 1 Dec 2026:
- **The bucket list is scrapped for now** (sized items: Small, Medium, Big, Epic, ticked once). It may come back later.
- **The Outside streak goes in Health**, not Adventure (now parked with the other dailies).

Open, saved for last (after Creative): what Adventure is made of without the bucket list, and how long before Homebound (1 month was proposed).

## Parked: dailies and weeklies

What the owner wants from them (2 Dec): **accountability**, a glance at the stats that shows which part of life is lacking or has been neglected too long (staying home too much, not seeing people), without having to reflect on it. That's a different job from goal paths, which give a structured way to reach a goal and show how close you are. Note for later: the "last done" view (spec 2.5) may give that accountability without strict streaks or slips.

The owner's answer (2 Dec): neglect **should** cost XP, because it does in real life: sit at home and your social skills fade. The idea to design later is **decay (rust)**: once too long passes without activity, XP drains a little at a time until you act again, rather than one missed week wiping 85%. Owner's view on what rusts: **Body doesn't** (skills like an L-sit or a muscle-up stay for a long time). **Social and Adventure rust fastest**: a month at home shifts mental health and makes you antisocial quickly. Finished goals like the Bible never rust. Still open: how long before rust starts, and how fast it drains. All of this is stage 2; stage 1 is goal paths only.

Taken out on 2 Dec 2026 so the first version is built on solid paths only (steps, count, abstain-streak), which cost nothing day to day. The owner's worry: logging lots of things every day turns the app into a chore. Once the solid paths are in use, these come back a few at a time to see what's too much. Ideas for when they return: a cap on how many daily or weekly habits can be active at once, merging Well rested with Wind-down and Still mind with Prayer, a "never miss twice" rule, and keeping earned milestone XP on a slip.

On foot and Water are steps paths, but each step means tracking something every day for a week, so they're parked with the dailies.

**Health**

### Well rested (`health-well-rested`), do-streak, nightly
Log each night you sleep 7+ hours, for: 1. 3 nights in a row · 2. 1 week · 3. 2 weeks · 4. 1 month · 5. 3 months · 6. 6 months · 7. 1 year

### On foot (`health-on-foot`)
A steps path, like Water: the target goes up, and a missed day only restarts the current step.
1. 8,000 steps a day for a week
2. 10,000 a day for a week
3. 10,000 a day for 2 weeks
4. 10,000 a day for a month

### Water (`health-water`)
A steps path: each step is its own week, and a missed day only restarts that week. Spread it through the day rather than drinking it in one go.
1. 2 litres a day for a week
2. 2.5 litres
3. 3 litres
4. 3.5 litres
5. 4 litres
6. 4.5 litres
7. 5 litres a day for a week

### Wind-down (`health-wind-down`), do-streak, nightly
Log each night with no screens for the last 30 minutes before bed, for: 1. 3 nights · 2. 1 week · 3. 2 weeks · 4. 1 month · 5. 3 months · 6. 6 months · 7. 1 year

### Outside (`health-outside`), do-streak, daily
Log each day you spend at least 30 minutes outdoors, for: 1. 3 days · 2. 1 week · 3. 2 weeks · 4. 1 month · 5. 3 months · 6. 6 months · 7. 1 year

**Social**

### Date night (`social-date-night`), do-streak, weekly
Log each date with your partner, every week for: 1. 2 weeks · 2. 1 month · 3. 3 months · 4. 6 months · 5. 1 year · 6. 2 years

### Calling home (`social-parents`), do-streak, weekly
Log each week you talk to your parents (a call counts), for: 1. 2 weeks · 2. 1 month · 3. 3 months · 4. 6 months · 5. 1 year

### Brother's keeper (`social-brother`), do-streak, weekly
Log each week you talk to your brother (a call counts), for: 1. 2 weeks · 2. 1 month · 3. 3 months · 4. 6 months · 5. 1 year

**Spirit**

### Still mind (`spirit-meditation`), do-streak, daily
Log each day you meditate for at least 10 minutes, for: 1. 3 days · 2. 1 week · 3. 2 weeks · 4. 1 month · 5. 3 months · 6. 6 months · 7. 1 year

### Prayer (`spirit-prayer`), do-streak, daily
Log each day you pray, for: 1. 3 days · 2. 1 week · 3. 2 weeks · 4. 1 month · 5. 3 months · 6. 6 months · 7. 1 year

### Rest day (`spirit-rest-day`), do-streak, weekly
One day a week where you don't do much and wind down: chill at home, or take yourself out to the beach, the sauna or something slow. Log it each week, for: 1. 2 weeks · 2. 1 month · 3. 3 months · 4. 6 months · 5. 1 year · 6. 2 years

## Still open elsewhere

- **Creative (ART):** not started.
- **Check-ups (Health):** parked on 2 Dec until the owner has an income (tests cost money). Steps tick when the test is done, never on the results: 1. A full blood panel (hormones optional) · 2. Dentist check-up and cleaning · 3. Eye exam · 4. Skin check · 5. Full physical · 6. Go over all results with a doctor.
- **Conversational Thai:** removed for now (2 Dec). Draft to come back to, built on the CEFR A2 to B2 levels: a 5-minute conversation with no English, a phone call, sort out a real problem (pharmacy, doctor, landlord, repair), tell a story, make someone laugh, explain and defend an opinion, a 30-minute conversation that isn't small talk, pass the CU-TFL. It would require Reading and writing Thai.
- **Wealth (GLD):** Career paths still to design; Safety net, Side hustle and Investor are drafts.
