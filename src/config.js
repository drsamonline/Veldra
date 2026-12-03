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
    label: 'Lumber Camp', key: '1', footprint: [6, 6], colour: 0x6b8e4e,
    cost: { wood: 30 }, output: { wood: 0.5 },
    needs: 'forest', models: null, cat: 'econ',
  },
  quarry: {
    label: 'Quarry', key: '2', footprint: [5, 5], colour: 0x8a8a8a,
    cost: { wood: 20, stone: 10 }, output: { stone: 0.35 },
    needs: 'rock', models: null, cat: 'econ',
  },
  farm: {
    label: 'Farm', key: '3', footprint: [7, 7], colour: 0xc9b458,
    cost: { wood: 25 }, output: { food: 0.6 },
    needs: null, cat: 'econ',
    models: ['Farm_FirstAge_Level1', 'Farm_FirstAge_Level2', 'Farm_FirstAge_Level3'],
  },
  housing: {
    label: 'Housing', key: '4', footprint: [8, 8], colour: 0xc98a5e,
    cost: { wood: 20, stone: 5 }, output: {}, cat: 'econ',
    models: ['Houses_FirstAge_1_Level1', 'Houses_FirstAge_1_Level2', 'Houses_FirstAge_1_Level3'],
    capacity: [6, 10, 16],
  },
  storage: {
    label: 'Warehouse', key: '5', footprint: [7, 7], colour: 0x9a7b52,
    cost: { wood: 50, stone: 20 }, output: {}, cat: 'econ',
    models: ['Storage_FirstAge_Level1', 'Storage_FirstAge_Level2', 'Storage_FirstAge_Level2'],
    storage: [400, 800, 1200],
  },
  market: {
    label: 'Market', key: '6', footprint: [6, 6], colour: 0xb0723c,
    cost: { wood: 40, gold: 20 }, output: { gold: 0.10 }, cat: 'econ',
    models: ['Market_FirstAge_Level1', 'Market_FirstAge_Level1', 'Market_FirstAge_Level1'],
    happiness: 8,
  },
  barracks: {
    label: 'Barracks', key: '7', footprint: [7, 7], colour: 0x8b4a3a,
    cost: { wood: 60, stone: 40 }, output: {}, cat: 'mil',
    models: ['Barracks_FirstAge_Level1', 'Barracks_FirstAge_Level2', 'Barracks_FirstAge_Level3'],
    soldierCap: [4, 7, 10],
  },
  archery: {
    label: 'Archery Range', key: '8', footprint: [7, 7], colour: 0x7a6a3a,
    cost: { wood: 60, stone: 30 }, output: {}, cat: 'mil',
    models: ['Archery_FirstAge_Level1', 'Archery_FirstAge_Level1', 'Archery_FirstAge_Level1'],
    archerCap: [4, 7, 10],
  },
  wall: {
    label: 'Wall', key: '9', footprint: [2, 2], colour: 0x9d9d9d,
    cost: { stone: 15, wood: 5 }, output: {}, cat: 'mil',
    models: ['Wall_FirstAge', 'Wall_FirstAge', 'Wall_FirstAge'],
    hp: [400, 400, 400], buildSeconds: 30,
  },
  tower: {
    label: 'Watchtower', key: '0', footprint: [3, 3], colour: 0x777777,
    cost: { stone: 40, wood: 20 }, output: {}, cat: 'mil',
    models: ['WatchTower_FirstAge_Level1', 'WatchTower_FirstAge_Level2', 'WatchTower_FirstAge_Level2'],
    damage: [15, 22, 30], range: 18,
  },
};

export const TOWN_CENTRE = {
  model: 'TownCenter_FirstAge_Level1',
  models: ['TownCenter_FirstAge_Level1', 'TownCenter_FirstAge_Level2', 'TownCenter_FirstAge_Level3'],
  footprint: [10, 10],
  hp: 3000,
};

export const RESOURCES = ['wood', 'stone', 'food', 'gold'];
export const RESOURCE_LABEL = { wood: 'Wood', stone: 'Stone', food: 'Food', gold: 'Gold' };

export const ECON = {
  baseStorage: 300,
  foodPerPerson: 0.02,      // per second
  builderFraction: 0.25,
  builderMin: 4,
  builderMax: 12,
  growthSecondsPerPerson: 6,
  starvationSecondsPerPerson: 10,
  happinessStart: 60,
  happinessUpgradeGate: 40,
  upgradeCostMultiplier: [1, 2.2, 3.5],
  tierOutput: [1.0, 1.6, 2.5],
  buildSeconds: { zone: 120, house: 45, wall: 25, tower: 180 },
};

export const HORDE = {
  baseBudget: 40,
  growth: 1.45,
  units: {
    raider: { name: 'Raider', cost: 6, hp: 30, damage: 6, speed: 3.6, model: 'Enemy_Small', scale: 1.0, unlock: 1, colour: 0x8a4a4a },
    swarm:  { name: 'Swarm',  cost: 3, hp: 15, damage: 3, speed: 5.5, model: 'Enemy_Small', scale: 0.62, unlock: 2, colour: 0x6a5a8a },
    beast:  { name: 'Beast',  cost: 8, hp: 40, damage: 8, speed: 6.0, model: 'Wolf', scale: 1.0, unlock: 2, colour: 0x5a4a3a },
    flier:  { name: 'Flier',  cost: 10, hp: 50, damage: 5, speed: 4.5, model: 'Enemy_Small', scale: 0.9, unlock: 3, colour: 0x4a6a8a, flying: true },
    brute:  { name: 'Brute',  cost: 25, hp: 150, damage: 14, speed: 2.4, model: 'Enemy_Small', scale: 1.7, unlock: 4, colour: 0x6a3a2a },
  },
};

export const SOLDIER = {
  hp: 70, damage: 11, speed: 3.2, range: 1.8, model: 'Enemy_Small', scale: 0.85, colour: 0x3a6a9a,
};
export const ARCHER = {
  hp: 45, damage: 7, speed: 3.0, range: 16, model: 'Enemy_Small', scale: 0.8, colour: 0x2a7a6a,
};

export const NODE_DENSITY = { trees: 240, rocks: 70, gold: 18 };
