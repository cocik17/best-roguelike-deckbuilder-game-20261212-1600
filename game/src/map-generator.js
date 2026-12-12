// Seeded randomness and the branching room map: three acts, each a web of
// rooms (battle / elite / event / shop / rest / treasure) ending in a boss.
// The same seed always builds the same descent; a new seed, a new road.

export function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export function makeRng(seedText) {
  let state = hashSeed(String(seedText)) || 1;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    shuffle(arr) {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    weighted(pairs) { // [[value, weight], ...]
      const total = pairs.reduce((s, p) => s + p[1], 0);
      let roll = next() * total;
      for (const [value, w] of pairs) { roll -= w; if (roll <= 0) return value; }
      return pairs[pairs.length - 1][0];
    },
  };
}

export const ACTS = [
  { act: 1, name: 'The Sunken Stacks', icon: '📚', hue: '#2e6f8e' },
  { act: 2, name: 'The Flooded Vaults', icon: '🌊', hue: '#31517d' },
  { act: 3, name: 'The Burning Index', icon: '🔥', hue: '#8e3b2e' },
];

export const ROOM_TYPES = {
  battle: { icon: '⚔️', label: 'Battle' },
  elite: { icon: '💀', label: 'ELITE' },
  event: { icon: '❓', label: 'Event' },
  shop: { icon: '🛒', label: 'Shop' },
  rest: { icon: '🔥', label: 'Campfire' },
  treasure: { icon: '🎁', label: 'Treasure' },
  boss: { icon: '👑', label: 'BOSS' },
};

const COLUMNS = 7; // room columns before the boss column
const ROWS = 4;

// buildActMap: one act's branching web. Column 0 is always battles, the last
// room column leans rest/shop so you can prepare, then a single boss node.
export function buildActMap(rng, act) {
  const nodes = [];
  const byCol = [];
  for (let col = 0; col < COLUMNS; col++) {
    const count = col === 0 ? 3 : rng.int(3, 4);
    const rows = rng.shuffle([0, 1, 2, 3]).slice(0, count).sort((a, b) => a - b);
    byCol[col] = rows.map((row) => {
      const node = { id: `a${act}c${col}r${row}`, act, col, row, type: pickRoomType(rng, col), next: [], visited: false };
      nodes.push(node);
      return node;
    });
  }
  // Keep elites rare and precious (max 3 per act) and guarantee the act
  // offers at least one shop, one campfire and one treasure room.
  const roomNodes = nodes.filter((n) => n.col > 0);
  let elites = roomNodes.filter((n) => n.type === 'elite');
  while (elites.length > 3) { elites.pop().type = 'battle'; elites = roomNodes.filter((n) => n.type === 'elite'); }
  for (const needed of ['shop', 'rest', 'treasure']) {
    if (!roomNodes.some((n) => n.type === needed)) {
      const candidate = roomNodes.find((n) => n.type === 'battle' && n.col >= 2);
      if (candidate) candidate.type = needed;
    }
  }
  const boss = { id: `a${act}boss`, act, col: COLUMNS, row: 1.5, type: 'boss', next: [], visited: false };
  nodes.push(boss);
  byCol[COLUMNS] = [boss];

  for (let col = 0; col < COLUMNS; col++) {
    for (const node of byCol[col]) {
      const targets = byCol[col + 1]
        .map((t) => ({ t, d: Math.abs(t.row - node.row) }))
        .sort((a, b) => a.d - b.d);
      node.next.push(targets[0].t.id);
      // branch: also link the second-nearest room most of the time
      if (targets[1] && rng.chance(0.72)) node.next.push(targets[1].t.id);
      if (targets[2] && rng.chance(0.18)) node.next.push(targets[2].t.id);
    }
    // make sure every room in the next column is reachable from somewhere
    for (const target of byCol[col + 1]) {
      if (!byCol[col].some((n) => n.next.includes(target.id))) {
        const nearest = [...byCol[col]].sort((a, b) => Math.abs(a.row - target.row) - Math.abs(b.row - target.row))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return { act, nodes, byCol, bossId: boss.id };
}

function pickRoomType(rng, col) {
  if (col === 0) return 'battle';
  if (col === COLUMNS - 1) return rng.weighted([['rest', 4], ['shop', 3], ['elite', 2], ['battle', 2]]);
  if (col === 3) return rng.weighted([['treasure', 2], ['event', 3], ['battle', 4], ['elite', 2], ['shop', 2]]);
  return rng.weighted([['battle', 46], ['event', 16], ['elite', 11], ['shop', 9], ['rest', 10], ['treasure', 5]]);
}

export function nodeById(map, id) { return map.nodes.find((n) => n.id === id); }

// Which rooms the player may enter next: column 0 at act start, then the
// successors of the room just cleared.
export function availableNodeIds(map, currentId) {
  if (!currentId) return map.byCol[0].map((n) => n.id);
  const current = nodeById(map, currentId);
  return current ? [...current.next] : [];
}

export { COLUMNS, ROWS };
