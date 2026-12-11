// Deterministic battlefield hazards and weather modifiers.
const WEATHER = Object.freeze({
  clear: Object.freeze({ id: 'clear', label: 'CLEAR SKIES', speedMultiplier: 1, rangeMultiplier: 1, tint: 0x000000, alpha: 0 }),
  rain: Object.freeze({ id: 'rain', label: 'COASTAL RAIN', speedMultiplier: 0.94, rangeMultiplier: 0.96, tint: 0x477d9b, alpha: 0.08 }),
  gale: Object.freeze({ id: 'gale', label: 'CROSSWINDS', speedMultiplier: 1.04, rangeMultiplier: 0.9, tint: 0x9caeae, alpha: 0.07 }),
  heat: Object.freeze({ id: 'heat', label: 'HEAT HAZE', speedMultiplier: 1.03, rangeMultiplier: 0.93, tint: 0xc47b45, alpha: 0.07 }),
  sandstorm: Object.freeze({ id: 'sandstorm', label: 'SANDSTORM', speedMultiplier: 0.96, rangeMultiplier: 0.82, tint: 0xc18a52, alpha: 0.12 }),
  blizzard: Object.freeze({ id: 'blizzard', label: 'BLIZZARD', speedMultiplier: 0.88, rangeMultiplier: 0.9, tint: 0x9fcbd8, alpha: 0.1 }),
  thunder: Object.freeze({ id: 'thunder', label: 'THUNDERSTORM', speedMultiplier: 1.02, rangeMultiplier: 0.88, tint: 0x526b91, alpha: 0.1 })
});

const PROFILES = Object.freeze({
  'campaign-1': { weather: ['clear', 'rain', 'gale'], routes: [[[-35,300],[145,300],[145,170],[350,170],[350,425],[595,425],[595,230],[815,230],[815,360],[955,360]],[[-35,300],[145,300],[145,380],[350,380],[350,250],[595,250],[595,430],[815,430],[815,360],[955,360]]], hazards: [{ x: 350, y: 170, radius: 48, type: 'surge', damage: 0.55, color: 0x54b9c6 }] },
  'campaign-2': { weather: ['clear', 'rain', 'gale'], hazards: [{ x: 390, y: 275, radius: 48, type: 'thorns', slowMultiplier: 0.68, color: 0x78b66b }] },
  'campaign-3': { weather: ['clear', 'heat', 'sandstorm'], routes: [[[-35,430],[145,430],[145,285],[360,285],[360,455],[585,455],[585,165],[805,165],[805,330],[955,330]],[[-35,430],[145,430],[145,350],[360,350],[360,200],[585,200],[585,330],[805,330],[805,250],[955,250]]], hazards: [{ x: 585, y: 165, radius: 48, type: 'scorch', damage: 0.8, color: 0xe5a04e }] },
  'campaign-4': { weather: ['clear', 'gale', 'blizzard'], hazards: [{ x: 605, y: 345, radius: 48, type: 'deep-freeze', slowMultiplier: 0.62, color: 0x9bdced }] },
  'campaign-5': { weather: ['clear', 'rain', 'thunder'], hazards: [{ x: 645, y: 250, radius: 48, type: 'static', damage: 0.65, color: 0x9a8be0 }] },
  'endless-frontier': { weather: ['clear', 'rain', 'gale', 'thunder'], hazards: [{ x: 590, y: 235, radius: 48, type: 'static', damage: 0.55, color: 0x9a8be0 }] },
  'endless-dunes': { weather: ['clear', 'heat', 'sandstorm'], routes: [[[-35,430],[145,430],[145,285],[360,285],[360,455],[585,455],[585,165],[805,165],[805,330],[955,330]],[[-35,430],[145,430],[145,350],[360,350],[360,200],[585,200],[585,330],[805,330],[805,250],[955,250]]], hazards: [{ x: 585, y: 165, radius: 48, type: 'scorch', damage: 0.75, color: 0xe5a04e }] },
  'endless-frost': { weather: ['clear', 'gale', 'blizzard'], hazards: [{ x: 605, y: 345, radius: 48, type: 'deep-freeze', slowMultiplier: 0.62, color: 0x9bdced }] }
});

export function getBattlefieldProfile(battlefield) {
  const profile = PROFILES[battlefield?.id] || { weather: ['clear'], hazards: [] };
  return {
    weather: [...profile.weather],
    routes: profile.routes ? profile.routes.map(route => route.map(point => [...point])) : null,
    hazards: profile.hazards.map(hazard => ({ ...hazard }))
  };
}

export function getWeatherForWave(profile, wave) {
  const sequence = Array.isArray(profile?.weather) && profile.weather.length ? profile.weather : ['clear'];
  const index = Math.max(0, Math.floor((Number(wave) - 1) / 2)) % sequence.length;
  return WEATHER[sequence[index]] || WEATHER.clear;
}

export function getHazardEffectAt(hazards, x, y) {
  let damage = 0;
  let slowMultiplier = 1;
  let hazard = null;
  for (const item of hazards || []) {
    if (Math.hypot(x - item.x, y - item.y) > item.radius) continue;
    if (item.damage > damage || (item.slowMultiplier && item.slowMultiplier < slowMultiplier)) hazard = item;
    damage = Math.max(damage, item.damage || 0);
    slowMultiplier = Math.min(slowMultiplier, item.slowMultiplier || 1);
  }
  return { damage, slowMultiplier, hazard };
}

export function getBattlefieldRoute(battlefield, profile, wave) {
  const routes = profile?.routes;
  if (!Array.isArray(routes) || routes.length === 0) return (battlefield?.path || []).map(point => [...point]);
  const index = Math.max(0, Math.floor((Number(wave) - 1) / 2)) % routes.length;
  return routes[index].map(point => [...point]);
}
