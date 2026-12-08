import test from 'node:test';
import assert from 'node:assert/strict';
import { TOWER_DEFINITIONS, ACTIVE_TOWER_IDS, TOWER_SPECIALISATIONS } from '../game/data/towers.js';
import { ENEMY_DEFINITIONS } from '../game/data/enemies.js';
import { calculateDamage, isInRange, isTargetable } from '../game/systems/combatMath.js';
import { selectNearestTarget } from '../game/systems/targetingSystem.js';
import { createWavePlan } from '../game/systems/waveDirector.js';
import { canAffordTower, createTowerState, getUpgradeCost, upgradeTower, specialiseTower, getSellRefund, getTowerStats } from '../game/systems/towerSystem.js';

test('all four Phase 4B tower families are active and have distinct roles',()=>{assert.deepEqual(ACTIVE_TOWER_IDS,['marksman','artillery','arcane','barracks']);assert.equal(new Set(ACTIVE_TOWER_IDS.map(id=>TOWER_DEFINITIONS[id].role)).size,4);});
test('tower purchase affordability respects available credits',()=>{assert.equal(canAffordTower(60,'marksman'),true);assert.equal(canAffordTower(59,'marksman'),false);assert.equal(canAffordTower(1000,'unknown'),false);});
test('upgrade progression records total spending and stops at level three',()=>{let t=createTowerState('marksman',10,20);assert.equal(getUpgradeCost(t),48);t=upgradeTower(t);assert.equal(t.level,2);assert.equal(t.totalSpent,108);assert.equal(getUpgradeCost(t),75);t=upgradeTower(t);assert.equal(t.level,3);assert.equal(upgradeTower(t),null);});
test('each family offers two exclusive specialisations at level two',()=>{for(const id of ACTIVE_TOWER_IDS){const t=upgradeTower(createTowerState(id,0,0));assert.equal(TOWER_SPECIALISATIONS[id].length,2);assert.equal(specialiseTower(t,TOWER_SPECIALISATIONS[id][0].id).level,3);assert.equal(specialiseTower(t,'invalid'),null);}});
test('specialisation modifies the relevant tower statistics',()=>{let t=upgradeTower(createTowerState('marksman',0,0));t=specialiseTower(t,'sniper');assert.ok(getTowerStats(t).range>getTowerStats(createTowerState('marksman',0,0)).range);});
test('selling refunds seventy percent of all tower spending',()=>{let t=upgradeTower(createTowerState('artillery',0,0));t=upgradeTower(t);assert.equal(getSellRefund(t),Math.floor(t.totalSpent*.7));});
test('damage respects physical armour and magic resistance independently',()=>{assert.equal(calculateDamage({baseDamage:4,armor:1}),3);assert.equal(calculateDamage({baseDamage:4,resistance:2,damageType:'magic'}),2);assert.equal(calculateDamage({baseDamage:2,armor:9}),0);});
test('range and target layer checks are deterministic',()=>{assert.equal(isInRange({x:0,y:0},{x:3,y:4},5),true);assert.equal(isInRange({x:0,y:0},{x:3,y:4},4),false);assert.equal(isTargetable(TOWER_DEFINITIONS.arcane,ENEMY_DEFINITIONS.flyer),true);assert.equal(isTargetable(TOWER_DEFINITIONS.marksman,ENEMY_DEFINITIONS.flyer),false);});
test('targeting picks nearest valid living enemy',()=>{const tower={x:0,y:0};const enemies=[{typeId:'infantry',x:100,y:0,hp:1,alive:true},{typeId:'infantry',x:40,y:0,hp:1,alive:true},{typeId:'infantry',x:10,y:0,hp:0,alive:true}];assert.equal(selectNearestTarget(tower,enemies,TOWER_DEFINITIONS.marksman,ENEMY_DEFINITIONS),enemies[1]);});
test('wave plans preserve pacing limits',()=>{const first=createWavePlan(1),later=createWavePlan(8);assert.equal(first.count,10);assert.equal(later.count,first.count);assert.ok(later.spawnInterval>=.62);assert.ok(later.speedScale>first.speedScale);});
