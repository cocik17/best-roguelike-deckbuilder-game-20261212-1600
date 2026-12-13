// One descent: hero, deck, gold, relics, potions, the three act maps and
// the run statistics shown on the victory / defeat screens. Room services
// (card rewards, shop stock, campfire, events, treasure) live here too.

import { CARDS, STARTER_DECK_IDS, cardsByRarity } from './cards-catalog.js';
import { RELICS, EVENTS, POTIONS } from './relics-and-events.js';
import { ACTS, buildActMap, makeRng } from './map-generator.js';
import { classById } from './classes-catalog.js';
import { ascensionMods, clampAscension } from './ascension.js';

export function createRun(seedText, opts = {}) {
  const seed = seedText || `EMBER-${Math.floor(Math.random() * 90000 + 10000)}`;
  const rng = makeRng(seed);
  const cls = classById(opts.classId);
  const ascension = clampAscension(opts.ascension || 0);
  const maxHp = cls.hp - ascensionMods(ascension).heroHpPenalty;
  return {
    seed,
    rng,
    classId: cls.id,
    ascension,
    screen: 'title', // title | map | combat | reward | shop | rest | event | treasure | victory | defeat | deck
    act: 1,
    floor: 0, // rooms cleared across the whole run
    hp: maxHp,
    maxHp,
    gold: cls.gold,
    deck: cls.deck.map((id) => ({ id, upgraded: false })),
    relics: [cls.relic],
    potions: ['heal'],
    phoenixUsed: false,
    maps: ACTS.map((a) => buildActMap(rng, a.act)),
    currentNodeId: null,
    combat: null,
    pending: null, // reward / shop / event payload for the open screen
    log: 'The lantern is lit. Choose a road down.',
    banner: '',
    startedAt: Date.now(),
    stats: { kills: 0, cardsPlayed: 0, goldEarned: 0, elitesSlain: 0, bossesSlain: 0, damageDealt: 0 },
  };
}

export function currentMap(run) { return run.maps[run.act - 1]; }
export function hasRelic(run, id) { return run.relics.includes(id); }

export function healHero(run, amt) {
  run.hp = Math.min(run.maxHp, run.hp + amt);
}

export function gainGold(run, amt) {
  run.gold += amt;
  run.stats.goldEarned += Math.max(0, amt);
}

export function gainRelic(run, relicId) {
  if (!relicId || hasRelic(run, relicId)) return null;
  run.relics.push(relicId);
  if (relicId === 'archivists-key') { run.maxHp += 12; healHero(run, 12); }
  return relicId;
}

export function randomUnownedRelic(run) {
  const pool = RELICS.filter((r) => !hasRelic(run, r.id));
  return pool.length ? run.rng.pick(pool).id : null;
}

export function randomPotionId(run) { return run.rng.pick(POTIONS).id; }

export function gainPotion(run) {
  if (run.potions.length >= 3) return null;
  const id = randomPotionId(run);
  run.potions.push(id);
  return id;
}

// Card rewards: rarity is weighted, elites and bosses lean rarer.
export function rollCardReward(run, tier) {
  const count = tier === 'elite' && hasRelic(run, 'glass-slipper') ? 4 : 3;
  const picks = [];
  const seen = new Set();
  let guard = 0;
  while (picks.length < count && guard++ < 60) {
    const rarity = tier === 'boss'
      ? run.rng.weighted([['rare', 55], ['uncommon', 40], ['common', 5]])
      : tier === 'elite'
        ? run.rng.weighted([['rare', 22], ['uncommon', 48], ['common', 30]])
        : run.rng.weighted([['rare', 8], ['uncommon', 37], ['common', 55]]);
    const c = run.rng.pick(cardsByRarity(rarity));
    if (seen.has(c.id)) continue;
    seen.add(c.id);
    picks.push({ id: c.id, upgraded: false });
  }
  return picks;
}

export function addCardToDeck(run, entry) { run.deck.push({ ...entry }); }

// Shop stock: four cards, one relic, one potion, one card-removal service.
export function rollShopStock(run) {
  const discount = (hasRelic(run, 'coin-purse') ? 0.8 : 1) * ascensionMods(run.ascension).priceMult;
  const price = (base) => Math.max(1, Math.round(base * discount));
  const cards = rollCardReward(run, 'elite').concat(rollCardReward(run, 'normal')).slice(0, 4)
    .map((entry) => {
      const c = CARDS.find((x) => x.id === entry.id);
      const base = c.rarity === 'rare' ? run.rng.int(140, 175) : c.rarity === 'uncommon' ? run.rng.int(68, 92) : run.rng.int(42, 60);
      return { entry, price: price(base), sold: false };
    });
  const relicId = randomUnownedRelic(run);
  return {
    cards,
    relic: relicId ? { id: relicId, price: price(run.rng.int(135, 170)), sold: false } : null,
    potion: { id: randomPotionId(run), price: price(48), sold: false },
    removalPrice: price(75),
    removalUsed: false,
  };
}

export function rollEvent(run) { return run.rng.pick(EVENTS); }

// Apply an event choice's effect fields. Card remove/upgrade choices open a
// deck-picker sub-screen, so they are reported back to the caller.
export function applyEventChoice(run, choice) {
  const fx = choice.fx || {};
  const notes = [];
  const followUps = [];
  if (fx.loseHp) { run.hp -= fx.loseHp; notes.push(`-${fx.loseHp} HP`); }
  if (fx.heal) { healHero(run, fx.heal); notes.push(`+${fx.heal} HP`); }
  if (fx.maxHp) { run.maxHp += fx.maxHp; notes.push(`+${fx.maxHp} Max HP`); }
  if (fx.gold) { gainGold(run, fx.gold); notes.push(`+${fx.gold} Gold`); }
  if (fx.gamble) {
    if (run.gold >= fx.gamble) {
      run.gold -= fx.gamble;
      if (run.rng.chance(0.5)) { gainGold(run, 95); notes.push('The moth pays out: +95 Gold!'); }
      else notes.push('The moth keeps your 40 Gold.');
    } else notes.push('You cannot cover the bet.');
  }
  if (fx.relic) {
    const id = randomUnownedRelic(run);
    if (id && gainRelic(run, id)) notes.push(`Relic gained: ${id}`);
    else { gainGold(run, 60); notes.push('No relics left — +60 Gold instead.'); }
  }
  if (fx.potion) notes.push(gainPotion(run) ? 'Potion gained.' : 'Potion belt full — nothing gained.');
  if (fx.card) {
    const pool = fx.card === 'rare' ? cardsByRarity('rare') : CARDS;
    const c = run.rng.pick(pool);
    addCardToDeck(run, { id: c.id, upgraded: false });
    notes.push(`Card added: ${c.name}`);
  }
  if (fx.upgradeCard) followUps.push('upgrade');
  if (fx.removeCard) followUps.push('remove');
  return { notes, followUps };
}

export function runScore(run) {
  const s = run.stats;
  return run.floor * 120 + s.kills * 45 + s.elitesSlain * 220 + s.bossesSlain * 600
    + run.deck.length * 12 + run.relics.length * 90 + Math.max(0, run.hp) * 4
    + (run.screen === 'victory' ? 1500 : 0) + (run.ascension || 0) * 250;
}

export function runMinutes(run) {
  return Math.max(1, Math.round((Date.now() - run.startedAt) / 60000));
}
