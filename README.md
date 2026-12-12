# 🏮 EMBERLEDGER — Descent of the Lantern Archivist

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/cocik17/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/cocik17/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder set in a burning library. You are the Lantern
Archivist, descending three acts of stacks, vaults and index halls to put
out **The First Flame** — building a deck as you go, reading every foe's
intent before it lands, and choosing your road room by room.

Built for the [make.fun roguelike deckbuilder bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).
New to make.fun? Join with my referral: https://make.fun/r/ydyxtegc

## What's inside

- **48 unique cards** — attacks, skills and powers in common / uncommon /
  rare, each with a stronger upgraded "+" form. Combos are real: stack
  **Vulnerable** then multi-hit, feed **Burn** and **Poison** damage over
  time, convert **Block** into damage, draw and energy engines, exhaust,
  retain and ethereal cards.
- **21 foes** — 18 enemies and elites across the acts plus **3 bosses**
  (Mother of Moths, The Flood Librarian, The First Flame). Every foe shows
  its **intent** a turn ahead: ⚔ attack (with multi-hits), 🛡 defend,
  ⬆ buff, 💧/🎯 debuff, ⚡ charge, 👥 summon, 💚 heal.
- **3 acts, branching maps** — The Sunken Stacks, The Flooded Vaults, The
  Burning Index. Each act is a web of battle / elite / event / shop /
  campfire / treasure rooms ending in a boss; your walked road stays lit.
- **16 relics** with real passive effects, **8 choice events**, a shop
  (cards, relic, potion, card removal), campfires (heal **or** upgrade),
  card rewards (choose 1 of 3), gold, and a 3-potion belt.
- **Seeded runs** — the seed is shown on screen; every seed deals a
  different map, foes and rewards. Victory and defeat screens tally
  floors, kills, elites, bosses, cards played, deck size, relics, gold,
  time and score.
- **Feel** — cards fan, lift and snap, damage numbers float, foes shake,
  intent bubbles pulse, banners announce turns and bosses, and every
  sound is a WebAudio synth blip (mute in the top bar). No network, no
  libraries, no build step.

## How to play

Open `game/index.html` in a desktop browser, or serve it locally:

```sh
node serve.ts          # then open http://127.0.0.1:8080/
```

- **Click a glowing room** on the map to enter it.
- **Click a card** to play it; if it needs a target and several foes live,
  click the foe to strike. Keys **1–9** play cards, **E** ends the turn,
  **M** toggles the map.
- Watch the **energy orb** (3 per turn), your **Block**, and each foe's
  **intent bubble** — block the big hits, race the chargers, kill
  summoners first.
- After a win, **draft 1 of 3 cards** (or skip). Elites and bosses also
  drop relics. Spend gold in shops, rest or upgrade at campfires.
- Beat the Act 3 boss to win the run. Die, and the lantern goes out —
  start a new seed and descend again.

Screenshot scenes used for the entry images live at
`?shot=cover`, `?shot=map`, `?shot=reward` and `?shot=boss`; each stages
a real run state through the same engine and renders it.

## Source layout

| File | Job |
| --- | --- |
| `game/src/cards-catalog.js` | the 48 cards, rarities, upgrades |
| `game/src/enemies-catalog.js` | 18 foes + 3 bosses, intent patterns |
| `game/src/relics-and-events.js` | 16 relics, 8 events, potions |
| `game/src/map-generator.js` | seeded RNG, branching 3-act maps |
| `game/src/combat-engine.js` | energy, piles, statuses, intent resolution |
| `game/src/run-state.js` | deck, gold, rewards, shop, events, score |
| `game/src/render-combat.js` | counters, foes, intents, hand, energy orb |
| `game/src/render-map.js` | act tabs, roads, room nodes |
| `game/src/render-screens.js` | title, reward, shop, rest, event, end screens |
| `game/src/audio-synth.js` | WebAudio sound effects |
| `game/src/main-game.js` | bootstrap, input, room flow, screenshot scenes |
| `main.ts` | hand-in: copies `game/` + `screenshots/`, writes `dossier.json` |

MIT licensed — see `LICENSE`.
