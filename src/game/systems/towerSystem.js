import { TOWER_DEFINITIONS, TOWER_SPECIALISATIONS } from '../data/towers.js';

export const SELL_REFUND_RATE = .70;
export function getTowerCost(typeId) { return TOWER_DEFINITIONS[typeId]?.cost ?? null; }
export function canAffordTower(credits, typeId) {
  const cost = getTowerCost(typeId);
  return cost !== null && Number(credits) >= cost;
}
export function createTowerState(typeId, x, y) {
  const definition = TOWER_DEFINITIONS[typeId];
  if (!definition) throw new Error(`Unknown tower: ${typeId}`);
  return { typeId, x, y, level: 1, specialisation: null, totalSpent: definition.cost };
}
export function getUpgradeCost(tower) {
  if (!tower || tower.level >= 3) return null;
  const baseCost = TOWER_DEFINITIONS[tower.typeId]?.cost;
  if (baseCost == null) return null;
  return tower.level === 1 ? Math.ceil(baseCost * .8) : Math.ceil(baseCost * 1.25);
}
export function upgradeTower(tower) {
  const cost = getUpgradeCost(tower);
  if (cost === null) return null;
  return { ...tower, level: tower.level + 1, totalSpent: (tower.totalSpent || 0) + cost };
}
export function specialiseTower(tower, specialisationId) {
  if (!tower || tower.level !== 2) return null;
  const choice = TOWER_SPECIALISATIONS[tower.typeId]?.find(item => item.id === specialisationId);
  if (!choice) return null;
  const cost = getUpgradeCost(tower);
  return { ...tower, level: 3, specialisation: specialisationId, totalSpent: (tower.totalSpent || 0) + cost };
}
export function getTowerStats(tower) {
  const definition = TOWER_DEFINITIONS[tower?.typeId];
  if (!definition) return null;
  const specialisation = TOWER_SPECIALISATIONS[tower.typeId]?.find(item => item.id === tower.specialisation);
  const tier = tower.level >= 2 ? { damage: 1.5, range: 1.08, fireRate: .9 } : {};
  return {
    damage: definition.damage * (tier.damage || 1) * (specialisation?.damage || 1),
    range: definition.range * (tier.range || 1) * (specialisation?.range || 1),
    fireRate: definition.fireRate * (tier.fireRate || 1) * (specialisation?.fireRate || 1),
    splashRadius: (definition.splashRadius || 0) * (specialisation?.splashRadius || 1),
    slow: Boolean(specialisation?.slow || definition.slow),
    slowDuration: specialisation?.slowDuration || definition.slowDuration || 2.2,
    chainCount: specialisation?.chainCount ?? definition.chainCount ?? 0,
    chainDamage: specialisation?.chainDamage ?? (tower.specialisation === 'overload' ? .9 : definition.chainDamage || .65),
    defenderHp: specialisation?.defenderHp || 1,
    shatterMultiplier: tower.specialisation === 'shatter' ? 1.65 : 1,
    armorPierce: tower.specialisation === 'sniper' ? 2 : 0,
    criticalChance: tower.specialisation === 'sniper' ? .2 : 0,
    criticalMultiplier: tower.specialisation === 'sniper' ? 2 : 1
  };
}
export function getSellRefund(tower) {
  return Math.floor((tower?.totalSpent || 0) * SELL_REFUND_RATE);
}
