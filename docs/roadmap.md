# Roadmap

Started 16 Dec 2026 from the owner's own words. For now the app is for the owner alone. This is the list for later, if it turns out good and friends like it.

## Done
- **Character creation** (16 Dec), at the very start of the game: a man or a woman, their hair, face and clothes. The hero then stands on the main screen. Everyone starts as a Peasant at level 1: no class to pick and no head start, because levels should mean something you really did.

## Next, for the owner's own game
- **Coins and gear:** levelling up and finishing things pays coins, which buy armour and clothes to dress the hero. You see the hero instead of only a level number.
- **More skills**, starting with the stats that have the fewest (Vitality and Wits, two each). None picked yet.

## Before other people use it
- **Goals everyone would want:** the skills should be the essentials anyone should level up, such as learning to swim.
- **Replace the personal ones:** Thai becomes "learn a second language". Go through every other skill with the same question. Example: First aid names Thailand's ambulance number, 1669.
- **Needed for more than one person** (Claude's notes): accounts and login, a separate save for each person, saves kept online and backed up, a privacy page, and a check that every picture's licence allows publishing.

## Where it runs: undecided
- **A website** for everyone, which can also be installed from the browser. The likely choice if moving to a phone app proves too hard.
- **An app in the stores.** Wrapping the current pages (Capacitor) keeps most of the work. React Native or Flutter means rebuilding every screen.
- To keep both open: no Next.js or Node code in `src/lib/game`, and the hero's gear as ordinary picture layers (body, armour, helmet), not drawn by code.

## Ideas, not agreed
- Boss fights: one challenge per stat that mixes its skills. Must feel different from the big last steps we already have.
- A chronicle that writes the hero's life from the dates of finished steps.
- A world map, a photo and a line with each feat, a home that fills with trophies, legends to pass, a teacher per skill.
- Some gear that can only be earned, never bought.

## On hold
- Cooking (the owner isn't sure about the cookbook idea) and quests.
- Small looks such as badges come last.
