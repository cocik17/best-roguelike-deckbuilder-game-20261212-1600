// EMBERLEDGER bootstrap: owns the run, routes clicks and keys to the
// engine, moves between rooms (map -> combat / shop / rest / event /
// treasure -> reward -> map), and stages the four screenshot scenes.

import { CARDS, resolveCard } from './cards-catalog.js';
import {
  addCardToDeck, applyEventChoice, createRun, currentMap, gainGold, gainPotion,
  gainRelic, hasRelic, healHero, randomUnownedRelic, rollCardReward, rollEvent, rollShopStock,
} from './run-state.js';
import {
  cardNeedsTarget, collectCombatSpoils, combatWon, endPlayerTurn, playCard,
  startCombat, usePotion,
} from './combat-engine.js';
import { availableNodeIds, nodeById } from './map-generator.js';
import { renderCombat } from './render-combat.js';
import { renderMap } from './render-map.js';
import {
  renderDeck, renderEndScreen, renderEvent, renderRest, renderReward,
  renderShop, renderTitle, renderTreasure,
} from './render-screens.js';
import { sfx, toggleMute } from './audio-synth.js';
import { renderClassSelect } from './render-classes.js';
import { clampAscension } from './ascension.js';
import { ENEMIES, BOSSES } from './enemies-catalog.js';
import { RELICS, EVENTS } from './relics-and-events.js';
import { CLASSES } from './classes-catalog.js';

let run = createRun(new URLSearchParams(location.search).get('seed') || undefined);
let deckReturnScreen = 'map';
let deckMode = 'view';
let pickerQueue = []; // pending 'upgrade' / 'remove' picks from events
let pickerAfter = null;

const stage = document.getElementById('stage');

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);

function render() {
  fitStage();
  stage.dataset.act = String(run.act);
  stage.dataset.screen = run.screen;
  let html;
  switch (run.screen) {
    case 'title': html = renderClassSelect(run); break;
    case 'map': html = renderMap(run); break;
    case 'mapview': html = renderMap(run, true); break;
    case 'combat': html = renderCombat(run); break;
    case 'reward': html = renderReward(run); break;
    case 'shop': html = renderShop(run); break;
    case 'rest': html = renderRest(run); break;
    case 'event': html = renderEvent(run); break;
    case 'treasure': html = renderTreasure(run); break;
    case 'deck': html = renderDeck(run, deckMode); break;
    case 'victory': html = renderEndScreen(run, true); break;
    case 'defeat': html = renderEndScreen(run, false); break;
    default: html = renderClassSelect(run);
  }
  stage.innerHTML = html;
  if (run.combat && run.combat.floaters.length) {
    const seen = run.combat.floaters;
    setTimeout(() => { if (run.combat) { run.combat.floaters = run.combat.floaters.filter((f) => !seen.includes(f)); } }, 1550);
  }
}

// ---------- room flow ----------

function enterRoom(nodeId) {
  const map = currentMap(run);
  const node = nodeById(map, nodeId);
  if (!node || !availableNodeIds(map, run.currentNodeId).includes(nodeId)) return;
  node.visited = true;
  run.currentNodeId = nodeId;
  run.floor += 1;
  run.banner = '';
  sfx.click();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node.type);
    run.screen = 'combat';
    run.log = node.type === 'boss' ? 'The boss reads your name aloud. Fight!'
      : node.type === 'elite' ? 'An elite blocks the shelf. A relic glints behind it.'
        : 'Foes among the stacks! Read their intents, then play cards.';
    if (node.type === 'boss') { run.banner = `👑 ACT ${run.act} BOSS 👑`; sfx.boss(); }
    if (node.type === 'elite') run.banner = '💀 ELITE 💀';
  } else if (node.type === 'shop') {
    run.pending = { shop: rollShopStock(run) };
    run.screen = 'shop';
  } else if (node.type === 'rest') {
    run.screen = 'rest';
  } else if (node.type === 'event') {
    run.pending = { event: rollEvent(run) };
    run.screen = 'event';
  } else if (node.type === 'treasure') {
    const gold = run.rng.int(35, 65);
    gainGold(run, gold);
    const relicId = randomUnownedRelic(run);
    if (relicId) gainRelic(run, relicId);
    const potionId = relicId ? null : gainPotion(run);
    run.pending = { gold, relicId, potionId };
    run.screen = 'treasure';
    sfx.gold();
  }
  render();
}

function afterRoomCleared() {
  run.pending = null;
  run.combat = null;
  run.banner = '';
  run.screen = 'map';
  run.log = 'Choose the next room.';
  render();
}

function checkCombatEnd() {
  if (run.screen !== 'combat' || !run.combat) return false;
  if (run.hp <= 0) {
    if (hasRelic(run, 'phoenix-feather') && !run.phoenixUsed) {
      run.phoenixUsed = true;
      run.hp = Math.round(run.maxHp * 0.3);
      run.log = '🪶 The Phoenix Feather burns — you rise at 30% HP!';
      run.banner = '🪶 PHOENIX FEATHER!';
      sfx.heal();
      render();
      return true;
    }
    run.hp = 0;
    run.screen = 'defeat';
    sfx.lose();
    render();
    return true;
  }
  if (combatWon(run)) {
    const roomType = run.combat.roomType;
    const gold = collectCombatSpoils(run);
    sfx.win();
    if (roomType === 'boss' && run.act === 3) {
      run.screen = 'victory';
      run.combat = null;
      render();
      return true;
    }
    const relicId = (roomType === 'elite' || roomType === 'boss') ? randomUnownedRelic(run) : null;
    if (relicId) gainRelic(run, relicId);
    const potionId = run.rng.chance(0.35) ? gainPotion(run) : null;
    run.pending = { gold, relicId, potionId, cards: rollCardReward(run, roomType), roomType };
    run.screen = 'reward';
    run.banner = '';
    render();
    return true;
  }
  return false;
}

function finishReward() {
  const wasBoss = run.pending && run.pending.roomType === 'boss';
  run.pending = null;
  run.combat = null;
  if (wasBoss && run.act < 3) {
    run.act += 1;
    run.currentNodeId = null;
    healHero(run, Math.round(run.maxHp * 0.25));
    run.log = `You descend to Act ${run.act}. The air changes. (+25% HP)`;
  }
  run.screen = 'map';
  render();
}

// ---------- card play ----------

function tryPlayCard(handIndex) {
  const c = run.combat;
  if (!c || run.screen !== 'combat') return;
  const entry = c.hand[handIndex];
  if (!entry) return;
  const card = resolveCard(entry);
  if (card.cost > c.energy) { run.log = `Not enough energy for ${card.name} (needs ${card.cost}).`; render(); return; }
  const living = c.foes.filter((f) => !f.dead);
  if (cardNeedsTarget(card) && living.length > 1 && c.selectedHandIndex !== handIndex) {
    c.selectedHandIndex = handIndex;
    c.aimedFoeId = living[0].id;
    run.log = `${card.name} — click a foe to strike it.`;
    sfx.click();
    render();
    return;
  }
  const target = living[0];
  if (playCard(run, handIndex, target)) {
    sfx.cardPlay();
    if (card.type === 'attack') sfx.hit();
    if (!checkCombatEnd()) render();
  }
}

function targetFoe(foeIndex) {
  const c = run.combat;
  if (!c || c.selectedHandIndex < 0) return;
  const foe = c.foes[foeIndex];
  const entry = c.hand[c.selectedHandIndex];
  if (!foe || foe.dead || !entry) return;
  const card = resolveCard(entry);
  if (playCard(run, c.selectedHandIndex, foe)) {
    sfx.cardPlay();
    if (card.type === 'attack') sfx.hit();
    if (!checkCombatEnd()) render();
  }
}

function doEndTurn() {
  if (run.screen !== 'combat' || !run.combat) return;
  const hpBefore = run.hp;
  endPlayerTurn(run);
  sfx.turn();
  if (run.hp < hpBefore) sfx.hurt();
  if (!checkCombatEnd()) render();
}

// ---------- deck picker (remove / upgrade) ----------

function openDeckPicker(mode, after) {
  deckMode = mode;
  pickerAfter = after;
  deckReturnScreen = run.screen;
  run.screen = 'deck';
  render();
}

function pickDeckCard(deckIndex) {
  const entry = run.deck[deckIndex];
  if (!entry) return;
  if (deckMode === 'remove') {
    run.deck.splice(deckIndex, 1);
    run.log = `Removed ${resolveCard(entry).name} from your deck.`;
  } else if (deckMode === 'upgrade') {
    entry.upgraded = true;
    run.log = `Upgraded to ${resolveCard(entry).name}!`;
  }
  sfx.heal();
  deckMode = 'view';
  const next = pickerQueue.shift();
  if (next) { openDeckPicker(next, pickerAfter); return; }
  const after = pickerAfter;
  pickerAfter = null;
  if (after) after();
  else { run.screen = deckReturnScreen === 'deck' ? 'map' : deckReturnScreen; render(); }
}

// ---------- actions ----------

const actions = {
  'start-run': () => { run.screen = 'map'; run.log = 'Choose your first room.'; sfx.click(); render(); },
  'pick-class': (el) => {
    run = createRun(run.seed, { classId: el.dataset.id, ascension: run.ascension });
    sfx.click(); render();
  },
  'asc-up': () => {
    run = createRun(run.seed, { classId: run.classId, ascension: clampAscension(run.ascension + 1) });
    sfx.click(); render();
  },
  'asc-down': () => {
    run = createRun(run.seed, { classId: run.classId, ascension: clampAscension(run.ascension - 1) });
    sfx.click(); render();
  },
  'new-run': () => {
    run = createRun(undefined, { classId: run.classId, ascension: run.ascension });
    deckMode = 'view'; pickerQueue = []; pickerAfter = null;
    run.screen = 'title';
    render();
  },
  'toggle-mute': () => { toggleMute(); render(); },
  'show-map': () => {
    if (run.screen === 'mapview') run.screen = run.combat ? 'combat' : 'map';
    else if (run.screen !== 'title') run.screen = 'mapview';
    render();
  },
  'show-deck': () => { deckMode = 'view'; deckReturnScreen = run.screen; run.screen = 'deck'; render(); },
  'close-deck': () => { run.screen = deckReturnScreen === 'deck' ? 'map' : deckReturnScreen; render(); },
  'enter-room': (el) => enterRoom(el.dataset.id),
  'play-card': (el) => tryPlayCard(Number(el.dataset.index)),
  'target-foe': (el) => targetFoe(Number(el.dataset.index)),
  'end-turn': () => doEndTurn(),
  'use-potion': (el) => {
    if (run.screen !== 'combat') { run.log = 'Potions are for combat.'; return; }
    const idx = Number(el.dataset.index);
    const id = run.potions[idx];
    if (id && usePotion(run, id)) {
      run.potions.splice(idx, 1);
      sfx.heal();
      if (!checkCombatEnd()) render();
    }
  },
  'take-reward-card': (el) => {
    const entry = run.pending.cards[Number(el.dataset.index)];
    if (entry) { addCardToDeck(run, entry); run.log = `${resolveCard(entry).name} added to your deck (${run.deck.length} cards).`; }
    sfx.gold();
    finishReward();
  },
  'skip-reward': () => finishReward(),
  'buy-card': (el) => {
    const item = run.pending.shop.cards[Number(el.dataset.index)];
    if (item && !item.sold && run.gold >= item.price) {
      run.gold -= item.price; item.sold = true;
      addCardToDeck(run, item.entry);
      sfx.gold();
    }
    render();
  },
  'buy-relic': () => {
    const shop = run.pending.shop;
    if (shop.relic && !shop.relic.sold && run.gold >= shop.relic.price) {
      run.gold -= shop.relic.price; shop.relic.sold = true;
      gainRelic(run, shop.relic.id);
      sfx.gold();
    }
    render();
  },
  'buy-potion': () => {
    const shop = run.pending.shop;
    if (!shop.potion.sold && run.gold >= shop.potion.price && run.potions.length < 3) {
      run.gold -= shop.potion.price; shop.potion.sold = true;
      run.potions.push(shop.potion.id);
      sfx.gold();
    }
    render();
  },
  'buy-removal': () => {
    const shop = run.pending.shop;
    if (shop.removalUsed || run.gold < shop.removalPrice) { render(); return; }
    run.gold -= shop.removalPrice;
    shop.removalUsed = true;
    openDeckPicker('remove', () => { run.screen = 'shop'; render(); });
  },
  'leave-room': () => afterRoomCleared(),
  'rest-heal': () => { healHero(run, Math.round(run.maxHp * 0.3)); sfx.heal(); afterRoomCleared(); },
  'rest-upgrade': () => openDeckPicker('upgrade', () => afterRoomCleared()),
  'event-choice': (el) => {
    const choice = run.pending.event.choices[Number(el.dataset.index)];
    const { notes, followUps } = applyEventChoice(run, choice);
    run.log = notes.length ? notes.join(' · ') : 'Nothing happens. The archive shrugs.';
    if (run.hp <= 0) { run.hp = 0; run.screen = 'defeat'; sfx.lose(); render(); return; }
    sfx.gold();
    if (followUps.length) {
      pickerQueue = followUps.slice(1);
      openDeckPicker(followUps[0], () => afterRoomCleared());
    } else {
      afterRoomCleared();
    }
  },
  'pick-deck-card': (el) => pickDeckCard(Number(el.dataset.index)),
};

stage.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const fn = actions[el.dataset.action];
  if (fn) fn(el);
});

// While a targeted card is selected, the target ring follows the cursor.
stage.addEventListener('mouseover', (ev) => {
  const c = run.combat;
  if (!c || run.screen !== 'combat' || c.selectedHandIndex < 0) return;
  const el = ev.target.closest('[data-action="target-foe"]');
  if (!el) return;
  const foe = c.foes[Number(el.dataset.index)];
  if (foe && !foe.dead && c.aimedFoeId !== foe.id) {
    c.aimedFoeId = foe.id;
    render();
  }
});

addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (key >= '1' && key <= '9') {
    const idx = Number(key) - 1;
    if (run.screen === 'combat') tryPlayCard(idx);
    else if (run.screen === 'reward' && run.pending.cards[idx]) actions['take-reward-card']({ dataset: { index: idx } });
  } else if (key === 'e') doEndTurn();
  else if (key === 'm') actions['show-map']();
});

// ---------- screenshot scenes (?shot=cover|map|classes|boss) ----------
// Each stages a real run state through the same engine, then renders it.

function stageRichRun() {
  run = createRun('EMBER-4213', { classId: 'frost-scribe', ascension: 7 });
  run.act = 2;
  run.floor = 11;
  run.hp = 58; run.maxHp = 74; run.gold = 187;
  run.deck = [
    'frost-shard', 'rime-lance', 'cold-snap', 'glacier-wall', 'shatterpoint', 'deep-freeze',
    'winter-verse', 'calligraphy', 'ink-lash', 'fork-lightning', 'charged-rime', 'frost-ink-seal',
    'absolute-zero', 'heart-of-winter', 'ink-flood', 'glacial-execution', 'lantern-guard', 'ember-ink',
  ].map((id, i) => ({ id, upgraded: i % 5 === 0 }));
  run.relics = ['frost-prism', 'glacier-heart', 'inkwell', 'ember-heart', 'second-lens'];
  run.potions = ['heal', 'fire'];
  run.stats = { kills: 23, cardsPlayed: 96, goldEarned: 412, elitesSlain: 2, bossesSlain: 1, damageDealt: 1180 };
  return run;
}

function stageCoverShot() {
  stageRichRun();
  run.act = 1; run.floor = 6; run.hp = 63;
  // walk the map a little so the run looks lived-in
  const map = currentMap(run);
  let node = map.byCol[0][1];
  for (let step = 0; step < 4 && node; step++) {
    node.visited = true;
    run.currentNodeId = node.id;
    node = nodeById(map, node.next[0]);
  }
  startCombat(run, 'elite');
  const c = run.combat;
  // a busy, readable mid-fight: three foes, clear intents, statuses up
  while (c.foes.length < 3) {
    startCombat(run, 'battle');
    if (run.combat.foes.length === 3) break;
  }
  const combat = run.combat;
  combat.turn = 3;
  combat.energy = 3; combat.maxEnergy = 3;
  combat.heroBlock = 12; combat.heroStr = 3;
  combat.powers = [{ id: 'slowBurn', name: 'Slow Burn', icon: '♨️', amt: 2 }, { id: 'thickCover', name: 'Thick Cover', icon: '📘', amt: 4 }];
  combat.hand = [
    { id: 'shatterpoint', upgraded: true }, { id: 'charged-rime', upgraded: false },
    { id: 'calligraphy', upgraded: false }, { id: 'glacier-wall', upgraded: true },
    { id: 'fork-lightning', upgraded: false },
  ];
  combat.drawPile = run.deck.slice(0, 9);
  combat.discardPile = run.deck.slice(9, 15);
  const coverFoes = [['Candle Wraith', '🕯️'], ['Index Imp', '😈'], ['Candle Moths', '🦋']];
  combat.foes.forEach((foe, i) => { if (coverFoes[i]) { foe.name = coverFoes[i][0]; foe.icon = coverFoes[i][1]; } });
  combat.foes[0].intent = { kind: 'attack', dmg: 12, hits: 1 };
  combat.foes[0].vuln = 2; combat.foes[0].frozen = 1;
  combat.foes[0].hp = Math.round(combat.foes[0].maxHp * 0.62);
  if (combat.foes[1]) { combat.foes[1].intent = { kind: 'attack', dmg: 7, hits: 2 }; combat.foes[1].poison = 5; }
  if (combat.foes[2]) { combat.foes[2].intent = { kind: 'buff', str: 3 }; combat.foes[2].block = 10; }
  combat.floaters = [
    { target: combat.foes[0].id, text: '-27', cls: 'dmg', still: true },
    { target: 'hero', text: '🛡 +12', cls: 'block', still: true },
  ];
  // mid-targeting: Shatterpoint+ lifted, ring on the Frozen + Vulnerable foe
  combat.selectedHandIndex = 0;
  combat.aimedFoeId = combat.foes[0].id;
  run.banner = '86 CARDS · 33 FOES · 28 RELICS · 3 CLASSES';
  run.log = 'Shatterpoint+ vs a FROZEN foe — its intent is held. Frost · Ink · Chain combos.';
  run.screen = 'combat';
}

function stageMapShot() {
  stageRichRun();
  const map = currentMap(run);
  let node = map.byCol[0][1];
  for (let step = 0; step < 4 && node; step++) {
    node.visited = true;
    run.currentNodeId = node.id;
    node = nodeById(map, node.next[step % node.next.length]);
  }
  run.screen = 'map';
}

function stageClassesShot() {
  run = createRun('EMBER-4213', { classId: 'frost-scribe', ascension: 7 });
  run.act = 2; // teal flood backdrop behind the select screen
  run.screen = 'title';
}

function stageBossShot() {
  stageRichRun();
  run.act = 3; run.floor = 23; run.hp = 58; run.gold = 264;
  run.relics = ['frost-prism', 'glacier-heart', 'inkwell', 'storm-coil', 'ember-heart', 'crown-of-ashes', 'phoenix-feather'];
  const map = currentMap(run);
  let node = map.byCol[0][0];
  for (let step = 0; step < 7 && node; step++) {
    node.visited = true;
    run.currentNodeId = node.id;
    node = nodeById(map, node.next[0]);
  }
  startCombat(run, 'boss');
  const c = run.combat;
  c.turn = 4; c.energy = 3;
  c.heroBlock = 9; c.heroStr = 4;
  c.powers = [{ id: 'eternalFlame', name: 'Eternal Flame', icon: '🕯️', amt: 1 }, { id: 'slowBurn', name: 'Slow Burn', icon: '♨️', amt: 2 }];
  c.hand = [
    { id: 'glacial-execution', upgraded: true }, { id: 'absolute-zero', upgraded: false },
    { id: 'calligraphy', upgraded: false }, { id: 'tempest-finale', upgraded: false },
    { id: 'final-annotation', upgraded: true },
  ];
  c.drawPile = run.deck.slice(0, 11);
  c.discardPile = run.deck.slice(11, 17);
  const boss = c.foes[0];
  boss.hp = 128; boss.maxHp = 205; boss.vuln = 2; boss.burn = 6; boss.frozen = 1; boss.str = 3;
  boss.intent = { kind: 'attack', dmg: 21, hits: 1 };
  c.floaters = [{ target: boss.id, text: '-38', cls: 'dmg', still: true }];
  run.banner = '👑 ACT 3 BOSS — THE FIRST FLAME 👑';
  run.log = 'Final boss FROZEN at 128 HP — its ⚔ 24 intent is held. Shatter it now.';
  run.screen = 'combat';
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'cover') stageCoverShot();
else if (shot === 'map') stageMapShot();
else if (shot === 'classes' || shot === 'reward') stageClassesShot();
else if (shot === 'boss') stageBossShot();

render();

// Exposed for local playtesting only; the game itself never reads this.
window.__ember = {
  get run() { return run; }, set run(v) { run = v; },
  enterRoom, tryPlayCard, doEndTurn, render, createRun, startCombat, playCard, endPlayerTurn,
  CARDS, ENEMIES, BOSSES, RELICS, EVENTS, CLASSES,
};
