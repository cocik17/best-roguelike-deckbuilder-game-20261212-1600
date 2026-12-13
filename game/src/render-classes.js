// Class + ascension select: the run-setup screen. Three big class cards
// (identity colour, passive, starting deck size, HP, starting relic) and
// the ascension 0-10 ladder with the chosen rung's real effect spelled
// out. Clicks route through data-action in main-game.js.

import { CLASSES } from './classes-catalog.js';
import { ASCENSION_LADDER, ASCENSION_MAX } from './ascension.js';
import { relicById } from './relics-and-events.js';
import { esc } from './render-combat.js';

export function renderClassSelect(run) {
  const cards = CLASSES.map((cls) => {
    const picked = run.classId === cls.id;
    const relic = relicById(cls.relic);
    return `<div class="class-card ${picked ? 'picked' : ''}" style="--cls:${cls.color}"
      data-action="pick-class" data-id="${cls.id}">
      <div class="class-icon">${cls.icon}</div>
      <div class="class-name">${esc(cls.name)}</div>
      <div class="class-passive"><b>${esc(cls.passiveName)}</b> — ${esc(cls.passive)}</div>
      <div class="class-stats">❤️ ${cls.hp} HP · 🂠 ${cls.deck.length}-card deck · 🪙 ${cls.gold}</div>
      <div class="class-relic">${relic ? `${relic.icon} Starts with ${esc(relic.name)}` : ''}</div>
      ${picked ? '<div class="class-picked">✓ CHOSEN</div>' : '<div class="class-picked dim">CLICK TO CHOOSE</div>'}
    </div>`;
  }).join('');

  const rungs = ASCENSION_LADDER.map((text, i) =>
    `<span class="asc-rung ${i === run.ascension ? 'now' : i < run.ascension ? 'done' : ''}" title="${esc(text)}">${i}</span>`).join('');

  return `<div class="screen class-screen">
    <h1 class="class-title">🏮 EMBERLEDGER</h1>
    <div class="depth-strip big-depth">86 CARDS · 33 FOES · 28 RELICS · 16 EVENTS · 3 CLASSES</div>
    <div class="sub">Choose your class — Frost freezes intents, Ink draws engines, Storm chains arcs.</div>
    <div class="class-row">${cards}</div>
    <div class="asc-panel">
      <button class="asc-btn" data-action="asc-down">−</button>
      <div class="asc-mid">
        <div class="asc-label">⬆ ASCENSION ${run.ascension} / ${ASCENSION_MAX}</div>
        <div class="asc-rungs">${rungs}</div>
        <div class="asc-effect">${esc(ASCENSION_LADDER[run.ascension])}</div>
      </div>
      <button class="asc-btn" data-action="asc-up">+</button>
    </div>
    <div class="center"><button class="bigbtn" data-action="start-run">▶ START THE DESCENT</button></div>
    <div class="sub seed-line">Seed ${esc(run.seed)} · 3 acts · beat The First Flame · keys 1–9 play cards, E end turn, M map</div>
  </div>`;
}
