// Veldra — town simulation, economy, build queue, horde and combat.

import * as THREE from 'three';
import {
  GRID, CLOCK, ZONES, TOWN_CENTRE, ECON, HORDE, SOLDIER, ARCHER,
  RESEARCH, AGE2, AGE3, MAP, UNLOCKS, RESOURCES, DIFFICULTY, ACT_PRESSURE, HARVEST, WEATHER, LAIRS,
} from './config.js';
import { state, model, audio, setDaylight, terrainHeight, makeRng, fitCharacter, cellCentre, worldToCell, hideNode, nodesNear, setSnow, stepSnow, ownMaterial, disposeObject } from './world.js';
import { hero, stepHero, damageHero, addXp, reviveHero, placeSites } from './hero.js';
import { checkObjective, actFor } from './missions.js';
import { rollEvent, openEvent } from './events.js';
import { people, initPeople, stepPeople, seedPeople } from './people.js';
import { makeAnimator, clipRate } from './anim.js';
import { spawnRing, spawnBurst, spawnBolt, stepFx } from './fx.js';
import { addTrauma, addHitStop } from './world.js';

const N = GRID.cells;
let garrisonTimer = 0;

// One definition of the opening stock. A reset used to carry its own copy, which
// silently dropped whatever resource had been added since.
const START_RESOURCES = { wood: 220, stone: 120, food: 160, gold: 120, iron: 0 };

export const sim = {
  phase: 'dawn',
  phaseTime: 0,
  dayNumber: 1,
  speed: 1,
  running: true,
  gameOver: false,
  missionFailed: false,
  resources: { ...START_RESOURCES },
  storage: { wood: 300, stone: 300, food: 300, gold: 300, iron: 200 },
  population: 6,
  happiness: ECON.happinessStart,
  buildings: [],
  zones: [],
  queue: [],
  enemies: [],
  soldiers: [],
  townCentre: null,
  flow: null,
  flowDirty: true,
  blocked: new Uint8Array(N * N),
  lastNightLosses: 0,
  waveNumber: 0,
  messages: [],
  research: [],
  cards: [],
  awaitingDraft: false,
  age: 1,
  ageProgress: 0,
  advancing: false,
  pins: [],
  corpses: [],
  mission: null,
  kills: 0,
  difficulty: 'normal',
  season: 0,
  weather: 'clear',
  lairs: [],
  event: null,
  awaitingEvent: false,
  lastEvent: null,
  tribute: 0,
};

const cellIndex = (cx, cz) => cz * N + cx;

// A campaign mission carries its act's pressure on top of the difficulty tier,
// so the last act is a harder night than the first at the same setting.
export function pressure() {
  if (!sim.mission) return 1;
  const act = actFor(sim.mission.id);
  return (act && ACT_PRESSURE[act.id]) || 1;
}

// The season the run is in, and whether it is raining.
export function season() {
  return WEATHER.seasons[sim.season % WEATHER.seasons.length];
}

export function isWinter() {
  return season().id === 'winter';
}

// What rain does to what a tower or an archer can see.
export function sight() {
  return sim.weather === 'rain' ? WEATHER.rainRange : 1;
}

function rollWeather() {
  const rnd = sim.rng || Math.random;
  const chance = isWinter() ? WEATHER.rainChanceWinter : WEATHER.rainChance;
  const wet = rnd() < chance;
  if (wet && sim.weather !== 'rain') message('Rain. The towers cannot see as far', 'info');
  sim.weather = wet ? 'rain' : 'clear';
}

// The chosen tier, always a real entry: an unknown id falls back to normal.
export function difficulty() {
  return DIFFICULTY[sim.difficulty] || DIFFICULTY.normal;
}

export function setDifficulty(id) {
  sim.difficulty = DIFFICULTY[id] ? id : 'normal';
  return sim.difficulty;
}

export function message(text, kind = 'info') {
  sim.messages.push({ text, kind, t: 0 });
  if (sim.messages.length > 4) sim.messages.shift();
}

// ---------------------------------------------------------------- research

export function mods() {
  const m = {
    farmOutput: 0, mineOutput: 0, lumberOutput: 0, storage: 0, marketGold: 0,
    farmTier3: false, buildCost: 0, charter: false,
    wallHp: 0, towerRange: 0, archerDamage: 0, soldierHp: 0, soldierDamage: 0,
    siegeBolts: false, muster: 0, signalFires: false, ashWard: 0,
    emberSight: false, nightLength: 0, extraCard: 0, centreHp: 0,
    dawnRepair: false, growth: 0, happiness: 0,
  };
  for (const id of sim.research) {
    const r = RESEARCH.find((x) => x.id === id);
    if (!r) continue;
    if (typeof m[r.effect] === 'boolean') m[r.effect] = true;
    else if (typeof m[r.effect] === 'number') m[r.effect] += r.value;
  }
  return m;
}

export function availableResearch() {
  return RESEARCH.filter((r) => !sim.research.includes(r.id));
}

export function drawCards() {
  const pool = availableResearch();
  const n = 3 + (mods().extraCard ? 1 : 0);
  const picked = [];
  const rnd = sim.rng || Math.random;
  const branches = ['econ', 'mil', 'mys'].sort(() => rnd() - 0.5);
  for (const b of branches) {
    const of = pool.filter((r) => r.branch === b && !picked.includes(r));
    if (of.length && picked.length < n) picked.push(of[Math.floor(rnd() * of.length)]);
  }
  const rest = pool.filter((r) => !picked.includes(r));
  while (picked.length < n && rest.length) {
    picked.push(rest.splice(Math.floor(rnd() * rest.length), 1)[0]);
  }
  // The charter gates the whole second age, so it must not be a coin flip:
  // offer it as soon as the centre is ready for it.
  const centreReady = sim.townCentre && sim.townCentre.tier >= AGE2.centreTier;
  if (centreReady && sim.age < 2 && !sim.research.includes('charter')) {
    const charter = RESEARCH.find((r) => r.id === 'charter');
    if (charter && !picked.includes(charter)) picked[picked.length - 1] = charter;
  }

  sim.cards = picked;
  return picked;
}

export function takeCard(id) {
  const r = RESEARCH.find((x) => x.id === id);
  if (!r || sim.research.includes(id)) return;
  sim.research.push(id);
  sim.cards = [];
  sim.awaitingDraft = false;
  sim.running = true;
  if (r.effect === 'centreHp' && sim.townCentre) {
    sim.townCentre.maxHp += r.value;
    sim.townCentre.hp += r.value;
  }
  if (r.effect === 'dawnRepair') repairWalls();
  audio.play('ui/research_take', 0.7);
  message(`${r.name} researched`, 'good');
}

export function repairWalls() {
  for (const b of sim.buildings) {
    if (b.type === 'wall' && b.built) b.hp = b.maxHp;
  }
}

function agePlan() {
  if (sim.age >= 3) return null;
  return sim.age >= 2 ? AGE3 : AGE2;
}

export function canAdvanceAge() {
  const plan = agePlan();
  if (!plan) return false;
  const m = mods();
  const t = sim.townCentre;
  if (!m.charter || !t) return false;
  if (t.tier < plan.centreTier) return false;
  for (const [res, amt] of Object.entries({ wood: plan.wood, stone: plan.stone, gold: plan.gold })) {
    if ((sim.resources[res] || 0) < amt) return false;
  }
  return true;
}

export function nextAgeCost() {
  const plan = agePlan();
  return plan ? { wood: plan.wood, stone: plan.stone, gold: plan.gold } : null;
}

export function advanceAge() {
  if (!canAdvanceAge()) return false;
  const plan = agePlan();
  sim.resources.wood -= plan.wood;
  sim.resources.stone -= plan.stone;
  sim.resources.gold -= plan.gold;
  sim.advancing = true;
  sim.ageProgress = 0;
  sim.ageSeconds = plan.seconds;
  audio.play('ui/age_advance', 0.8);
  message('The charter is signed. The town enters a new age.', 'good');
  return true;
}

function stepAge(dt) {
  if (!sim.advancing) return;
  sim.ageProgress += dt;
  if (sim.ageProgress >= sim.ageSeconds) {
    sim.advancing = false;
    sim.age = Math.min(3, sim.age + 1);
    refreshAllBuildingMeshes();
    message(sim.age >= 3 ? 'The age of stone. The walls are castle work now.' : 'The town is rebuilt in stone.', 'good');
    sim.townCentre.tier = Math.max(sim.townCentre.tier, 1);
    placeBuildingMesh(sim.townCentre, builtModel(modelSetFor('centre'), sim.townCentre.tier));
    audio.play('ui/age_advance', 1);
    message(sim.age >= 3 ? 'Age 3.' : 'Age 2. Every building steps up.', 'good');
  }
}

// ---------------------------------------------------------------- setup

export function initSim(opts = {}) {
  sim.buildings.length = 0;
  sim.zones.length = 0;
  sim.queue.length = 0;
  sim.enemies.length = 0;
  sim.soldiers.length = 0;
  sim.blocked.fill(0);
  sim.flowDirty = true;
  sim.resources = { ...START_RESOURCES };
  sim.population = 6;
  sim.happiness = ECON.happinessStart;
  sim.dayNumber = 1;
  sim.waveNumber = 0;
  sim.phase = 'day';
  sim.phaseTime = 0;
  sim.gameOver = false;
  sim.missionFailed = false;
  sim.running = true;
  sim.waveSpawnedThisNight = false;
  // A run that starts in the same page as the last one inherits whatever the
  // module still holds, so every field a run owns is reset here rather than
  // trusted to be at its opening value.
  sim.kills = 0;
  sim.age = 1;
  sim.ageProgress = 0;
  sim.advancing = false;
  sim.research.length = 0;
  sim.cards = [];
  sim.awaitingDraft = false;
  sim.pins.length = 0;
  sim.messages.length = 0;
  sim.corpses.length = 0;
  sim.lastNightLosses = 0;
  sim.heroLevel = 1;
  sim.leaving = false;
  sim.season = 0;
  sim.weather = 'clear';
  sim.event = null;
  sim.awaitingEvent = false;
  sim.lastEvent = null;
  sim.tribute = 0;
  sim.incoming = 0;
  sim.soldierCap = 0;
  sim.capacity = 6;
  sim.storage = { wood: 300, stone: 300, food: 300, gold: 300, iron: 200 };
  sim.flow = null;

  const site = opts.site || { cx: Math.floor(N / 2) - 3, cz: Math.floor(N / 2) - 3 };
  sim.biome = opts.biome || MAP.biomes.temperate;
  sim.seed = opts.seed || 1;
  sim.rng = makeRng((opts.seed || 1) ^ 0x9e3779b9);
  sim.mission = opts.mission || null;
  sim.missionComplete = false;
  // A mission can open on stores the campaign would have carried this far.
  if (sim.mission && sim.mission.start) {
    for (const [res, amount] of Object.entries(sim.mission.start)) {
      if (res === 'population') { sim.population += amount; continue; }
      sim.resources[res] = (sim.resources[res] || 0) + amount;
    }
  }
  sim.difficulty = DIFFICULTY[opts.difficulty] ? opts.difficulty : 'normal';

  const centre = {
    type: 'centre', tier: 0, cx: site.cx, cz: site.cz,
    w: TOWN_CENTRE.footprint[0], h: TOWN_CENTRE.footprint[1],
    built: true, hp: TOWN_CENTRE.hp, maxHp: TOWN_CENTRE.hp, progress: 1,
  };
  placeBuildingMesh(centre, builtModel(modelSetFor('centre'), 0));
  occupy(centre, 1);
  sim.townCentre = centre;
  sim.buildings.push(centre);

  let seed = 991;
  const rng = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  placeSites(rng, onSiteTaken);
  // Beast lairs are drawn from the run's own stream, so a seed reproduces them.
  sim.lairs.length = 0;
  // The campaign opens one nest at a time, by act: a first-night tutorial does
  // not need three of them. Free play has the whole set.
  const active = sim.mission ? Math.min(LAIRS.count, actFor(sim.mission.id).id) : LAIRS.count;
  for (let i = 0; i < LAIRS.count; i++) {
    const a = sim.rng() * Math.PI * 2;
    const r = LAIRS.minRadius + sim.rng() * (LAIRS.maxRadius - LAIRS.minRadius);
    sim.lairs.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, alive: i < active });
  }
  initPeople();
  seedPeople(sim.seed);
}

function occupy(b, v) {
  for (let z = b.cz; z < b.cz + b.h; z++) {
    for (let x = b.cx; x < b.cx + b.w; x++) {
      if (x >= 0 && z >= 0 && x < N && z < N) sim.blocked[cellIndex(x, z)] = v;
    }
  }
}

function placeBuildingMesh(b, modelName) {
  const pos = cellCentre(b.cx + b.w / 2 - 0.5, b.cz + b.h / 2 - 0.5);
  if (b.mesh) { state.scene.remove(b.mesh); disposeObject(b.mesh); }
  let m = model(modelName);
  // The castle kit ships in a bright faction blue; stone is what the town needs.
  const zt = ZONES[b.type];
  if (m && zt && zt.tint && sim.age >= 3) {
    m.traverse((o) => {
      if (o.isMesh && o.material && o.material.color) {
        ownMaterial(o);
        o.material.color.setHex(zt.tint);
      }
    });
  }
  if (m && b.type === 'gate') {
    m.traverse((o) => {
      if (o.isMesh && o.material) {
        ownMaterial(o);
        o.material.color.setHex(0xb08a2e);
      }
    });
  }
  if (!m) {
    // never leave an invisible building behind
    m = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshStandardMaterial({ color: 0x9a8f7a, roughness: 0.9 })
    );
    m.userData.placeholder = true;
  }
  m.position.set(pos.x, 0, pos.z);
  const box = new THREE.Box3().setFromObject(m);
  const size = new THREE.Vector3();
  box.getSize(size);
  // Fit the plot, but never let a wide model blow up into a deck: cap the height too.
  const plot = Math.max(b.w, b.h) * GRID.cellSize * 0.9;
  const widest = Math.max(size.x, size.z, 0.01);
  const cap = ZONES[b.type]?.heightCap || TOWN_CENTRE.heightCap || 8;
  const s = Math.max(0.2, Math.min(plot / widest, cap / Math.max(size.y, 0.01)));
  m.scale.setScalar(s);
  m.position.y = terrainHeight(pos.x, pos.z) - box.min.y * s;
  // A zone may carry a base yaw: the kit does not author every building facing
  // the way its plot is drawn.
  m.rotation.y = (zt && zt.modelYaw ? zt.modelYaw : 0) + ((b.rot || 0) % 4) * (Math.PI / 2);
  state.scene.add(m);
  b.mesh = m;
}

// Swap a building's model to match its current type and tier.
export function refreshBuildingMesh(b) {
  if (!b || b.type === 'centre') return;
  const models = b.type === 'house' ? houseModels(b) : modelSetFor(b.type);
  if (!models) return;
  placeBuildingMesh(b, builtModel(models, b.tier || 0));
}

// The town centre is not replayed by a zone, so its mesh follows its tier only
// when something asks for it: after an age, and after a save is restored.
export function refreshCentreMesh() {
  if (!sim.townCentre) return;
  placeBuildingMesh(sim.townCentre, builtModel(modelSetFor('centre'), sim.townCentre.tier || 0));
}

export function zoneUnlocked(type) {
  const rule = UNLOCKS[type];
  if (!rule) return true;
  if (rule.need === 'pop') return sim.population >= rule.count;
  if (rule.need === 'day') return sim.dayNumber >= rule.count;
  if (rule.need === 'age') return sim.age >= rule.count;
  return sim.buildings.filter((b) => b.built && b.type === rule.need).length >= rule.count;
}

export function unlockText(type) {
  const rule = UNLOCKS[type];
  return rule ? rule.text : '';
}

// ---------------------------------------------------------------- placement

// What a zone costs right now: the catalogue price less any masonry discount.
// Placement is the only moment the cost is charged, so this is the one place
// that decides it.
// A restore replays a town that was already paid for. Charging it again would
// refuse buildings the save legitimately holds, so the charge is switched off
// for the length of that replay.
let chargeBuilds = true;
export function setChargeBuilds(v) { chargeBuilds = !!v; }

export function buildPrice(type) {
  const z = ZONES[type];
  const cost = {};
  let affordable = true;
  let missing = '';
  const mult = 1 - mods().buildCost;
  for (const [res, amt] of Object.entries(z.cost || {})) {
    const price = Math.round(amt * mult * 100) / 100;
    cost[res] = price;
    if ((sim.resources[res] || 0) < price) {
      affordable = false;
      if (!missing) missing = res;
    }
  }
  return { cost, affordable, missing };
}

export function zoneDims(type, rot = 0) {
  const z = ZONES[type];
  if (!z) return [1, 1];
  const [w, h] = z.footprint;
  return rot % 2 ? [h, w] : [w, h];
}

// A wall placed beside another wall continues it. The segment snaps to the
// nearest neighbour's line, takes that neighbour's facing, and starts exactly
// where the neighbour ends, so a run of segments has no gap in it.
export function snapWall(type, cx, cz, rot) {
  const z = ZONES[type];
  if (!z || type !== 'wall') return { cx, cz, rot };
  let best = null;
  let bestD = Infinity;
  for (const b of sim.buildings) {
    if (b.type !== 'wall' && b.type !== 'gate') continue;
    const bx = b.cx + b.w / 2;
    const bz = b.cz + b.h / 2;
    const d = Math.hypot(bx - (cx + 0.5), bz - (cz + 0.5));
    if (d <= 3.5 && d < bestD) { bestD = d; best = b; }
  }
  if (!best) return { cx, cz, rot };

  // The plot is [1, 2] at rot 0, which is long in Z, so a wall running along X
  // is the odd rotation. Take the neighbour's long axis and pick the rotation
  // that draws the same one. A square neighbour — a gate — has no long axis, so
  // the wall keeps the facing the player chose.
  const alongX = best.w > best.h ? true : best.h > best.w ? false : rot % 2 === 1;
  const axis = alongX ? 0 : 1;
  const nrot = alongX ? 1 : 0;
  const [w, h] = zoneDims(type, nrot);
  if (axis === 0) {
    const right = (cx + w / 2) >= (best.cx + best.w / 2);
    return { cx: right ? best.cx + best.w : best.cx - w, cz: best.cz, rot: nrot };
  }
  const down = (cz + h / 2) >= (best.cz + best.h / 2);
  return { cx: best.cx, cz: down ? best.cz + best.h : best.cz - h, rot: nrot };
}

// A zone that names what it needs needs that thing in reach. The catalogue has
// said `needs: forest` and `needs: rock` since the first build and nothing read
// it, so a camp could stand on bare ground and produce nothing with no
// explanation.
export function needsMet(type, cx, cz) {
  const z = ZONES[type];
  const need = z && z.needs;
  if (!need) return true;
  if (!state.nodes || !state.nodes.length) return true;   // headless run
  const kind = need === 'forest' ? 'tree' : 'rock';
  const [w, h] = zoneDims(type, 0);
  const p = cellCentre(cx + w / 2 - 0.5, cz + h / 2 - 0.5);
  return nodesNear(p.x, p.z, HARVEST.radius, kind).length > 0;
}

// The nearest cell a unit can stand on. A hero spawned at the centre of the town
// centre stands inside it, which is why the first thing a player saw was a
// helmet poking out of a building.
export function freeSpotNear(x, z, maxCells = 16) {
  const c = worldToCell(x, z);
  for (let r = 0; r <= maxCells; r++) {
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
        const cx = c.cx + dx;
        const cz = c.cz + dz;
        if (cx < 1 || cz < 1 || cx >= N - 1 || cz >= N - 1) continue;
        if (!sim.blocked[cellIndex(cx, cz)]) return cellCentre(cx, cz);
      }
    }
  }
  return { x, z };
}

export function blockedAt(x, z) {
  const c = worldToCell(x, z);
  if (c.cx < 0 || c.cz < 0 || c.cx >= N || c.cz >= N) return true;
  return !!sim.blocked[cellIndex(c.cx, c.cz)];
}

export function canPlace(type, cx, cz, rot = 0) {
  const z = ZONES[type];
  if (!z) return false;
  if (!needsMet(type, cx, cz)) return false;
  const [w, h] = zoneDims(type, rot);
  if (cx < 0 || cz < 0 || cx + w > N || cz + h > N) return false;
  for (let zz = cz; zz < cz + h; zz++) {
    for (let xx = cx; xx < cx + w; xx++) {
      if (sim.blocked[cellIndex(xx, zz)]) return false;
    }
  }
  return true;
}

// Age 2 rebuilds the town in stone: every zone carries a second model set.
function modelSetFor(type) {
  const pick = (z) => {
    if (!z) return null;
    if (sim.age >= 3 && z.modelsAge3) return z.modelsAge3;
    if (sim.age >= 2 && z.modelsAge2) return z.modelsAge2;
    return z.models;
  };
  if (type === 'centre') return pick(TOWN_CENTRE);
  return pick(type === 'house' ? ZONES.housing : ZONES[type]);
}

// Houses pick one of three shapes from their cell, so the choice is stable
// across a reload and does not need saving.
function houseModels(b) {
  const z = ZONES.housing;
  const list = sim.age >= 2 && z.variantsAge2 ? z.variantsAge2 : z.variants;
  if (!list) return modelSetFor('house');
  // Houses in one zone sit three cells apart, and any multiplier times three is
  // divisible by three, so a linear index put every house in the same variant.
  const hash = ((b.cx * 73856093) ^ (b.cz * 19349663)) >>> 0;
  const pick = hash % list.length;
  return list[pick];
}

function refreshAllBuildingMeshes() {
  for (const b of sim.buildings) {
    if (!b.built) continue;
    const models = b.type === 'house' ? houseModels(b) : modelSetFor(b.type);
    if (models) placeBuildingMesh(b, builtModel(models, b.tier || 0));
  }
}

export function builtModel(models, tier) {
  if (!models || !models.length) return null;
  if (tier <= 0) return models[1] || models[0];
  if (tier === 1) return models[2] || models[1] || models[0];
  return models[models.length - 1];
}

export function constructionModel(models) {
  if (!models || !models.length) return null;
  return models[0];
}

function clearScenery(cx, cz, w, h) {
  if (!state.nodes) return;
  const x0 = -GRID.half + cx * GRID.cellSize;
  const z0 = -GRID.half + cz * GRID.cellSize;
  const x1 = x0 + w * GRID.cellSize;
  const z1 = z0 + h * GRID.cellSize;
  for (const n of state.nodes) {
    if (!n.alive) continue;
    if (n.x > x0 - 1.5 && n.x < x1 + 1.5 && n.z > z0 - 1.5 && n.z < z1 + 1.5) hideNode(n);
  }
}

export function placeZone(type, worldX, worldZ, rot = 0) {
  const z = ZONES[type];
  if (!z) return null;
  const [w, h] = zoneDims(type, rot);
  const c = worldToCell(worldX, worldZ);
  return placeAtCell(type, c.cx - Math.floor(w / 2), c.cz - Math.floor(h / 2), rot);
}

export function placeAtCell(type, cx, cz, rot = 0) {
  const z = ZONES[type];
  if (!z) return null;
  if (!zoneUnlocked(type)) { message(`Locked: ${unlockText(type)}`, 'warn'); return null; }
  const [w, h] = zoneDims(type, rot);
  if (!needsMet(type, cx, cz)) {
    message(`A ${z.label} needs ${z.needs === 'forest' ? 'trees' : 'rock'} in reach`, 'warn');
    return null;
  }
  if (!canPlace(type, cx, cz, rot)) { message('Not enough clear ground there', 'warn'); return null; }

  if (chargeBuilds) {
    const price = buildPrice(type);
    if (!price.affordable) {
      message(`Not enough ${price.missing} for a ${z.label}`, 'warn');
      return null;
    }
    for (const [res, amt] of Object.entries(price.cost)) {
      sim.resources[res] = Math.max(0, (sim.resources[res] || 0) - amt);
    }
  }

  clearScenery(cx, cz, w, h);
  const zone = { id: sim.zones.length, type, cx, cz, w, h, rot, slots: [] };
  sim.zones.push(zone);
  occupy({ cx, cz, w, h }, 1);
  sim.flowDirty = true;

  if (type === 'housing') {
    const cols = 2, rows = 2;
    const sw = Math.floor(w / cols), sh = Math.floor(h / rows);
    for (let r = 0; r < rows; r++) {
      for (let cix = 0; cix < cols; cix++) {
        const b = {
          type: 'house', zone, cx: cx + cix * sw, cz: cz + r * sh,
          w: sw, h: sh, rot, tier: 0, built: false, progress: 0,
          hp: 100, maxHp: 100, buildSeconds: ECON.buildSeconds.house,
        };
        zone.slots.push(b);
        sim.queue.push(b);
        sim.buildings.push(b);
      }
    }
  } else {
    const b = {
      type, zone, cx, cz, w, h, rot, tier: 0, built: false, progress: 0,
      hp: z.hp ? z.hp[0] : 100, maxHp: z.hp ? z.hp[0] : 100,
      buildSeconds: z.buildSeconds || ECON.buildSeconds.zone,
    };
    zone.slots.push(b);
    sim.queue.push(b);
    sim.buildings.push(b);
  }
  for (const b of zone.slots) {
    const models = b.type === 'house' ? houseModels(b) : modelSetFor(b.type);
    if (models) placeBuildingMesh(b, constructionModel(models));
  }
  audio.play('build/build_start', 0.5);
  return zone;
}

// Demolish one building: half its cost back, its cells freed, and its zone
// dropped when the last building in it goes. A zone left behind is a building
// that comes back the next time a save is restored.
export function demolishBuilding(b) {
  if (!b || b.type === 'centre') return false;
  const z = ZONES[b.type] || ZONES.housing;
  for (const [res, amt] of Object.entries(z.cost || {})) {
    sim.resources[res] = Math.min(sim.storage[res] || 300, (sim.resources[res] || 0) + amt * 0.5);
  }
  if (b.mesh) { state.scene.remove(b.mesh); disposeObject(b.mesh); b.mesh = null; }
  for (let zz = b.cz; zz < b.cz + b.h; zz++) {
    for (let xx = b.cx; xx < b.cx + b.w; xx++) {
      if (xx >= 0 && zz >= 0 && xx < N && zz < N) sim.blocked[zz * N + xx] = 0;
    }
  }
  sim.buildings = sim.buildings.filter((x) => x !== b);
  sim.queue = sim.queue.filter((x) => x !== b);
  sim.pins = sim.pins.filter((x) => x !== b);
  const zone = b.zone;
  if (zone) {
    zone.slots = zone.slots.filter((x) => x !== b);
    if (zone.slots.length === 0) sim.zones = sim.zones.filter((zz) => zz !== zone);
  }
  sim.flowDirty = true;
  message('Demolished', 'warn');
  audio.play('build/build_start', 0.4);
  return true;
}

// ---------------------------------------------------------------- economy

export function builders() {
  return Math.max(ECON.builderMin, Math.min(ECON.builderMax, Math.floor(sim.population * ECON.builderFraction)));
}

function stepBuildQueue(dt) {
  const pending = sim.queue.filter((b) => !b.built);
  if (pending.length === 0) return;
  const b = pending.find((x) => sim.pins.includes(x)) || pending[0];
  b.progress += (dt * builders()) / b.buildSeconds;
  if (b.progress >= 1) {
    b.progress = 1;
    b.built = true;
    sim.queue.splice(sim.queue.indexOf(b), 1);
    b.tier = 0;
    if (b.type === 'gate') updateGates();
    if (b.type === 'wall') {
      const bonus = 1 + mods().wallHp;
      b.maxHp = (ZONES.wall.hp[0] || 400) * bonus;
      b.hp = b.maxHp;
    }
    const models = b.type === 'house' ? houseModels(b) : modelSetFor(b.type);
    if (models) placeBuildingMesh(b, builtModel(models, 0));
    audio.play(b.type === 'gate' ? 'combat/gate_close' : 'build/build_complete', 0.45);
    sim.flowDirty = true;
  }
}

function prestige() {
  const wonders = sim.buildings.filter((b) => b.built && b.type === 'wonder').length;
  return 1 + (ZONES.wonder.prestige || 0.1) * Math.min(2, wonders);
}

function outputMultiplier(type, m) {
  const p = prestige();
  // a mill grinds grain for every farm in the town
  if (type === 'farm') {
    const mills = sim.buildings.filter((b) => b.built && b.type === 'mill').length;
    return (1 + m.farmOutput) * (1 + 0.15 * Math.min(4, mills)) * p;
  }
  if (type === 'lumber') return (1 + m.lumberOutput) * p;
  if (type === 'quarry' || type === 'mine') return (1 + m.mineOutput) * p;
  return p;
}

// How much of its full output a camp can still reach. A zone with nothing left
// around it produces nothing; the anti-stall trickle is what keeps a run alive.
function harvestFactor(b, dt = 0) {
  const kind = HARVEST.works[b.type];
  if (!kind) return 1;
  // A world with no scenery in it is a headless run, not a worked-out map.
  if (!state.nodes || !state.nodes.length) return 1;
  // The count only moves when a node is taken, so it is recounted twice a second
  // rather than on every tick: the scenery holds a few hundred nodes.
  b.harvestT = (b.harvestT === undefined ? 0 : b.harvestT) - dt;
  if (b.harvestT <= 0 || b.yield === undefined) {
    b.harvestT = 0.5;
    const p = cellCentre(b.cx + b.w / 2 - 0.5, b.cz + b.h / 2 - 0.5);
    b.harvestLeft = nodesNear(p.x, p.z, HARVEST.radius, kind).length;
    b.yield = Math.min(1, b.harvestLeft / HARVEST.fullAt);
  }
  return b.yield;
}

// A zone is worked by the people standing at it. A villager who has taken a job
// carries the building it took, so the town's output depends on its crowd rather
// than on the buildings alone. An unstaffed zone still runs at half: a player
// losing a worker to the road should feel it, not lose the run.
const WORKED = new Set(['lumber', 'quarry', 'ironmine', 'goldmine', 'farm', 'mill', 'forge', 'market']);

function staffing(b) {
  const list = people.villagers;
  // A headless run has no crowd at all; that is not an unstaffed town.
  if (!list.length) return 1;
  if (!WORKED.has(b.type)) return 1;
  const p = cellCentre(b.cx + b.w / 2 - 0.5, b.cz + b.h / 2 - 0.5);
  const reach = Math.max(6, Math.max(b.w, b.h) * GRID.cellSize * 0.75);
  for (const v of list) {
    if (!v.visible || v.sheltered || v.jobAt !== b) continue;
    if (Math.hypot(v.x - p.x, v.z - p.z) <= reach) return 1;
  }
  return 0.5;
}

// Working the ground takes a node every so often. The nearest one goes first,
// so a camp eats its way outward and the map shows it.
function drainNodes(b, dt) {
  const kind = HARVEST.works[b.type];
  if (!kind) return;
  const res = HARVEST.nodeKind[kind];
  const per = HARVEST.node[res] || 200;
  b.drain = (b.drain || 0) + dt;
  if (b.drain < per) return;
  b.drain = 0;
  const p = cellCentre(b.cx + b.w / 2 - 0.5, b.cz + b.h / 2 - 0.5);
  // one chop at a time, however many lumber camps are working
  if (kind === 'tree') {
    sim.chopCd = (sim.chopCd || 0) - dt;
    if (sim.chopCd <= 0) {
      sim.chopCd = 1.4;
      audio.play('build/chop_wood', 0.18, 0.95 + Math.random() * 0.12, { x: p.x, z: p.z });
    }
  }
  const near = nodesNear(p.x, p.z, HARVEST.radius, kind);
  if (!near.length) {
    if (!b.drySaid) {
      b.drySaid = true;
      message(`The ground around a ${ZONES[b.type].label} is worked out`, 'warn');
    }
    return;
  }
  near.sort((a, c) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(c.x - p.x, c.z - p.z));
  hideNode(near[0]);
  if (kind === 'tree') audio.play('build/tree_fall', 0.3, 0.95 + Math.random() * 0.1, { x: near[0].x, z: near[0].z });
  else if (kind === 'rock') audio.play('build/mine_stone', 0.25, 0.95 + Math.random() * 0.1, { x: near[0].x, z: near[0].z });
  else audio.play('build/mine_ore', 0.25, 0.95 + Math.random() * 0.1, { x: near[0].x, z: near[0].z });
}

function stepProduction(dt) {
  const m = mods();
  // If nothing is producing yet, a slow trickle keeps a run from dead-ending.
  const hasLumber = sim.buildings.some((b) => b.built && b.type === 'lumber');
  const hasQuarry = sim.buildings.some((b) => b.built && b.type === 'quarry');
  if (!hasLumber && sim.resources.wood < 40) sim.resources.wood += 0.25 * dt;
  if (!hasQuarry && sim.resources.stone < 30) sim.resources.stone += 0.15 * dt;
  for (const b of sim.buildings) {
    if (!b.built || !b.type || b.type === 'centre' || b.type === 'house') continue;
    const z = ZONES[b.type];
    if (!z) continue;
    const harvest = harvestFactor(b, dt);
    if (harvest <= 0) continue;
    const staffed = staffing(b);
    // A zone with nobody at it runs at half, and a player who is not told why
    // reads it as a broken building. Say it once, after it has been unstaffed
    // long enough not to be the morning walk to work.
    if (staffed < 1) {
      b.unstaffed = (b.unstaffed || 0) + dt;
      if (b.unstaffed > 12 && !b.staffSaid) {
        b.staffSaid = true;
        message(`No one is working the ${z.label.toLowerCase()}: it runs at half`, 'warn');
      }
    } else if (b.unstaffed || b.staffSaid) {
      b.unstaffed = 0;
      b.staffSaid = false;
    }
    const mult = (ECON.tierOutput[b.tier] || 1) * outputMultiplier(b.type, m) * harvest * staffed;
    b.yield = harvest;
    drainNodes(b, dt);
    if (b.type === 'farm') {
      sim.harvestCd = (sim.harvestCd || 0) - dt;
      if (sim.harvestCd <= 0) {
        sim.harvestCd = 6;
        audio.play('build/farm_harvest', 0.16, 0.95 + Math.random() * 0.1,
          { x: b.cx * 2 - GRID.half, z: b.cz * 2 - GRID.half });
      }
    }
    const bio = sim.biome || MAP.biomes.temperate;
    for (const [res, rate] of Object.entries(z.output || {})) {
      let r = rate * mult;
      if (res === 'wood') r *= bio.wood;
      else if (res === 'food') r *= bio.food;
      else if (res === 'stone') r *= bio.stone;
      else if (res === 'gold') r *= bio.goldYield;
      if (res === 'gold' && b.type === 'market') r += m.marketGold;
      sim.resources[res] = Math.min(sim.storage[res] ?? ECON.baseStorage,
        (sim.resources[res] ?? 0) + r * dt);
    }
    // A forge only earns while it has iron to work.
    if (z.consumes) {
      let fed = 1;
      for (const [res, rate] of Object.entries(z.consumes)) {
        const need = rate * dt;
        const have = sim.resources[res] ?? 0;
        if (have < need) { fed = 0; break; }
        sim.resources[res] = have - need;
      }
      if (fed) {
        for (const [res, rate] of Object.entries(z.produces || {})) {
          sim.resources[res] = Math.min(sim.storage[res] ?? ECON.baseStorage,
            (sim.resources[res] ?? 0) + rate * mult * dt);
        }
      }
    }
  }
}

function recomputeStorage() {
  const m = mods();
  // built from RESOURCES, so a new resource cannot be forgotten here
  const cap = {};
  for (const r of RESOURCES) cap[r] = ECON.baseStorage;
  cap.iron = ECON.baseIron || ECON.baseStorage * 0.66;
  for (const b of sim.buildings) {
    if (!b.built || b.type !== 'storage') continue;
    const add = (ZONES.storage.storage[b.tier] || 400);
    for (const k of Object.keys(cap)) cap[k] += add;
  }
  if (m.storage) for (const k of Object.keys(cap)) cap[k] = Math.round(cap[k] * (1 + m.storage));
  sim.storage = cap;
}

function stepPopulation(dt) {
  let capacity = 6;   // the town centre houses the founding population
  for (const b of sim.buildings) {
    if (b.type === 'house' && b.built) capacity += ZONES.housing.capacity[b.tier] || 6;
  }
  sim.capacity = capacity;

  const eat = sim.population * ECON.foodPerPerson * (isWinter() ? WEATHER.winterFood : 1) * dt;
  sim.resources.food = Math.max(0, sim.resources.food - eat);

  const starving = sim.resources.food <= 0.01;
  if (starving) {
    sim.happiness = Math.max(0, sim.happiness - 3 * dt);
    sim.population = Math.max(1, sim.population - dt / ECON.starvationSecondsPerPerson);
  } else if (sim.population < capacity && sim.happiness >= 50) {
    const gm = 1 + mods().growth;
    sim.population = Math.min(capacity, sim.population + (dt / ECON.growthSecondsPerPerson) * gm);
  } else if (sim.population > capacity) {
    sim.population = Math.max(capacity, sim.population - dt / 8);
  } else if (sim.happiness < ECON.migrationHappiness && sim.population > 4) {
    // A town that is merely unhappy loses people to the road, one at a time.
    // Starvation is handled above; this is the slower bleed.
    sim.population = Math.max(1, sim.population - dt / ECON.migrationSecondsPerPerson);
    if (!sim.leaving) {
      sim.leaving = true;
      message('Families are leaving for a happier town', 'warn');
    }
  } else {
    sim.leaving = false;
  }

  let target = ECON.happinessStart;
  for (const b of sim.buildings) {
    if (!b.built) continue;
    if (b.type === 'market') target += ZONES.market.happiness;
    // a temple lifts the mood of the whole town, up to a point
    if (b.type === 'temple') target += (ZONES.temple.happiness || 8) * (1 + 0.5 * (b.tier || 0));
    if (b.type === 'wonder') target += ZONES.wonder.happiness || 12;
    if (b.type === 'well') target += ZONES.well.happiness || 4;
    if (b.type === 'centre') target += 5;
  }
  if (starving) target -= 30;
  target += mods().happiness;
  target -= sim.lastNightLosses * 2;
  sim.happiness += (target - sim.happiness) * Math.min(1, dt * 0.25);
  sim.happiness = THREE.MathUtils.clamp(sim.happiness, 0, 100);
}

function stepUpgrades() {
  const counts = {};
  for (const b of sim.buildings) if (b.built && b.type !== 'centre') counts[b.type] = (counts[b.type] || 0) + 1;

  const m = mods();
  // gold is reserved for the age advance; the centre costs wood and stone only
  const centreCost = { wood: 40, stone: 30 };

  for (const b of sim.buildings) {
    if (!b.built || b.tier >= 2) continue;
    const isCentre = b.type === 'centre';
    const z = isCentre ? { cost: centreCost, models: TOWN_CENTRE.models, label: 'Town centre' }
      : (ZONES[b.type] || (b.type === 'house' ? ZONES.housing : null));
    if (!z) continue;
    if (!isCentre && (counts[b.type] || 0) < 2) continue;   // never upgrade the last of a type
    if (!isCentre && sim.happiness < ECON.happinessUpgradeGate) continue;
    // Tier 3 needs the age, or the one research that unlocks it early
    if (b.tier === 1 && !isCentre) {
      if (sim.age < 2 && !(b.type === 'farm' && m.farmTier3)) continue;
    }
    const mult = ECON.upgradeCostMultiplier[b.tier + 1] * (1 - m.buildCost);
    let affordable = true;
    for (const [res, amt] of Object.entries(z.cost)) {
      if ((sim.resources[res] || 0) < amt * mult) { affordable = false; break; }
    }
    if (!affordable) continue;
    // With the charter signed, upgrades must not eat the stock the age needs.
    // The reserve follows whichever age is next, so it holds at the second age
    // as well as the first.
    const plan = agePlan();
    if (!isCentre && m.charter && plan) {
      const reserve = { wood: plan.wood, stone: plan.stone, gold: plan.gold };
      let starves = false;
      for (const [res, amt] of Object.entries(z.cost)) {
        const after = (sim.resources[res] || 0) - amt * mult;
        if (after < (reserve[res] || 0)) starves = true;
      }
      if (starves) continue;
    }
    for (const [res, amt] of Object.entries(z.cost)) sim.resources[res] -= amt * mult;
    b.tier += 1;
    const models = b.type === 'house' ? houseModels(b) : modelSetFor(b.type);
    if (models) placeBuildingMesh(b, builtModel(models, b.tier));
    audio.play('ui/upgrade_complete', 0.5);
    message(`${z.label || 'House'} upgraded to tier ${b.tier + 1}`, 'good');
  }
}

function onSiteTaken(kind, x, z) {
  if (kind === 'cache') {
    const r = ['wood', 'stone', 'food'][Math.floor(sim.rng() * 3)];
    sim.resources[r] = Math.min(sim.storage[r] || 300, (sim.resources[r] || 0) + 250);
    message(`Cache found: 250 ${r}`, 'good');
  } else if (kind === 'ruin') {
    addXp(60);
    message('Ruin explored: experience', 'good');
  } else if (kind === 'survivors') {
    sim.population += 4;
    message('Survivors joined the town', 'good');
  } else {
    addXp(90);
    sim.resources.gold = Math.min(sim.storage.gold || 300, sim.resources.gold + 80);
    message('Lair cleared: 80 gold', 'good');
  }
  audio.play('world/discovery', 0.6);
}

// ---------------------------------------------------------------- horde

function flowField() {
  if (!sim.flowDirty && sim.flow) return sim.flow;
  const flow = new Int32Array(N * N).fill(-1);
  const t = sim.townCentre;
  const start = cellIndex(t.cx + Math.floor(t.w / 2), t.cz + Math.floor(t.h / 2));
  const q = [start];
  flow[start] = 0;
  let head = 0;
  while (head < q.length) {
    const cur = q[head++];
    const cx = cur % N, cz = (cur - cx) / N;
    const d = flow[cur];
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, nz = cz + dz;
      if (nx < 0 || nz < 0 || nx >= N || nz >= N) continue;
      const ni = cellIndex(nx, nz);
      if (flow[ni] !== -1) continue;
      if (sim.blocked[ni]) continue;
      flow[ni] = d + 1;
      q.push(ni);
    }
  }
  sim.flow = flow;
  sim.flowDirty = false;
  return flow;
}

function spawnWave() {
  sim.waveNumber += 1;
  const n = sim.waveNumber;
  const growth = sim.mission ? HORDE.campaignGrowth : HORDE.growth;
  const lairs = sim.lairs.filter((l) => l.alive).length;
  let budget = Math.round(HORDE.baseBudget * Math.pow(growth, n - 1)
    * difficulty().budget * pressure() * (1 + (sim.tribute || 0)))
    + Math.round(lairs * LAIRS.budget * difficulty().budget * pressure());
  sim.tribute = 0;   // a bargain covers one night
  const roster = Object.entries(HORDE.units).filter(([, u]) => u.unlock <= n);
  const edge = sim.nextEdge ?? Math.floor(sim.rng() * 4);
  sim.nextEdge = null;
  audio.play('horde/horde_roar', 0.7);

  while (budget > 0) {
    const affordable = roster.filter(([, u]) => u.cost <= budget);
    if (affordable.length === 0) break;   // nothing left the budget can buy
    const [key, u] = affordable[Math.floor(sim.rng() * affordable.length)];
    budget -= u.cost;
    const p = edgePoint(edge);
    sim.enemies.push(makeEnemy(key, u, p.x, p.z));
    if (key === 'beast' && Math.random() < 0.5) audio.play('horde/beast_growl', 0.35, 1, { x: p.x, z: p.z });
    if (key === 'flier' && Math.random() < 0.5) audio.play('horde/alien_screech', 0.3, 1, { x: p.x, z: p.z });
  }
  if (HORDE.bossNight && n % HORDE.bossNight === 0) {
    const boss = HORDE.units.boss;
    const p = edgePoint(edge);
    sim.enemies.push(makeEnemy('boss', boss, p.x, p.z));
    audio.play('horde/boss_roar', 0.8);
    message(`Night ${n}: something leads them`, 'bad');
  }
  message(`Night ${n}: the horde comes`, 'bad');
  audio.play('time/wave_warning', 0.6);
}

function edgePoint(edge) {
  const h = GRID.half - 2;
  const r = (sim.rng() * 2 - 1) * h;
  if (edge === 0) return { x: r, z: -h };
  if (edge === 1) return { x: h, z: r };
  if (edge === 2) return { x: r, z: h };
  return { x: -h, z: r };
}

function makeEnemy(key, u, x, z) {
  let animator = null;
  const m = model(u.model);
  if (m) {
    // A flier is authored in the air and stays there; the lift that grounds a
    // walker would pull it down to the grass.
    const lift = fitCharacter(m, u.height || 1.9);
    m.position.set(x, terrainHeight(x, z) + (u.flying ? 0 : lift), z);
    animator = makeAnimator(m);
    m.traverse((o) => { if (ownMaterial(o)) o.material.color.setHex(u.colour); });
    state.scene.add(m);
  }
  const power = (1 + HORDE.powerPerNight * Math.max(0, sim.waveNumber - 1)) * difficulty().power;
  return {
    kind: 'enemy', key, hp: u.hp * power, maxHp: u.hp * power,
    animator, phase: Math.random() * 6.28,
    damage: u.damage * power, speed: u.speed,
    flying: !!u.flying, x, z, mesh: m, dead: false, target: null,
  };
}

function makeSoldier(kind, x, z) {
  let animator = null;
  const m = mods();
  const base = kind === 'archer' ? ARCHER : SOLDIER;
  const def = kind === 'archer'
    ? { ...base, damage: base.damage * (1 + m.archerDamage) }
    : { ...base, hp: base.hp * (1 + m.soldierHp), damage: base.damage * (1 + m.soldierDamage) };
  const mesh = model(def.model);
  if (mesh) {
    const lift = fitCharacter(mesh, def.height || 1.9);
    mesh.position.set(x, terrainHeight(x, z) + lift, z);
    animator = makeAnimator(mesh);
    mesh.traverse((o) => { if (ownMaterial(o)) o.material.color.setHex(def.colour); });
    state.scene.add(mesh);
  }
  return {
    kind, hp: def.hp, maxHp: def.hp, animator, phase: Math.random() * 6.28,
    damage: def.damage, speed: def.speed,
    range: def.range, x, z, mesh, dead: false,
  };
}

function maintainGarrison() {
  let sCap = 0, aCap = 0;
  for (const b of sim.buildings) {
    if (!b.built) continue;
    if (b.type === 'barracks') sCap += (ZONES.barracks.soldierCap[b.tier] || 4) + mods().muster;
    if (b.type === 'archery') aCap += ZONES.archery.archerCap[b.tier] || 4;
  }
  // the crowd needs to know whether the garrison is short of people
  sim.soldierCap = sCap + aCap;
  const alive = sim.soldiers.filter((s) => !s.dead);
  const sCount = alive.filter((s) => s.kind === 'soldier').length;
  const aCount = alive.filter((s) => s.kind === 'archer').length;
  const t = sim.townCentre;
  const cx = -GRID.half + (t.cx + t.w / 2) * GRID.cellSize;
  const cz = -GRID.half + (t.cz + t.h / 2) * GRID.cellSize;

  // a garrison comes out of its military building, not out of thin air
  const muster = (type) => {
    const list = sim.buildings.filter((b) => b.built && b.type === type);
    if (!list.length) return { x: cx, z: cz };
    const b = list[Math.floor(sim.rng() * list.length)];
    const p = cellCentre(b.cx + b.w / 2 - 0.5, b.cz + b.h / 2 - 0.5);
    const a = sim.rng() * Math.PI * 2;
    const r = Math.max(b.w, b.h) * GRID.cellSize * 0.5 + 2;
    return { x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r };
  };
  if (sCount < sCap && sim.population > 3) {
    const at = muster('barracks');
    sim.soldiers.push(makeSoldier('soldier', at.x, at.z));
  }
  if (aCount < aCap && sim.population > 5) {
    const at = muster('archery');
    sim.soldiers.push(makeSoldier('archer', at.x, at.z));
  }
}

function stepCombat(dt) {
  const m = mods();
  const flow = flowField();
  const walls = sim.buildings.filter((b) => b.built && b.type === 'wall');
  const towers = sim.buildings.filter((b) => b.built && b.type === 'tower');

  for (const e of sim.enemies) {
    if (e.dead) continue;

    // the hero pulls aggro when close, then soldiers, then walls
    const hd = hero.cls && hero.alive ? Math.hypot(hero.x - e.x, hero.z - e.z) : Infinity;
    if (hd < 2.8) { damageHero(e.damage * dt); continue; }

    // soldiers in reach are fought first
    let foe = null, foeD = Infinity;
    for (const so of sim.soldiers) {
      if (so.dead) continue;
      const d = Math.hypot(so.x - e.x, so.z - e.z);
      if (d < 2.6 && d < foeD) { foeD = d; foe = so; }
    }
    if (foe) {
      foe.hp -= e.damage * dt;
      continue;
    }

    // walls in reach get attacked
    let wall = null;
    for (const w of walls) {
      const wp = cellCentre(w.cx + w.w / 2, w.cz + w.h / 2);
      if (Math.hypot(wp.x - e.x, wp.z - e.z) < GRID.cellSize * 2.2) { wall = w; break; }
    }
    if (wall && !e.flying) {
      wall.hp -= e.damage * dt;
      sim.wallCd = (sim.wallCd || 0) - dt;
      if (sim.wallCd <= 0) {
        sim.wallCd = 0.8;
        audio.play('combat/wall_hit', 0.25, 0.95 + Math.random() * 0.1, { x: e.x, z: e.z });
      }
      if (m.ashWard) e.hp -= m.ashWard * dt;
      if (wall.hp <= 0) {
        wall.built = false;
        if (wall.mesh) { state.scene.remove(wall.mesh); disposeObject(wall.mesh); wall.mesh = null; }
        occupy(wall, 0);
        sim.flowDirty = true;
        addTrauma(0.34);
        addHitStop(0.06);
        const wp = cellCentre(wall.cx + wall.w / 2, wall.cz + wall.h / 2);
        audio.play('combat/wall_break', 0.7, 1, wp);
        message('A wall segment has fallen', 'bad');
      }
      continue;
    }

    // close enough to the hero: walk at the hero instead of the centre
    if (hd < 13) {
      const dx = hero.x - e.x, dz = hero.z - e.z;
      const len = Math.hypot(dx, dz) || 1;
      const rooted = (e.rooted || 0) > 0;
      if (!rooted) {
        e.x += (dx / len) * e.speed * dt;
        e.z += (dz / len) * e.speed * dt;
      }
      if (e.mesh) {
        if (e.animator) { e.animator.play('Sprint_Loop', 0.15, clipRate(e.speed, 'Sprint_Loop')); e.animator.update(dt); }
        e.phase += dt * (4 + e.speed);
        const hop = Math.abs(Math.sin(e.phase)) * 0.16;
        e.mesh.position.set(e.x, terrainHeight(e.x, e.z) + hop + (e.flying ? 2.6 : 0), e.z);
        e.mesh.rotation.y = Math.atan2(dx, dz);
        e.mesh.rotation.z = Math.sin(e.phase * 0.5) * 0.05;
      }
      continue;
    }

    const c = worldToCell(e.x, e.z);
    let tx = null, tz = null;
    if (c.cx >= 0 && c.cz >= 0 && c.cx < N && c.cz < N) {
      const d = flow[cellIndex(c.cx, c.cz)];
      if (d > 0) {
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = c.cx + dx, nz = c.cz + dz;
          if (nx < 0 || nz < 0 || nx >= N || nz >= N) continue;
          if (flow[cellIndex(nx, nz)] === d - 1) {
            const p = cellCentre(nx, nz);
            tx = p.x; tz = p.z; break;
          }
        }
      }
    }
    if (tx === null) {
      const t = sim.townCentre;
      const p = cellCentre(t.cx + t.w / 2, t.cz + t.h / 2);
      tx = p.x; tz = p.z;
    }
    const dx = tx - e.x, dz = tz - e.z;
    const len = Math.hypot(dx, dz) || 1;
    e.x += (dx / len) * e.speed * dt;
    e.z += (dz / len) * e.speed * dt;
    if (e.mesh) {
      if (e.animator) { e.animator.play('Sprint_Loop', 0.15, clipRate(e.speed, 'Sprint_Loop')); e.animator.update(dt); }
      e.phase += dt * (4 + e.speed);
      const hop = Math.abs(Math.sin(e.phase)) * 0.16;
      e.mesh.position.set(e.x, terrainHeight(e.x, e.z) + hop + (e.flying ? 2.6 : 0), e.z);
      e.mesh.rotation.y = Math.atan2(dx, dz);
      e.mesh.rotation.z = Math.sin(e.phase * 0.5) * 0.05;
    }

    // reaching the centre damages it
    const tc = sim.townCentre;
    const tp = cellCentre(tc.cx + tc.w / 2, tc.cz + tc.h / 2);
    if (Math.hypot(tp.x - e.x, tp.z - e.z) < 7) {
      tc.hp -= e.damage * dt;
      if (tc.hp < tc.maxHp && Math.random() < dt * 2.2) addTrauma(0.16);
      if (tc.hp <= 0 && !sim.gameOver) {
        sim.gameOver = true;
        sim.running = false;
        message('The town centre has fallen', 'bad');
      }
    }
  }

  for (const s of sim.soldiers) {
    if (s.dead) continue;
    let best = null, bestD = Infinity;
    for (const e of sim.enemies) {
      if (e.dead) continue;
      const d = Math.hypot(e.x - s.x, e.z - s.z);
      if (d < bestD) { bestD = d; best = e; }
    }
    const reach = s.kind === 'archer' ? s.range * sight() : s.range;
    if (best && bestD < 30) {
      if (bestD > reach) {
        const dx = best.x - s.x, dz = best.z - s.z;
        const len = Math.hypot(dx, dz) || 1;
        s.x += (dx / len) * s.speed * dt;
        s.z += (dz / len) * s.speed * dt;
      } else {
        const forgeBonus = 1 + sim.buildings.filter((x) => x.built && x.type === 'forge').length
        * (ZONES.forge.soldierDamage || 0);
      const rally = (hero.buffs && hero.buffs.rally > 0 && Math.hypot(s.x - hero.x, s.z - hero.z) < 10) ? 1.3 : 1;
        best.hp -= s.damage * rally * forgeBonus * dt;
        // a sword sound on its own cadence: one per tick per soldier was two
        // hundred buffer sources a second in a real fight
        if (s.kind === 'soldier') {
          s.swingCd = (s.swingCd || 0) - dt;
          if (s.swingCd <= 0) {
            s.swingCd = 0.45;
            audio.play(Math.random() < 0.5 ? 'combat/sword_swing' : 'combat/sword_hit',
              0.4, 0.9 + Math.random() * 0.3, { x: s.x, z: s.z });
          }
        }
        else {
          // an archer's shot is visible: a tracer leaves on a fixed cadence, so
          // the range reads as a range and not as damage from nowhere
          s.boltCd = (s.boltCd || 0) - dt;
          if (s.boltCd <= 0) {
            s.boltCd = 0.55;
            spawnBolt(s.x, s.z, best.x, best.z, 0xe8d9a8);
            audio.play('combat/crossbow_fire', 0.22, 0.95 + Math.random() * 0.15, { x: s.x, z: s.z });
            if (Math.random() < 0.5) {
              audio.play('combat/arrow_hit', 0.18, 1, { x: best.x, z: best.z });
            }
          }
        }
      }
    }
    if (s.mesh) {
      if (s.animator) {
        s.animator.play(best ? 'Jog_Fwd_Loop' : 'Idle_Loop', 0.18, clipRate(best ? s.speed : 0, best ? 'Jog_Fwd_Loop' : 'Idle_Loop'));
        s.animator.update(dt);
      }
      s.phase += dt * 7;
      const hop = 0;
      s.mesh.position.set(s.x, terrainHeight(s.x, s.z) + hop, s.z);
      if (best) s.mesh.rotation.y = Math.atan2(best.x - s.x, best.z - s.z);
      s.mesh.rotation.z = 0;
    }
  }

  for (const t of towers) {
    const tp = cellCentre(t.cx + t.w / 2, t.cz + t.h / 2);
    let target = null, bestD = Infinity;
    for (const e of sim.enemies) {
      if (e.dead) continue;
      const d = Math.hypot(e.x - tp.x, e.z - tp.z);
      if (d < (ZONES.tower.range + m.towerRange) * sight() && d < bestD) { bestD = d; target = e; }
    }
    if (target) {
      let dmg = ZONES.tower.damage[t.tier] || 15;
      if (m.siegeBolts && ['brute', 'boss'].includes(target.key)) dmg *= 3;
      target.hp -= dmg * dt;
      t.boltCd = (t.boltCd || 0) - dt;
      if (t.boltCd <= 0) {
        t.boltCd = 0.9;
        spawnBolt(tp.x, tp.z, target.x, target.z, 0xa8c8e0, 0.3);
        audio.play('combat/tower_fire', 0.3, 0.95 + Math.random() * 0.1, { x: tp.x, z: tp.z });
      }
    }
  }

  // reap
  for (const e of sim.enemies) {
    if (e.rooted) e.rooted = Math.max(0, e.rooted - dt);
    if (e.burn) {
      e.hp -= e.burn.dps * dt;
      e.burn.seconds -= dt;
      if (e.burn.seconds <= 0) e.burn = null;
    }
    if (!e.dead && e.hp <= 0) {
      e.dead = true;
      if (e.animator) e.animator.once('Death01');
      spawnBurst(e.x, e.z, 0xd4645a, 'impact_splat');
      sim.kills = (sim.kills || 0) + 1;
      if (e.mesh) sim.corpses.push({ mesh: e.mesh, anim: e.animator, t: 0, fall: e.key === 'brute' ? 1.2 : 0.8 });
      addXp(28);
    }
  }
  for (const s of sim.soldiers) {
    if (!s.dead && s.hp <= 0) {
      s.dead = true;
      if (s.mesh) sim.corpses.push({ mesh: s.mesh, t: 0, fall: 0.9 });
      sim.population = Math.max(1, sim.population - 1);
      audio.play('combat/soldier_death', 0.4, 0.95 + Math.random() * 0.15, { x: s.x, z: s.z });
    }
  }

  // topple, then sink and disappear
  for (let i = sim.corpses.length - 1; i >= 0; i--) {
    const c = sim.corpses[i];
    c.t += dt;
    if (c.anim) c.anim.update(dt);
    const k = Math.min(1, c.t / 0.45);
    if (c.mesh) {
      c.mesh.rotation.x = -k * Math.PI * 0.42;
      if (c.t > c.fall) c.mesh.position.y -= dt * 1.6;
      if (c.t > c.fall + 0.5) { state.scene.remove(c.mesh); disposeObject(c.mesh); sim.corpses.splice(i, 1); }
    } else {
      sim.corpses.splice(i, 1);
    }
  }
  sim.enemies = sim.enemies.filter((e) => !e.dead);
  sim.soldiers = sim.soldiers.filter((s) => !s.dead);
}

// A lair is cleared by standing on it, which is what sends the hero out at all.
function stepLairs() {
  if (!sim.lairs.length || !hero.cls || !hero.alive) return;
  for (const l of sim.lairs) {
    if (!l.alive) continue;
    if (Math.hypot(hero.x - l.x, hero.z - l.z) > LAIRS.clearRadius) continue;
    l.alive = false;
    spawnRing(l.x, l.z, 6, 0xd4645a, 0.6);
    audio.play('world/discovery', 0.6, 1, { x: l.x, z: l.z });
    addXp(40);
    message('A lair is cleared. One fewer comes tonight', 'good');
  }
}

// ---------------------------------------------------------------- clock

const PHASES = ['dawn', 'day', 'dusk', 'night'];
const EDGE_NAME = ['north', 'east', 'south', 'west'];

export function phaseLength(p) {
  const base = CLOCK[p] || 60;
  if (p === 'night') return base * (1 - mods().nightLength) * (sim.weather === 'rain' ? WEATHER.rainNight : 1);
  return base;
}

export function updateGates() {
  const closed = sim.phase === 'night' || sim.phase === 'dusk';
  for (const b of sim.buildings) {
    if (b.type !== 'gate' || !b.built) continue;
    for (let z = b.cz; z < b.cz + b.h; z++) {
      for (let x = b.cx; x < b.cx + b.w; x++) {
        if (x >= 0 && z >= 0 && x < N && z < N) sim.blocked[cellIndex(x, z)] = closed ? 1 : 0;
      }
    }
  }
  sim.flowDirty = true;
}

export function setPhase(p) {
  sim.phase = p;
  sim.phaseTime = 0;
  updateGates();
  if (p === 'dawn') {
    sim.waveSpawnedThisNight = false;
    sim.dayNumber += 1;
    const before = season().id;
    sim.season = Math.floor((sim.dayNumber - 1) / WEATHER.seasonDays) % WEATHER.seasons.length;
    if (season().id !== before) message(`${season().name}. ${season().note}`, 'info');
    rollWeather();
    sim.lastNightLosses = Math.round(sim.lastNightLosses * 0.5);
    sim.enemies.forEach((e) => { if (e.mesh) { state.scene.remove(e.mesh); disposeObject(e.mesh); } });
    sim.enemies = [];
    for (const c of sim.corpses) if (c.mesh) { state.scene.remove(c.mesh); disposeObject(c.mesh); }
    sim.corpses = [];
    // The objective is read before anything is repaired. A hold that asks for
    // 1500 hit points has to be a statement about the night, not about the
    // regen that follows it.
    const centreHpAtDawn = sim.townCentre ? sim.townCentre.hp : 0;
    if (mods().dawnRepair) repairWalls();
    if (sim.townCentre && sim.townCentre.built) {
      sim.townCentre.hp = Math.min(sim.townCentre.maxHp, sim.townCentre.hp + sim.townCentre.maxHp * 0.06);
    }
    for (const b of sim.buildings) {
      if (b.type === 'wall' && b.built) b.hp = Math.min(b.maxHp, b.hp + b.maxHp * 0.25);
    }
    if (!hero.alive) { reviveHero(); message('The hero returns at dawn', 'good'); }
    audio.play('time/dawn_bell', 0.7);
    message(`Dawn. Day ${sim.dayNumber}.`, 'good');
    if (sim.mission && !sim.missionComplete && checkObjective(sim, { centreHp: centreHpAtDawn })) {
      sim.missionComplete = true;
      sim.running = false;
      message(`Objective complete: ${sim.mission.name}`, 'good');
      if (sim.onMissionComplete) sim.onMissionComplete(sim.mission);
      return;
    }
    // the night limit is a real deadline, not a label on the card
    if (sim.mission && !sim.missionComplete && sim.dayNumber > sim.mission.nights) {
      sim.missionFailed = true;
      sim.running = false;
      sim.gameOver = true;
      message(`Out of nights: ${sim.mission.name}`, 'warn');
      return;
    }
    // Some dawns ask a question instead of offering a research card.
    const event = rollEvent();
    if (event) {
      openEvent(event);
      if (sim.onDawn) sim.onDawn();
      return;
    }
    drawCards();
    // Every card has been taken: there is nothing to choose, and pausing for an
    // empty draft leaves the run with no way on.
    if (sim.cards.length) {
      sim.awaitingDraft = true;
      sim.running = false;
    } else if (!sim.researchFullSaid) {
      sim.researchFullSaid = true;
      message('Every line of research is done', 'good');
    }
    if (sim.onDawn) sim.onDawn();
  }
  if (p === 'dusk') {
    // The edge is decided now, not when the wave spawns, so Ember Sight can
    // promise something the night will keep.
    sim.nextEdge = Math.floor(sim.rng() * 4);
    if (mods().emberSight) message(`They will come from the ${EDGE_NAME[sim.nextEdge]}`, 'warn');
    audio.play('time/dusk_horn', 0.7);
    const next = sim.waveNumber + 1;
    const growth = sim.mission ? HORDE.campaignGrowth : HORDE.growth;
    const budget = Math.round(HORDE.baseBudget * Math.pow(growth, next - 1)
      * difficulty().budget * pressure() * (1 + (sim.tribute || 0)));
    sim.incoming = budget;
    message(`Dusk. Around ${Math.ceil(budget / 6)} of them are coming.`, 'warn');
  }
  if (p === 'night') {
    if (!sim.waveSpawnedThisNight) { sim.waveSpawnedThisNight = true; spawnWave(); }
    maintainGarrison();
  }
}

export function updateSim(dt) {
  if (!sim.running || sim.gameOver) return;
  const scaled = dt * (sim.paused ? 0 : sim.speed);
  sim.phaseTime += scaled;

  const len = phaseLength(sim.phase);
  if (sim.phaseTime >= len) {
    const idx = PHASES.indexOf(sim.phase);
    setPhase(PHASES[(idx + 1) % PHASES.length]);
  }

  stepAge(scaled);
  stepHero(scaled, sim.enemies, sim.soldiers);
  stepLairs();
  sim.heroLevel = hero.level;
  stepPeople(scaled, sim);
  stepFx(scaled);
  stepSnow(scaled);
  setSnow(isWinter());

  if (sim.phase !== 'night') {
    stepBuildQueue(scaled);
    stepProduction(scaled);
    recomputeStorage();
    stepPopulation(scaled);
    stepUpgrades();
  } else {
    stepCombat(scaled);
    garrisonTimer += scaled;
    // Signal Fires doubles how often the garrison is mustered.
    if (garrisonTimer >= (mods().signalFires ? 2.5 : 5)) { garrisonTimer = 0; maintainGarrison(); }
  }

  const darkness = sim.phase === 'night' ? 1
    : sim.phase === 'dusk' ? Math.min(1, sim.phaseTime / phaseLength('dusk'))
    : sim.phase === 'dawn' ? Math.max(0, 0.8 * (1 - sim.phaseTime / phaseLength('dawn')))
    : 0;
  setDaylight(THREE.MathUtils.clamp(darkness, 0, 1));

  for (const m of sim.messages) m.t += dt;
  sim.messages = sim.messages.filter((m) => m.t < 6);
}

export { cellCentre, worldToCell };
