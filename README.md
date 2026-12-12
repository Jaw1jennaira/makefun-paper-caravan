# Paper Caravan

[![make.fun competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Jaw1jennaira/makefun-paper-caravan/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Jaw1jennaira/makefun-paper-caravan/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder across a cursed desert, built for [make.fun](https://make.fun).

You are a paper merchant crossing 12 floors of branching rooms: battles,
elites, campfires, merchants and mysteries, ending at the Sandstorm Djinn.
Build a deck of 28 paper wonders, read every enemy intent before it lands,
spend gold, collect relics, upgrade and thin your deck, and write the road home.

## Play

Serve the `game/` folder with any static HTTP server and open it in desktop
Chrome. No network requests, no libraries, all art and sound drawn and
synthesized in code.

- Click a card or press 1-9 to play it. Attack cards hit the TARGET enemy;
  click another enemy to retarget.
- E ends the turn, and every enemy then fulfils its shown intent.
- M shows the map, D shows your deck, H shows help.
- Energy, hand, deck and discard piles are always on screen.

## Structure

- `game/src/cards.js` card pool and upgrades
- `game/src/enemies.js` enemies and intent patterns
- `game/src/combat.js` turn engine: energy, block, burn, fragile
- `game/src/map.js` branching route of rooms ending at the boss
- `game/src/relics.js` passive treasures
- `game/src/render.js` all canvas drawing
- `game/src/main.js` run state machine and input
- `main.ts` hands the game in: copies `game/` and `screenshots/` to the
  output and writes `dossier.json`

MIT licensed.
