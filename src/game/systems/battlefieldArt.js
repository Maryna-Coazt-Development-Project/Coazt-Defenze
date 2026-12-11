const MAP_BIOME_STYLE = Object.freeze({
  coast: { marks: ['grass', 'shell', 'driftwood'], contour: 0x9bc4a8, mark: 0xc6b98c },
  forest: { marks: ['fern', 'moss', 'root'], contour: 0x83ad79, mark: 0x91b77c },
  desert: { marks: ['dune', 'pebble', 'drybrush'], contour: 0xe0ad67, mark: 0xd8b47a },
  frozen: { marks: ['ice', 'snow', 'crystal'], contour: 0xc4e3ed, mark: 0xc4e3ed },
  ruins: { marks: ['rubble', 'tile', 'weed'], contour: 0xa9a18d, mark: 0xaaa18f }
});

function hashText(value) {
  let hash = 2166136261;
  for (const char of String(value || '')) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function pointSegmentDistance(point, start, end) {
  const [ax, ay] = start;
  const [bx, by] = end;
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((point.x - ax) * dx + (point.y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(point.x - (ax + dx * t), point.y - (ay + dy * t));
}

function isClear(point, battlefield) {
  const path = battlefield.path || [];
  for (let index = 1; index < path.length; index += 1) {
    if (pointSegmentDistance(point, path[index - 1], path[index]) < 43) return false;
  }
  if ((battlefield.pads || []).some(([x, y]) => Math.hypot(point.x - x, point.y - y) < 36)) return false;
  if ((battlefield.scenery || []).some(([, x, y, scale = 1]) => Math.hypot(point.x - x, point.y - y) < 30 * scale)) return false;
  return true;
}

/**
 * Deterministic, decorative terrain marks. They are deliberately excluded from
 * roads, build pads and authored scenery so they cannot alter gameplay geometry.
 */
export function generateTerrainDetails(battlefield, count = 42) {
  if (!battlefield?.id) return [];
  const id = battlefield.id;
  const biome = /forest|wood/i.test(battlefield.biome) ? 'forest'
    : /desert|dune|redstone/i.test(battlefield.biome) ? 'desert'
    : /frozen|frost|ice|ridge/i.test(battlefield.biome) ? 'frozen'
    : /ruin|harbour/i.test(battlefield.biome) ? 'ruins' : 'coast';
  const style = MAP_BIOME_STYLE[biome];
  const random = seeded(hashText(id));
  const details = [];
  let attempts = 0;
  while (details.length < count && attempts < count * 30) {
    attempts += 1;
    const point = { x: 24 + random() * 952, y: 96 + random() * 418 };
    if (!isClear(point, battlefield)) continue;
    details.push({
      x: Math.round(point.x), y: Math.round(point.y),
      type: style.marks[Math.floor(random() * style.marks.length)],
      size: Number((0.65 + random() * 0.8).toFixed(2)),
      rotation: Math.round(random() * 360),
      tone: Math.floor(random() * 3),
      color: style.mark
    });
  }
  return details;
}

export function getBattlefieldLegend() {
  return Object.freeze([
    Object.freeze({ id: 'route', label: 'ENEMY ROUTE', color: 0xc49a63 }),
    Object.freeze({ id: 'build', label: 'BUILD SITE', color: 0xd7b477 }),
    Object.freeze({ id: 'hazard', label: 'FIELD HAZARD', color: 0xd66e54 }),
    Object.freeze({ id: 'scenery', label: 'TERRAIN / DECOR', color: 0x9ab6a4 })
  ]);
}

export function getBattlefieldBiomeStyle(battlefield) {
  const biome = /forest|wood/i.test(battlefield?.biome) ? 'forest'
    : /desert|dune|redstone/i.test(battlefield?.biome) ? 'desert'
    : /frozen|frost|ice|ridge/i.test(battlefield?.biome) ? 'frozen'
    : /ruin|harbour/i.test(battlefield?.biome) ? 'ruins' : 'coast';
  return { biome, contourColor: MAP_BIOME_STYLE[biome].contour };
}
