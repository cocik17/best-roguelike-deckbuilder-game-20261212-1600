// Ascension 0-10: the meta difficulty ladder. Every rung is a real,
// cumulative modifier wired into foe spawning, intent damage, shop
// prices and the hero's starting HP — pick a rung on the class screen
// and the whole run obeys it. The HUD shows the rung all run long.

export const ASCENSION_LADDER = [
  'The archive as written.',
  'Foes have +8% HP.',
  'Foe attacks deal +1 damage.',
  'Elites have +15% HP.',
  'Bosses have +12% HP.',
  'Start with -10 Max HP.',
  'Foe attacks deal +1 more damage.',
  'Foes have +10% more HP.',
  'Shop prices are +15%.',
  'Elites and bosses deal +2 damage.',
  'Bosses have +15% more HP and deal +2 damage.',
];

export const ASCENSION_MAX = ASCENSION_LADDER.length - 1;

export function clampAscension(level) {
  return Math.max(0, Math.min(ASCENSION_MAX, Math.floor(level) || 0));
}

// Cumulative modifiers for a rung. spawnFoe reads hpMult / eliteHpMult /
// bossHpMult / dmgBonus; the shop reads priceMult; run creation reads
// heroHpPenalty.
export function ascensionMods(level) {
  const a = clampAscension(level);
  return {
    level: a,
    hpMult: 1 + (a >= 1 ? 0.08 : 0) + (a >= 7 ? 0.10 : 0),
    eliteHpMult: 1 + (a >= 3 ? 0.15 : 0),
    bossHpMult: 1 + (a >= 4 ? 0.12 : 0) + (a >= 10 ? 0.15 : 0),
    dmgBonus: (a >= 2 ? 1 : 0) + (a >= 6 ? 1 : 0),
    eliteBossDmgBonus: (a >= 9 ? 2 : 0),
    bossDmgBonus: (a >= 10 ? 2 : 0),
    heroHpPenalty: a >= 5 ? 10 : 0,
    priceMult: a >= 8 ? 1.15 : 1,
  };
}

export function ascensionLabel(level) {
  const a = clampAscension(level);
  return a === 0 ? 'ASCENSION 0' : `ASCENSION ${a}`;
}
