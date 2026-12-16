# Spec: hero classes

## Now: four stats (16 Dec 2026)

What the app uses (`classFor` in `src/lib/game/skills.ts`). The eight-pillar design below is on hold with the pillars.

A stat is **high** when it's within 2 levels of the best one. The high stats give the class. Below hero level 5 everyone is a **Peasant**.

| High stats | Class | Why |
|---|---|---|
| Strength | Warrior | Pure power |
| Vitality | Scout | Runs and swims far |
| Intellect | Scholar | Chess, languages, maps of the world |
| Wits | Ranger | Finds the way and patches wounds |
| Strength, Vitality | Gladiator | A body trained for everything |
| Strength, Intellect | Battlemage | Power and learning |
| Strength, Wits | Monster Hunter | Tracks it down, then beats it |
| Vitality, Intellect | Monk | Trained body, studied mind |
| Vitality, Wits | Rogue | Fast and sharp |
| Intellect, Wits | Alchemist | Book knowledge put to practical use |
| All but Wits | Knight | Strong, tireless and educated, but not cunning |
| All but Intellect | Barbarian | Strong, tireless, at home in the wild; no books |
| All but Vitality | Warlord | Wins by force and planning; others do the running |
| All but Strength | Spymaster | Languages, maps, quick feet, sharp eyes; avoids the fight |
| All four | Paladin | Balanced |

Status: **approved** (30 Nov 2026). Names can still change; rank thresholds get tuned with XP.

The hero's class comes from the shape of their build: which pillars lead, not just the single best one.
There are eight pillars: Body (STR), Health (CON), Mind (INT), Wealth (GLD), Social (CHA), Spirit (WIS), Adventure (ADV), Creative (ART).

## 1. Rules

1. **Rank the pillars** by level. When levels tie, the pillar with more XP ranks higher.
2. **The lead group** is every pillar within 1 level of your best pillar.
   - 1 pillar in the lead group → its **pure class** (e.g. only STR is high → Warrior).
   - 2 pillars → their **pair class** (STR + CHA → Warlord).
   - 3 or more → the **trio class** of the top three (STR + CHA + INT → Commander).
3. **Special classes**
   - **Wanderer**: no pillar has reached level 3 yet.
   - **Paragon**: all eight pillars are within 1 level of each other and every one is level 5 or higher. Rare on purpose.

Examples (levels): STR 10, CHA 8 → Warrior. STR 10, CHA 9, INT 7 → Warlord. STR 10, CHA 9, INT 9 → Commander.

## 2. Pure classes (8)

| Pillar | Class |
|---|---|
| STR | Warrior |
| CON | Ascetic |
| INT | Scholar |
| GLD | Merchant |
| CHA | Envoy |
| WIS | Monk |
| ADV | Ranger |
| ART | Bard |

## 3. Pair classes (28)

| | CON | INT | GLD | CHA | WIS | ADV | ART |
|---|---|---|---|---|---|---|---|
| **STR** | Champion | Battlemage | Mercenary | Warlord | Templar | Barbarian | Skald |
| **CON** | | Apothecary | Quartermaster | Cleric | Druid | Nomad | Dancer |
| **INT** | | | Alchemist | Spymaster | Sage | Cartographer | Artificer |
| **GLD** | | | | Noble | Steward | Treasure Hunter | Guildmaster |
| **CHA** | | | | | Oracle | Swashbuckler | Troubadour |
| **WIS** | | | | | | Pilgrim | Mystic |
| **ADV** | | | | | | | Chronicler |

## 4. Trio classes (56)

| Pillars | Class | Why |
|---|---|---|
| STR CON INT | Spellsword | Fit, strong, and studied |
| STR CON GLD | Prizefighter | A healthy fighter who gets paid |
| STR CON CHA | Knight | Strong, hale and courteous |
| STR CON WIS | Warrior Monk | Disciplined body and mind |
| STR CON ADV | Huntsman | Strong and at home outdoors |
| STR CON ART | Bladedancer | Strength and grace |
| STR INT GLD | Bounty Hunter | A clever sword for hire |
| STR INT CHA | Commander | Leads with brains and brawn |
| STR INT WIS | Inquisitor | A templar who thinks hard |
| STR INT ADV | Delver | Goes into dark places and works them out |
| STR INT ART | Blademaster | Swordplay as a studied art |
| STR GLD CHA | Conqueror | Force, gold and followers |
| STR GLD WIS | Thane | A warrior lord who rules well |
| STR GLD ADV | Corsair | Strength, plunder and the open sea |
| STR GLD ART | Blacksmith | Strong arms, a craft, a trade |
| STR CHA WIS | Paladin | The classic holy knight |
| STR CHA ADV | Knight-errant | A knight who rides out to find trouble |
| STR CHA ART | Gladiator | Strength performed for a crowd |
| STR WIS ADV | Warden | Guards the wild places |
| STR WIS ART | Sword Saint | The sword as a spiritual art |
| STR ADV ART | Duelist | Travels the land to test their blade |
| CON INT GLD | Physician | Health knowledge that pays |
| CON INT CHA | Healer | Knows the body and cares for people |
| CON INT WIS | Hermit | Lives simply, studies, reflects |
| CON INT ADV | Herbalist | Knows the plants out in the wild |
| CON INT ART | Enchanter | Knowledge shaped into craft |
| CON GLD CHA | Patrician | Well kept, well off, well connected |
| CON GLD WIS | Abbot | Runs a wealthy, disciplined house |
| CON GLD ADV | Caravaneer | Leads long trade journeys |
| CON GLD ART | Connoisseur | Lives well and knows fine things |
| CON CHA WIS | Priest | Tends body and soul for others |
| CON CHA ADV | Herald | Rides far and speaks for others |
| CON CHA ART | Acrobat | Physical performance for a crowd |
| CON WIS ADV | Shaman | Healer of the wild and the spirit |
| CON WIS ART | Dreamweaver | Calm body, calm mind, vivid work |
| CON ADV ART | Wildsinger | Healthy, outdoors, always making |
| INT GLD CHA | Vizier | The clever adviser behind the throne |
| INT GLD WIS | Magistrate | Wise judgement over money and law |
| INT GLD ADV | Prospector | Knows where the riches lie |
| INT GLD ART | Architect | Design, intellect and budget |
| INT CHA WIS | Loremaster | Teaches what they know |
| INT CHA ADV | Ambassador | Clever, charming, sent abroad |
| INT CHA ART | Playwright | Ideas, people and craft on one stage |
| INT WIS ADV | Seeker | Travels in search of answers |
| INT WIS ART | Illuminator | Monk-scholar painting the manuscripts |
| INT ADV ART | Naturalist | Explores, studies and sketches |
| GLD CHA WIS | Benefactor | Uses wealth wisely for others |
| GLD CHA ADV | Smuggler | Charm, coin and risky routes |
| GLD CHA ART | Impresario | Money and people behind the show |
| GLD WIS ADV | Voyager | Travels far, with means and purpose |
| GLD WIS ART | Curator | Keeps and chooses beautiful things |
| GLD ADV ART | Relic Hunter | Finds and prizes old treasures |
| CHA WIS ADV | Friar | Wanders and preaches among people |
| CHA WIS ART | Muse | Inspires others |
| CHA ADV ART | Minstrel | Sings from town to town |
| WIS ADV ART | Poet | Walks, reflects and writes |

## 5. Weakest-pillar title

When your lowest pillar is 2+ levels behind your best (the same pillars that get the catch-up XP bonus), the class gains a title. Ties go to the pillar with less XP. Raise the pillar and the title goes away.

| Pillar | Title |
|---|---|
| STR | the Frail |
| CON | the Sleepless |
| INT | the Unlettered |
| GLD | the Penniless |
| CHA | the Solitary |
| WIS | the Restless |
| ADV | the Homebound |
| ART | the Uninspired |

## 6. Rank

A prefix from your character level (1 + every level gained in every pillar), e.g. **"Veteran Commander the Penniless"**.

| Rank | From character level | Roughly when, at ~70 XP a day |
|---|---|---|
| Novice | 1 | the start |
| Apprentice | 15 | a couple of weeks |
| Adept | 30 | 6 weeks |
| Veteran | 50 | 4 months |
| Master | 80 | a year |
| Grandmaster | 120 | 2–3 years |
| Legend | 170 | 5 years |

The thresholds are placeholders: they get tuned together with XP. Starting levels from the questionnaire can place you above Novice on day one.

## 7. Approval

Rules, examples, titles and the rank prefix approved by the owner (30 Nov 2026). Individual names can still change.
