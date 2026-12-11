// Keeps flat defensive abilities proportional to enemy health as waves scale.
export function getEnemyDefensiveStats(definition, healthScale = 1) {
  const scale = Number.isFinite(healthScale) && healthScale > 0 ? healthScale : 1;
  return {
    shieldHp: Math.max(0, (Number(definition?.shield) || 0) * scale),
    regenAmount: Math.max(0, (Number(definition?.regenAmount) || 0) * scale),
    healAmount: Math.max(0, (Number(definition?.healAmount) || 0) * scale)
  };
}
