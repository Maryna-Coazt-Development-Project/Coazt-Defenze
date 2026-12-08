// Coazt Defenze tower catalogue.
// Only Marksman is enabled in Phase 4.1. Other families are definitions for
// upcoming implementation stages, not selectable gameplay features yet.
export const TOWER_DEFINITIONS = Object.freeze({
  marksman: Object.freeze({
    id: 'marksman',
    name: 'Marksman Tower',
    role: 'precision',
    implemented: true,
    cost: 60,
    range: 155,
    damage: 1,
    fireRate: 0.72,
    targetLayers: ['ground'],
    description: 'A reliable single-target defensive tower.'
  }),
  artillery: Object.freeze({
    id: 'artillery',
    name: 'Artillery Tower',
    role: 'area-damage',
    implemented: false,
    cost: 100,
    range: 175,
    damage: 4,
    fireRate: 2.1,
    targetLayers: ['ground'],
    description: 'Heavy area damage; planned for Phase 4.2.'
  }),
  energy: Object.freeze({
    id: 'energy',
    name: 'Energy Tower',
    role: 'arcane',
    implemented: false,
    cost: 90,
    range: 165,
    damage: 2,
    fireRate: 1.15,
    targetLayers: ['ground', 'air'],
    description: 'Special damage and disruption; planned for Phase 4.2.'
  }),
  barracks: Object.freeze({
    id: 'barracks',
    name: 'Barracks Tower',
    role: 'blocking',
    implemented: false,
    cost: 85,
    range: 0,
    damage: 0,
    fireRate: 0,
    targetLayers: ['ground'],
    description: 'Deploys blocking defenders; planned for a later Phase 4 stage.'
  })
});

export const ACTIVE_TOWER_IDS = Object.freeze(
  Object.values(TOWER_DEFINITIONS).filter(tower => tower.implemented).map(tower => tower.id)
);
