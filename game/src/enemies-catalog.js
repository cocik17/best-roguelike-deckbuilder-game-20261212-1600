// The bestiary: 18 foes across three acts (the last of each act's six is an
// elite) plus one boss per act. Each foe has an intent pattern the player can
// read a turn ahead: attack, multi-hit, defend, buff, debuff, charge, summon.

import { EXTRA_ENEMIES } from './foes-expansion.js';

function foe(id, name, icon, act, hp, tier, pattern, blurb) {
  return { id, name, icon, act, hp, tier, pattern, blurb };
}
const atk = (dmg, hits = 1) => ({ kind: 'attack', dmg, hits });
const def = (block) => ({ kind: 'defend', block });
const buff = (str) => ({ kind: 'buff', str });
const debuff = (what, amt) => ({ kind: 'debuff', what, amt });
const charge = () => ({ kind: 'charge' });
const summon = () => ({ kind: 'summon' });
const healSelf = (amt) => ({ kind: 'heal', amt });

const BASE_ENEMIES = [
  // Act 1 — The Sunken Stacks
  foe('moth-swarm', 'Candle Moths', '🦋', 1, 26, 'normal', [atk(5, 2), atk(7), def(6)], 'They eat light, then pages.'),
  foe('dust-imp', 'Dust Imp', '👺', 1, 30, 'normal', [atk(8), debuff('weak', 1), atk(6, 2)], 'Sneezes ink.'),
  foe('shelf-golem', 'Shelf Golem', '🗿', 1, 44, 'normal', [def(10), atk(11), atk(8)], 'Slow. Very heavy.'),
  foe('bookmark-thief', 'Bookmark Thief', '🦝', 1, 34, 'normal', [atk(9), buff(2), atk(7, 2)], 'Steals your place.'),
  foe('ink-squid', 'Ink Squid', '🦑', 1, 38, 'normal', [debuff('vuln', 1), atk(10), atk(6, 2)], 'Writes on you.'),
  foe('warden-of-dust', 'Warden of Dust', '👁️', 1, 78, 'elite', [atk(13), def(14), buff(2), atk(8, 2)], 'ELITE — guards the first stair.'),
  // Act 2 — The Flooded Vaults
  foe('drowned-scribe', 'Drowned Scribe', '🧟', 2, 52, 'normal', [atk(12), debuff('weak', 2), atk(9, 2)], 'Still copying. Still wet.'),
  foe('glass-eel', 'Glass Eel', '🐍', 2, 46, 'normal', [atk(7, 3), def(8), atk(13)], 'You see through it. It bites anyway.'),
  foe('vault-crab', 'Vault Crab', '🦀', 2, 68, 'normal', [def(16), atk(14), atk(10)], 'Its shell is a locked door.'),
  foe('choir-of-leaks', 'Choir of Leaks', '🎭', 2, 48, 'normal', [buff(3), atk(11), debuff('vuln', 2)], 'Harmonises with dripping.'),
  foe('paper-wraith', 'Paper Wraith', '👻', 2, 50, 'normal', [atk(8, 2), charge(), atk(20)], 'Folds itself into a threat.'),
  foe('the-binder', 'The Binder', '🧵', 2, 108, 'elite', [atk(15), summon(), def(16), atk(9, 2)], 'ELITE — stitches minions from spines.'),
  // Act 3 — The Burning Index
  foe('ember-knight', 'Ember Knight', '♞', 3, 74, 'normal', [atk(16), def(14), atk(10, 2)], 'Sworn to the last fire.'),
  foe('ash-seraph', 'Ash Seraph', '🪽', 3, 66, 'normal', [buff(3), atk(9, 3), debuff('weak', 2)], 'Wings of burnt letters.'),
  foe('index-beast', 'Index Beast', '🦁', 3, 88, 'normal', [atk(18), atk(11, 2), def(12)], 'It knows where you are filed.'),
  foe('censor', 'The Censor', '🚫', 3, 70, 'normal', [debuff('vuln', 2), atk(15), healSelf(10)], 'Deletes. Then deletes again.'),
  foe('pyre-priest', 'Pyre Priest', '🔥', 3, 72, 'normal', [charge(), atk(24), buff(2)], 'Sermons at 800 degrees.'),
  foe('grand-errata', 'Grand Errata', '📛', 3, 138, 'elite', [atk(12, 2), buff(3), atk(20), summon()], 'ELITE — every mistake, bound in one volume.'),
];

// 18 base + 12 expansion = 30 foes, plus the 3 bosses below = 33 total.
export const ENEMIES = [...BASE_ENEMIES, ...EXTRA_ENEMIES];

export const BOSSES = [
  foe('boss-mother-of-moths', 'Mother of Moths', '🦇', 1, 118, 'boss',
    [atk(12), summon(), atk(7, 3), buff(2), charge(), atk(24)], 'BOSS of the Sunken Stacks.'),
  foe('boss-flood-librarian', 'The Flood Librarian', '🐙', 2, 168, 'boss',
    [debuff('vuln', 2), atk(16), def(20), atk(10, 2), charge(), atk(30)], 'BOSS of the Flooded Vaults.'),
  foe('boss-first-flame', 'The First Flame', '☀️', 3, 205, 'boss',
    [atk(18), buff(3), atk(11, 3), debuff('weak', 2), charge(), atk(36)], 'FINAL BOSS — the fire that started the archive.'),
];

export function foesForAct(act, tier) {
  return ENEMIES.filter((e) => e.act === act && e.tier === tier);
}
export function bossForAct(act) { return BOSSES[act - 1]; }

// Human-readable intent, shown in the bubble above each foe.
export function intentLabel(intent, foeState) {
  const str = foeState ? foeState.str || 0 : 0;
  const weakMult = foeState && foeState.weak > 0 ? 0.75 : 1;
  switch (intent.kind) {
    case 'attack': {
      const each = Math.floor((intent.dmg + str + (foeState ? foeState.dmgBonus || 0 : 0)) * weakMult);
      return intent.hits > 1 ? `⚔ ${each}×${intent.hits}` : `⚔ ${each}`;
    }
    case 'defend': return `🛡 +${intent.block}`;
    case 'buff': return `⬆ STR +${intent.str}`;
    case 'debuff': return intent.what === 'weak' ? `💧 Weak ${intent.amt}` : `🎯 Vuln ${intent.amt}`;
    case 'charge': return '⚡ CHARGING';
    case 'summon': return '👥 SUMMON';
    case 'heal': return `💚 Heal ${intent.amt}`;
    default: return '?';
  }
}
