# Handoff log

Finished work and how it went, oldest first, moved out of `HANDOFF.md`. For looking things up (`grep`), not for reading through.
Add new finished work at the end of the progress log.

## Progress log

- 18 Dec: shop committed and pushed (`hero-journal`, commit 6d9cb88). Drawings backed up to
  `~/Documents/life-rpg-drawings-backup-2026-12-18/`.
- 18 Dec: first fix of the headwear, **drawn but not yet in the app, waiting for the owner's
  OK**. In `hero_gear.cjs` (the old version is `hero_gear_round9.cjs`):
  - Star hat (`mage`): worn low down to the brows, a soft brim drooping past the ears, the
    cone as wide as the skull, a shadow under the brim. Hair is hidden above y 70.
  - Forest hood (`ranger`) is now a green **bandana** tied at the side with a feather and
    tails; Nightblade hood (`shadow`) is a dark **head wrap** with the purple face mask.
    Both use the new `kerchief()` helper (with `COVER`, `BAND`, `tails`, `knot`) just above
    `HEAD`; neither touches the shoulders, so they mix with any chest piece.
  - Pictures for the owner: `../reports/life-rpg-mockups/headwear-2026-12-18/`
    (`before.png`, `after.png`, `after-close.png`). Preview any heads with
    `node hero_heads_preview.cjs out.png mage,ranger knight,ranger` in the gen folder
    (args: heads, chest pieces, optional SVG viewBox).
  - Once approved: run `node hero_export.cjs` in the gen folder (Playwright's browser is
    chromium_headless_shell-1228: set `CHROMIUM=~/.cache/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell`),
    rename the shop items in `STOCK` (e.g. 'Forest bandana', 'Nightblade wrap'), run
    `npm run check` and the e2e tests. Then review the other hats (plague, knight, crown,
    antlers, wolf...) for the same "pasted on" problem.

- 18 Dec, owner's verdict on that first fix: **rejected**.
  - Wizard hat still looks like a big thing balanced on the head, about to fall off, not
    worn. (Likely causes: too big, a flat brim, no sign the head goes *into* it. Try a
    smaller hat, the crown's band wrapping round and down over the temples, a slight
    tilt, hair pushed out under the band.)
  - Bandana and head wrap look like a do-rag: out of theme. Don't use cloth tied on the
    head. For the ranger the owner suggests **a leather helmet/cap**, nothing crazy.
  - They asked for **real research** of head items in World of Warcraft, Kingdom Come:
    Deliverance and other medieval fantasy games before drawing (and felt it wasn't done).

- 18 Dec, round 2 after research (Kingdom Come: padded coif, arming cap, felt hat,
  kettle hat; WoW: leather helms with cheek guards, headbands; 15th-century archers:
  boiled-leather caps, helmets held by a leather chin strap). Now in `hero_gear.cjs`,
  **waiting for the owner's OK**, pictures `round2.png` and `round2-close.png` in
  `headwear-2026-12-18/` (with the code that made them: `hats.py` applies `mage.js`,
  `ranger.js`, `shadow.js` to a fresh copy of `hero_gear_round9.cjs`):
  - Star hat: smaller; its band arches down over the temples so it wraps round the
    head, brim follows the band and droops only at the sides.
  - Ranger: a boiled-leather archer's cap, stitched panels, riveted brow band, flaps
    over the ears and a strap under the chin.
  - Shadow: a black quilted padded coif round head, ears and jaw, with the purple mask.

- 18 Dec, round 2 **approved** by the owner, with one fix: helmets must hide long hair
  (the leather cap showed it hanging behind). Ranger cap now uses `hair: 'peek'` like
  the coif; hats and crowns still show hair. Exported into the app (`heroArt.js`,
  `public/shop/head-*.webp`), saved as `hero_gear_round10.cjs`. Shop names: 'Archer’s
  leather cap' (`ranger`), 'Nightblade coif' (`shadow`), Star hat unchanged.
  `npm run check` and the shop e2e tests pass (e2e needs `CHROMIUM=`, see `CLAUDE.md`).
  Not committed yet.
- Next: look over the other hats (plague hat, plumed helm, crown, antlers, wolf's head,
  winged/horned/wyvern helms, doom crown) for the same "pasted on" look, with the owner.
- 18 Dec, the owner asked about Gemini image generation (they have a Gemini student
  plan). Advice given: consumer plans don't include API access; generated images can't
  stack into mix-and-match gear, so use Gemini for **reference/concept pictures** the
  owner pastes in, and keep drawing gear as code.

- 18 Dec: save reset at the owner's request (backup `data/backups/...-before-reset.db`).
- 18 Dec: the owner made `~/Downloads/gemini_armor.webp` with Gemini (8 chest pieces from
  a novice tunic to a dragonlord cuirass, in our ink-and-parchment style). Verdict given:
  the style matches; it can't be pasted onto the hero (flat pictures, no body, wouldn't
  line up), so use it as reference and draw the pieces in code. Missing in our shop:
  the cheap early tier (tunic, leather brigandine, chainmail).
- 18 Dec: **coins are too generous** (owner at level 11 could buy top-tier gear). Facts:
  everything finished = 43,250 XP (paths 35,150, chess online 1,900, over the board
  6,200) = hero level ~32. Level 11 = ~2,900 XP (7% of the game), level 20 = 13k (30%),
  level 25 = 22.5k (52%), level 30 = 35k (81%). Whole shop costs 26,450 at 1 coin per
  XP. A proposal to rescale coins/prices was made to the owner; see the next entry for
  their decision. Owner's rule still: no level limits on items.

- 18 Dec: the owner wants to try **Gemini (Nano Banana) for the art**, leaving Claude
  the code. Kit made in `~/Documents/gemini-kit/`: `HOW-TO.md` (prompt and rules),
  `1-base/` (plain man and woman on flat magenta #FF00FF, 1024x1024, rendered from
  `hero()` with viewBox `-20 -90 440 900`; script `kit.cjs` beside it in the scratchpad
  was not kept, it just calls `hero()` per picture), `2-style-examples/`, `3-results/`
  (empty: the owner drops Gemini's pictures here). Plan: cut each piece out by
  comparing with the base (pixels that differ, minus magenta), map it back into the
  hero's coordinates and draw it as an `<image>` layer in the slot's place. Untested:
  try one chest piece first. **Coin rescale still awaits the owner's answer** (coins =
  XP/2, prices by tier 25-150 / 300-900 / 1,500-2,500 / 3,000-4,500).

- 18 Dec: **first Gemini results** in `~/Downloads/Gemini_Generated_Image_*.jpeg`
  (2048px JPEG, 6 unique: spear, quilted jack with leather pauldrons, leather
  brigandine with skirt, blue-and-gold winged plate, blue crystal sword, dark scale
  armour with spiked pauldrons). Pixel diff against `base-man.png` (fuzz 12%): face,
  legs and background unchanged, only the item changed, so cutting out works. Note:
  for chest pieces, cut by the torso+arms region, not only changed pixels, or the
  belt/pouch left from the base leaves holes. JPEG edges need cleaning against magenta.
  Women's versions still to make (from `base-woman.png`). Next: cut one piece out and
  show it on the hero in the app, mixed with our helmets, before going further.

- 18 Dec: **Gemini test tab built** in the shop ("Gemini (test)"): the 6 pieces, free to
  try on, nothing bought. Code: `src/lib/game/geminiTest.ts` (list + `testLayer()`, an
  SVG `<image>` over the hero at x -250, y -90, 900x900; on women slimmed 0.92 / weapon
  moved 7.2), `ShopPage.tsx` (tab, `trial` state; a test piece removes our piece in its
  slot), e2e test at the end of `e2e/shop.spec.ts`. Cut-outs in `public/shop/gemini/`
  (`<id>.webp` full frame, `<id>-tile.webp` for the shelf), made with ImageMagick:
  diff with the base (threshold 9%, open 2.5, close 14 for chests / 3 for weapons) times
  "not magenta" (fuzz 22%), then copy-opacity. Known flaws: the spear carries the man's
  bare hand and wrist wrap (shows over gloves); pieces were painted on the man, so on
  women it's an approximation; long pieces sit over women's plain red skirt. Not
  committed. Waiting for the owner's verdict before moving pieces into `STOCK`.

- 18 Dec, owner: pieces "don't align, cuts in the armour", weapons "clip over the
  hands". Causes and fixes: (1) holes where Gemini's piece looked like the base: chest
  masks now have their holes flood-filled (`-fill gray50 -draw "color 0,0 floodfill"`),
  clean now. (2) Gemini raised the arm to hold the spear/sword, so they can't overlay:
  removed from the test tab. New way: `1-base/base-man-holding.png` and
  `base-woman-holding.png` (hero holding our longsword); Gemini swaps only the sword;
  the app draws the hero with the new empty weapon `grip` (closed fist, in
  `hero_gear.cjs` WEAPON, exported; saved as `hero_gear_round11.cjs`) and the cut-out
  (diff against the holding base) over it. HOW-TO and zip updated. Cut-outs must be
  run in bash, not zsh (word splitting).

- 18 Dec, **the holding-base method works**: the owner made a crystal sword from
  `base-man-holding.png` (kept as `3-results/weapon-crystal-sword-man.jpeg`); the figure
  didn't move at all. Cut out and put in the test tab as `crystal-sword`, worn with the
  `grip` hand; fits both heroes, with gloves and other chest pieces (hers is the same
  picture moved 7.2, so weapons need no woman's version). Script:
  `~/Documents/gemini-kit/cut-weapon.py` (needs numpy, pillow, scipy in a venv). It also
  removes the magenta tint from edges; the chest pieces still have that purple edge and
  could get the same step. The pommel and guard outlines in it are traced by hand for
  this sword: change them for the next weapon. Waiting for the owner's verdict.

- 18 Dec, owner: the crystal sword is **approved** ("really well made"). The chest pieces
  looked worn on top of the clothes, and gloves with flames/wings stuck out of the robe.
  Both fixed, **waiting for the owner's look**:
  - Chest pieces are now cut out whole (sleeves, belt, pouch) and drawn by `hero()` through
    a new `paint` option: no tunic under them, gloves, weapons and hair over them. Scripts in
    `~/Documents/gemini-kit/`: `blank.cjs` renders the hero without a tunic
    (`1-base/blank-man.png`), `cut-chest.py` cuts against it and writes `<id>-m.webp`,
    `<id>-f.webp` (hers: the man's picture narrowed) and shelf tiles. The earlier cut-outs
    are in `old-cutouts/`. Small flaws left: a slightly ragged hem on the dark scale, and a
    corner of bare skin at some of her sleeve ends; women's own pictures would fix hers.
  - Under the wizard robe's wide sleeves, only the part of a glove below the hem is drawn
    (`tucked` in `hero_gear.cjs`, saved as `hero_gear_round12.cjs`, exported).
  - `npm run check` and the shop e2e tests pass. Not committed.

- 18 Dec: the owner likes how it all looks; everything above is committed and pushed. They
  keep making pieces in Gemini (kit in `~/Documents/gemini-kit/`). Still open: women's
  versions of the chest pieces, moving pieces from the test tab into `STOCK` with prices,
  the coin rescale. Drawings and kit backed up to
  `~/Documents/life-rpg-drawings-backup-2026-12-18-evening/`.

- 18 Dec: the owner made a **hatchet and a club** in Gemini; he turned the hand, not the
  arm, and the owner likes that. So a weapon now picks its fist: `weapon: 'grip'`
  (straight) or `'slant'` (new, for axes: thumb across, fingers from behind), with the
  picture passed to `hero()` as `held`, drawn under the fingers. Gloves and skin follow
  the hero. Drawn in `hero_gear.cjs` (old version: `hero_gear_round12.cjs`), **not
  exported or in the app: waiting for the owner's OK**. Preview:
  `~/Documents/gemini-kit/preview-hatchet-club.png`; cut-outs in `cutouts-waiting/`, made
  by `cut-held.py` (outlines traced per weapon). When approved: export the drawing, add
  `held` to `heroArt.d.ts`, add both to `geminiTest.ts` with their grip, and widen the
  hero's view for the hatchet (its head reaches x -1, the view starts at 36).

- 18 Dec: **six Gemini weapons in the test tab**: the hatchet and club above (the club is
  now `strap-club`) plus a crossbow, rusty sword and studded club. All are passed to
  `hero()` as `held`, under our own fist; `wide` items (hatchet, crossbow) widen the hero's
  picture. Drawing exported, saved as `hero_gear_round13.cjs`; `cut-held.py` has each
  weapon's outlines. `npm run check` and the shop e2e tests pass. Not committed.
  The owner's Gemini plan only makes about 3 images at a time: no gloves from Gemini (draw
  those in code), no women's versions for now, several weapons on one sheet is worth trying.

- 18 Dec, owner: keep both clubs. **More items and more variety is better** for the shop:
  don't trim similar pieces. The weapons above are committed and pushed.

- 18 Dec: **third Gemini batch in the test tab**: riveted brigandine, padded gambeson,
  bearded axe, flanged mace and the first helmet, a kettle hat (15 pieces now). Helmets go to
  `hero()` as `topped` with `wear.head: 'painted'`: hair hidden, the hero's own face and
  beard in the opening (one opening for all so far, traced for the kettle hat).
  `cut-head.py` is new; chest pieces painted with the sword in hand are cut against
  `1-base/blank-man-holding.png` (`blank.cjs out.png holding`). Drawing saved as
  `hero_gear_round14.cjs`. `npm run check` and the shop e2e tests pass. Committed and pushed.
  Still waiting on the owner: coin rescale and prices, then moving pieces into `STOCK`.

- 18 Dec, owner said **yes to the coins and prices**: 1 coin per 2 XP, and the price tiers
  in `shop.ts`. All 15 Gemini pieces moved from the test tab (gone) into the real shelves:
  81 items. `geminiTest.ts` became `painted.ts`; `gearArt` moved to `dress.ts` and now
  takes the sex; the hero page and `/hero` draw painted pieces too. The owner had spent
  2,250 old coins, so purchases before the change count half (`paidFor`); the save itself
  was not edited. To add a painted piece: cut it out, copy it to `public/shop/gemini`,
  add it to `PAINTED` and `STOCK`, and raise the count in `shop.test.ts`.

- 18 Dec, fourth Gemini batch, straight onto the shelves (87 items): leather apron, foot
  wraps, ankle boots, riding boots, patched gloves, polished gauntlets. First painted boots
  and gloves: cut with `cut-trace.py` in `~/Documents/gemini-kit` (outlines traced by hand).
  Not committed yet, like the coin and price change.
- 18 Dec, full e2e run after the shop change: 46 of 47 pass. `quests.spec.ts:73` ("edits a
  quest in place") fails every time, and also on commit 60716f5 before this change: after
  saving, focus doesn't return to the edit button (`QuestLog.tsx:120`). Old quests page
  only (`/old`), not fixed.

- 19 Dec: the shop work above is committed (0ffd8f2), and the `quests.spec.ts:73` focus bug is fixed (02b1ac2).
  Both pushed.
- 19 Dec, fifth Gemini batch, on the shelves (90 items), committed and pushed:
  Ragged hood (25), Pilgrim's habit (50), Shepherd's crook (25). Cut with `cut-outline.py` in
  `~/Documents/gemini-kit`. The hood uses a new head, `hooded` (`hood: true` in `painted.ts`), showing the
  hero's own hair and neck; its cape lies over any chest piece. Positions on the head: the drawing moves the head
  down about 18 units, painted pictures aren't moved, so convert before mixing them. Drawing saved as
  `hero_gear_round16.cjs`. Pictures: `../reports/life-rpg-mockups/pilgrim-2026-12-19/`.
- 19 Dec, owner: the crook's top went behind the shoulder though he holds it in front. Fixed in `hero()`: a tall
  painted weapon (`grip: 'staff'` in `painted.ts`) has the part above the hand drawn again last, over everything (`hero_gear_round17.cjs`).
- 19 Dec, headwear: crown, antlers, plague hat, wolf's head, plumed, horned, wyvern and winged helms and doom
  crown redrawn so the head goes into them. **Mockup only, waiting for the owner's OK**: pictures in
  `../reports/life-rpg-mockups/headwear-2026-12-19/` (`close-1.png`, `close-2.png`), drawing in
  `hero_gear_heads_draft.cjs`. When approved: run `apply.py` there to rebuild the draft from the current
  `hero_gear.cjs`, copy it over, export drawing and pictures, run the tests.
- 19 Dec, review of the shop found three small things, not fixed: painted gloves close beside the great axe's
  leaning shaft (`weapon-wolf`); after undoing XP that was already spent, "You need N more coins" leaves out the
  coins still owed; an old purchase with an odd price can lose one coin to rounding.

- 20 Dec, owner: the great axe, sceptre and glaive also went behind the shoulder. All eight long drawn weapons (those
  with `back` in `WEAPON`; also the trident, storm spear, scythe and both bows) now stand in front, like the crook, and the great
  axe moved 9 units into the hand, which also fixed painted gloves on it (`hero_gear_round18.cjs`).
- 20 Dec, owner: both bows were held the wrong way round. They now curve away from him with the string on his side
  (`bow: true` in `WEAPON`; `hero_gear_round19.cjs`).
- 20 Dec: sixth Gemini batch, two crossbows: Steel arbalest (850) and Dragonhead crossbow (2,400). Cut with
  `cut-crossbow.py` in `~/Documents/gemini-kit`; the shop sells 92 items.

## The owner's feedback on headwear (18 Dec)

Their words, summarised:
1. **Hats don't sit on the head.** The wizard hat ("Star hat", id `mage`) worst of all:
   it looks like a PNG pasted on top of the head. A real hat has a crown that the head
   goes *into*: the brim should wrap round the skull, the head should hide part of the
   inside of the hat, the hat should cast a shadow on the forehead/hair, and its size
   must match the skull. Check every hat and helmet for the same problem.
2. **Hoods look wrong** (`ranger` "Forest hood", `shadow` "Nightblade hood", and any other
   hood): they overlap the chest pieces, so they can't be mixed and matched with body
   armour, and they also look pasted on over the head, shoulders and chest. The owner
   wants to **scrap the big hoods** and replace them with headwear that sits only on the
   head: bandanas, headbands, coifs, caps, circlets and the like. Inspiration: World of
   Warcraft head pieces, Kingdom Come: Deliverance, other medieval fantasy games (e.g.
   The Witcher, Elder Scrolls, Dragon Age). Take inspiration only; draw our own, no
   copies of a game's actual items.
3. The shop rules still apply: any piece must look good on a man and a woman, mixed with
   any chest piece; single pieces; at most six sets.

How to go about it: draw the new head pieces and the fixed hats in `hero_gear.cjs`,
export pictures of the hero wearing each one (man and woman, with two or three
different chest pieces) and **show them to the owner before** touching the shop. Hood
ids `ranger` and `shadow` are in saves: replacing what they look like under the same id
is the simplest way (ask the owner), since the names in `STOCK` can change freely.

## State of the code

- Branch `hero-journal`. Last commit: "Character creation, and the hero on the main screen".
- **The shop (built 16 Dec) is NOT committed yet.** Uncommitted: `src/app/shop/`,
  `src/components/shop/`, `src/lib/game/shop.ts` (+test), `src/db/shopStore.ts` (+test),
  `src/server/actions/shop.ts`, `e2e/shop.spec.ts`, `public/shop/`, migration
  `drizzle/0006_shiny_the_enforcers.sql` (new `owned_items` table), and changes to the
  hero art (`src/lib/heroArt.js`), hero pages and `CLAUDE.md`. The shop e2e test has not
  been run since. Suggested next step for this: run `npm run test:e2e`, then ask the owner
  whether to commit.
