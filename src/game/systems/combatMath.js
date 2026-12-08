// Pure combat calculations: no Phaser objects or scene dependencies.
export function calculateDamage({ baseDamage, armor = 0, resistance = 0, damageType = 'physical' }) {
  const raw = Math.max(0, Number(baseDamage) || 0);
  const mitigation = damageType === 'magic' ? resistance : armor;
  return Math.max(0, raw - Math.max(0, Number(mitigation) || 0));
}

export function isTargetable(towerDefinition, enemyDefinition) {
  return Boolean(
    towerDefinition &&
    enemyDefinition &&
    towerDefinition.targetLayers?.includes(enemyDefinition.layer)
  );
}

export function isInRange(origin, target, range) {
  if (!origin || !target || !Number.isFinite(range) || range < 0) return false;
  return Math.hypot(target.x - origin.x, target.y - origin.y) <= range;
}
