export const TOWER_VISUAL_TIERS = Object.freeze({
  marksman: Object.freeze([
    Object.freeze({ level: 1, designName: 'Basic Design', structure: 'wooden lookout platform', details: 'single archer and simple timber roof' }),
    Object.freeze({ level: 2, designName: 'Good Design', structure: 'reinforced stone watchtower', details: 'stone supports, battlements and improved firing deck' }),
    Object.freeze({ level: 3, designName: 'Great Design', structure: 'fortified double-archer tower', details: 'expanded stone platform and two archers' })
  ]),
  artillery: Object.freeze([
    Object.freeze({ level: 1, designName: 'Basic Design', structure: 'wooden cannon platform', details: 'compact field cannon and timber supports' }),
    Object.freeze({ level: 2, designName: 'Good Design', structure: 'reinforced stone gun emplacement', details: 'stone firing deck and heavier cannon' }),
    Object.freeze({ level: 3, designName: 'Great Design', structure: 'heavy fortress artillery', details: 'large fortified gun deck and heavy cannon' })
  ]),
  arcane: Object.freeze([
    Object.freeze({ level: 1, designName: 'Basic Design', structure: 'small crystal spire', details: 'single glowing crystal and simple stone base' }),
    Object.freeze({ level: 2, designName: 'Good Design', structure: 'reinforced arcane tower', details: 'larger crystal, carved tower and energy ring' }),
    Object.freeze({ level: 3, designName: 'Great Design', structure: 'grand floating-crystal tower', details: 'tall spire with orbiting crystal shards' })
  ]),
  barracks: Object.freeze([
    Object.freeze({ level: 1, designName: 'Basic Design', structure: 'small wooden barracks', details: 'timber hall, training flag and one knight station' }),
    Object.freeze({ level: 2, designName: 'Good Design', structure: 'reinforced stone barracks', details: 'stone hall, armour stores and two knight stations' }),
    Object.freeze({ level: 3, designName: 'Great Design', structure: 'large military keep', details: 'fortified training yard and three knight stations' })
  ])
});

export function getTowerVisualProfile(typeId, level) {
  const tiers = TOWER_VISUAL_TIERS[typeId];
  if (!tiers) throw new Error(`Unknown tower visual family: ${typeId}`);
  const safeLevel = Math.max(1, Math.min(3, Math.floor(Number(level) || 1)));
  return tiers[safeLevel - 1];
}
