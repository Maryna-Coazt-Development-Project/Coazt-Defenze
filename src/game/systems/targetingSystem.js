import { isInRange, isTargetable } from './combatMath.js';

// Selects the nearest valid enemy. The function is pure and can be tested
// independently from Phaser rendering and scene lifecycle.
export function selectNearestTarget(tower, enemies, towerDefinition, enemyDefinitions) {
  if (!tower || !Array.isArray(enemies)) return null;

  let selected = null;
  let selectedDistance = Infinity;

  for (const enemy of enemies) {
    if (!enemy?.alive || enemy.hp <= 0) continue;
    const definition = enemyDefinitions[enemy.typeId];
    if (!isTargetable(towerDefinition, definition)) continue;
    if (!isInRange(tower, enemy, towerDefinition.range)) continue;

    const distance = Math.hypot(enemy.x - tower.x, enemy.y - tower.y);
    if (distance < selectedDistance) {
      selected = enemy;
      selectedDistance = distance;
    }
  }

  return selected;
}
