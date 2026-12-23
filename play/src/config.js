// Veldra — tuning constants. Every number from the design plan lives here.
// Section references point at docs/Veldra_Design_Plan.pdf.

export const GRID = {
  cells: 72,          // 72 x 72 cells
  cellSize: 2,        // metres per cell
  get size() { return this.cells * this.cellSize; },
  get half() { return this.size / 2; },
};

export const CLOCK = {
  dawn: 20,           // seconds at 1x
  day: 180,
  dusk: 15,
  night: 90,
  speeds: [1, 2, 3],
  nightSpeedCap: 2,   // combat stops being readable above 2x
};

// Zone catalogue. footprint is in cells. tierModels maps tier -> glTF name.
export const ZONES = {
  lumber: {
    label: 'Lumber Camp', key: '1', footprint: [5, 5], colour: 0x6b8e4e, heightCap: 7,
    cost: { wood: 30 }, output: { wood: 0.5 }, needs: 'forest', cat: 'econ',
    models: ['village_Sawmill', 'village_Sawmill', 'village_Sawmill'],
  },
  quarry: {
    label: 'Quarry', key: '2', footprint: [4, 4], colour: 0x8a8a8a, heightCap: 5,
    cost: { wood: 20, stone: 10 }, output: { stone: 0.35 }, needs: 'rock', cat: 'econ',
    models: ['Mine', 'Mine', 'Mine'],
  },
  mill: {
    label: 'Mill', key: 'm', footprint: [5, 5], colour: 0xc9b48a, heightCap: 8,
    cost: { wood: 60, stone: 20 }, output: {}, cat: 'econ',
    models: ['village_Mill', 'Windmill_FirstAge', 'Windmill_SecondAge'],
  },
  ironmine: {
    label: 'Iron mine', key: 'i', footprint: [4, 4], colour: 0x7a7a86, heightCap: 5,
    cost: { wood: 50, stone: 40 }, output: { iron: 0.18 }, needs: 'rock', cat: 'econ',
    models: ['building_mine_green', 'building_mine_green', 'building_mine_green'],
  },
  forge: {
    label: 'Forge', key: 'v', footprint: [4, 4], colour: 0x8a5a3a, heightCap: 6,
    cost: { wood: 70, stone: 60, gold: 40 }, output: {}, cat: 'mil',
    // iron in, gold out, and every soldier hits harder
    consumes: { iron: 0.12 }, produces: { gold: 0.45 }, soldierDamage: 0.2,
    models: ['village_Blacksmith', 'village_Blacksmith', 'village_Blacksmith'],
  },
  well: {
    label: 'Well', key: 'u', footprint: [2, 2], colour: 0x9aa8b0, heightCap: 3,
    cost: { wood: 25, stone: 25 }, output: {}, cat: 'econ', happiness: 4,
    models: ['building_well_green', 'building_well_green', 'building_well_green'],
  },
  wonder: {
    label: 'Wonder', key: 'k', footprint: [7, 7], colour: 0xe0c060, heightCap: 18,
    cost: { wood: 400, stone: 400, gold: 250 }, output: {}, cat: 'econ',
    // one wonder lifts the whole town; a second is prestige, not production
    happiness: 12, prestige: 0.1,
    models: ['Wonder_FirstAge_Level1', 'Wonder_FirstAge_Level2', 'Wonder_FirstAge_Level3'],
    modelsAge2: ['Wonder_SecondAge_Level1', 'Wonder_SecondAge_Level2', 'Wonder_SecondAge_Level3'],
  },
  temple: {
    label: 'Temple', key: 't', footprint: [4, 4], colour: 0xd8cfa8, heightCap: 8,
    cost: { wood: 80, stone: 40, gold: 30 }, output: {}, cat: 'econ', happiness: 8,
    models: ['village_Bell_Tower', 'Temple_FirstAge_Level2', 'Temple_FirstAge_Level3'],
    modelsAge2: ['Temple_SecondAge_Level1', 'Temple_SecondAge_Level2', 'Temple_SecondAge_Level3'],
  },
  goldmine: {
    label: 'Gold mine', key: '0', footprint: [4, 4], colour: 0xb8963a, heightCap: 4,
    cost: { wood: 30, stone: 20 }, output: { gold: 0.14 }, cat: 'econ',
    models: ['Mine', 'Mine', 'Mine'],
  },
  farm: {
    label: 'Farm', key: '3', footprint: [6, 6], colour: 0xc9b458, heightCap: 3,
    cost: { wood: 25 }, output: { food: 0.9 },
    needs: null, cat: 'econ',
    models: ['Farm_FirstAge_Level1_Wheat', 'Farm_FirstAge_Level2_Wheat', 'Farm_FirstAge_Level3_Wheat'],
    modelsAge2: ['Farm_SecondAge_Level1', 'Farm_SecondAge_Level2', 'Farm_SecondAge_Level3'],
  },
  housing: {
    label: 'Housing', key: '4', footprint: [6, 6], colour: 0xc98a5e, heightCap: 6,
    cost: { wood: 20, stone: 5 }, output: {}, cat: 'econ',
    models: ['Houses_FirstAge_1_Level1', 'Houses_FirstAge_1_Level2', 'Houses_FirstAge_1_Level3'],
    modelsAge2: ['Houses_SecondAge_1_Level1', 'Houses_SecondAge_1_Level2', 'Houses_SecondAge_1_Level3'],
    // three house shapes per age, so a street is not one building repeated
    variants: [
      ['Houses_FirstAge_1_Level1', 'Houses_FirstAge_1_Level2', 'Houses_FirstAge_1_Level3'],
      ['Houses_FirstAge_2_Level1', 'Houses_FirstAge_2_Level2', 'Houses_FirstAge_2_Level3'],
      ['Houses_FirstAge_3_Level1', 'Houses_FirstAge_3_Level2', 'Houses_FirstAge_3_Level3'],
      ['village_House_1', 'village_House_1', 'village_House_1'],
      ['village_House_2', 'village_House_2', 'village_House_2'],
      ['village_House_3', 'village_House_3', 'village_House_3'],
      ['village_House_4', 'village_House_4', 'village_House_4'],
      ['village_Stable', 'village_Stable', 'village_Stable'],
    ],
    variantsAge2: [
      ['Houses_SecondAge_1_Level1', 'Houses_SecondAge_1_Level2', 'Houses_SecondAge_1_Level3'],
      ['Houses_SecondAge_2_Level1', 'Houses_SecondAge_2_Level2', 'Houses_SecondAge_2_Level3'],
      ['Houses_SecondAge_3_Level1', 'Houses_SecondAge_3_Level2', 'Houses_SecondAge_3_Level3'],
    ],
    capacity: [6, 10, 16],
  },
  storage: {
    label: 'Warehouse', key: '5', footprint: [5, 5], colour: 0x9a7b52, heightCap: 6,
    cost: { wood: 50, stone: 20 }, output: {}, cat: 'econ',
    models: ['Storage_FirstAge_Level1', 'Storage_FirstAge_Level2', 'Storage_FirstAge_Leve3'],
    modelsAge2: ['Storage_SecondAge_Level1', 'Storage_SecondAge_Level2', 'Storage_SecondAge_Level3'],
    storage: [400, 800, 1200],
  },
  market: {
    label: 'Market', key: '6', footprint: [4, 4], colour: 0xb0723c, heightCap: 5,
    cost: { wood: 40, gold: 20 }, output: { gold: 0.10 }, cat: 'econ',
    models: ['village_Inn', 'Market_FirstAge_Level2', 'Market_FirstAge_Level3'],
    modelsAge2: ['Market_SecondAge_Level1', 'Market_SecondAge_Level2', 'Market_SecondAge_Level3'],
    happiness: 8,
  },
  barracks: {
    label: 'Barracks', key: '7', footprint: [5, 5], colour: 0x8b4a3a, heightCap: 9,
    cost: { wood: 60, stone: 40 }, output: {}, cat: 'mil',
    models: ['Barracks_FirstAge_Level1', 'Barracks_FirstAge_Level2', 'Barracks_FirstAge_Level3'],
    modelsAge2: ['Barracks_SecondAge_Level1', 'Barracks_SecondAge_Level2', 'Barracks_SecondAge_Level3'],
    soldierCap: [4, 7, 10],
  },
  archery: {
    label: 'Archery Range', key: '8', footprint: [5, 5], colour: 0x7a6a3a, heightCap: 7,
    cost: { wood: 60, stone: 30 }, output: {}, cat: 'mil',
    models: ['Archery_FirstAge_Level1', 'Archery_FirstAge_Level2', 'Archery_FirstAge_Level3'],
    modelsAge2: ['Archery_SecondAge_Level1', 'Archery_SecondAge_Level2', 'Archery_SecondAge_Level3'],
    archerCap: [4, 7, 10],
  },
  wall: {
    label: 'Wall', key: '9', footprint: [1, 2], colour: 0x9d9d9d, heightCap: 3, rotatable: true,
    // The kit authors a wall running along X; the plot is long in Z. Without
    // this the green plot stood one way and the wall went down the other.
    modelYaw: Math.PI / 2,
    cost: { stone: 8, wood: 3 }, output: {}, cat: 'mil',
    models: ['Wall_FirstAge', 'WallTowers_FirstAge', 'WallTowers_FirstAge'],
    modelsAge2: ['Wall_SecondAge', 'WallTowers_SecondAge', 'WallTowers_SecondAge'],
    modelsAge3: ['wall', 'wall', 'wall'],
    tint: 0xa8a29a,
    hp: [400, 400, 400], buildSeconds: 30,
  },
  gate: {
    label: 'Gate', key: 'g', footprint: [2, 2], colour: 0xc9a227, heightCap: 4, gate: true,
    cost: { stone: 25, wood: 10 }, output: {}, cat: 'mil',
    models: ['Wall_FirstAge', 'TowerHouse_FirstAge', 'TowerHouse_FirstAge'],
    modelsAge2: ['Wall_SecondAge', 'TowerHouse_SecondAge', 'TowerHouse_SecondAge'],
    modelsAge3: ['gate', 'gate', 'gate'],
    tint: 0xa8a29a,
    hp: [600, 600, 600], buildSeconds: 40,
  },
  tower: {
    label: 'Watchtower', key: 'o', footprint: [3, 3], colour: 0x777777, heightCap: 13,
    cost: { stone: 40, wood: 20 }, output: {}, cat: 'mil',
    models: ['WatchTower_FirstAge_Level1', 'WatchTower_FirstAge_Level2', 'WatchTower_FirstAge_Level3'],
    modelsAge2: ['WatchTower_SecondAge_Level1', 'WatchTower_SecondAge_Level2', 'WatchTower_SecondAge_Level3'],
    modelsAge3: ['tower-square', 'tower-square-mid-door', 'tower-square-top-roof-high'],
    tint: 0xa8a29a,
    damage: [15, 22, 30], range: 18,
  },
};

export const TOWN_CENTRE = {
  model: 'TownCenter_FirstAge_Level1',
  models: ['TownCenter_FirstAge_Level1', 'TownCenter_FirstAge_Level2', 'TownCenter_FirstAge_Level3'],
  modelsAge2: ['TownCenter_SecondAge_Level1', 'TownCenter_SecondAge_Level2', 'TownCenter_SecondAge_Level3'],
  modelsAge3: ['tower-square-top-roof-high', 'tower-square-top-roof-high', 'tower-square-top-roof-high'],
  tint: 0xa8a29a,
  footprint: [7, 7], heightCap: 11,
  hp: 3000,
};

// Zones open up as the town grows, so a run cannot stall on a missing resource.
export const UNLOCKS = {
  lumber: null,
  farm: null,
  housing: null,
  quarry: { need: 'lumber', count: 1, text: 'after 1 lumber camp' },
  ironmine: { need: 'pop', count: 18, text: 'at 18 people' },
  forge: { need: 'pop', count: 24, text: 'at 24 people' },
  well: { need: 'pop', count: 8, text: 'at 8 people' },
  wonder: { need: 'age', count: 2, text: 'in Age 2' },
  temple: { need: 'pop', count: 25, text: 'at 25 people' },
  mill: { need: 'farm', count: 2, text: 'after 2 farms' },
  goldmine: { need: 'pop', count: 20, text: 'at 20 people' },
  storage: { need: 'pop', count: 12, text: 'at 12 people' },
  barracks: { need: 'pop', count: 8, text: 'at 8 people' },
  wall: { need: 'pop', count: 10, text: 'at 10 people' },
  gate: { need: 'wall', count: 4, text: 'after 4 walls' },
  archery: { need: 'day', count: 3, text: 'on day 3' },
  market: { need: 'storage', count: 1, text: 'after a warehouse' },
  tower: { need: 'day', count: 3, text: 'on day 3' },
};

export const RESOURCES = ['wood', 'stone', 'food', 'gold', 'iron'];
export const RESOURCE_LABEL = { wood: 'Wood', stone: 'Stone', food: 'Food', gold: 'Gold' };

export const ECON = {
  baseStorage: 300,
  foodPerPerson: 0.018,      // per second
  builderFraction: 0.25,
  builderMin: 4,
  builderMax: 12,
  growthSecondsPerPerson: 12,
  starvationSecondsPerPerson: 10,
  happinessStart: 60,
  // Below this the town starts losing people to the road, not only to hunger.
  migrationHappiness: 30,
  migrationSecondsPerPerson: 18,
  happinessUpgradeGate: 40,
  upgradeCostMultiplier: [1, 2.2, 3.5],
  tierOutput: [1.0, 1.6, 2.5],
  buildSeconds: { zone: 120, house: 45, wall: 25, tower: 180 },
};

export const HORDE = {
  baseBudget: 22,
  growth: 1.5,          // endless: the curve that ends a run
  campaignGrowth: 1.4, // missions end on an objective, so the curve is read in fewer nights
  // each night makes the horde itself tougher, not just more numerous
  powerPerNight: 0.09,
  bossNight: 5,         // a boss arrives on every fifth night
  units: {
    raider: { name: 'Raider', cost: 6, hp: 30, damage: 6, speed: 3.6, model: 'Wolf', height: 1.9, unlock: 1, colour: 0x8a4a4a },
    swarm:  { name: 'Swarm',  cost: 3, hp: 15, damage: 3, speed: 5.5, model: 'Fox', height: 1.2, unlock: 2, colour: 0x8a6a4a },
    beast:  { name: 'Beast',  cost: 8, hp: 40, damage: 8, speed: 6.0, model: 'Husky', height: 1.5, unlock: 2, colour: 0x5a4a3a },
    flier:  { name: 'Flier',  cost: 10, hp: 50, damage: 5, speed: 4.5, model: 'Enemy_Small', height: 2.0, unlock: 3, colour: 0x4a6a8a, flying: true },
    brute:  { name: 'Brute',  cost: 25, hp: 150, damage: 14, speed: 2.4, model: 'Bull', height: 3.4, unlock: 4, colour: 0x6a3a2a },
    imp:    { name: 'Imp',    cost: 5, hp: 22, damage: 4, speed: 4.8, model: 'mon_Imp', height: 1.3, unlock: 2, colour: 0x8a5aa8 },
    puglin: { name: 'Puglin', cost: 12, hp: 60, damage: 9, speed: 3.2, model: 'mon_Puglin', height: 2.0, unlock: 3, colour: 0x6a8a4a },
    bones:  { name: 'Bones',  cost: 9, hp: 45, damage: 7, speed: 3.4, model: 'Skeleton_Warrior', height: 2.0, unlock: 3, colour: 0xd8d0b8 },
    wraith: { name: 'Wraith', cost: 14, hp: 55, damage: 11, speed: 3.8, model: 'Skeleton_Mage', height: 2.1, unlock: 4, colour: 0x9ac0d8 },
    // A knight that went over. It is not bought out of the night's budget: one
    // arrives on its own cadence and the night is about it.
    boss:   { name: 'The Knight', cost: 0, hp: 420, damage: 22, speed: 2.2, model: 'Knight', height: 2.6, unlock: 99, colour: 0x3a3a4a, boss: true },
  },
};

// Difficulty is a multiplier pair, not a second set of numbers: `budget` scales
// how many units a night can buy, `power` scales each unit's hit points and
// damage. Easy is for learning the loop; Hard is the same curve, tighter.
// The campaign's own escalation. Each act raises the night's budget on top of
// the difficulty tier, so act four is a siege at any setting.
export const ACT_PRESSURE = { 1: 0.95, 2: 1.0, 3: 1.05, 4: 1.1 };

export const DIFFICULTY = {
  easy: { id: 'easy', name: 'Easy', budget: 0.7, power: 0.85,
    note: 'Seven tenths of the horde, at fifteen per cent less strength.' },
  normal: { id: 'normal', name: 'Normal', budget: 1, power: 1,
    note: 'The published curve.' },
  hard: { id: 'hard', name: 'Hard', budget: 1.35, power: 1.15,
    note: 'A third more of them, at fifteen per cent more strength.' },
};
export const DIFFICULTY_ORDER = ['easy', 'normal', 'hard'];

export const SOLDIER = {
  hp: 70, damage: 11, speed: 3.2, range: 1.8, model: 'Male_Ranger', height: 1.9, colour: 0xffffff,
};
export const ARCHER = {
  hp: 45, damage: 7, speed: 3.0, range: 16, model: 'Female_Ranger', height: 1.8, colour: 0xffffff,
};

// Weather and seasons. A season is four days; winter costs more food. Rain is
// rolled at dawn, seeded, and shortens what a tower and an archer can see.
// The speed each locomotion clip was authored for, in metres per second. A clip
// played at rate 1 moves the feet as if the unit were doing this speed; play it
// faster or slower and the feet slide. One table, read by every caller, so a
// unit's animation rate is its speed over its clip's stride.
export const CLIP_SPEED = {
  Jog_Fwd_Loop: 2.4,
  Sprint_Loop: 3.4,
  Idle_Loop: 1,
  Interact: 1,
};
export const CLIP_RATE_MIN = 0.5;
export const CLIP_RATE_MAX = 2.2;

export const WEATHER = {
  seasonDays: 4,
  seasons: [
    { id: 'spring', name: 'Spring', note: 'Mild. Nothing is against the town.' },
    { id: 'summer', name: 'Summer', note: 'Dry ground and long days.' },
    { id: 'autumn', name: 'Autumn', note: 'The last of the harvest comes in.' },
    { id: 'winter', name: 'Winter', note: 'Food costs half again as much.' },
  ],
  winterFood: 1.5,
  rainChance: 0.3,        // per dawn, outside winter
  rainChanceWinter: 0.12,
  rainRange: 0.8,         // towers and archers see this much of their range
  rainNight: 0.9,         // a rainy night is a little shorter
};

// Beast lairs: nests out on the map that add a unit to every night until the
// hero walks over them. They cost the map nothing: a ring marks the spot.
export const LAIRS = {
  count: 3,
  minRadius: 32,
  maxRadius: 62,
  budget: 6,        // extra horde budget per lair, per night
  clearRadius: 4,   // how close the hero has to come
};

export const NODE_DENSITY = { trees: 150, rocks: 55, gold: 14 };

// Harvesting works the ground out. A camp draws from the nodes around it, each
// node carries a fixed amount, and output falls as the ring empties. The numbers
// are seconds of full output per node, so a camp with three nodes in reach is
// good for three times its drain before it starts to starve.
export const HARVEST = {
  radius: 14,
  fullAt: 2,          // nodes in reach for full output
  node: { wood: 320, stone: 520, gold: 1200 },
  // Which node kind a zone works. Only the surface resources are finite: a gold
  // mine and an iron mine follow a seam, which the map does not model.
  works: { lumber: 'tree', quarry: 'rock' },
  nodeKind: { tree: 'wood', rock: 'stone', gold: 'gold' },
};

// ---------------------------------------------------------------- research
// Three branches, eight unlocks each. `effect` is read by sim.js; an unlock
// whose system does not exist yet is folded into the nearest live system and
// says so in its description.

export const RESEARCH = [
  // Economy
  { id: 'crop_rotation', branch: 'econ', name: 'Crop Rotation', desc: 'Farm output +25%', effect: 'farmOutput', value: 0.25 },
  { id: 'deep_veins', branch: 'econ', name: 'Deep Veins', desc: 'Mine and quarry output +25%', effect: 'mineOutput', value: 0.25 },
  { id: 'carpentry', branch: 'econ', name: 'Carpentry', desc: 'Lumber output +25%', effect: 'lumberOutput', value: 0.25 },
  { id: 'granary', branch: 'econ', name: 'Granary', desc: 'All storage +50%', effect: 'storage', value: 0.5 },
  { id: 'trade_road', branch: 'econ', name: 'Trade Road', desc: 'Market gold +0.15/s', effect: 'marketGold', value: 0.15 },
  { id: 'terraced', branch: 'econ', name: 'Terraced Fields', desc: 'Farms may reach Tier 3 before Age 2', effect: 'farmTier3', value: 1 },
  { id: 'masonry', branch: 'econ', name: 'Masonry', desc: 'Building costs −15%', effect: 'buildCost', value: 0.15 },
  { id: 'charter', branch: 'econ', name: 'Charter', desc: 'Unlocks Age 2', effect: 'charter', value: 1 },

  // Military
  { id: 'palisade', branch: 'mil', name: 'Timber Palisade', desc: 'Walls +60% hit points', effect: 'wallHp', value: 0.6 },
  { id: 'bolt_loops', branch: 'mil', name: 'Bolt Loops', desc: 'Tower range +4 m', effect: 'towerRange', value: 4 },
  { id: 'steel_crossbow', branch: 'mil', name: 'Steel Crossbow', desc: 'Archer damage +40%', effect: 'archerDamage', value: 0.4 },
  { id: 'garrison_drill', branch: 'mil', name: 'Garrison Drill', desc: 'Soldier hit points +20%', effect: 'soldierHp', value: 0.2 },
  { id: 'siege_bolts', branch: 'mil', name: 'Siege Bolts', desc: 'Towers deal triple damage to Brutes and larger', effect: 'siegeBolts', value: 1 },
  { id: 'muster', branch: 'mil', name: 'Muster', desc: 'Garrison cap +4 per barracks', effect: 'muster', value: 4 },
  { id: 'signal_fires', branch: 'mil', name: 'Signal Fires', desc: 'Garrison reinforces twice as fast', effect: 'signalFires', value: 1 },
  { id: 'ash_ward', branch: 'mil', name: 'Ash Ward', desc: 'Walls deal 5 damage per second to attackers', effect: 'ashWard', value: 5 },

  // Mysteries
  { id: 'ember_sight', branch: 'mys', name: 'Ember Sight', desc: 'Spawn edges shown at dusk', effect: 'emberSight', value: 1 },
  { id: 'wardens_oath', branch: 'mys', name: "Warden's Oath", desc: 'Soldier damage +15%', effect: 'soldierDamage', value: 0.15 },
  { id: 'long_watch', branch: 'mys', name: 'The Long Watch', desc: 'Night 10% shorter', effect: 'nightLength', value: 0.1 },
  { id: 'relic_hunt', branch: 'mys', name: 'Relic Hunt', desc: 'An extra card in every draft', effect: 'extraCard', value: 1 },
  { id: 'gate_lore', branch: 'mys', name: 'Gate Lore', desc: 'Town centre +800 hit points', effect: 'centreHp', value: 800 },
  { id: 'dawn_rite', branch: 'mys', name: 'Dawn Rite', desc: 'All walls repaired at dawn', effect: 'dawnRepair', value: 1 },
  { id: 'star_chart', branch: 'mys', name: 'Star Chart', desc: 'Population growth 30% faster', effect: 'growth', value: 0.3 },
  { id: 'deep_hearth', branch: 'mys', name: 'Deep Hearth', desc: 'Happiness +8', effect: 'happiness', value: 8 },
];

export const BRANCH_LABEL = { econ: 'Economy', mil: 'Military', mys: 'Mysteries' };

export const AGE2 = {
  wood: 300, stone: 180, gold: 150,
  centreTier: 1,          // town centre must be at Tier 2 (index 1)
  research: 'charter',
  seconds: 60,
};

// Age 3 is the age of stone: the centre, walls, gates and towers become castle
// work. Houses and farms are already as good as the kit makes them.
export const AGE3 = {
  wood: 500, stone: 420, gold: 300,
  centreTier: 2,
  research: 'charter',
  seconds: 90,
};

// ---------------------------------------------------------------- hero
// One unit the player drives. Three classes, four abilities each.

export const HERO = {
  speed: 5.4,
  pickupRadius: 6,
  xpPerLevel: [0, 90, 220, 400, 640, 950, 1340, 1820, 2400, 3100],
  classes: {
    warden: {
      name: 'Warden', blurb: 'Ranged control. Best at the wall, weakest alone outside it.',
      hp: 130, damage: 9, range: 11, speed: 5.4, colour: 0x2f7f6e, ranged: true, model: 'Ranger',
      abilities: [
        { id: 'volley', name: 'Volley', key: 'Q', cooldown: 9, damage: 22, radius: 7, targets: 3, desc: 'Hits three enemies within 7 m' },
        { id: 'snare', name: 'Snare', key: 'E', cooldown: 12, root: 3, radius: 6, desc: 'Roots enemies for 3 s' },
        { id: 'mark', name: 'Mark', key: 'C', cooldown: 14, mark: 6, desc: 'Target takes +50% damage for 6 s' },
        { id: 'evade', name: 'Evade', key: 'F', cooldown: 7, dash: 9, desc: 'Dash 9 m toward the cursor' },
      ],
    },
    bastion: {
      name: 'Bastion', blurb: 'Holds a breach. The class that makes walls matter more.', model: 'Knight',
      hp: 210, damage: 12, range: 2.6, speed: 4.6, colour: 0x8a5a3a, ranged: false,
      abilities: [
        { id: 'shield', name: 'Shield Wall', key: 'Q', cooldown: 13, block: 0.6, seconds: 4, desc: 'Blocks 60% of damage for 4 s' },
        { id: 'cleave', name: 'Cleave', key: 'E', cooldown: 8, damage: 26, radius: 4.5, desc: 'Hits everything within 4.5 m' },
        { id: 'rally', name: 'Rally', key: 'C', cooldown: 18, buff: 0.3, seconds: 8, desc: 'Nearby soldiers deal +30% damage' },
        { id: 'laststand', name: 'Last Stand', key: 'F', cooldown: 30, heal: 0.45, desc: 'Heal 45% of maximum' },
      ],
    },
    ember: {
      name: 'Ember', blurb: 'Area denial. Best against Swarm and Flier nights.', model: 'Mage',
      hp: 150, damage: 9, range: 4.5, speed: 5.0, colour: 0xb04a2a, ranged: false,
      abilities: [
        { id: 'blast', name: 'Emberblast', key: 'Q', cooldown: 8, damage: 30, radius: 5, desc: 'Burst for 30 within 5 m' },
        { id: 'ward', name: 'Ward', key: 'E', cooldown: 15, armour: 0.2, seconds: 6, desc: 'Allies take 20% less for 6 s' },
        { id: 'kindle', name: 'Kindle', key: 'C', cooldown: 12, heal: 40, radius: 6, desc: 'Heal yourself and nearby soldiers 40' },
        { id: 'dawnfire', name: 'Dawnfire', key: 'F', cooldown: 20, burn: 15, seconds: 5, radius: 6, desc: 'Burns everything within 6 m for 5 s' },
      ],
    },
  },
};

export const SITE_COUNT = 14;

// ---------------------------------------------------------------- world generation

export const MAP = {
  // Only one tree model ships in the prototype, so biomes differ by density,
  // scale, ground colour and yield rather than by species.
  biomes: {
    temperate: {
      name: 'Temperate', trees: 150, treeScale: 1.0, rocks: 55, gold: 14,
      grass: [0x5d7f42, 0x6d8f4a, 0x516f3a], sky: 0x8fb3d9,
      wood: 1.0, food: 1.0, stone: 1.0, goldYield: 1.0,
      note: 'Baseline. Wood and food in balance.',
    },
    boreal: {
      name: 'Boreal', trees: 215, treeScale: 1.15, rocks: 42, gold: 10,
      grass: [0x47664a, 0x527a52, 0x3a553c], sky: 0x9db4cc,
      wood: 1.3, food: 0.9, stone: 1.0, goldYield: 0.9,
      note: 'Thick timber, thin harvest. A fast start and a hungry middle.',
    },
    arid: {
      name: 'Arid oasis', trees: 58, treeScale: 0.85, rocks: 95, gold: 26,
      grass: [0x9a8a52, 0xa89a62, 0x877744], sky: 0xc9b98a,
      wood: 0.6, food: 0.85, stone: 1.25, goldYield: 1.25,
      note: 'Little wood, plenty of stone and gold.',
    },
    blighted: {
      name: 'Blighted', trees: 105, treeScale: 0.9, rocks: 72, gold: 16,
      grass: [0x4a4a3c, 0x555546, 0x3b3b30], sky: 0x6a6a72,
      wood: 0.75, food: 0.8, stone: 1.0, goldYield: 1.0,
      note: 'Dead ground. Everything yields less and the nights feel longer.',
    },
    meadow: {
      name: 'Meadow', trees: 118, treeScale: 1.0, rocks: 34, gold: 12,
      grass: [0x6f9550, 0x7fa85c, 0x5d8044], sky: 0x9fc4e0,
      wood: 0.9, food: 1.2, stone: 0.85, goldYield: 1.0,
      note: 'Open and generous with food, poor in stone.',
    },
  },
  siteCount: 3,
  minSiteGap: 26,
};
