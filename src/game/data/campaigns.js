// Original Coazt Defenze battlefields. Each campaign is a distinct route,
// terrain palette, scenery set, build-pad layout and final boss encounter.
const CAMPAIGNS = [
  {
    id: 'campaign-1', number: 1, title: 'Saltwind Coast', biome: 'Coastal grasslands',
    briefing: 'Hold the western seawall against the first coastal assault.', bossId: 'breakwater-brute',
    baseCredits: 360, baseLives: 20, waves: 10,
    palette: { ground: 0x244b43, groundAlt: 0x2c5747, road: 0x9a805b, roadEdge: 0x514637, center: 0xd8bd82, water: 0x1c6170, accent: 0xd5ad68, hill: 0x183d3c },
    path: [[-35,300],[145,300],[145,170],[350,170],[350,425],[595,425],[595,230],[815,230],[815,360],[955,360]],
    pads: [[80,205],[260,95],[270,245],[455,105],[480,355],[700,130],[710,470],[875,185]],
    waterLine: [[0,500],[150,475],[300,500],[455,485],[610,505],[770,480],[1000,500]],
    scenery: [
      ['tree',45,110,1],['tree',95,445,1.1],['tree',235,65,.8],['rock',300,365,1],['tree',410,485,.9],['rock',520,75,1.1],['tree',760,75,1],['rock',900,455,1.2],['ruin',925,125,1]
    ],
    boss: { name: 'Breakwater Brute', health: 125, speed: 24, armor: 2, magicResistance: 0, color: 0xb66a4d, ability: 'reinforce', abilityLabel: 'calls coastal raiders' }
  },
  {
    id: 'campaign-2', number: 2, title: 'Whisperwood Crossing', biome: 'Ancient forest',
    briefing: 'Defend the forest crossing before the enemy reaches the old watchtower.', bossId: 'verdant-matriarch',
    baseCredits: 360, baseLives: 20, waves: 10,
    palette: { ground: 0x1e4938, groundAlt: 0x28553a, road: 0x8a7653, roadEdge: 0x403e32, center: 0xc8b27a, water: 0x286b78, accent: 0x9fc27b, hill: 0x15372d },
    path: [[-35,135],[180,135],[180,275],[390,275],[390,115],[625,115],[625,425],[835,425],[835,300],[955,300]],
    pads: [[85,220],[275,75],[285,350],[490,205],[510,65],[735,115],[745,485],[890,225]],
    waterLine: [[0,475],[160,450],[315,470],[480,445],[650,465],[820,445],[1000,465]],
    scenery: [
      ['tree',50,70,1.2],['tree',65,390,1],['tree',255,475,1.2],['tree',335,80,1],['tree',470,475,1.1],['rock',545,310,1],['tree',720,65,1.2],['tree',900,470,1.1],['ruin',915,125,.8]
    ],
    boss: { name: 'Verdant Matriarch', health: 150, speed: 22, armor: 1, magicResistance: 2, color: 0x6e9b59, ability: 'heal', abilityLabel: 'restores nearby enemies' }
  },
  {
    id: 'campaign-3', number: 3, title: 'Sunscar Basin', biome: 'Redstone desert',
    briefing: 'Protect the oasis road through the shifting canyon basin.', bossId: 'dune-colossus',
    baseCredits: 360, baseLives: 20, waves: 10,
    palette: { ground: 0x795034, groundAlt: 0x875b39, road: 0xc49a63, roadEdge: 0x67452f, center: 0xf0cf8d, water: 0x438b92, accent: 0xe0ad67, hill: 0x573a2b },
    path: [[-35,430],[145,430],[145,285],[360,285],[360,455],[585,455],[585,165],[805,165],[805,330],[955,330]],
    pads: [[85,330],[255,205],[280,375],[460,360],[495,95],[685,95],[705,270],[880,420]],
    waterLine: [[60,70],[190,90],[300,70],[420,95],[555,75],[720,95],[900,70]],
    scenery: [
      ['rock',65,125,1.2],['rock',250,70,1],['ruin',305,475,1],['rock',450,165,1.2],['palm',520,485,1],['rock',690,445,1.1],['ruin',740,65,1.1],['palm',900,120,1],['rock',925,475,1]
    ],
    boss: { name: 'Dune Colossus', health: 190, speed: 18, armor: 5, magicResistance: 1, color: 0xc18a52, ability: 'armor', abilityLabel: 'raises a hardened shell' }
  },
  {
    id: 'campaign-4', number: 4, title: 'Frostgate Pass', biome: 'Frozen highlands',
    briefing: 'Stop the northern advance across the frozen mountain pass.', bossId: 'frost-wyrm',
    baseCredits: 360, baseLives: 20, waves: 10,
    palette: { ground: 0x536d79, groundAlt: 0x607d89, road: 0x9fb5bd, roadEdge: 0x475c68, center: 0xe2edf0, water: 0x4f9ab1, accent: 0xa8d9e6, hill: 0x354d5d },
    path: [[-35,180],[175,180],[175,415],[385,415],[385,155],[605,155],[605,345],[825,345],[825,235],[955,235]],
    pads: [[85,285],[265,85],[285,475],[475,305],[495,75],[700,230],[720,445],[885,150]],
    waterLine: [[0,500],[170,480],[335,500],[500,480],[670,500],[835,480],[1000,500]],
    scenery: [
      ['crystal',55,85,1],['rock',70,470,1.2],['crystal',285,115,1.1],['rock',320,65,1],['crystal',470,475,1.2],['rock',540,80,1.1],['crystal',745,75,1],['rock',900,430,1.2],['crystal',935,100,.9]
    ],
    boss: { name: 'Frost Wyrm', health: 165, speed: 23, armor: 2, magicResistance: 3, color: 0x78bdd0, ability: 'frost', abilityLabel: 'surges forward through the pass' }
  },
  {
    id: 'campaign-5', number: 5, title: 'Blacktide Ruins', biome: 'Ruined harbour',
    briefing: 'Defend the harbour citadel from the final Blacktide invasion.', bossId: 'blacktide-leviathan',
    baseCredits: 360, baseLives: 20, waves: 10,
    palette: { ground: 0x34464a, groundAlt: 0x3d5253, road: 0x827c70, roadEdge: 0x3b4143, center: 0xc5b58f, water: 0x174d60, accent: 0xd5ad68, hill: 0x263b43 },
    path: [[-35,320],[150,320],[150,125],[390,125],[390,475],[645,475],[645,250],[825,250],[825,365],[955,365]],
    pads: [[80,405],[275,65],[280,245],[500,385],[515,85],[735,155],[750,440],[885,275]],
    waterLine: [[0,80],[145,100],[300,75],[455,100],[615,75],[790,100],[1000,80]],
    scenery: [
      ['ruin',55,170,1.1],['rock',75,465,1],['ruin',285,455,1.1],['ruin',475,65,1],['rock',545,285,1],['ruin',720,80,1.2],['rock',745,475,1],['ruin',910,150,1.1],['rock',930,460,1]
    ],
    boss: { name: 'Blacktide Leviathan', health: 210, speed: 20, armor: 2, magicResistance: 2, color: 0x547e91, ability: 'summon', abilityLabel: 'summons tideborn scouts' }
  }
];

const ENDLESS_MAP = {
  id: 'endless-frontier', number: 0, title: 'Stormfront Frontier', biome: 'Endless coastal frontier',
  briefing: 'Survive as long as possible. The assault never ends.', bossId: 'stormfront-tyrant',
  baseCredits: 380, baseLives: 22, waves: Infinity,
  palette: { ground: 0x203d46, groundAlt: 0x294b52, road: 0x92836a, roadEdge: 0x3d4545, center: 0xd5bb82, water: 0x15536a, accent: 0xd7ad62, hill: 0x152f3c },
  path: [[-35,365],[155,365],[155,170],[365,170],[365,430],[590,430],[590,235],[815,235],[815,355],[955,355]],
  pads: [[80,250],[265,95],[275,305],[470,100],[485,365],[705,150],[725,455],[885,195]],
  waterLine: [[0,510],[160,485],[330,510],[500,480],[680,505],[850,480],[1000,510]],
  scenery: [['rock',45,95,1],['tree',90,465,1],['ruin',270,465,1],['rock',445,65,1],['tree',520,485,1],['crystal',730,70,1],['rock',900,470,1.2]],
  boss: { name: 'Stormfront Tyrant', health: 170, speed: 20, armor: 3, magicResistance: 2, color: 0x9a79c4, ability: 'summon', abilityLabel: 'summons endless reinforcements' }
};


const ENDLESS_MAPS = Object.freeze([
  ENDLESS_MAP,
  Object.freeze({
    ...ENDLESS_MAP,
    id: 'endless-dunes',
    title: 'Sunscar Expanse',
    biome: 'Endless redstone desert',
    palette: { ground: 0x795034, groundAlt: 0x875b39, road: 0xc49a63, roadEdge: 0x67452f, center: 0xf0cf8d, water: 0x438b92, accent: 0xe0ad67, hill: 0x573a2b },
    path: [[-35,430],[145,430],[145,285],[360,285],[360,455],[585,455],[585,165],[805,165],[805,330],[955,330]],
    pads: [[85,330],[255,205],[280,375],[460,360],[495,95],[685,95],[705,270],[880,420]],
    waterLine: [[60,70],[190,90],[300,70],[420,95],[555,75],[720,95],[900,70]],
    scenery: [['rock',65,125,1.2],['rock',250,70,1],['ruin',305,475,1],['rock',450,165,1.2],['palm',520,485,1],['rock',690,445,1.1],['ruin',740,65,1.1],['palm',900,120,1],['rock',925,475,1]],
    boss: { name: 'Dune Tyrant', health: 185, speed: 19, armor: 4, magicResistance: 1, color: 0xc18a52, ability: 'armor', abilityLabel: 'raises a hardened shell' }
  }),
  Object.freeze({
    ...ENDLESS_MAP,
    id: 'endless-frost',
    title: 'Frostbound Ridge',
    biome: 'Endless frozen highlands',
    palette: { ground: 0x536d79, groundAlt: 0x607d89, road: 0x9fb5bd, roadEdge: 0x475c68, center: 0xe2edf0, water: 0x4f9ab1, accent: 0xa8d9e6, hill: 0x354d5d },
    path: [[-35,180],[175,180],[175,415],[385,415],[385,155],[605,155],[605,345],[825,345],[825,235],[955,235]],
    pads: [[85,285],[265,85],[285,475],[475,305],[495,75],[700,230],[720,445],[885,150]],
    waterLine: [[0,500],[170,480],[335,500],[500,480],[670,500],[835,480],[1000,500]],
    scenery: [['crystal',55,85,1],['rock',70,470,1.2],['crystal',285,115,1.1],['rock',320,65,1],['crystal',470,475,1.2],['rock',540,80,1.1],['crystal',745,75,1],['rock',900,430,1.2],['crystal',935,100,.9]],
    boss: { name: 'Glacier Tyrant', health: 180, speed: 22, armor: 2, magicResistance: 3, color: 0x78bdd0, ability: 'frost', abilityLabel: 'surges forward through the pass' }
  })
]);

export { CAMPAIGNS, ENDLESS_MAP, ENDLESS_MAPS };
export function getCampaign(campaignId) {
  return CAMPAIGNS.find(campaign => campaign.id === campaignId) || CAMPAIGNS[0];
}
export function getBattlefield(mode, campaignId) {
  return mode === 'endless' ? (ENDLESS_MAPS.find(map => map.id === campaignId) || ENDLESS_MAP) : getCampaign(campaignId);
}
