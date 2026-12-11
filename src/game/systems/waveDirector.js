// Deterministic wave composition for Campaign and Endless modes.
// Every third standard wave adds another unit to the baseline force.
// Fifth waves are mass assaults; tenth waves add a boss and mixed escort.
import { getBattlefield } from '../data/campaigns.js';

function normalGroups(wave, baseCount) {
  const totalCount = baseCount + Math.floor((wave - 1) / 3);
  if (wave <= 1) return [{ typeId: 'infantry', count: totalCount }];
  const scoutCount = Math.min(4, 1 + Math.floor(wave / 3));
  const raiderCount = wave >= 4 ? Math.min(3, 1 + Math.floor((wave - 4) / 5)) : 0;
  const armoredCount = wave >= 4 ? Math.min(3, 1 + Math.floor((wave - 4) / 5)) : 0;
  const supportCount = wave >= 6 ? 1 + Math.floor((wave - 6) / 10) : 0;
  const flyerCount = wave >= 7 ? 1 + Math.floor((wave - 7) / 10) : 0;
  const eliteCount = wave >= 8 ? 1 + Math.floor((wave - 8) / 10) : 0;
  const shieldCount = wave >= 9 ? 1 + Math.floor((wave - 9) / 10) : 0;
  const regenCount = wave >= 12 ? 1 + Math.floor((wave - 12) / 10) : 0;
  const infantryCount = Math.max(2, totalCount - scoutCount - raiderCount - armoredCount - supportCount - flyerCount - eliteCount - shieldCount - regenCount);
  const groups = [{ typeId: 'infantry', count: infantryCount }, { typeId: 'scout', count: scoutCount }];
  if (raiderCount) groups.push({ typeId: 'raider', count: raiderCount });
  if (armoredCount) groups.push({ typeId: 'armored', count: armoredCount });
  if (supportCount) groups.push({ typeId: 'support', count: supportCount });
  if (flyerCount) groups.push({ typeId: 'flyer', count: flyerCount });
  if (eliteCount) groups.push({ typeId: 'elite', count: eliteCount });
  if (shieldCount) groups.push({ typeId: 'shieldbearer', count: shieldCount });
  if (regenCount) groups.push({ typeId: 'regenerator', count: regenCount });
  return groups;
}

function massAssaultGroups(wave) {
  const cycle = Math.floor(wave / 10);
  return [
    { typeId: 'infantry', count: 14 + cycle * 2 },
    { typeId: 'scout', count: 7 + cycle },
    { typeId: 'raider', count: 4 + cycle },
    { typeId: 'armored', count: 3 + Math.floor(cycle / 2) },
    ...(wave >= 15 ? [{ typeId: 'shieldbearer', count: 2 + cycle }, { typeId: 'regenerator', count: 1 + cycle }, { typeId: 'flyer', count: 2 + cycle }] : [])
  ];
}

function bossAssaultGroups(wave) {
  const cycle = Math.floor(wave / 10);
  return [
    { typeId: 'infantry', count: 8 + cycle },
    { typeId: 'scout', count: 4 + cycle },
    { typeId: 'raider', count: 2 + Math.floor(cycle / 2) },
    { typeId: 'boss', count: 1 },
    { typeId: 'armored', count: 3 + cycle },
    { typeId: 'shieldbearer', count: 2 + Math.floor(cycle / 2) },
    { typeId: 'regenerator', count: 1 + Math.floor(cycle / 2) },
    { typeId: 'flyer', count: 1 + Math.floor(cycle / 2) },
    { typeId: 'support', count: 1 + Math.floor(cycle / 2) }
  ];
}

export function createWavePlan(waveNumber, mode = 'campaign', campaignId = 'campaign-1', baseCount = 10) {
  const wave = Math.max(1, Math.floor(Number(waveNumber) || 1));
  const battlefield = getBattlefield(mode, campaignId);
  const bossWave = wave % 10 === 0;
  const massAssault = wave % 5 === 0 && !bossWave;
  const groups = bossWave ? bossAssaultGroups(wave) : massAssault ? massAssaultGroups(wave) : normalGroups(wave, baseCount);
  if (massAssault) {
    const miniBosses = ['mini_brute', 'mini_shaman', 'mini_warden'];
    groups.push({ typeId: miniBosses[(Math.floor(wave / 5) - 1) % miniBosses.length], count: 1 });
  }
  const count = groups.reduce((total, group) => total + group.count, 0);
  const cycle = Math.floor((wave - 1) / 10);

  return Object.freeze({
    wave,
    mode: mode === 'endless' ? 'endless' : 'campaign',
    campaignId: battlefield.id,
    event: bossWave ? 'boss-assault' : massAssault ? 'mass-assault' : 'standard',
    eventLabel: bossWave ? 'BOSS ASSAULT' : massAssault ? 'MINI-BOSS ASSAULT' : 'ENEMY WAVE',
    bossWave,
    massAssault,
    bossId: bossWave ? battlefield.bossId : null,
    groups: Object.freeze(groups.map(group => Object.freeze({ ...group }))),
    count,
    spawnInterval: Math.max(0.55, 1.25 - wave * 0.018),
    healthScale: 1 + (wave - 1) * 0.08 + cycle * 0.08,
    speedScale: 1 + Math.min(0.45, (wave - 1) * 0.0125),
    reward: 35 + wave * 8
  });
}

export function buildSpawnQueue(plan) {
  if (!plan || !Array.isArray(plan.groups)) return [];
  const queue = [];
  for (const group of plan.groups) {
    for (let index = 0; index < group.count; index += 1) {
      queue.push({ typeId: group.typeId, bossId: group.typeId === 'boss' ? plan.bossId : null });
    }
  }
  return queue;
}
