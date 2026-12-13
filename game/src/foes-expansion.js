// v3 bestiary expansion: 12 more foes, four per act, one new elite each act.
// Same row shape and intent vocabulary as the base bestiary, so every new
// foe telegraphs attack / defend / buff / debuff / charge / summon / heal.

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

export const EXTRA_ENEMIES = [
  // Act 1 — The Sunken Stacks (green ink dark)
  foe('margin-rat', 'Margin Rat', '🐀', 1, 24, 'normal', [atk(6), atk(4, 2), def(5)], 'Lives in the white space.'),
  foe('candle-wraith', 'Candle Wraith', '🕯️', 1, 32, 'normal', [debuff('weak', 1), atk(9), charge(), atk(14)], 'Your light, remembered wrong.'),
  foe('index-imp', 'Index Imp', '😈', 1, 28, 'normal', [buff(2), atk(8), atk(5, 2)], 'Files you under "prey".'),
  foe('the-archivist-shadow', "Archivist's Shadow", '🌑', 1, 86, 'elite', [atk(11), debuff('vuln', 1), atk(7, 2), def(12)], 'ELITE — it knows your deck by heart.'),
  // Act 2 — The Flooded Vaults (teal flood)
  foe('brine-sprite', 'Brine Sprite', '🧚', 2, 44, 'normal', [atk(8, 2), debuff('weak', 2), atk(12)], 'Salt in every wound.'),
  foe('sunken-knight', 'Sunken Knight', '🤿', 2, 72, 'normal', [def(14), atk(15), atk(9, 2)], 'Still guarding a drowned door.'),
  foe('leech-ledger', 'Leech Ledger', '🪱', 2, 54, 'normal', [atk(10), healSelf(9), atk(7, 2)], 'Every page drinks.'),
  foe('drowned-choir-master', 'Drowned Choirmaster', '🎼', 2, 118, 'elite', [summon(), atk(14), buff(3), atk(8, 3)], 'ELITE — the flood sings in parts.'),
  // Act 3 — The Burning Index (ember red)
  foe('cinder-hound', 'Cinder Hound', '🐕', 3, 62, 'normal', [atk(9, 2), atk(15), def(8)], 'Fetches burning sticks. Yours.'),
  foe('glass-phoenix', 'Glass Phoenix', '🦚', 3, 78, 'normal', [charge(), atk(22), healSelf(12), atk(12)], 'Reborn, sharper each time.'),
  foe('errata-golem', 'Errata Golem', '🧱', 3, 96, 'normal', [def(18), atk(17), debuff('vuln', 2)], 'Built from corrected mistakes.'),
  foe('keeper-of-last-page', 'Keeper of the Last Page', '📕', 3, 152, 'elite', [atk(13, 2), charge(), atk(26), summon(), def(16)], 'ELITE — nobody reads past him.'),
];
