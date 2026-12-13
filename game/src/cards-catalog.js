// The 48-card catalogue of EMBERLEDGER: every card the Lantern Archivist can
// draft, buy or find. One compact row per card; the combat engine reads the
// effect fields, the renderers read name, cost, rarity and the rules text.
// Upgrading a card (campfire, events) adds the "+" numbers in `up`.

import { EXTRA_CARDS } from './cards-expansion.js';

function card(id, name, type, rarity, cost, icon, text, fx, up) {
  return { id, name, type, rarity, cost, icon, text, fx, up: up || {} };
}

export const CARD_TYPES = { attack: 'ATTACK', skill: 'SKILL', power: 'POWER' };

const BASE_CARDS = [
  // ---- starter & common attacks ----
  card('ember-jab', 'Ember Jab', 'attack', 'common', 1, '🔥', 'Deal 6 damage.', { dmg: 6 }, { dmg: 9 }),
  card('ash-slash', 'Ash Slash', 'attack', 'common', 1, '🗡️', 'Deal 8 damage.', { dmg: 8 }, { dmg: 11 }),
  card('twin-sparks', 'Twin Sparks', 'attack', 'common', 1, '✨', 'Deal 4 damage twice.', { dmg: 4, hits: 2 }, { dmg: 6 }),
  card('cinder-throw', 'Cinder Throw', 'attack', 'common', 1, '☄️', 'Deal 5. Apply 3 Burn.', { dmg: 5, burn: 3 }, { dmg: 7, burn: 4 }),
  card('ink-needle', 'Ink Needle', 'attack', 'common', 0, '🪡', 'Deal 3. Apply 2 Poison.', { dmg: 3, poison: 2 }, { dmg: 5, poison: 3 }),
  card('sweeping-flame', 'Sweeping Flame', 'attack', 'common', 1, '🌊', 'Deal 5 damage to ALL foes.', { dmg: 5, aoe: true }, { dmg: 8 }),
  card('heavy-ledger', 'Heavy Ledger', 'attack', 'common', 2, '📕', 'Deal 15 damage.', { dmg: 15 }, { dmg: 20 }),
  card('expose-page', 'Expose Page', 'attack', 'common', 1, '📄', 'Deal 6. Apply 2 Vulnerable.', { dmg: 6, vuln: 2 }, { dmg: 9, vuln: 3 }),
  card('dampen-verse', 'Dampen Verse', 'attack', 'common', 1, '💧', 'Deal 6. Apply 2 Weak.', { dmg: 6, weak: 2 }, { dmg: 9, weak: 3 }),
  card('hook-and-chain', 'Hook & Chain', 'attack', 'common', 1, '⛓️', 'Deal 7. Gain 5 Block.', { dmg: 7, block: 5 }, { dmg: 10, block: 7 }),
  // ---- common skills ----
  card('lantern-guard', 'Lantern Guard', 'skill', 'common', 1, '🏮', 'Gain 7 Block.', { block: 7 }, { block: 10 }),
  card('paper-shield', 'Paper Shield', 'skill', 'common', 1, '🛡️', 'Gain 5 Block. Draw 1.', { block: 5, draw: 1 }, { block: 8 }),
  card('kindle', 'Kindle', 'skill', 'common', 0, '🕯️', 'Draw 2 cards. Exhaust.', { draw: 2, exhaust: true }, { draw: 3 }),
  card('marginalia', 'Marginalia', 'skill', 'common', 1, '✒️', 'Draw 2 cards.', { draw: 2 }, { draw: 3 }),
  card('steady-breath', 'Steady Breath', 'skill', 'common', 1, '🌬️', 'Gain 8 Block. Retain.', { block: 8, retain: true }, { block: 12 }),
  card('oil-flask', 'Oil Flask', 'skill', 'common', 1, '🧴', 'Apply 4 Burn to ALL foes.', { burn: 4, aoe: true }, { burn: 6 }),
  card('venom-ink', 'Venom Ink', 'skill', 'common', 1, '🧪', 'Apply 5 Poison.', { poison: 5 }, { poison: 8 }),
  card('second-wind', 'Second Wind', 'skill', 'common', 1, '🍃', 'Gain 1 Energy. Draw 1.', { energy: 1, draw: 1 }, { energy: 2 }),
  // ---- uncommon attacks ----
  card('triple-rhyme', 'Triple Rhyme', 'attack', 'uncommon', 2, '🎵', 'Deal 5 damage 3 times.', { dmg: 5, hits: 3 }, { dmg: 7 }),
  card('furnace-slam', 'Furnace Slam', 'attack', 'uncommon', 2, '🔨', 'Deal 12. Apply 3 Burn.', { dmg: 12, burn: 3 }, { dmg: 16, burn: 4 }),
  card('glass-dagger', 'Glass Dagger', 'attack', 'uncommon', 0, '🔪', 'Deal 7. Exhaust.', { dmg: 7, exhaust: true }, { dmg: 11 }),
  card('crossed-out', 'Crossed Out', 'attack', 'uncommon', 1, '❌', 'Deal 9. If foe is Vulnerable, draw 1.', { dmg: 9, drawIfVuln: 1 }, { dmg: 13 }),
  card('wildfire-verse', 'Wildfire Verse', 'attack', 'uncommon', 2, '🌋', 'Deal 9 to ALL. Apply 2 Burn to ALL.', { dmg: 9, burn: 2, aoe: true }, { dmg: 12, burn: 3 }),
  card('serpent-script', 'Serpent Script', 'attack', 'uncommon', 1, '🐍', 'Deal 4. Apply 4 Poison. Draw 1.', { dmg: 4, poison: 4, draw: 1 }, { dmg: 6, poison: 6 }),
  card('reckoning', 'Reckoning', 'attack', 'uncommon', 2, '⚖️', 'Deal 10 + your Block as damage.', { dmg: 10, dmgFromBlock: true }, { dmg: 14 }),
  card('blood-ink', 'Blood Ink', 'attack', 'uncommon', 1, '🩸', 'Lose 3 HP. Deal 14. Draw 1.', { dmg: 14, selfHp: 3, draw: 1 }, { dmg: 19 }),
  // ---- uncommon skills ----
  card('iron-binding', 'Iron Binding', 'skill', 'uncommon', 2, '🔒', 'Gain 16 Block.', { block: 16 }, { block: 22 }),
  card('blurred-lines', 'Blurred Lines', 'skill', 'uncommon', 1, '🌫️', 'Gain 6 Block. Apply 2 Weak to ALL.', { block: 6, weak: 2, aoe: true }, { block: 9, weak: 3 }),
  card('foot-note', 'Footnote', 'skill', 'uncommon', 0, '📌', 'Draw 1. Gain 1 Energy. Exhaust.', { draw: 1, energy: 1, exhaust: true }, { draw: 2 }),
  card('rewind', 'Rewind the Reel', 'skill', 'uncommon', 1, '⏪', 'Draw 3. Discard nothing. Ethereal.', { draw: 3, ethereal: true }, { draw: 4 }),
  card('cauterize', 'Cauterize', 'skill', 'uncommon', 1, '❤️‍🔥', 'Heal 6 HP. Exhaust.', { heal: 6, exhaust: true }, { heal: 10 }),
  card('golden-margin', 'Golden Margin', 'skill', 'uncommon', 1, '🪙', 'Gain 18 Gold. Draw 1.', { gold: 18, draw: 1 }, { gold: 28 }),
  card('shattering-ward', 'Shattering Ward', 'skill', 'uncommon', 1, '💠', 'Gain 9 Block. Deal 5 to ALL.', { block: 9, dmg: 5, aoe: true }, { block: 13, dmg: 7 }),
  // ---- powers (uncommon) ----
  card('slow-burn', 'Slow Burn', 'power', 'uncommon', 1, '♨️', 'POWER: At turn start, ALL foes gain 2 Burn.', { power: 'slowBurn' }, { powerAmt: 3 }),
  card('thick-cover', 'Thick Cover', 'power', 'uncommon', 1, '📘', 'POWER: At turn start, gain 4 Block.', { power: 'thickCover' }, { powerAmt: 6 }),
  card('sharp-quill', 'Sharp Quill', 'power', 'uncommon', 1, '🪶', 'POWER: Gain 2 Strength.', { str: 2, power: 'sharpQuill' }, { str: 3 }),
  card('thorned-binding', 'Thorned Binding', 'power', 'uncommon', 1, '🌵', 'POWER: When hit, deal 3 back.', { power: 'thorns' }, { powerAmt: 5 }),
  // ---- rare attacks ----
  card('final-chapter', 'Final Chapter', 'attack', 'rare', 3, '📖', 'Deal 28 damage. Exhaust.', { dmg: 28, exhaust: true }, { dmg: 38 }),
  card('meteor-margin', 'Meteor Margin', 'attack', 'rare', 2, '🌠', 'Deal 7 damage 4 times.', { dmg: 7, hits: 4 }, { dmg: 9 }),
  card('pyre-storm', 'Pyre Storm', 'attack', 'rare', 3, '🔆', 'Deal 14 to ALL. Apply 4 Burn to ALL.', { dmg: 14, burn: 4, aoe: true }, { dmg: 18, burn: 5 }),
  card('executioners-note', "Executioner's Note", 'attack', 'rare', 2, '✂️', 'Deal 16. Double vs Vulnerable foes.', { dmg: 16, doubleVsVuln: true }, { dmg: 22 }),
  card('plague-appendix', 'Plague Appendix', 'attack', 'rare', 2, '☠️', 'Apply 9 Poison to ALL foes.', { poison: 9, aoe: true }, { poison: 13 }),
  // ---- rare skills & powers ----
  card('archivists-eye', "Archivist's Eye", 'skill', 'rare', 1, '👁️', 'Draw 4 cards. Exhaust.', { draw: 4, exhaust: true }, { cost: 0 }),
  card('unwritten-page', 'Unwritten Page', 'skill', 'rare', 0, '🤍', 'Gain 2 Energy. Draw 2. Exhaust.', { energy: 2, draw: 2, exhaust: true }, { energy: 3 }),
  card('phoenix-errata', 'Phoenix Errata', 'skill', 'rare', 2, '🐦‍🔥', 'Heal 14 HP. Gain 10 Block. Exhaust.', { heal: 14, block: 10, exhaust: true }, { heal: 20, block: 14 }),
  card('eternal-flame', 'Eternal Flame', 'power', 'rare', 2, '🕯️', 'POWER: +1 Energy every turn.', { power: 'eternalFlame' }, { cost: 1 }),
  card('living-index', 'Living Index', 'power', 'rare', 2, '🗂️', 'POWER: Draw 1 extra card each turn.', { power: 'livingIndex' }, { cost: 1 }),
  card('wrath-of-margins', 'Wrath of Margins', 'power', 'rare', 2, '💢', 'POWER: Gain 4 Strength. Lose 4 HP.', { str: 4, selfHp: 4, power: 'wrath' }, { str: 6 }),
];

// 48 base + 38 expansion = 86 cards in the live catalogue.
export const CARDS = [...BASE_CARDS, ...EXTRA_CARDS];

export const STARTER_DECK_IDS = [
  'ember-jab', 'ember-jab', 'ember-jab', 'ember-jab',
  'lantern-guard', 'lantern-guard', 'lantern-guard', 'lantern-guard',
  'kindle', 'ash-slash',
];

const byId = new Map(CARDS.map((c) => [c.id, c]));
export function cardById(id) { return byId.get(id); }

// Rules text rebuilt from effect fields, so an upgraded card always shows
// its real "+" numbers instead of the base card's text.
export function describeEffects(fx) {
  const parts = [];
  if (fx.selfHp) parts.push(`Lose ${fx.selfHp} HP`);
  if (fx.dmg) parts.push(`Deal ${fx.dmg}${fx.hits ? ` damage ${fx.hits} times` : fx.aoe ? ' to ALL foes' : ' damage'}${fx.dmgFromBlock ? ' + your Block' : ''}${fx.doubleVsVuln ? ', double vs Vulnerable' : ''}`);
  if (fx.block) parts.push(`Gain ${fx.block} Block`);
  if (fx.burn) parts.push(`Apply ${fx.burn} Burn${fx.aoe ? ' to ALL' : ''}`);
  if (fx.poison) parts.push(`Apply ${fx.poison} Poison${fx.aoe ? ' to ALL' : ''}`);
  if (fx.vuln) parts.push(`Apply ${fx.vuln} Vulnerable`);
  if (fx.weak) parts.push(`Apply ${fx.weak} Weak${fx.aoe ? ' to ALL' : ''}`);
  if (fx.str) parts.push(`Gain ${fx.str} Strength`);
  if (fx.energy) parts.push(`Gain ${fx.energy} Energy`);
  if (fx.draw) parts.push(`Draw ${fx.draw} card${fx.draw > 1 ? 's' : ''}`);
  if (fx.frost) parts.push(`Apply ${fx.frost} Frost${fx.aoe ? ' to ALL' : ''}`);
  if (fx.chain) parts.push(`Chain ${fx.chain} to other foes`);
  if (fx.ink) parts.push(`Ink ${fx.ink} (draw ${fx.ink})`);
  if (fx.shatter) parts.push(`Frozen foes take +${fx.shatter}`);
  if (fx.drawIfVuln) parts.push('If foe is Vulnerable, draw 1');
  if (fx.heal) parts.push(`Heal ${fx.heal} HP`);
  if (fx.gold) parts.push(`Gain ${fx.gold} Gold`);
  if (fx.power && !fx.str) parts.push('POWER');
  if (fx.retain) parts.push('Retain');
  if (fx.ethereal) parts.push('Ethereal');
  if (fx.exhaust) parts.push('Exhaust');
  return parts.join('. ') + '.';
}

// A deck entry is { id, upgraded }. resolveCard merges the "+" numbers in.
export function resolveCard(entry) {
  const base = byId.get(entry.id);
  if (!entry.upgraded) return { ...base, upgraded: false };
  const fx = { ...base.fx };
  let cost = base.cost;
  for (const [k, v] of Object.entries(base.up)) {
    if (k === 'cost') cost = v; else fx[k] = v;
  }
  const text = fx.power && base.type === 'power' && !fx.str && !fx.dmg
    ? base.text.replace(/\d+/, String(fx.powerAmt || base.text.match(/\d+/)?.[0] || ''))
    : describeEffects(fx);
  return { ...base, cost, fx, text, upgraded: true, name: base.name + '+' };
}

export function cardsByRarity(rarity) { return CARDS.filter((c) => c.rarity === rarity); }
