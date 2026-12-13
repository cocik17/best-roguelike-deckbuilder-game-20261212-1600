# 🏮 EMBERLEDGER — Descent of the Lantern Archivist

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/cocik17/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/cocik17/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder set in a burning library. Pick one of **3 classes**
(Lantern Archivist, Frost Scribe, Storm Binder), set your **Ascension 0–10**
difficulty, and descend three acts of stacks, vaults and index halls to put
out **The First Flame** — building a deck as you go, reading every foe's
intent before it lands, and choosing your road room by room.

Built for the [make.fun roguelike deckbuilder bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).
New to make.fun? Join with my referral: https://make.fun/r/ydyxtegc

## What's inside

- **86 unique cards** — attacks, skills and powers in common / uncommon /
  rare, each with a stronger upgraded "+" form. Combos are real: **Frost**
  freezes a foe's shown intent for a turn, **Ink** draws (every 3rd Ink card
  refunds 1 Energy and draws 1), **Chain** arcs damage to other foes — plus
  Vulnerable multi-hits, Burn/Poison over time, Block-to-damage, exhaust,
  retain and ethereal cards.
- **33 foes** — 30 enemies and elites (two elites per act) plus **3 bosses**
  (Mother of Moths, The Flood Librarian, The First Flame). Every foe shows
  its **intent** a turn ahead: ⚔ attack (with multi-hits), 🛡 defend,
  ⬆ buff, 💧/🎯 debuff, ⚡ charge, 👥 summon, 💚 heal.
- **3 acts, branching maps** — The Sunken Stacks (green ink dark), The
  Flooded Vaults (teal flood), The Burning Index (ember red), each with its
  own palette and backdrop. Each act is a web of battle / elite / event /
  shop / campfire / treasure rooms ending in a boss; your road stays lit.
- **3 classes** with different starting decks, HP, relics and passives
  (Kindled block, Deep Frost +1 Frost, Tempest +3 Chain), and an
  **Ascension 0–10** ladder whose rungs really raise foe HP/damage, elite and
  boss stats, shop prices and cut starting Max HP.
- **28 relics** with real passive effects, **16 choice events**, a shop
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
`?shot=cover`, `?shot=map`, `?shot=classes` and `?shot=boss`; each stages
a real run state through the same engine and renders it.

## Source layout

| File | Job |
| --- | --- |
| `game/src/cards-catalog.js` + `cards-expansion.js` | 86 cards, rarities, upgrades |
| `game/src/enemies-catalog.js` + `foes-expansion.js` | 30 foes + 3 bosses, intent patterns |
| `game/src/relics-and-events.js` + `relics-events-expansion.js` | 28 relics, 16 events, potions |
| `game/src/classes-catalog.js` | 3 classes, starting decks, passives |
| `game/src/ascension.js` | Ascension 0–10 ladder and modifiers |
| `game/src/render-classes.js` | class + ascension select screen |
| `game/styles/act-themes.css` | per-act palettes, staging, class screen |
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
