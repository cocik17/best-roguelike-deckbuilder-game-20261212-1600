// 16 relics with real passive effects, 8 choice events, and the potions.
// Relic effect hooks are checked by id in the combat engine and run state.

import { EXTRA_RELICS, EXTRA_EVENTS } from './relics-events-expansion.js';

function relic(id, name, icon, text) { return { id, name, icon, text }; }

const BASE_RELICS = [
  relic('brass-lantern', 'Brass Lantern', '🏮', 'Start each fight with 6 Block.'),
  relic('ember-heart', 'Ember Heart', '❤️‍🔥', 'Heal 4 HP after every fight.'),
  relic('quill-of-weights', 'Quill of Weights', '🪶', 'Your first Attack each fight deals +6.'),
  relic('gilded-bookmark', 'Gilded Bookmark', '🔖', 'Gain 25% more Gold from fights.'),
  relic('second-lens', 'Second Lens', '🔍', 'Draw 1 extra card on turn 1.'),
  relic('iron-spine', 'Iron Spine', '🦴', 'Start each fight with 1 Strength.'),
  relic('wax-seal', 'Wax Seal', '🕯️', 'Block is kept between turns (half).'),
  relic('coin-purse', 'Bottomless Purse', '👛', 'Shop prices are 20% cheaper.'),
  relic('thorned-cover', 'Thorned Cover', '🌵', 'When hit, deal 2 damage back.'),
  relic('vial-of-ink', 'Vial of Venom Ink', '🧪', 'Poison you apply is +2.'),
  relic('oil-lamp', 'Oil Lamp', '🪔', 'Burn you apply is +1.'),
  relic('archivists-key', "Archivist's Key", '🗝️', '+12 Max HP. Heal 12 now.'),
  relic('metronome', 'Metronome', '⏱️', 'Every 3rd turn, gain 1 Energy.'),
  relic('glass-slipper', 'Glass Slipper', '👠', 'Elites drop an extra card choice.'),
  relic('phoenix-feather', 'Phoenix Feather', '🐦‍🔥', 'Once per run, revive at 30% HP instead of dying.'),
  relic('crown-of-ashes', 'Crown of Ashes', '👑', '+1 Energy on turn 1 of each fight.'),
];

// 16 base + 12 expansion = 28 relics.
export const RELICS = [...BASE_RELICS, ...EXTRA_RELICS];

export function relicById(id) { return RELICS.find((r) => r.id === id); }

// Event choices carry plain effect fields the run state applies:
// heal, loseHp, gold, maxHp, relic, card, removeCard, upgradeCard, potion.
function event(id, title, icon, body, choices) { return { id, title, icon, body, choices }; }

const BASE_EVENTS = [
  event('whispering-shelf', 'The Whispering Shelf', '📚',
    'A shelf leans toward you and offers a secret, for a price in blood.',
    [
      { label: '🩸 Pay 8 HP — gain a Relic', fx: { loseHp: 8, relic: true } },
      { label: '🪙 Take the loose coins (+45 Gold)', fx: { gold: 45 } },
      { label: '🚶 Walk away', fx: {} },
    ]),
  event('flooded-shrine', 'Flooded Shrine', '⛲',
    'Clean water glows under a cracked dome. Something glints below.',
    [
      { label: '💚 Drink deep — heal 22 HP', fx: { heal: 22 } },
      { label: '🤿 Dive for the glint — lose 6 HP, gain a Relic', fx: { loseHp: 6, relic: true } },
      { label: '🧪 Bottle it — gain a Potion', fx: { potion: true } },
    ]),
  event('wandering-editor', 'The Wandering Editor', '✂️',
    '"Your deck is bloated," she says. "Let me cut a page. Free of charge."',
    [
      { label: '✂️ Remove a card from your deck', fx: { removeCard: true } },
      { label: '⬆ Upgrade a card instead', fx: { upgradeCard: true } },
      { label: '🪙 Sell her a story (+35 Gold)', fx: { gold: 35 } },
    ]),
  event('burning-index-card', 'A Burning Index Card', '🗂️',
    'One card in the index burns with a word you almost recognise.',
    [
      { label: '🔥 Read it — gain a random Rare card, lose 5 HP', fx: { loseHp: 5, card: 'rare' } },
      { label: '🧯 Smother it — heal 10 HP', fx: { heal: 10 } },
    ]),
  event('gambling-moth', 'The Gambling Moth', '🦋',
    '"Double or nothing," it squeaks, fanning coins with its wings.',
    [
      { label: '🎲 Bet 40 Gold — 50% to win 95', fx: { gamble: 40 } },
      { label: '🃏 Trade a tale — gain a random card', fx: { card: 'any' } },
      { label: '🚶 Decline politely', fx: {} },
    ]),
  event('sealed-door', 'The Sealed Door', '🚪',
    'Wax, iron, and a keyhole shaped like a flame. It hums.',
    [
      { label: '💪 Force it — lose 10 HP, gain 80 Gold', fx: { loseHp: 10, gold: 80 } },
      { label: '🗝️ Pick the lock — gain a Relic', fx: { relic: true } },
      { label: '👂 Listen, then leave (+8 Max HP from resolve)', fx: { maxHp: 8, heal: 8 } },
    ]),
  event('sleeping-golem', 'Sleeping Shelf-Golem', '🗿',
    'It snores dust. Its chest cavity is full of first editions.',
    [
      { label: '🤫 Steal quietly — gain a card + 30 Gold', fx: { card: 'any', gold: 30 } },
      { label: '😴 Nap beside it — heal 16 HP', fx: { heal: 16 } },
      { label: '🔔 Wake it for answers — upgrade a card, lose 6 HP', fx: { upgradeCard: true, loseHp: 6 } },
    ]),
  event('mirror-of-errata', 'Mirror of Errata', '🪞',
    'Your reflection is holding a better deck than you are.',
    [
      { label: '🪞 Step through — upgrade 1 card, remove 1 card', fx: { upgradeCard: true, removeCard: true } },
      { label: '💎 Take the mirror shard — gain a Relic, lose 7 HP', fx: { relic: true, loseHp: 7 } },
      { label: '🚶 It is only a mirror. Leave.', fx: {} },
    ]),
];

// 8 base + 8 expansion = 16 events.
export const EVENTS = [...BASE_EVENTS, ...EXTRA_EVENTS];

export const POTIONS = [
  { id: 'heal', name: 'Ember Tonic', icon: '🧪', text: 'Heal 16 HP.' },
  { id: 'energy', name: 'Spark Draught', icon: '⚡', text: 'Gain 2 Energy.' },
  { id: 'strength', name: 'Iron Ink', icon: '💪', text: 'Gain 2 Strength.' },
  { id: 'block', name: 'Stone Soup', icon: '🪨', text: 'Gain 14 Block.' },
  { id: 'fire', name: 'Bottled Pyre', icon: '🔥', text: 'Deal 12 damage to ALL foes.' },
];
export function potionById(id) { return POTIONS.find((p) => p.id === id); }
