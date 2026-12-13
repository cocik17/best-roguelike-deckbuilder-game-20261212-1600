// Every non-combat screen: title, card reward, shop, campfire, event,
// treasure, deck viewer / picker, victory and defeat with run statistics.

import { cardHtml, esc, renderTopBar } from './render-combat.js';
import { relicById, potionById } from './relics-and-events.js';
import { runMinutes, runScore } from './run-state.js';

export function renderTitle(run) {
  return `<div class="screen" style="height:720px;padding-top:26px">
    <div class="title-hero">🏮🧙‍♀️📚</div>
    <h1>EMBERLEDGER</h1>
    <div class="sub" style="font-size:23px">Descent of the Lantern Archivist — a roguelike deckbuilder in a burning library.</div>
    <div class="depth-strip">86 CARDS · 33 FOES · 3 ACTS · 28 RELICS · 16 EVENTS · 3 CLASSES</div>
    <div class="sub mt" style="max-width:900px;margin-left:auto;margin-right:auto;line-height:1.45">
      Build a deck from <b>86 cards</b> (Frost, Ink, Chain, Burn, Poison combos), read every foe's
      <b>intent</b> before it hits, branch through <b>3 acts</b> of battles, elites, shops, campfires and
      events — and put out <b>The First Flame</b>. Keys: <b>1–5</b> play a card, <b>E</b> end turn, <b>M</b> map.</div>
    <div class="center mt"><button class="bigbtn" data-action="start-run">▶ START THE DESCENT</button></div>
    <div class="sub mt">Seed ${esc(run.seed)} — every seed deals a different map, deck and road.</div>
  </div>`;
}

export function renderReward(run) {
  const p = run.pending;
  const relic = p.relicId ? relicById(p.relicId) : null;
  const potion = p.potionId ? potionById(p.potionId) : null;
  return `${renderTopBar(run)}
  <div class="screen">
    <h2>🏆 VICTORY! +${p.gold} GOLD${relic ? ` · RELIC: ${relic.icon} ${esc(relic.name)}` : ''}${potion ? ` · ${potion.icon} ${esc(potion.name)}` : ''}</h2>
    <div class="sub">Choose <b>1 card</b> to add to your deck (${run.deck.length} cards)${relic ? ` — ${esc(relic.text)}` : ''}, or skip to keep the deck lean.</div>
    <div class="reward-cards">
      ${p.cards.map((entry, i) => cardHtml(entry, { big: true, action: 'take-reward-card', index: i, key: i + 1 })).join('')}
    </div>
    <div class="center mt"><button class="ghostbtn" data-action="skip-reward">Skip — take only the gold</button></div>
  </div>`;
}

export function renderShop(run) {
  const shop = run.pending.shop;
  const cardItems = shop.cards.map((item, i) => `
    <div class="shop-item">${cardHtml(item.entry, { action: item.sold ? '' : 'buy-card', index: i, sold: item.sold })}
      <div class="price ${run.gold < item.price ? 'cant' : ''}">${item.sold ? 'SOLD' : `🪙 ${item.price}`}</div></div>`).join('');
  const relic = shop.relic ? relicById(shop.relic.id) : null;
  const potion = potionById(shop.potion.id);
  return `${renderTopBar(run)}
  <div class="screen">
    <h2>🛒 THE MARGIN MERCHANT</h2>
    <div class="sub">You have <b>🪙 ${run.gold} gold</b>. Cards, a relic, a potion — or pay to tear a page from your deck.</div>
    <div class="shop-grid">${cardItems}
      <div class="shop-item">
        <div class="choice ${shop.relic && shop.relic.sold ? 'sold' : ''}" style="width:196px;padding:16px 10px" ${shop.relic && !shop.relic.sold ? 'data-action="buy-relic"' : ''}>
          <span class="cico">${relic ? relic.icon : '✨'}</span>${relic ? esc(relic.name) : 'No relics left'}
          <small>${relic ? esc(relic.text) : ''}</small></div>
        <div class="price ${shop.relic && run.gold < shop.relic.price ? 'cant' : ''}">${shop.relic ? (shop.relic.sold ? 'SOLD' : `🪙 ${shop.relic.price}`) : '—'}</div>
      </div>
      <div class="shop-item">
        <div class="choice ${shop.potion.sold ? 'sold' : ''}" style="width:196px;padding:16px 10px" ${shop.potion.sold ? '' : 'data-action="buy-potion"'}>
          <span class="cico">${potion.icon}</span>${esc(potion.name)}<small>${esc(potion.text)}</small></div>
        <div class="price ${run.gold < shop.potion.price ? 'cant' : ''}">${shop.potion.sold ? 'SOLD' : `🪙 ${shop.potion.price}`}</div>
      </div>
    </div>
    <div class="choice-row" style="margin-top:16px">
      <button class="ghostbtn" data-action="buy-removal" ${shop.removalUsed ? 'disabled style="opacity:.35"' : ''}>✂️ Remove a card — 🪙 ${shop.removalPrice}</button>
      <button class="bigbtn" data-action="leave-room">Leave the shop ▶</button>
    </div>
  </div>`;
}

export function renderRest(run) {
  const healAmt = Math.round(run.maxHp * 0.3);
  return `${renderTopBar(run)}
  <div class="screen">
    <div class="title-hero" style="font-size:120px">🔥🏕️</div>
    <h2>CAMPFIRE</h2>
    <div class="sub">A quiet shelf, a small fire. Rest, or sharpen a page of your deck (${run.deck.length} cards).</div>
    <div class="choice-row">
      <div class="choice" data-action="rest-heal"><span class="cico">💚</span>REST<small>Heal ${healAmt} HP (${run.hp} → ${Math.min(run.maxHp, run.hp + healAmt)} / ${run.maxHp})</small></div>
      <div class="choice" data-action="rest-upgrade"><span class="cico">⬆️</span>UPGRADE A CARD<small>Choose a card: it gains its stronger “+” form forever.</small></div>
    </div>
  </div>`;
}

export function renderEvent(run) {
  const ev = run.pending.event;
  return `${renderTopBar(run)}
  <div class="screen">
    <div class="title-hero" style="font-size:118px">${ev.icon}</div>
    <h2>${esc(ev.title.toUpperCase())}</h2>
    <div class="sub" style="font-size:21px;max-width:880px;margin-left:auto;margin-right:auto">${esc(ev.body)}</div>
    <div class="choice-row">
      ${ev.choices.map((ch, i) => `<div class="choice" data-action="event-choice" data-index="${i}">${esc(ch.label)}</div>`).join('')}
    </div>
  </div>`;
}

export function renderTreasure(run) {
  const p = run.pending;
  const relic = p.relicId ? relicById(p.relicId) : null;
  return `${renderTopBar(run)}
  <div class="screen">
    <div class="title-hero" style="font-size:130px">🎁</div>
    <h2>TREASURE</h2>
    <div class="sub" style="font-size:22px">+${p.gold} Gold${relic ? ` and a relic: <b>${relic.icon} ${esc(relic.name)}</b> — ${esc(relic.text)}` : ''}${p.potionId ? ` and a potion: ${potionById(p.potionId).icon} ${esc(potionById(p.potionId).name)}` : ''}.</div>
    <div class="center mt"><button class="bigbtn" data-action="leave-room">Take it and descend ▶</button></div>
  </div>`;
}

// Deck viewer, also used as the remove/upgrade picker (mode != 'view').
export function renderDeck(run, mode = 'view') {
  const title = mode === 'remove' ? '✂️ CHOOSE A CARD TO REMOVE'
    : mode === 'upgrade' ? '⬆️ CHOOSE A CARD TO UPGRADE'
      : `🂠 YOUR DECK — ${run.deck.length} CARDS`;
  const sorted = run.deck.map((entry, i) => ({ entry, i }))
    .sort((a, b) => a.entry.id.localeCompare(b.entry.id));
  return `${renderTopBar(run)}
  <div class="screen">
    <h2>${title}</h2>
    <div class="sub">${mode === 'view' ? 'Every card you have drafted this run. Click Map or press M to return.' : 'Click a card to confirm. This cannot be undone.'}</div>
    <div class="deck-grid">
      ${sorted.map(({ entry, i }) => cardHtml(entry, mode === 'view' ? {} : { action: 'pick-deck-card', index: i })).join('')}
    </div>
    ${mode === 'view' ? '<div class="center mt"><button class="ghostbtn" data-action="close-deck">← Back</button></div>' : ''}
  </div>`;
}

export function renderEndScreen(run, won) {
  const s = run.stats;
  const boxes = [
    [run.floor, 'FLOORS CLEARED'], [s.kills, 'FOES SLAIN'], [s.elitesSlain, 'ELITES SLAIN'],
    [s.bossesSlain, 'BOSSES SLAIN'], [s.cardsPlayed, 'CARDS PLAYED'], [run.deck.length, 'FINAL DECK'],
    [run.relics.length, 'RELICS'], [s.goldEarned, 'GOLD EARNED'], [runMinutes(run) + 'm', 'RUN TIME'],
  ];
  return `${renderTopBar(run)}
  <div class="screen">
    <div class="title-hero" style="font-size:92px">${won ? '🏆🏮✨' : '💀📚🕯️'}</div>
    <h1 style="font-size:42px">${won ? 'THE ARCHIVE IS SAVED' : 'THE LANTERN GOES OUT'}</h1>
    <div class="sub" style="font-size:22px">${won
      ? `You put out The First Flame on floor ${run.floor}. The ledger closes in gold.`
      : `You fell in Act ${run.act}, floor ${run.floor}. The moths keep your bookmark.`}</div>
    <div class="depth-strip">SCORE ${runScore(run).toLocaleString('en-US')} · SEED ${esc(run.seed)}</div>
    <div class="stats-grid">
      ${boxes.map(([n, label]) => `<div class="stat-box"><div class="snum">${n}</div><div class="slabel">${label}</div></div>`).join('')}
    </div>
    <div class="center mt"><button class="bigbtn" data-action="new-run">↻ NEW RUN — NEW SEED</button></div>
  </div>`;
}
