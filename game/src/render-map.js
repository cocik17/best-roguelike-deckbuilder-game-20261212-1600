// The branching room map: three act tabs, SVG roads between rooms, the
// road already walked in green, the rooms you may enter pulsing gold, and
// the boss waiting at the far end of every act.

import { ACTS, ROOM_TYPES, availableNodeIds, nodeById, COLUMNS } from './map-generator.js';
import { bossForAct } from './enemies-catalog.js';
import { esc, renderTopBar } from './render-combat.js';

const X0 = 92; const DX = 138; const Y0 = 62; const DY = 98;
export function nodeXY(node) { return { x: X0 + node.col * DX, y: Y0 + node.row * DY }; }

export function renderMap(run, viewOnly = false) {
  const map = run.maps[run.act - 1];
  const available = new Set(viewOnly ? [] : availableNodeIds(map, run.currentNodeId));
  const boss = bossForAct(run.act);

  const tabs = ACTS.map((a) => {
    const cls = a.act === run.act ? 'now' : a.act < run.act ? 'done' : '';
    const mark = a.act < run.act ? '✓ ' : '';
    return `<span class="acttab ${cls}">${mark}${a.icon} ACT ${a.act} · ${esc(a.name)}</span>`;
  }).join('');

  const roads = [];
  for (const node of map.nodes) {
    const from = nodeXY(node);
    for (const nextId of node.next) {
      const toNode = nodeById(map, nextId);
      const to = nodeXY(toNode);
      const walked = node.visited && toNode.visited;
      const open = available.has(nextId) && (run.currentNodeId === node.id || !run.currentNodeId);
      roads.push(`<line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}"
        stroke="${walked ? '#8fe388' : open ? '#ffd94d' : '#7a5a34'}"
        stroke-width="${walked || open ? 8 : 5}" stroke-dasharray="${walked || open ? '' : '7 7'}" opacity="${walked || open ? 0.95 : 0.55}"/>`);
    }
  }

  const nodes = map.nodes.map((node) => {
    const { x, y } = nodeXY(node);
    const room = ROOM_TYPES[node.type];
    const isAvailable = available.has(node.id);
    const cls = ['mapnode'];
    if (node.type === 'boss') cls.push('bossnode');
    if (node.type === 'elite') cls.push('elitenode');
    if (node.visited) cls.push('visited');
    else if (isAvailable) cls.push('available');
    else cls.push('locked');
    if (run.currentNodeId === node.id) cls.push('current');
    const icon = node.type === 'boss' ? boss.icon : room.icon;
    const label = node.type === 'boss' ? `👑 ${boss.name}` : room.label;
    const action = isAvailable && !viewOnly ? ` data-action="enter-room" data-id="${node.id}"` : '';
    return `<div class="${cls.join(' ')}" style="left:${x}px; top:${node.type === 'boss' ? y - 60 : y - 42}px"${action} title="${esc(label)}">
      <div class="dot">${node.visited && run.currentNodeId !== node.id ? '✓' : icon}</div>
      <div class="nlabel">${esc(label)}</div></div>`;
  }).join('');

  return `${renderTopBar(run)}
  <div class="screen">
    <div id="acttabs">${tabs}</div>
    <h2>🗺️ ACT ${run.act} — ${esc(ACTS[run.act - 1].name.toUpperCase())}</h2>
    <div class="sub">${viewOnly
      ? 'The road so far. Press M or Map to return.'
      : `Choose your next room — ${available.size} road${available.size === 1 ? '' : 's'} open. Beat <b>${esc(boss.name)}</b> 👑 to descend to Act ${Math.min(3, run.act + 1)}${run.act === 3 ? ' and win the run' : ''}.`}
      · Floor ${run.floor} · Deck ${run.deck.length} cards · Relics ${run.relics.length}/28 · Ascension ${run.ascension || 0}</div>
    <div id="mapwrap">
      <svg width="1212" height="452">${roads.join('')}</svg>
      ${nodes}
    </div>
    <div class="sub" style="font-size:16px">⚔️ Battle &nbsp; 💀 Elite (relic!) &nbsp; ❓ Event &nbsp; 🛒 Shop &nbsp; 🔥 Campfire (heal / upgrade) &nbsp; 🎁 Treasure &nbsp; 👑 Boss — ${COLUMNS + 1} rooms deep, then the boss ends the act.</div>
  </div>`;
}
