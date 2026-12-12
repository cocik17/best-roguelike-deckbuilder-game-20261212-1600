// Turn-based combat: energy, hand/draw/discard/exhaust piles, statuses
// (Strength, Vulnerable, Weak, Burn, Poison), powers, relic hooks and the
// enemy intent cycle. The engine mutates run.combat and returns a list of
// floating-text events so the renderer can animate what just happened.

import { resolveCard } from './cards-catalog.js';
import { bossForAct, foesForAct } from './enemies-catalog.js';
import { gainGold, hasRelic, healHero } from './run-state.js';

function spawnFoe(run, template, hpScale = 1) {
  const hp = Math.round(template.hp * hpScale * run.rng.next() * 0.12 + template.hp * hpScale * 0.94);
  return {
    ...template, hp, maxHp: hp, block: 0, str: 0,
    vuln: 0, weak: 0, burn: 0, poison: 0,
    intentIndex: run.rng.int(0, template.pattern.length - 1),
    intent: null, flash: 0, dead: false,
  };
}

export function startCombat(run, roomType) {
  let foes;
  if (roomType === 'boss') {
    foes = [spawnFoe(run, bossForAct(run.act))];
  } else if (roomType === 'elite') {
    foes = [spawnFoe(run, run.rng.pick(foesForAct(run.act, 'elite')))];
    if (run.act >= 2 && run.rng.chance(0.5)) foes.push(spawnFoe(run, run.rng.pick(foesForAct(run.act, 'normal')), 0.8));
  } else {
    const count = run.rng.weighted([[1, 34], [2, 46], [3, 20]]);
    foes = Array.from({ length: count }, () => spawnFoe(run, run.rng.pick(foesForAct(run.act, 'normal')), count === 3 ? 0.72 : count === 2 ? 0.84 : 0.95));
  }
  run.combat = {
    roomType,
    turn: 0,
    energy: 3,
    maxEnergy: 3,
    heroBlock: hasRelic(run, 'brass-lantern') ? 6 : 0,
    heroStr: hasRelic(run, 'iron-spine') ? 1 : 0,
    heroVuln: 0,
    heroWeak: 0,
    powers: [], // { id, name, icon, amt }
    drawPile: run.rng.shuffle(run.deck.map((e) => ({ ...e }))),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    foes,
    selectedHandIndex: -1,
    aimedFoeId: null, // foe under the target ring while a card is selected
    heroFlash: 0, // timestamp of last hero hit, drives shake + flash
    playedCard: null, // { entry, at, targetId } ghost animation after a play
    firstAttackUsed: false,
    floaters: [],
    over: false,
  };
  for (const foe of foes) chooseNextIntent(run, foe);
  beginPlayerTurn(run, true);
  return run.combat;
}

export function chooseNextIntent(run, foe) {
  foe.intent = foe.pattern[foe.intentIndex % foe.pattern.length];
  foe.intentIndex += 1;
}

export function drawCards(run, count) {
  const c = run.combat;
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= 10) return;
    if (c.drawPile.length === 0) {
      if (c.discardPile.length === 0) return;
      c.drawPile = run.rng.shuffle(c.discardPile);
      c.discardPile = [];
    }
    c.hand.push(c.drawPile.pop());
  }
}

function powerAmt(combat, id) {
  const p = combat.powers.find((x) => x.id === id);
  return p ? p.amt : 0;
}

export function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn += 1;
  c.energy = c.maxEnergy + powerAmt(c, 'eternalFlame')
    + (first && hasRelic(run, 'crown-of-ashes') ? 1 : 0)
    + (c.turn % 3 === 0 && hasRelic(run, 'metronome') ? 1 : 0);
  if (!first) {
    c.heroBlock = hasRelic(run, 'wax-seal') ? Math.floor(c.heroBlock / 2) : 0;
    if (c.heroVuln > 0) c.heroVuln -= 1;
    if (c.heroWeak > 0) c.heroWeak -= 1;
  }
  const thick = powerAmt(c, 'thickCover');
  if (thick) c.heroBlock += thick;
  const slow = powerAmt(c, 'slowBurn');
  if (slow) for (const foe of livingFoes(c)) foe.burn += slow;
  drawCards(run, 5 + powerAmt(c, 'livingIndex') + (first && hasRelic(run, 'second-lens') ? 1 : 0));
  run.banner = first ? '' : `YOUR TURN ${c.turn}`;
}

export function livingFoes(combat) { return combat.foes.filter((f) => !f.dead && f.hp > 0); }

function addFloater(combat, target, text, cls) {
  combat.floaters.push({ target, text, cls, id: Math.random().toString(36).slice(2) });
}

export function damageFoe(run, foe, raw, opts = {}) {
  const c = run.combat;
  let dmg = raw;
  if (!opts.flat) {
    dmg += c.heroStr;
    if (!c.firstAttackUsed && opts.fromAttack && hasRelic(run, 'quill-of-weights')) dmg += 6;
    if (c.heroWeak > 0) dmg = Math.floor(dmg * 0.75);
    if (foe.vuln > 0) dmg = Math.floor(dmg * 1.5);
    if (opts.doubleVsVuln && foe.vuln > 0) dmg *= 2;
  }
  dmg = Math.max(0, dmg);
  const blocked = Math.min(foe.block, dmg);
  foe.block -= blocked;
  const dealt = dmg - blocked;
  foe.hp -= dealt;
  foe.flash = Date.now();
  run.stats.damageDealt += dealt;
  addFloater(c, foe.id, dealt > 0 ? `-${dealt}` : 'BLOCKED', dealt > 0 ? 'dmg' : 'blocked');
  if (foe.hp <= 0 && !foe.dead) {
    foe.dead = true;
    run.stats.kills += 1;
    addFloater(c, foe.id, '💀 SLAIN', 'slain');
  }
  return dealt;
}

export function damageHero(run, raw, sourceFoe = null) {
  const c = run.combat;
  let dmg = raw;
  if (sourceFoe && sourceFoe.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (c.heroVuln > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(c.heroBlock, dmg);
  c.heroBlock -= blocked;
  const dealt = dmg - blocked;
  run.hp -= dealt;
  if (dealt > 0) c.heroFlash = Date.now();
  addFloater(c, 'hero', dealt > 0 ? `-${dealt} HP` : 'BLOCKED', dealt > 0 ? 'hurt' : 'blocked');
  const thorns = powerAmt(c, 'thorns') + (hasRelic(run, 'thorned-cover') ? 2 : 0);
  if (thorns && sourceFoe && dealt >= 0 && !sourceFoe.dead) {
    sourceFoe.hp -= thorns;
    sourceFoe.flash = Date.now();
    addFloater(c, sourceFoe.id, `🌵-${thorns}`, 'dmg');
    if (sourceFoe.hp <= 0 && !sourceFoe.dead) { sourceFoe.dead = true; run.stats.kills += 1; }
  }
  return dealt;
}

export function cardNeedsTarget(card) {
  const fx = card.fx;
  return !fx.aoe && (fx.dmg || fx.burn || fx.poison || fx.vuln || fx.weak) && card.type !== 'power';
}

// playCard: pays energy, applies every effect field, moves the card to
// discard (or exhaust / powers). Returns false if it cannot be played.
export function playCard(run, handIndex, targetFoe = null) {
  const c = run.combat;
  const entry = c.hand[handIndex];
  if (!entry || c.over) return false;
  const card = resolveCard(entry);
  if (card.cost > c.energy) return false;
  const foes = livingFoes(c);
  const target = targetFoe && !targetFoe.dead ? targetFoe : foes[0];
  if (cardNeedsTarget(card) && !target) return false;

  c.energy -= card.cost;
  c.hand.splice(handIndex, 1);
  c.selectedHandIndex = -1;
  c.aimedFoeId = null;
  c.playedCard = { entry: { ...entry }, at: Date.now(), targetId: target ? target.id : 'hero' };
  run.stats.cardsPlayed += 1;
  const fx = card.fx;
  const targets = fx.aoe ? foes : (target ? [target] : []);

  if (fx.selfHp) { run.hp -= fx.selfHp; c.heroFlash = Date.now(); addFloater(c, 'hero', `-${fx.selfHp} HP`, 'hurt'); }
  if (fx.str) { c.heroStr += fx.str; addFloater(c, 'hero', `💪 STR +${fx.str}`, 'buff'); }
  if (fx.block) { c.heroBlock += fx.block; addFloater(c, 'hero', `🛡 +${fx.block}`, 'block'); }
  if (fx.heal) { healHero(run, fx.heal); addFloater(c, 'hero', `💚 +${fx.heal}`, 'heal'); }
  if (fx.gold) { gainGold(run, fx.gold); addFloater(c, 'hero', `🪙 +${fx.gold}`, 'gold'); }
  if (fx.energy) { c.energy += fx.energy; addFloater(c, 'hero', `⚡ +${fx.energy}`, 'buff'); }

  const burnBonus = hasRelic(run, 'oil-lamp') ? 1 : 0;
  const poisonBonus = hasRelic(run, 'vial-of-ink') ? 2 : 0;
  for (const foe of targets) {
    if (fx.vuln) { foe.vuln += fx.vuln; addFloater(c, foe.id, `🎯 Vuln ${fx.vuln}`, 'debuff'); }
    if (fx.weak) { foe.weak += fx.weak; addFloater(c, foe.id, `💧 Weak ${fx.weak}`, 'debuff'); }
    if (fx.burn) { foe.burn += fx.burn + burnBonus; addFloater(c, foe.id, `🔥 Burn ${fx.burn + burnBonus}`, 'debuff'); }
    if (fx.poison) { foe.poison += fx.poison + poisonBonus; addFloater(c, foe.id, `☠️ Poison ${fx.poison + poisonBonus}`, 'debuff'); }
    if (fx.dmg) {
      const hits = fx.hits || 1;
      for (let h = 0; h < hits; h++) {
        if (foe.dead) break;
        const base = fx.dmg + (fx.dmgFromBlock ? c.heroBlock : 0);
        damageFoe(run, foe, base, { fromAttack: card.type === 'attack', doubleVsVuln: fx.doubleVsVuln });
      }
    }
  }
  if (card.type === 'attack') c.firstAttackUsed = true;
  if (fx.draw) drawCards(run, fx.draw);
  if (fx.drawIfVuln && target && target.vuln > 0) drawCards(run, fx.drawIfVuln);

  if (card.type === 'power' && fx.power) {
    const existing = c.powers.find((p) => p.id === fx.power);
    const amt = fx.powerAmt || (fx.power === 'slowBurn' ? 2 : fx.power === 'thickCover' ? 4 : fx.power === 'thorns' ? 3 : 1);
    if (existing) existing.amt += amt;
    else c.powers.push({ id: fx.power, name: card.name.replace('+', ''), icon: card.icon, amt });
    addFloater(c, 'hero', `${card.icon} ${card.name}`, 'buff');
  } else if (fx.exhaust) {
    c.exhaustPile.push(entry);
  } else {
    c.discardPile.push(entry);
  }
  run.log = `Played ${card.name}.`;
  return true;
}

export function usePotion(run, potionId) {
  const c = run.combat;
  if (!c || c.over) return false;
  if (potionId === 'heal') { healHero(run, 16); addFloater(c, 'hero', '💚 +16', 'heal'); }
  if (potionId === 'energy') { c.energy += 2; addFloater(c, 'hero', '⚡ +2', 'buff'); }
  if (potionId === 'strength') { c.heroStr += 2; addFloater(c, 'hero', '💪 STR +2', 'buff'); }
  if (potionId === 'block') { c.heroBlock += 14; addFloater(c, 'hero', '🛡 +14', 'block'); }
  if (potionId === 'fire') for (const foe of livingFoes(c)) damageFoe(run, foe, 12, { flat: true });
  return true;
}

// resolveEnemyIntents: burn/poison tick first, then each living foe does
// exactly what its intent bubble promised. Then the next player turn begins.
export function endPlayerTurn(run) {
  const c = run.combat;
  if (!c || c.over) return;
  const kept = [];
  for (const entry of c.hand) {
    const card = resolveCard(entry);
    if (card.fx.retain) kept.push(entry);
    else if (card.fx.ethereal) c.exhaustPile.push(entry);
    else c.discardPile.push(entry);
  }
  c.hand = kept;
  c.selectedHandIndex = -1;
  c.aimedFoeId = null;

  for (const foe of livingFoes(c)) {
    if (foe.burn > 0) { foe.hp -= foe.burn; foe.flash = Date.now(); addFloater(c, foe.id, `🔥-${foe.burn}`, 'dmg'); foe.burn = Math.max(0, foe.burn - 1); }
    if (foe.poison > 0) { foe.hp -= foe.poison; foe.flash = Date.now(); addFloater(c, foe.id, `☠️-${foe.poison}`, 'dmg'); foe.poison = Math.max(0, foe.poison - 1); }
    if (foe.hp <= 0 && !foe.dead) { foe.dead = true; run.stats.kills += 1; addFloater(c, foe.id, '💀 SLAIN', 'slain'); }
  }

  for (const foe of livingFoes(c)) {
    if (run.hp <= 0) break;
    const intent = foe.intent;
    foe.block = 0;
    if (intent.kind === 'attack') {
      for (let h = 0; h < (intent.hits || 1); h++) damageHero(run, intent.dmg + foe.str, foe);
      run.log = `${foe.name} hits you.`;
    } else if (intent.kind === 'defend') {
      foe.block += intent.block;
      addFloater(c, foe.id, `🛡 +${intent.block}`, 'block');
    } else if (intent.kind === 'buff') {
      foe.str += intent.str;
      addFloater(c, foe.id, `⬆ STR +${intent.str}`, 'buff');
    } else if (intent.kind === 'debuff') {
      if (intent.what === 'weak') { c.heroWeak += intent.amt; addFloater(c, 'hero', `💧 Weak ${intent.amt}`, 'debuff'); }
      else { c.heroVuln += intent.amt; addFloater(c, 'hero', `🎯 Vuln ${intent.amt}`, 'debuff'); }
    } else if (intent.kind === 'charge') {
      foe.str += 2;
      addFloater(c, foe.id, '⚡ CHARGED +2 STR', 'buff');
    } else if (intent.kind === 'summon') {
      if (livingFoes(c).length < 3) {
        const minion = spawnFoe(run, run.rng.pick(foesForAct(run.act, 'normal')), 0.55);
        chooseNextIntent(run, minion);
        c.foes.push(minion);
        addFloater(c, foe.id, '👥 SUMMONED!', 'buff');
      } else { foe.str += 2; addFloater(c, foe.id, '⬆ STR +2', 'buff'); }
    } else if (intent.kind === 'heal') {
      foe.hp = Math.min(foe.maxHp, foe.hp + intent.amt);
      addFloater(c, foe.id, `💚 +${intent.amt}`, 'heal');
    }
    if (foe.vuln > 0) foe.vuln -= 1;
    if (foe.weak > 0) foe.weak -= 1;
    chooseNextIntent(run, foe);
  }

  if (run.hp > 0 && livingFoes(c).length > 0) beginPlayerTurn(run);
}

export function combatWon(run) { return run.combat && livingFoes(run.combat).length === 0; }

// Gold + after-fight relic hooks, once, when the last foe falls.
export function collectCombatSpoils(run) {
  const c = run.combat;
  let gold = c.roomType === 'boss' ? run.rng.int(90, 120)
    : c.roomType === 'elite' ? run.rng.int(55, 80) : run.rng.int(18, 38);
  if (hasRelic(run, 'gilded-bookmark')) gold = Math.round(gold * 1.25);
  gainGold(run, gold);
  if (hasRelic(run, 'ember-heart')) healHero(run, 4);
  if (c.roomType === 'elite') run.stats.elitesSlain += 1;
  if (c.roomType === 'boss') run.stats.bossesSlain += 1;
  return gold;
}
