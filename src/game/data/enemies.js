// Active enemy catalogue for Phase 8. Enemy layers determine which towers can attack them.
export const ENEMY_DEFINITIONS = Object.freeze({
  infantry: Object.freeze({ id: 'infantry', name: 'Infantry', implemented: true, layer: 'ground', health: 4, speed: 52, armor: 0, magicResistance: 0, reward: 16, score: 100, color: 0xc85c58, shape: 'soldier' }),
  scout: Object.freeze({ id: 'scout', name: 'Scout', implemented: true, layer: 'ground', health: 2.5, speed: 82, armor: 0, magicResistance: 0, reward: 18, score: 120, color: 0xe0b65e, shape: 'scout' }),
  raider: Object.freeze({ id: 'raider', name: 'Raider', implemented: true, layer: 'ground', health: 3.5, speed: 64, armor: 0, magicResistance: 0, reward: 22, score: 145, color: 0xd28b55, shape: 'raider', burstDuration: 1.6, burstCooldown: 5.8 }),
  armored: Object.freeze({ id: 'armored', name: 'Armored Unit', implemented: true, layer: 'ground', health: 8, speed: 33, armor: 1, magicResistance: 0, reward: 30, score: 180, color: 0x7f91a1, shape: 'armored' }),
  flyer: Object.freeze({ id: 'flyer', name: 'Sky Raider', implemented: true, layer: 'air', health: 3.5, speed: 70, armor: 0, magicResistance: 0, reward: 26, score: 160, color: 0x9f86ce, shape: 'flyer' }),
  support: Object.freeze({ id: 'support', name: 'Field Medic', implemented: true, layer: 'ground', health: 5, speed: 39, armor: 0, magicResistance: 1, reward: 34, score: 210, color: 0x75ad82, shape: 'support', healRadius: 100, healAmount: 0.45 }),
  elite: Object.freeze({ id: 'elite', name: 'Elite Vanguard', implemented: true, layer: 'ground', health: 13, speed: 31, armor: 2, magicResistance: 1, reward: 46, score: 280, color: 0xc17c5d, shape: 'elite' }),
  shieldbearer: Object.freeze({ id: 'shieldbearer', name: 'Shieldbearer', implemented: true, layer: 'ground', health: 6, speed: 36, armor: 1, magicResistance: 0, shield: 5, reward: 34, score: 220, color: 0x6d9eb0, shape: 'shieldbearer' }),
  regenerator: Object.freeze({ id: 'regenerator', name: 'Regenerator', implemented: true, layer: 'ground', health: 7, speed: 34, armor: 0, magicResistance: 1, regenAmount: .65, regenCooldown: 1.1, reward: 38, score: 245, color: 0x83b77a, shape: 'regenerator' }),
  boss: Object.freeze({ id: 'boss', name: 'Campaign Boss', implemented: true, layer: 'ground', health: 120, speed: 21, armor: 2, magicResistance: 1, reward: 180, score: 1500, color: 0xb66a4d, shape: 'boss' })
});
