// Deterministic wave composition for Campaign and Endless modes.
// Wave 5, 15, 25... are mass assaults. Wave 10, 20, 30... add a boss
// alongside a mixed enemy escort. Campaign missions finish after Wave 10.
import { getBattlefield } from '../data/campaigns.js';

function normalGroups(wave, baseCount) {
  if (wave <= 1) return [{ typeId: 'infantry', count: baseCount }];
  const scoutCount = Math.min(3, 1 + Math.floor(wave / 4));
  const armoredCount = wave >= 4 ? Math.min(2, 1 + Math.floor((wave - 4) / 6)) : 0;
  const supportCount = wave >= 6 ? 1 : 0;
  const flyerCount = wave >= 7 ? 1 : 0;
  const eliteCount = wave >= 8 ? 1 : 0;
  const infantryCount = Math.max(1, baseCount - scoutCount - armoredCount - supportCount - flyerCount - eliteCount);
  const groups = [{ typeId: 'infantry', count: infantryCount }, { typeId: 'scout', count: scoutCount }];
  if (armoredCount) groups.push({ typeId: 'armored', count: armoredCount });
  if (supportCount) groups.push({ typeId: 'support', count: supportCount });
  if (flyerCount) groups.push({ typeId: 'flyer', count: flyerCount });
  if (eliteCount) groups.push({ typeId: 'elite', count: eliteCount });
  return groups;
}

function massAssaultGroups(wave) {
  const cycle = Math.floor(wave / 10);
  return [
    { typeId: 'infantry', count: 16 + cycle * 2 },
    { typeId: 'scout', count: 8 + cycle },
    { typeId: 'armored', count: 4 + Math.floor(cycle / 2) },
    ...(wave >= 15 ? [{ typeId: 'flyer', count: 3 + cycle }] : [])
  ];
}

function bossAssaultGroups(wave) {
  const cycle = Math.floor(wave / 10);
  return [
    { typeId: 'infantry', count: 9 + cycle },
    { typeId: 'scout', count: 5 + cycle },
    { typeId: 'boss', count: 1 },
    { typeId: 'armored', count: 4 + cycle },
    { typeId: 'flyer', count: 2 + Math.floor(cycle / 2) },
    { typeId: 'support', count: 2 + Math.floor(cycle / 2) }
  ];
}

export function createWavePlan(waveNumber, mode = 'campaign', campaignId = 'campaign-1', baseCount = 10) {
  const wave = Math.max(1, Math.floor(Number(waveNumber) || 1));
  const battlefield = getBattlefield(mode, campaignId);
  const bossWave = wave % 10 === 0;
  const massAssault = wave % 5 === 0 && !bossWave;
  const groups = bossWave ? bossAssaultGroups(wave) : massAssault ? massAssaultGroups(wave) : normalGroups(wave, baseCount);
  const count = groups.reduce((total, group) => total + group.count, 0);
  const cycle = Math.floor((wave - 1) / 10);

  return Object.freeze({
    wave,
    mode: mode === 'endless' ? 'endless' : 'campaign',
    campaignId: battlefield.id,
    event: bossWave ? 'boss-assault' : massAssault ? 'mass-assault' : 'standard',
    eventLabel: bossWave ? 'BOSS ASSAULT' : massAssault ? 'MASS ASSAULT' : 'ENEMY WAVE',
    bossWave,
    massAssault,
    bossId: bossWave ? battlefield.bossId : null,
    groups: Object.freeze(groups.map(group => Object.freeze({ ...group }))),
    count,
    spawnInterval: Math.max(0.48, 1.25 - wave * 0.025),
    healthScale: 1 + (wave - 1) * 0.13 + cycle * 0.12,
    speedScale: 1 + Math.min(0.8, (wave - 1) * 0.025),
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
