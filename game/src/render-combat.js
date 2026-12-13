// Combat rendering: top counters, relic bar, hero vs foes with intent
// bubbles, status chips, floating damage numbers, the hand of cards, the
// energy orb and the draw/discard piles. Pure HTML strings; main-game.js
// owns the state and the click handling (data-action attributes).

import { resolveCard, CARD_TYPES } from './cards-catalog.js';
import { intentLabel } from './enemies-catalog.js';
import { relicById, potionById } from './relics-and-events.js';
import { isMuted } from './audio-synth.js';
import { ACTS } from './map-generator.js';
import { classById } from './classes-catalog.js';

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

export function renderTopBar(run) {
  const act = ACTS[run.act - 1];
  return `<div id="topbar">
    <div class="logo">🏮 EMBERLEDGER<small>DESCENT OF THE LANTERN ARCHIVIST</small></div>
    <div class="counter hp">❤️ ${Math.max(0, run.hp)}/${run.maxHp}<small>HEALTH</small></div>
    <div class="counter gold">🪙 ${run.gold}<small>GOLD</small></div>
    <div class="counter deck">🂠 ${run.deck.length}<small>DECK</small></div>
    <div class="counter">${act.icon} ACT ${run.act}/3<small>${esc(act.name.toUpperCase())}</small></div>
    <div class="counter class-counter">${classById(run.classId).icon} ${esc(classById(run.classId).name.split(' ').pop().toUpperCase())}<small>CLASS · FLOOR ${run.floor}</small></div>
    <div class="counter asc-counter">⬆ A${run.ascension || 0}<small>ASCENSION</small></div>
    <div style="flex:1"></div>
    <button class="topbtn" data-action="show-deck">🂠 Deck (${run.deck.length})</button>
    <button class="topbtn" data-action="show-map">🗺️ Map [M]</button>
    <button class="topbtn" data-action="toggle-mute">${isMuted() ? '🔇' : '🔊'}</button>
    <button class="topbtn" data-action="new-run">↻ New Run</button>
  </div>
  <div id="relicbar"><span class="rlabel">RELICS ${run.relics.length}/28</span>
    ${run.relics.map((id) => { const r = relicById(id); return `<span class="relic-chip" title="${esc(r.text)}">${r.icon} ${esc(r.name)}</span>`; }).join('')}
    ${run.potions.map((id, i) => { const p = potionById(id); return `<span class="relic-chip potion-chip" data-action="use-potion" data-index="${i}" title="${esc(p.name)}: ${esc(p.text)}">${p.icon} ${esc(p.name.split(' ')[0])}</span>`; }).join('')}
    <span id="seedlabel">SEED ${esc(run.seed)}</span>
  </div>`;
}

function statusChips(fighter, isHero, combat) {
  const chips = [];
  const str = isHero ? combat.heroStr : fighter.str;
  const vuln = isHero ? combat.heroVuln : fighter.vuln;
  const weak = isHero ? combat.heroWeak : fighter.weak;
  if (str) chips.push(`<span class="chip str">💪 STR ${str}</span>`);
  if (vuln) chips.push(`<span class="chip vuln">🎯 Vulnerable ${vuln}</span>`);
  if (weak) chips.push(`<span class="chip weak">💧 Weak ${weak}</span>`);
  if (!isHero && fighter.burn) chips.push(`<span class="chip burn">🔥 Burn ${fighter.burn}</span>`);
  if (!isHero && fighter.poison) chips.push(`<span class="chip poison">☠️ Poison ${fighter.poison}</span>`);
  if (!isHero && fighter.frozen) chips.push(`<span class="chip frozen">❄ FROZEN ${fighter.frozen}</span>`);
  if (isHero) for (const p of combat.powers) chips.push(`<span class="chip power">${p.icon} ${esc(p.name)}${p.amt > 1 ? ' ×' + p.amt : ''}</span>`);
  return `<div class="chips">${chips.join('')}</div>`;
}

function hpBar(hp, maxHp, block, hero = false) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar ${hero ? 'hero' : ''}">
    ${block > 0 ? `<div class="blockbadge">🛡${block}</div>` : ''}
    <div class="fill" style="width:${pct}%"></div>
    <div class="hptext">❤️ ${Math.max(0, hp)} / ${maxHp}</div></div>`;
}

export function cardHtml(entry, opts = {}) {
  const card = resolveCard(entry);
  const cls = ['card', card.type, `rarity-${card.rarity}`];
  if (opts.big) cls.push('big');
  if (opts.selected) cls.push('selected');
  if (opts.unaffordable) cls.push('unaffordable');
  if (opts.sold) cls.push('sold');
  const style = opts.rotate !== undefined ? ` style="transform:rotate(${opts.rotate}deg) translateY(${Math.abs(opts.rotate) * 2.2}px)"` : '';
  const action = opts.action ? ` data-action="${opts.action}" data-index="${opts.index ?? 0}"` : '';
  return `<div class="${cls.join(' ')}"${style}${action} title="${esc(card.text)}">
    <div class="cost">${card.cost}</div>
    <div class="cname">${esc(card.name)}</div>
    <div class="cicon">${card.icon}</div>
    <div class="ctype">${CARD_TYPES[card.type]} · ${card.rarity.toUpperCase()}</div>
    <div class="ctext">${esc(card.text)}</div>
    ${opts.key ? `<div class="ckey">[${opts.key}]</div>` : ''}
  </div>`;
}

const FOE_X = { 1: [830], 2: [700, 970], 3: [620, 855, 1090] };

export function renderCombat(run) {
  const c = run.combat;
  const xs = FOE_X[Math.min(3, c.foes.length)] || FOE_X[3];
  const targeting = c.selectedHandIndex >= 0;
  const now = Date.now();
  const firstLiving = c.foes.find((f) => !f.dead);
  const aimedId = targeting ? (c.aimedFoeId || (firstLiving && firstLiving.id)) : null;
  const foes = c.foes.map((foe, i) => `
    <div class="fighter ${foe.tier === 'boss' ? 'boss' : ''} ${foe.dead ? 'dead' : ''} ${targeting && !foe.dead ? 'targetable' : ''} ${now - (foe.flash || 0) < 500 ? 'shake' : ''}"
               style="left:${xs[i] - 115}px; top:${foe.tier === 'boss' ? 72 : 78}px" data-action="target-foe" data-index="${i}">
      ${foe.dead ? '' : `<div class="intent ${foe.intent.kind}">${intentLabel(foe.intent, foe)}</div>`}
      ${aimedId === foe.id && !foe.dead ? '<div class="target-ring"></div><div class="target-badge">🎯</div>' : ''}
      <div class="sprite">${foe.icon}</div><div class="shadow"></div>
      <div class="fname">${esc(foe.name)}</div>
      <div class="fsub">${foe.tier === 'boss' ? '👑 BOSS' : foe.tier === 'elite' ? '💀 ELITE' : `ACT ${foe.act} FOE`}</div>
      ${hpBar(foe.hp, foe.maxHp, foe.block)}
      ${statusChips(foe, false, c)}
    </div>`).join('');

  const mid = (c.hand.length - 1) / 2;
  const hand = c.hand.map((entry, i) => {
    const card = resolveCard(entry);
    return cardHtml(entry, {
      rotate: (i - mid) * 3.2, key: i + 1, action: 'play-card', index: i,
      selected: c.selectedHandIndex === i, unaffordable: card.cost > c.energy,
    });
  }).join('');

  const floaters = c.floaters.map((f, i) => {
    let x = 215; let y = 168;
    if (f.target !== 'hero') {
      const idx = c.foes.findIndex((foe) => foe.id === f.target);
      x = xs[Math.max(0, idx)]; y = 168;
    }
    return `<div class="floater ${f.cls}${f.still ? ' still' : ''}" style="left:${x + (i % 3 - 1) * 34}px; top:${y + Math.floor(i / 3) * 8}px">${esc(f.text)}</div>`;
  }).join('');

  const played = c.playedCard && now - c.playedCard.at < 900 ? c.playedCard : null;
  let playedHtml = '';
  if (played) {
    const idx = c.foes.findIndex((foe) => foe.id === played.targetId);
    const px = played.targetId === 'hero' || idx < 0 ? 215 : xs[idx];
    playedHtml = `<div class="played-card" style="left:${px - 79}px; top:118px">${cardHtml(played.entry)}</div>`;
  }

  return `${renderTopBar(run)}
  <div id="arena">
    ${run.banner ? `<div id="banner">${esc(run.banner)}</div>` : ''}
    <div class="fighter ${now - (c.heroFlash || 0) < 500 ? 'shake' : ''}" style="left:88px; top:80px">
      <div class="intent buff" style="background:${classById(run.classId).color};color:#1c1206">${classById(run.classId).icon} YOU</div>
      <div class="sprite">${classById(run.classId).icon}</div><div class="shadow"></div>
      <div class="fname">${esc(classById(run.classId).name)}</div>
      <div class="fsub">TURN ${c.turn} · ${c.roomType.toUpperCase()}</div>
      ${hpBar(run.hp, run.maxHp, c.heroBlock, true)}
      ${statusChips(null, true, c)}
    </div>
    ${foes}
    ${playedHtml}
    ${floaters}
    ${targeting
      ? '<div id="combo-strip">❄ FROST holds intent · 🖋 INK 3rd = +1⚡ · ⚡ CHAIN arcs · 🎯 Vuln +50%</div>'
      : `<div id="logline">${esc(run.log)}</div>`}
  </div>
  <div id="handbar">
    <div id="energyorb"><div class="enum">${c.energy}/${c.maxEnergy}</div><div class="elabel">⚡ ENERGY</div></div>
    <div class="pile"><div class="pnum">${c.drawPile.length}</div><div class="plabel">DRAW</div></div>
    <div id="hand">${hand || '<div style="font-size:22px;color:#d8a86e;padding-bottom:80px">Hand empty — end your turn.</div>'}</div>
    <div class="pile"><div class="pnum">${c.discardPile.length}</div><div class="plabel">DISCARD</div></div>
    <button id="endturn" data-action="end-turn">END TURN ▶<small>KEY [E]</small></button>
  </div>`;
}
