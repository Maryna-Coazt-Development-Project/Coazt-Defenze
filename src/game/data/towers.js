// Phase 4B tower catalogue. Values are balance starting points and are data-driven.
export const TOWER_DEFINITIONS = Object.freeze({
  marksman: Object.freeze({ id:'marksman', name:'Marksman', fullName:'Marksman Tower', role:'Precision damage', cost:60, range:155, damage:2, fireRate:.72, targetLayers:['ground'], damageType:'physical', color:0x6db5d2, description:'Accurate single-target shots.' }),
  artillery: Object.freeze({ id:'artillery', name:'Artillery', fullName:'Artillery Tower', role:'Area damage', cost:100, range:175, damage:4, fireRate:2.1, targetLayers:['ground'], damageType:'physical', splashRadius:62, color:0xd88c55, description:'Slow explosive shells damage groups.' }),
  arcane: Object.freeze({ id:'arcane', name:'Arcane', fullName:'Arcane Tower', role:'Magical damage', cost:110, range:165, damage:3, fireRate:1.15, targetLayers:['ground','air'], damageType:'magic', color:0x9d83e8, description:'Magical bolts can hit ground and flying enemies.' }),
  barracks: Object.freeze({ id:'barracks', name:'Barracks', fullName:'Barracks Tower', role:'Defence and blocking', cost:85, range:88, damage:1, fireRate:1.0, targetLayers:['ground'], damageType:'physical', color:0x8bb77b, description:'Deploys defenders that hold ground enemies.' })
});
export const ACTIVE_TOWER_IDS = Object.freeze(Object.keys(TOWER_DEFINITIONS));
export const TOWER_SPECIALISATIONS = Object.freeze({
  marksman: [{id:'sniper',name:'Sniper',description:'Longer range and powerful shots.',range:1.35,damage:1.8,fireRate:1.15},{id:'rapid',name:'Rapid-fire',description:'Much faster firing speed.',range:1,damage:1.1,fireRate:.48}],
  artillery: [{id:'explosive',name:'Explosive',description:'Larger blast radius.',range:1,damage:1.15,fireRate:1,splashRadius:1.65},{id:'bombardment',name:'Bombardment',description:'Fires heavier shells more often.',range:1.05,damage:1.55,fireRate:1.18,splashRadius:1.15}],
  arcane: [{id:'disruption',name:'Disruption',description:'Magical hits briefly slow enemies.',range:1.1,damage:1,fireRate:1,slow:true},{id:'high-power',name:'High-power',description:'Stronger magical bolts.',range:1,damage:1.85,fireRate:1.15}],
  barracks: [{id:'heavy',name:'Heavy defenders',description:'Defenders gain more health and damage.',range:1,damage:1.6,fireRate:1.1,defenderHp:1.8},{id:'combat',name:'Combat defenders',description:'Defenders attack faster.',range:1,damage:1.2,fireRate:.65,defenderHp:1.15}]
});
export const TOWER_LEVEL_MULTIPLIERS = Object.freeze({2:{damage:1.5,range:1.08,fireRate:.9},3:{damage:1,range:1,fireRate:1}});
