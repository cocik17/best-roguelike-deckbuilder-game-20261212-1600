// v3 expansion: 12 more relics (28 total) and 8 more choice events
// (16 total). Every relic below has a real hook in the combat engine or
// run state, checked by id; events reuse the plain effect fields the
// run state already applies (heal / gold / relic / card / remove / ...).

function relic(id, name, icon, text) { return { id, name, icon, text }; }

export const EXTRA_RELICS = [
  relic('frost-prism', 'Frost Prism', '🔷', 'Frost you apply is +1.'),
  relic('storm-coil', 'Storm Coil', '🧲', 'Chain damage is +3.'),
  relic('inkwell', 'Bottomless Inkwell', '🖋️', 'Ink cards draw 1 extra card.'),
  relic('glacier-heart', 'Glacier Heart', '🧊', 'Attacks deal +4 to Frozen foes.'),
  relic('tempest-bell', 'Tempest Bell', '🔔', 'Every 4th turn, draw 2 cards.'),
  relic('ward-stone', 'Ward Stone', '🪨', 'Start each fight with 10 extra Block.'),
  relic('war-drum', 'War Drum', '🥁', 'Start each fight with 2 Strength.'),
  relic('blood-ruby', 'Blood Ruby', '♦️', 'Heal 1 HP whenever you play an Attack.'),
  relic('thorn-crown', 'Thorn Crown', '👑', 'When hit, deal 4 damage back.'),
  relic('venom-sac', 'Venom Sac', '🦠', 'Poison you apply is +3.'),
  relic('pyre-oil', 'Pyre Oil', '🛢️', 'Burn you apply is +2.'),
  relic('golden-compass', 'Golden Compass', '🧭', 'Gain 50% more Gold from fights.'),
];

function event(id, title, icon, body, choices) { return { id, title, icon, body, choices }; }

export const EXTRA_EVENTS = [
  event('frozen-reading-room', 'The Frozen Reading Room', '❄️',
    'Readers sit mid-sentence, frost on their lashes. One hand still holds a card.',
    [
      { label: '🧊 Pry the card loose — gain a random card, lose 4 HP', fx: { loseHp: 4, card: 'any' } },
      { label: '🔥 Thaw the room — heal 14 HP', fx: { heal: 14 } },
      { label: '🚶 Leave them reading', fx: {} },
    ]),
  event('storm-bell-tower', 'The Storm Bell', '🔔',
    'A bell that only rings for lightning. The rope is warm.',
    [
      { label: '⚡ Ring it — lose 7 HP, gain a Relic', fx: { loseHp: 7, relic: true } },
      { label: '🪙 Melt the clapper (+55 Gold)', fx: { gold: 55 } },
      { label: '👂 Listen to the silence (+6 Max HP)', fx: { maxHp: 6, heal: 6 } },
    ]),
  event('ink-merchant', 'The Ink Merchant', '🖋️',
    '"Fresh ink, still wet with other people\'s endings. Fair prices."',
    [
      { label: '🃏 Buy a draft — gain a random Rare card, lose 5 HP', fx: { loseHp: 5, card: 'rare' } },
      { label: '✂️ Sell a page — remove a card, +30 Gold', fx: { removeCard: true, gold: 30 } },
      { label: '🚶 No deal', fx: {} },
    ]),
  event('drowned-altar', 'Drowned Altar', '🌊',
    'Offerings float in a perfect circle. The water is listening.',
    [
      { label: '💚 Drink the offering water — heal 24 HP', fx: { heal: 24 } },
      { label: '🤿 Take the offering — gain a Relic, lose 8 HP', fx: { relic: true, loseHp: 8 } },
      { label: '🧪 Bottle it — gain a Potion', fx: { potion: true } },
    ]),
  event('ash-oracle', 'The Ash Oracle', '🔮',
    'She reads the shape of burnt pages and will read yours, once.',
    [
      { label: '⬆ Let her annotate — upgrade a card', fx: { upgradeCard: true } },
      { label: '🪙 Ask about gold (+50 Gold)', fx: { gold: 50 } },
      { label: '🩸 Ask about death — lose 6 HP, gain a Relic', fx: { loseHp: 6, relic: true } },
    ]),
  event('moth-market', 'The Moth Market', '🦋',
    'A thousand moths trade candle-ends, secrets and one very shiny key.',
    [
      { label: '🎲 Bet 40 Gold — 50% to win 95', fx: { gamble: 40 } },
      { label: '🗝️ Buy the shiny key — gain a Relic, lose 5 HP', fx: { relic: true, loseHp: 5 } },
      { label: '🚶 Just browsing', fx: {} },
    ]),
  event('collapsed-stair', 'The Collapsed Stair', '🪜',
    'Half the stair is gone. Below: a glint. Above: a shortcut, maybe.',
    [
      { label: '🤿 Climb down — lose 9 HP, gain 85 Gold', fx: { loseHp: 9, gold: 85 } },
      { label: '💪 Leap the gap — lose 4 HP, upgrade a card', fx: { loseHp: 4, upgradeCard: true } },
      { label: '😴 Rest on the landing — heal 12 HP', fx: { heal: 12 } },
    ]),
  event('last-librarian', 'The Last Librarian', '👵',
    '"Shh," she says, to the fire. "Some of us are still working." She offers tea.',
    [
      { label: '🍵 Drink the tea — heal 18 HP, +5 Max HP', fx: { heal: 18, maxHp: 5 } },
      { label: '📚 Ask for a recommendation — gain a random card', fx: { card: 'any' } },
      { label: '✂️ Ask her to prune your deck — remove a card', fx: { removeCard: true } },
    ]),
];
