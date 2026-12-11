// Phase 4B tower catalogue. Values are balance starting points and are data-driven.
export const TOWER_DEFINITIONS = Object.freeze({
  marksman: Object.freeze({ id:'marksman', name:'Marksman', fullName:'Marksman Tower', role:'Precision damage', cost:60, range:155, damage:2, fireRate:.72, targetLayers:['ground'], damageType:'physical', color:0x6db5d2, description:'Accurate single-target shots.' }),
  artillery: Object.freeze({ id:'artillery', name:'Artillery', fullName:'Artillery Tower', role:'Area damage', cost:100, range:175, damage:4, fireRate:2.1, targetLayers:['ground'], damageType:'physical', splashRadius:62, color:0xd88c55, description:'Slow explosive shells damage groups.' }),
  arcane: Object.freeze({ id:'arcane', name:'Arcane', fullName:'Arcane Tower', role:'Magical damage', cost:110, range:165, damage:3, fireRate:1.15, targetLayers:['ground','air'], damageType:'magic', color:0x9d83e8, description:'Magical bolts can hit ground and flying enemies.' }),
  barracks: Object.freeze({ id:'barracks', name:'Barracks', fullName:'Barracks Tower', role:'Defence and blocking', cost:85, range:88, damage:1, fireRate:1.0, targetLayers:['ground'], damageType:'physical', color:0x8bb77b, description:'Deploys defenders that hold ground enemies.' }),
  frost: Object.freeze({ id:'frost', name:'Frost', fullName:'Frost Spire', role:'Crowd control', cost:95, range:145, damage:2.4, fireRate:1.05, targetLayers:['ground','air'], damageType:'magic', slow:true, color:0x83cfe0, description:'Chills enemies to reduce their movement speed.' }),
  tesla: Object.freeze({ id:'tesla', name:'Tesla', fullName:'Tesla Coil', role:'Chain damage', cost:125, range:150, damage:2.1, fireRate:1.3, targetLayers:['ground','air'], damageType:'magic', chainCount:2, chainDamage:.65, color:0xe5c36f, description:'Lightning arcs between nearby enemies.' })
});
export const ACTIVE_TOWER_IDS = Object.freeze(Object.keys(TOWER_DEFINITIONS));
export const TOWER_SPECIALISATIONS = Object.freeze({
  marksman: [{id:'sniper',name:'Sniper',description:'Longer range and powerful shots.',range:1.35,damage:1.8,fireRate:1.15},{id:'rapid',name:'Rapid-fire',description:'Much faster firing speed.',range:1,damage:1.1,fireRate:.48}],
  artillery: [{id:'explosive',name:'Explosive',description:'Larger blast radius.',range:1,damage:1.15,fireRate:1,splashRadius:1.65},{id:'bombardment',name:'Bombardment',description:'Fires heavier shells more often.',range:1.05,damage:1.55,fireRate:1.18,splashRadius:1.15}],
  arcane: [{id:'disruption',name:'Disruption',description:'Magical hits briefly slow enemies.',range:1.1,damage:1,fireRate:1,slow:true},{id:'high-power',name:'High-power',description:'Stronger magical bolts.',range:1,damage:1.85,fireRate:1.15}],
  barracks: [{id:'heavy',name:'Heavy defenders',description:'Defenders gain more health and damage.',range:1,damage:1.6,fireRate:1.1,defenderHp:1.8},{id:'combat',name:'Combat defenders',description:'Defenders attack faster.',range:1,damage:1.2,fireRate:.65,defenderHp:1.15}],
  frost: [{id:'deep-freeze',name:'Deep Freeze',description:'Longer, stronger slowing effect.',range:1.1,damage:1.15,fireRate:1,slowDuration:3.4},{id:'shatter',name:'Shatter',description:'Higher damage against chilled targets.',range:1,damage:1.65,fireRate:1.1,slowDuration:1.8}],
  tesla: [{id:'overload',name:'Overload',description:'Arcs hit more targets with greater force.',range:1.05,damage:1.25,fireRate:1.15,chainCount:4},{id:'capacitor',name:'Capacitor',description:'Longer range and faster charge cycle.',range:1.25,damage:1.1,fireRate:.8,chainCount:2}]
});
export const TOWER_LEVEL_MULTIPLIERS = Object.freeze({2:{damage:1.5,range:1.08,fireRate:.9},3:{damage:1,range:1,fireRate:1}});
