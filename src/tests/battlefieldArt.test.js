import test from 'node:test';
import assert from 'node:assert/strict';
import { CAMPAIGNS, ENDLESS_MAPS } from '../game/data/campaigns.js';
import { generateTerrainDetails, getBattlefieldLegend, getBattlefieldBiomeStyle } from '../game/systems/battlefieldArt.js';

test('every battlefield receives deterministic biome-specific terrain detail', () => {
  for (const map of [...CAMPAIGNS, ...ENDLESS_MAPS]) {
    const first = generateTerrainDetails(map);
    const second = generateTerrainDetails(map);
    assert.deepEqual(first, second, map.id);
    assert.ok(first.length >= 12, map.id);
    assert.ok(first.every(mark => mark.x >= 24 && mark.x <= 976 && mark.y >= 96 && mark.y <= 514), map.id);
    assert.ok(getBattlefieldBiomeStyle(map).contourColor);
  }
});

test('decorative terrain never overlaps roads, build pads or authored scenery', () => {
  for (const map of [...CAMPAIGNS, ...ENDLESS_MAPS]) {
    const marks = generateTerrainDetails(map);
    for (const mark of marks) {
      for (let index = 1; index < map.path.length; index += 1) {
        const [ax, ay] = map.path[index - 1];
        const [bx, by] = map.path[index];
        const dx = bx - ax;
        const dy = by - ay;
        const t = Math.max(0, Math.min(1, ((mark.x - ax) * dx + (mark.y - ay) * dy) / (dx * dx + dy * dy || 1)));
        assert.ok(Math.hypot(mark.x - (ax + dx * t), mark.y - (ay + dy * t)) >= 43, map.id);
      }
      assert.ok(map.pads.every(([x, y]) => Math.hypot(mark.x - x, mark.y - y) >= 36), map.id);
      assert.ok(map.scenery.every(([, x, y, scale = 1]) => Math.hypot(mark.x - x, mark.y - y) >= 28 * scale), map.id);
    }
  }
});

test('map legend exposes the four essential battlefield visual categories', () => {
  assert.deepEqual(getBattlefieldLegend().map(item => item.id), ['route', 'build', 'hazard', 'scenery']);
});
