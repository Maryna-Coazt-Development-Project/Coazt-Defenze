// Data-driven enemy catalogue. The basic infantry is the only active enemy
// until specialised behaviours are implemented in Phase 4.4.
export const ENEMY_DEFINITIONS = Object.freeze({
  infantry: Object.freeze({
    id: 'infantry',
    name: 'Infantry',
    implemented: true,
    layer: 'ground',
    health: 2,
    speed: 59,
    armor: 0,
    magicResistance: 0,
    reward: 20,
    score: 100
  }),
  scout: Object.freeze({
    id: 'scout', name: 'Scout', implemented: false, layer: 'ground',
    health: 1, speed: 88, armor: 0, magicResistance: 0, reward: 24, score: 120
  }),
  armored: Object.freeze({
    id: 'armored', name: 'Armored Unit', implemented: false, layer: 'ground',
    health: 5, speed: 38, armor: 1, magicResistance: 0, reward: 35, score: 180
  }),
  flyer: Object.freeze({
    id: 'flyer', name: 'Flying Unit', implemented: false, layer: 'air',
    health: 2, speed: 76, armor: 0, magicResistance: 0, reward: 30, score: 160
  }),
  support: Object.freeze({
    id: 'support', name: 'Support Unit', implemented: false, layer: 'ground',
    health: 3, speed: 44, armor: 0, magicResistance: 0, reward: 40, score: 200
  })
});
