// v3 expansion catalogue: 38 fresh cards built around three combo keywords.
// FROST freezes a foe's shown intent for a turn (it skips acting, intent
// kept). INK draws, and every 3rd Ink card in a fight refunds 1 Energy and
// draws 1 more. CHAIN arcs flat damage to every OTHER living foe.
// Same row shape as the base catalogue so the engine treats them alike.

function card(id, name, type, rarity, cost, icon, text, fx, up) {
  return { id, name, type, rarity, cost, icon, text, fx, up: up || {} };
}

export const EXTRA_CARDS = [
  // ---- FROST: intent control ----
  card('frost-shard', 'Frost Shard', 'attack', 'common', 1, '❄️', 'Deal 6. Apply 1 Frost.', { dmg: 6, frost: 1 }, { dmg: 9 }),
  card('rime-lance', 'Rime Lance', 'attack', 'common', 1, '🧊', 'Deal 4. Apply 1 Frost. Draw 1.', { dmg: 4, frost: 1, draw: 1 }, { dmg: 7 }),
  card('cold-snap', 'Cold Snap', 'skill', 'common', 1, '🥶', 'Apply 1 Frost to ALL foes. Gain 5 Block.', { frost: 1, aoe: true, block: 5 }, { block: 9 }),
  card('glacier-wall', 'Glacier Wall', 'skill', 'common', 1, '🏔️', 'Gain 11 Block.', { block: 11 }, { block: 15 }),
  card('shatterpoint', 'Shatterpoint', 'attack', 'uncommon', 1, '💎', 'Deal 8. Frozen foes take +8.', { dmg: 8, shatter: 8 }, { dmg: 11, shatter: 11 }),
  card('deep-freeze', 'Deep Freeze', 'skill', 'uncommon', 2, '🌨️', 'Apply 2 Frost. Draw 1.', { frost: 2, draw: 1 }, { cost: 1 }),
  card('winter-verse', 'Winter Verse', 'attack', 'uncommon', 2, '🎼', 'Deal 9 to ALL. Apply 1 Frost to ALL.', { dmg: 9, frost: 1, aoe: true }, { dmg: 13 }),
  card('frostbite-script', 'Frostbite Script', 'attack', 'uncommon', 1, '✒️', 'Deal 5. Apply 1 Frost + 2 Poison.', { dmg: 5, frost: 1, poison: 2 }, { dmg: 8, poison: 4 }),
  card('absolute-zero', 'Absolute Zero', 'skill', 'rare', 3, '🌌', 'Apply 2 Frost to ALL. Gain 14 Block. Exhaust.', { frost: 2, aoe: true, block: 14, exhaust: true }, { cost: 2 }),
  card('heart-of-winter', 'Heart of Winter', 'power', 'rare', 2, '💙', 'POWER: Turn start, a random foe gains 1 Frost.', { power: 'heartWinter' }, { cost: 1 }),
  // ---- INK: draw engine ----
  card('ink-dart', 'Ink Dart', 'attack', 'common', 0, '🖋️', 'Deal 3. Ink 1.', { dmg: 3, ink: 1 }, { dmg: 5 }),
  card('blot', 'Blot', 'skill', 'common', 0, '⚫', 'Ink 2. Exhaust.', { ink: 2, exhaust: true }, { ink: 3 }),
  card('fresh-page', 'Fresh Page', 'skill', 'common', 1, '📃', 'Ink 2. Gain 4 Block.', { ink: 2, block: 4 }, { ink: 3 }),
  card('ink-lash', 'Ink Lash', 'attack', 'common', 1, '🪢', 'Deal 7. Ink 1.', { dmg: 7, ink: 1 }, { dmg: 10 }),
  card('calligraphy', 'Calligraphy', 'skill', 'uncommon', 1, '🖌️', 'Ink 3.', { ink: 3 }, { ink: 4 }),
  card('living-manuscript', 'Living Manuscript', 'attack', 'uncommon', 2, '📜', 'Deal 6 twice. Ink 2.', { dmg: 6, hits: 2, ink: 2 }, { dmg: 8 }),
  card('ink-flood', 'Ink Flood', 'skill', 'uncommon', 1, '🌊', 'Apply 3 Poison to ALL. Ink 1.', { poison: 3, aoe: true, ink: 1 }, { poison: 5 }),
  card('editors-eye', "Editor's Eye", 'skill', 'uncommon', 0, '👁️', 'Ink 1. Gain 1 Energy. Exhaust.', { ink: 1, energy: 1, exhaust: true }, { ink: 2 }),
  card('infinite-draft', 'Infinite Draft', 'skill', 'rare', 2, '♾️', 'Ink 5. Exhaust.', { ink: 5, exhaust: true }, { cost: 1 }),
  card('the-first-draft', 'The First Draft', 'power', 'rare', 2, '🌱', 'POWER: Every 3rd Ink also gains 6 Block.', { power: 'firstDraft' }, { cost: 1 }),
  // ---- STORM: chain arcs ----
  card('spark-arc', 'Spark Arc', 'attack', 'common', 1, '⚡', 'Deal 7. Chain 4.', { dmg: 7, chain: 4 }, { dmg: 10, chain: 6 }),
  card('static-touch', 'Static Touch', 'attack', 'common', 0, '✋', 'Deal 3. Chain 3. Exhaust.', { dmg: 3, chain: 3, exhaust: true }, { dmg: 5, chain: 5 }),
  card('copper-rod', 'Copper Rod', 'skill', 'common', 1, '🥢', 'Gain 6 Block. Chain 4.', { block: 6, chain: 4, chainNoTarget: true }, { block: 9, chain: 6 }),
  card('fork-lightning', 'Fork Lightning', 'attack', 'uncommon', 1, '🔱', 'Deal 6. Chain 8.', { dmg: 6, chain: 8 }, { dmg: 9, chain: 11 }),
  card('thunder-verse', 'Thunder Verse', 'attack', 'uncommon', 2, '🌩️', 'Deal 11. Chain 7. Draw 1.', { dmg: 11, chain: 7, draw: 1 }, { dmg: 15, chain: 10 }),
  card('storm-shelter', 'Storm Shelter', 'skill', 'uncommon', 1, '⛺', 'Gain 9 Block. Gain 1 Energy.', { block: 9, energy: 1 }, { block: 13 }),
  card('ball-lightning', 'Ball Lightning', 'attack', 'uncommon', 2, '🔮', 'Deal 5 three times. Chain 5.', { dmg: 5, hits: 3, chain: 5 }, { dmg: 7, chain: 8 }),
  card('overcharge', 'Overcharge', 'skill', 'uncommon', 0, '🔋', 'Gain 2 Energy. Lose 3 HP. Exhaust.', { energy: 2, selfHp: 3, exhaust: true }, { energy: 3 }),
  card('tempest-finale', 'Tempest Finale', 'attack', 'rare', 3, '🌀', 'Deal 16. Chain 14.', { dmg: 16, chain: 14 }, { dmg: 21, chain: 19 }),
  card('eye-of-storm', 'Eye of the Storm', 'power', 'rare', 2, '👁️‍🗨️', 'POWER: Chain damage +3.', { power: 'eyeStorm' }, { cost: 1 }),
  // ---- cross-archetype bridges ----
  card('frost-ink-seal', 'Frost-Ink Seal', 'skill', 'common', 1, '🔏', 'Apply 1 Frost. Ink 1.', { frost: 1, ink: 1 }, { ink: 2 }),
  card('charged-rime', 'Charged Rime', 'attack', 'uncommon', 1, '❄️', 'Deal 6. Chain 5. Apply 1 Frost.', { dmg: 6, chain: 5, frost: 1 }, { dmg: 9, chain: 8 }),
  card('ember-ink', 'Ember Ink', 'attack', 'common', 1, '🔥', 'Deal 6. Apply 3 Burn. Ink 1.', { dmg: 6, burn: 3, ink: 1 }, { dmg: 9, burn: 4 }),
  card('ward-of-pages', 'Ward of Pages', 'skill', 'uncommon', 2, '📚', 'Gain 14 Block. Ink 2.', { block: 14, ink: 2 }, { block: 19 }),
  card('glacial-execution', 'Glacial Execution', 'attack', 'rare', 2, '🪓', 'Deal 14. Frozen foes take +14.', { dmg: 14, shatter: 14 }, { dmg: 19, shatter: 19 }),
  card('storm-of-quills', 'Storm of Quills', 'attack', 'rare', 2, '🪶', 'Deal 4 to ALL three times. Ink 2.', { dmg: 4, hits: 3, aoe: true, ink: 2 }, { dmg: 6 }),
  card('lantern-overdrive', 'Lantern Overdrive', 'skill', 'rare', 1, '🏮', 'Gain 2 Energy. Ink 2. Exhaust.', { energy: 2, ink: 2, exhaust: true }, { ink: 3 }),
  card('final-annotation', 'Final Annotation', 'attack', 'rare', 2, '📌', 'Deal 12. Apply 2 Vulnerable. Chain 6.', { dmg: 12, vuln: 2, chain: 6 }, { dmg: 17, chain: 9 }),
];
