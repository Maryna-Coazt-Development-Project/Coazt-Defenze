export const TOWER_VISUAL_TIERS = Object.freeze({
  marksman: Object.freeze([
    Object.freeze({ level: 1, designName: 'Outpost', structure: 'timber scout platform', details: 'canvas awning, lookout archer and rope braces' }),
    Object.freeze({ level: 2, designName: 'Watchtower', structure: 'reinforced stone watchtower', details: 'stone supports, battlements and elevated firing deck' }),
    Object.freeze({ level: 3, designName: 'Eagle Bastion', structure: 'fortified double-archer tower', details: 'tall crenellated keep, twin archers and gold sighting rail' })
  ]),
  artillery: Object.freeze([
    Object.freeze({ level: 1, designName: 'Field Battery', structure: 'wooden cannon platform', details: 'compact field cannon, timber braces and ammunition crates' }),
    Object.freeze({ level: 2, designName: 'Siege Battery', structure: 'reinforced stone gun emplacement', details: 'stone firing deck, heavy cannon and blast shields' }),
    Object.freeze({ level: 3, designName: 'Ironclad Foundry', structure: 'fortress artillery platform', details: 'armoured gun deck, reinforced barrel and shell racks' })
  ]),
  arcane: Object.freeze([
    Object.freeze({ level: 1, designName: 'Runestone Spire', structure: 'small crystal spire', details: 'rune-carved base and a single bound crystal' }),
    Object.freeze({ level: 2, designName: 'Astral Tower', structure: 'reinforced arcane tower', details: 'tall carved tower, larger crystal and energy ring' }),
    Object.freeze({ level: 3, designName: 'Celestial Sanctum', structure: 'grand floating-crystal tower', details: 'grand spire, orbiting shards and radiant arcane focus' })
  ]),
  barracks: Object.freeze([
    Object.freeze({ level: 1, designName: 'Militia Lodge', structure: 'small wooden barracks', details: 'timber hall, training flag and one knight station' }),
    Object.freeze({ level: 2, designName: 'Garrison Keep', structure: 'reinforced stone barracks', details: 'stone hall, armour stores and two knight stations' }),
    Object.freeze({ level: 3, designName: 'Warrior Citadel', structure: 'large military keep', details: 'fortified training yard, three knight stations and heraldic standards' })
  ]),
  frost: Object.freeze([
    Object.freeze({ level: 1, designName: 'Frost Beacon', structure: 'icebound crystal obelisk', details: 'pale stone plinth, frozen crystal and cold mist' }),
    Object.freeze({ level: 2, designName: 'Glacier Spire', structure: 'reinforced glacial tower', details: 'blue ice buttresses, rune rings and suspended frost shards' }),
    Object.freeze({ level: 3, designName: 'Winterheart Sanctum', structure: 'grand frozen citadel', details: 'layered ice crown, radiant heart crystal and frost runes' })
  ]),
  tesla: Object.freeze([
    Object.freeze({ level: 1, designName: 'Storm Coil', structure: 'copper field generator', details: 'grounded timber frame, copper coil and sparking orb' }),
    Object.freeze({ level: 2, designName: 'Thunder Engine', structure: 'reinforced lightning generator', details: 'metal supports, twin conductors and charged capacitor' }),
    Object.freeze({ level: 3, designName: 'Tempest Dynamo', structure: 'fortified storm engine', details: 'towering copper pylons, rotating rings and contained lightning core' })
  ])
});

export const TOWER_SPECIALISATION_VISUALS = Object.freeze({
  marksman: { sniper: 'precision scope and long barrel', rapid: 'twin bow emplacements' },
  artillery: { explosive: 'wide blast vents and reinforced shell chamber', bombardment: 'heavy rapid-loading siege barrel' },
  arcane: { disruption: 'binding rune rings', 'high-power': 'oversized radiant crystal' },
  barracks: { heavy: 'heavy armour standards', combat: 'crossed blades and assault banner' },
  frost: { 'deep-freeze': 'crown of ice spikes', shatter: 'fractured crystal facets' },
  tesla: { overload: 'branching lightning conductors', capacitor: 'large stored-energy capacitor' }
});

export function getTowerVisualProfile(typeId, level) {
  const tiers = TOWER_VISUAL_TIERS[typeId];
  if (!tiers) throw new Error(`Unknown tower visual family: ${typeId}`);
  const safeLevel = Math.max(1, Math.min(3, Math.floor(Number(level) || 1)));
  return tiers[safeLevel - 1];
}
