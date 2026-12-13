// The three playable classes of v3. Each starts a run with its own deck,
// HP pool, gold, starting relic, identity colour and a passive that is
// checked by id in the combat engine — a Frost run and a Storm run play
// nothing alike, which is the point.

export const CLASSES = [
  {
    id: 'archivist',
    name: 'Lantern Archivist',
    icon: '🧙‍♀️',
    color: '#ffb35c',
    hp: 82,
    gold: 99,
    relic: 'brass-lantern',
    passiveName: 'KINDLED',
    passive: 'Start each fight with 8 Block. Burn + Poison + Vulnerable combos.',
    deck: [
      'ember-jab', 'ember-jab', 'ember-jab', 'ember-jab',
      'lantern-guard', 'lantern-guard', 'lantern-guard', 'lantern-guard',
      'kindle', 'ash-slash', 'ember-ink',
    ],
  },
  {
    id: 'frost-scribe',
    name: 'Frost Scribe',
    icon: '🧝‍♀️',
    color: '#7ad8ff',
    hp: 74,
    gold: 85,
    relic: 'frost-prism',
    passiveName: 'DEEP FROST',
    passive: 'Frost you apply is +1. Frozen foes skip their shown intent.',
    deck: [
      'frost-shard', 'frost-shard', 'frost-shard',
      'glacier-wall', 'glacier-wall', 'glacier-wall',
      'rime-lance', 'cold-snap', 'frost-ink-seal', 'ink-dart',
    ],
  },
  {
    id: 'storm-binder',
    name: 'Storm Binder',
    icon: '🧑‍🎤',
    color: '#c99aff',
    hp: 70,
    gold: 110,
    relic: 'storm-coil',
    passiveName: 'TEMPEST',
    passive: 'Chain damage is +3. Arcs punish crowded rooms.',
    deck: [
      'spark-arc', 'spark-arc', 'spark-arc',
      'copper-rod', 'copper-rod', 'lantern-guard', 'lantern-guard',
      'static-touch', 'ink-lash', 'blot',
    ],
  },
];

export function classById(id) {
  return CLASSES.find((c) => c.id === id) || CLASSES[0];
}
