import { TOWER_DEFINITIONS, TOWER_SPECIALISATIONS } from '../data/towers.js';
export const SELL_REFUND_RATE = .70;
export function getTowerCost(typeId){return TOWER_DEFINITIONS[typeId]?.cost ?? null;}
export function canAffordTower(credits,typeId){const cost=getTowerCost(typeId);return cost!==null && Number(credits)>=cost;}
export function createTowerState(typeId,x,y){const definition=TOWER_DEFINITIONS[typeId];if(!definition)throw new Error(`Unknown tower: ${typeId}`);return {typeId,x,y,level:1,specialisation:null,totalSpent:definition.cost};}
export function getUpgradeCost(tower){if(!tower||tower.level>=3)return null;return tower.level===1?Math.ceil(TOWER_DEFINITIONS[tower.typeId].cost*.8):Math.ceil(TOWER_DEFINITIONS[tower.typeId].cost*1.25);}
export function upgradeTower(tower){if(!tower||tower.level>=3)return null;return {...tower,level:tower.level+1,totalSpent:tower.totalSpent+getUpgradeCost(tower)};}
export function specialiseTower(tower,specialisationId){
  if(!tower||tower.level!==2)return null;
  const choice=TOWER_SPECIALISATIONS[tower.typeId]?.find(v=>v.id===specialisationId);
  if(!choice)return null;
  const specialisationCost=getUpgradeCost(tower);
  return {...tower,level:3,specialisation:specialisationId,totalSpent:(tower.totalSpent||0)+specialisationCost};
}
export function getTowerStats(tower){const d=TOWER_DEFINITIONS[tower.typeId];const spec=TOWER_SPECIALISATIONS[tower.typeId]?.find(v=>v.id===tower.specialisation);const level=tower.level>=2?{damage:1.5,range:1.08,fireRate:.9}:{};return {damage:d.damage*(level.damage||1)*(spec?.damage||1),range:d.range*(level.range||1)*(spec?.range||1),fireRate:d.fireRate*(level.fireRate||1)*(spec?.fireRate||1),splashRadius:(d.splashRadius||0)*(spec?.splashRadius||1),slow:Boolean(spec?.slow || d.slow),slowDuration:spec?.slowDuration || d.slowDuration || 2.2,chainCount:spec?.chainCount || d.chainCount || 0,defenderHp:spec?.defenderHp||1};}
export function getSellRefund(tower){return Math.floor((tower?.totalSpent||0)*SELL_REFUND_RATE);}
