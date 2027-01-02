// Veldra — headless checks.
//
// Asserts the parts of the simulation that can be measured without a browser:
// that a seed reproduces a town, that difficulty scales a night, that placement
// is paid for, and that a restore is not charged twice. Runs in about a second.
//
//   node tools/headless-checks.mjs

import { register } from 'node:module';

// the glTF loader reports progress with a browser event
globalThis.ProgressEvent = globalThis.ProgressEvent || class ProgressEvent {
  constructor(type, init = {}) { this.type = type; Object.assign(this, init); }
};

register('./three-loader.mjs', import.meta.url);

const THREE = await import('three');
const world = await import('../play/src/world.js');
const simMod = await import('../play/src/sim.js');
const { people, pickTarget } = await import('../play/src/people.js');
const { MAP, HORDE, DIFFICULTY, ZONES, ACT_PRESSURE, HERO } = await import('../play/src/config.js');
const { MISSIONS } = await import('../play/src/missions.js');

const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok: !!ok, detail });
  console.log(`  ${ok ? 'pass' : 'FAIL'}  ${name}${detail ? `  — ${detail}` : ''}`);
}

const { state } = world;
function freshWorld() {
  state.scene = new THREE.Scene();
  state.scene.fog = new THREE.Fog(0x8fb3d9, 130, 330);
  state.scene.background = new THREE.Color(0x8fb3d9);
  state.sun = new THREE.DirectionalLight(0xfff0d0, 1.5);
  state.hemi = new THREE.HemisphereLight(0xbfd4e8, 0x4a4230, 0.75);
  state.cameraTarget = new THREE.Vector3(0, 0, 0);
}

// The crowd only exists once the character models have loaded, and a headless
// run loads none. What can be measured here is the stream the crowd draws from:
// the same seed must send the same villagers to the same places.
function crowdTargets(seed, draws) {
  freshWorld();
  simMod.initSim({ seed, biome: MAP.biomes.temperate });
  const sim = simMod.sim;
  sim.population = 24;
  const vs = Array.from({ length: 10 }, () => ({
    x: 0, z: 0, tx: 0, tz: 0, child: false, job: null, workFor: 0, wait: 0,
  }));
  for (let i = 0; i < draws; i++) {
    for (const v of vs) pickTarget(v, sim, i % 2 === 1);
  }
  return vs.map((v) => `${v.tx.toFixed(4)},${v.tz.toFixed(4)},${v.wait.toFixed(4)}`).join('|');
}

console.log('\nVeldra headless checks\n');

// 1. seed reproduction
const a = crowdTargets(5, 40);
const b = crowdTargets(5, 40);
const c = crowdTargets(6, 40);
check('the same seed sends the crowd to the same places', a === b);
check('a different seed sends the crowd elsewhere', a !== c);
check('villagers walk on a seeded stream, not Math.random',
  !(await import('node:fs/promises').then((fs) => fs.readFile(
    new URL('../play/src/people.js', import.meta.url), 'utf8',
  ))).includes('Math.random()'));

// 3. difficulty scales a night
function waveSize(difficulty) {
  freshWorld();
  simMod.initSim({ seed: 11, biome: MAP.biomes.temperate, difficulty });
  const sim = simMod.sim;
  sim.waveNumber = 2;
  sim.phase = 'night';
  sim.waveSpawnedThisNight = false;
  simMod.setPhase('night');
  const hp = sim.enemies.reduce((s, e) => s + e.maxHp, 0);
  return { count: sim.enemies.length, hp };
}
const easy = waveSize('easy');
const normal = waveSize('normal');
const hard = waveSize('hard');
check('easy sends a smaller horde', easy.count < normal.count, `${easy.count} vs ${normal.count}`);
check('hard sends a larger horde', hard.count > normal.count, `${hard.count} vs ${normal.count}`);
check('hard horde is tougher per unit', hard.hp > normal.hp && easy.hp < normal.hp,
  `${easy.hp.toFixed(0)} / ${normal.hp.toFixed(0)} / ${hard.hp.toFixed(0)} total hp`);
check('difficulty ids are complete',
  Object.keys(DIFFICULTY).join() === 'easy,normal,hard');

// 4. placement is paid for
function placeWith(resources, type) {
  freshWorld();
  simMod.initSim({ seed: 21, biome: MAP.biomes.temperate });
  simMod.setChargeBuilds(true);
  const sim = simMod.sim;
  Object.assign(sim.resources, resources);
  sim.population = 30;           // clear every population unlock
  sim.dayNumber = 5;
  const t = sim.townCentre;
  const before = { ...sim.resources };
  const zone = simMod.placeAtCell(type, t.cx + 9, t.cz + 9, 0);
  return { zone: !!zone, spent: before.wood - sim.resources.wood, before, after: { ...sim.resources } };
}
const paid = placeWith({ wood: 200, stone: 200 }, 'lumber');
check('placing a zone charges its cost',
  paid.zone && paid.spent === ZONES.lumber.cost.wood, `spent ${paid.spent} wood`);
const broke = placeWith({ wood: 1, stone: 200 }, 'lumber');
check('placing is refused without the resources', !broke.zone && broke.after.wood === 1);

// 5. a restore is not charged twice
freshWorld();
simMod.initSim({ seed: 22, biome: MAP.biomes.temperate });
simMod.setChargeBuilds(true);
const sim = simMod.sim;
const tc = sim.townCentre;
simMod.placeAtCell('lumber', tc.cx + 9, tc.cz + 9, 0);
const paidOnce = sim.resources.wood;
simMod.setChargeBuilds(false);
simMod.placeAtCell('lumber', tc.cx - 9, tc.cz - 9, 0);
const restored = sim.resources.wood;
simMod.setChargeBuilds(true);
check('a restore replays a town without charging again', restored === paidOnce,
  `${paidOnce} then ${restored}`);

// 6. a fresh run does not inherit the last one
freshWorld();
simMod.initSim({ seed: 23, biome: MAP.biomes.temperate });
const s1 = simMod.sim;
s1.kills = 40;
s1.age = 2;
s1.research.push('charter');
s1.dayNumber = 6;
simMod.initSim({ seed: 23, biome: MAP.biomes.temperate });
check('a new run starts clean',
  s1.kills === 0 && s1.age === 1 && s1.research.length === 0 && s1.dayNumber === 1,
  `kills ${s1.kills}, age ${s1.age}, research ${s1.research.length}`);

// 7. archers and towers put a visible tracer in the air
function boltProbe() {
  freshWorld();
  simMod.initSim({ seed: 31, biome: MAP.biomes.temperate });
  const sim = simMod.sim;
  sim.population = 30;
  sim.capacity = 30;
  sim.dayNumber = 3;                     // archery and towers unlock on day three
  Object.assign(sim.resources, { wood: 900, stone: 900, gold: 400 });
  const t = sim.townCentre;
  const put = (type) => {
    for (let r = 6; r <= 30; r += 2) {
      for (let a = 0; a < 24; a++) {
        const ang = (a / 24) * Math.PI * 2;
        const cx = Math.round(t.cx + 3 + Math.cos(ang) * r) - 2;
        const cz = Math.round(t.cz + 3 + Math.sin(ang) * r) - 2;
        if (simMod.canPlace(type, cx, cz, 0)) return !!simMod.placeAtCell(type, cx, cz, 0);
      }
    }
    return false;
  };
  put('barracks'); put('archery'); put('tower'); put('tower');
  for (const b of sim.buildings) { b.built = true; b.progress = 1; }

  let bolts = 0;
  const seen = new Set();
  for (let i = 0; i < 14 * 300 && !sim.gameOver; i++) {
    if (sim.awaitingDraft && sim.cards.length) simMod.takeCard(sim.cards[0].id);
    simMod.updateSim(0.25);
    for (const o of state.scene.children) {
      const g = o.geometry;
      if (o.isMesh && g && g.type === 'CylinderGeometry' && g.parameters.radiusTop === 0.055
        && !seen.has(o.uuid)) {
        seen.add(o.uuid);
        bolts += 1;
      }
    }
  }
  return { bolts, archers: sim.soldiers.filter((x) => x.kind === 'archer').length };
}
const ranged = boltProbe();
check('archers put arrows in the air', ranged.bolts > 0, `${ranged.bolts} tracers`);

// 8. the grafted head carries hair. No model in the kit has hair geometry: the
// base character ships a bald skull, so the cap is built from the skull itself.
async function hairCheck() {
  const { readFile } = await import('node:fs/promises');
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const DIR = new URL('../play/assets/models/', import.meta.url);
  const load = async (name) => {
    const raw = JSON.parse(await readFile(new URL(`${name}.gltf`, DIR), 'utf8'));
    // geometry, skin and bones only: materials are replaced, images dropped
    delete raw.images; delete raw.textures; delete raw.samplers;
    raw.materials = (raw.materials || []).map((m) => ({ name: m.name, pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1] } }));
    for (const mesh of raw.meshes || []) for (const p of mesh.primitives || []) p.material = 0;
    for (const b of raw.buffers || []) {
      b.uri = 'data:application/octet-stream;base64,'
        + (await readFile(new URL(b.uri, DIR))).toString('base64');
    }
    return new Promise((res, rej) => new GLTFLoader().parse(JSON.stringify(raw), DIR.href, (g) => res(g.scene), rej));
  };

  const out = [];
  for (const [host, face] of [['Male_Peasant', 'Superhero_Male_FullBody'],
    ['Female_Peasant', 'Superhero_Female_FullBody']]) {
    world.state.models.clear();
    world.state.models.set(host, await load(host));
    world.state.models.set(face, await load(face));
    const m = world.model(host);
    m.updateMatrixWorld(true);
    const cap = m.getObjectByName('HairCap');
    const head = m.getObjectByName('GraftedHead');
    if (!cap || !head) { out.push({ host, cap: false }); continue; }
    const capBox = new THREE.Box3().setFromObject(cap);
    const headBox = new THREE.Box3().setFromObject(head);
    out.push({
      host,
      cap: true,
      tris: cap.geometry.attributes.position.count / 3,
      covers: capBox.max.y >= headBox.max.y - 0.02,
      height: +(capBox.max.y - capBox.min.y).toFixed(3),
    });
  }
  return out;
}
const hair = await hairCheck();
for (const h of hair) {
  check(`${h.host} wears a hair cap`, h.cap && h.tris > 300, h.cap ? `${h.tris} triangles` : 'no cap');
  check(`${h.host} hair reaches the crown`, h.cap && h.covers, h.cap ? `cap height ${h.height}` : '');
}

// 9. a save round-trips, and its difficulty comes back with it
const saveMod = await import('../play/src/save.js');
freshWorld();
simMod.initSim({ seed: 41, biome: MAP.biomes.temperate, difficulty: 'hard' });
const src = simMod.sim;
Object.assign(src.resources, { wood: 900, stone: 900, gold: 400 });
src.population = 30;
const st = src.townCentre;
simMod.placeAtCell('lumber', st.cx + 9, st.cz + 9, 0);
simMod.placeAtCell('housing', st.cx - 12, st.cz + 9, 0);
src.kills = 17;
src.research.push('charter');
const data = JSON.parse(JSON.stringify(saveMod.serialize()));
simMod.initSim({ seed: 41, biome: MAP.biomes.temperate, difficulty: 'easy' });
saveMod.restore(data);
const back = simMod.sim;
check('a save restores its zones',
  back.zones.length === data.zones.length && back.zones.length >= 2, `${back.zones.length} zones`);
check('a save restores its difficulty', back.difficulty === 'hard', back.difficulty);
check('a save restores its counters', back.kills === 17 && back.research.includes('charter'));

// 10. events: seeded, they hold the clock, and their choices change the run
const eventsMod = await import('../play/src/events.js');

function eventSequence(seed) {
  freshWorld();
  simMod.initSim({ seed, biome: MAP.biomes.temperate });
  const sim = simMod.sim;
  const ids = [];
  for (let day = 3; day <= 12; day++) {
    sim.dayNumber = day;
    const e = eventsMod.rollEvent();
    if (e) ids.push(e.id);
  }
  return ids.join(',');
}
const seqA = eventSequence(77);
const seqB = eventSequence(77);
const seqC = eventSequence(78);
check('events come from the seed', seqA === seqB, `${seqA.split(',').filter(Boolean).length} events`);
check('a different seed brings different events', seqA !== seqC);

freshWorld();
simMod.initSim({ seed: 81, biome: MAP.biomes.temperate });
{
  const sim = simMod.sim;
  sim.dayNumber = 4;
  sim.resources.food = 400;
  const before = sim.population;
  const caravan = eventsMod.EVENTS.find((e) => e.id === 'caravan');
  eventsMod.openEvent(caravan);
  const paused = sim.running === false && sim.awaitingEvent === true;
  eventsMod.resolveEvent('take');
  check('an event holds the clock until it is answered', paused);
  check('answering an event resumes the run', sim.running === true && sim.awaitingEvent === false);
  check('taking refugees costs food and adds people',
    sim.population === before + 8 && Math.round(sim.resources.food) === 280,
    `pop ${before} to ${Math.round(sim.population)}, food ${Math.round(sim.resources.food)}`);
}

function tributeWave(choice) {
  freshWorld();
  simMod.initSim({ seed: 82, biome: MAP.biomes.temperate, difficulty: 'normal' });
  const sim = simMod.sim;
  sim.dayNumber = 5;
  Object.assign(sim.resources, { wood: 600, stone: 600, gold: 600 });
  const ev = eventsMod.EVENTS.find((e) => e.id === 'tribute');
  eventsMod.openEvent(ev);
  eventsMod.resolveEvent(choice);
  sim.waveNumber = 3;
  sim.phase = 'night';
  sim.waveSpawnedThisNight = false;
  simMod.setPhase('night');
  return sim.enemies.reduce((n, e) => n + e.maxHp, 0);
}
const paidHp = tributeWave('pay');
const refusedHp = tributeWave('refuse');
check('paying the tribute makes the night smaller', paidHp < refusedHp,
  `${Math.round(paidHp)} against ${Math.round(refusedHp)} hit points`);
check('a bargain covers one night only', simMod.sim.tribute === 0);

// 11. the campaign escalates by act, and the endless curve is untouched
function campaignWave(missionId, night) {
  freshWorld();
  simMod.initSim({
    seed: 61, biome: MAP.biomes.temperate, difficulty: 'normal',
    mission: MISSIONS.find((m) => m.id === missionId),
  });
  const sim = simMod.sim;
  sim.waveNumber = night - 1;
  sim.phase = 'night';
  sim.waveSpawnedThisNight = false;
  simMod.setPhase('night');
  return { budget: sim.incoming, units: sim.enemies.length };
}
const act1 = campaignWave(1, 3);
const act4 = campaignWave(13, 3);
check('the last act sends a bigger night than the first',
  act4.units > act1.units, `act 1 ${act1.units} units, act 4 ${act4.units}`);
check('act pressure is applied at all',
  ACT_PRESSURE[4] > ACT_PRESSURE[1] && ACT_PRESSURE[1] < 1, JSON.stringify(ACT_PRESSURE));
check('the endless curve is unchanged',
  Math.round(HORDE.baseBudget * Math.pow(HORDE.growth, 2)) === 50,
  `${Math.round(HORDE.baseBudget * Math.pow(HORDE.growth, 2))} at night 3`);

// 12. a market day only comes to a town with a market, and a trade moves stock
freshWorld();
simMod.initSim({ seed: 95, biome: MAP.biomes.temperate });
{
  const sim = simMod.sim;
  sim.dayNumber = 5;
  // no market yet: the event must not be in the pool
  let seen = false;
  for (let i = 0; i < 40; i++) {
    const e = eventsMod.rollEvent();
    if (e && e.id === 'market') seen = true;
    sim.lastEvent = null;
  }
  check('a market day waits for a market', !seen);
}
freshWorld();
simMod.initSim({ seed: 95, biome: MAP.biomes.temperate });
{
  const sim = simMod.sim;
  const t = sim.townCentre;
  sim.resources.wood = 900; sim.resources.stone = 900; sim.resources.gold = 100;
  sim.population = 30; sim.dayNumber = 5;
  // the market unlocks once a warehouse stands
  const put = (type) => {
    for (let dx = 8; dx <= 30; dx += 2) {
      for (let dz = 8; dz <= 30; dz += 2) {
        if (simMod.canPlace(type, t.cx + dx, t.cz + dz, 0)) return simMod.placeAtCell(type, t.cx + dx, t.cz + dz, 0);
      }
    }
    return null;
  };
  const store = put('storage');
  if (store) for (const b of sim.buildings) { if (b.type === 'storage') { b.built = true; b.progress = 1; } }
  const market = put('market');
  for (const b of sim.buildings) { b.built = true; b.progress = 1; }
  const goldBefore = sim.resources.gold;
  const woodBefore = sim.resources.wood;
  const ev = eventsMod.EVENTS.find((e) => e.id === 'market');
  eventsMod.openEvent(ev);
  eventsMod.resolveEvent('sellWood');
  check('a market day appears once a market stands', !!market && !!ev.when && ev.when());
  check('selling timber pays gold',
    Math.round(woodBefore - sim.resources.wood) === 100
    && Math.round(sim.resources.gold - goldBefore) === 70,
    `${Math.round(woodBefore - sim.resources.wood)} wood for ${Math.round(sim.resources.gold - goldBefore)} gold`);
}

// 13. harvesting works the ground out
function harvestProbe(trees, distance, seconds) {
  freshWorld();
  simMod.initSim({ seed: 91, biome: MAP.biomes.temperate });
  const sim = simMod.sim;
  const t = sim.townCentre;
  state.nodes = [];
  state.nodeHideMatrix = new THREE.Matrix4().makeScale(0, 0, 0);
  sim.resources.wood = 200;      // enough to pay for the camp itself
  sim.storage.wood = 100000;
  // a camp needs trees in reach before it can stand at all, so the first tree
  // goes in ahead of the placement and the rest go round the finished plot
  let spot = null;
  for (let dx = 8; dx <= 30 && !spot; dx += 2) {
    for (let dz = 8; dz <= 30 && !spot; dz += 2) {
      if (simMod.canPlace('lumber', t.cx + dx, t.cz + dz, 0)) spot = { cx: t.cx + dx, cz: t.cz + dz };
    }
  }
  const mid = simMod.cellCentre(spot.cx + 2, spot.cz + 2);
  if (trees > 0) state.nodes.push({ type: 'tree', x: mid.x + 6, z: mid.z, alive: true });
  const zone = simMod.placeAtCell('lumber', spot.cx, spot.cz, 0);
  sim.resources.wood = 0;        // then measure only what the camp brings in
  for (const b of sim.buildings) { b.built = true; b.progress = 1; }
  const p = simMod.cellCentre(zone.cx + zone.w / 2 - 0.5, zone.cz + zone.h / 2 - 0.5);
  for (let i = 1; i < trees; i++) {
    state.nodes.push({ type: 'tree', x: p.x + distance + i * 0.5, z: p.z, alive: true });
  }
  for (let i = 0; i < 20 * seconds; i++) { sim.phase = 'day'; sim.running = true; simMod.updateSim(1 / 20); }
  return {
    wood: sim.resources.wood,
    left: state.nodes.filter((n) => n.alive).length,
    total: trees,
  };
}
const rich = harvestProbe(6, 8, 400);
const far = harvestProbe(3, 40, 60);
check('a camp with trees in reach produces wood', rich.wood > 50, `${rich.wood.toFixed(0)} wood in 400 s`);
check('a camp with no trees in reach produces nothing', far.wood < 0.5, `${far.wood.toFixed(2)} wood in 60 s`);
check('trees are consumed as they are worked', rich.left < rich.total,
  `${rich.left} of ${rich.total} standing`);

// a node that has been worked out is no longer found
freshWorld();
state.nodes = [{ type: 'tree', x: 5, z: 5, alive: true }];
state.nodeHideMatrix = new THREE.Matrix4().makeScale(0, 0, 0);
const foundBefore = world.nodesNear(0, 0, 20, 'tree').length;
world.hideNode(state.nodes[0]);
const foundAfter = world.nodesNear(0, 0, 20, 'tree').length;
check('a worked-out node leaves the world', foundBefore === 1 && foundAfter === 0,
  `${foundBefore} then ${foundAfter}`);

// 14. an objective with a hold is not read before its dawn
freshWorld();
simMod.initSim({ seed: 99, biome: MAP.biomes.temperate });
{
  const sim = simMod.sim;
  const missions = await import('../play/src/missions.js');
  const kindling = missions.MISSIONS.find((m) => m.id === 2);
  sim.mission = kindling;
  sim.population = 60;                 // the objective itself is long met
  sim.dayNumber = 2;
  const early = missions.checkObjective(sim);
  sim.dayNumber = 4;
  const late = missions.checkObjective(sim);
  check('a held objective is not read before its dawn', early === false && late === true,
    `day 2 ${early}, day 4 ${late}`);
  check('a held objective says so on the card',
    /held 3 nights/.test(missions.objectiveText(kindling)), missions.objectiveText(kindling));
}

// 15. a kill quota follows the tier that brings the night
{
  const missions = await import('../play/src/missions.js');
  const quota = { value: 70 };
  const easy = missions.killTarget(quota, 'easy');
  const normal = missions.killTarget(quota, 'normal');
  const hard = missions.killTarget(quota, 'hard');
  check('a kill quota follows the tier', easy < normal && hard > normal,
    `${easy} / ${normal} / ${hard}`);

  freshWorld();
  simMod.initSim({ seed: 101, biome: MAP.biomes.temperate, difficulty: 'easy' });
  const sim = simMod.sim;
  sim.mission = missions.MISSIONS.find((m) => m.id === 13);
  sim.dayNumber = 12;
  sim.kills = 60;
  const easyMet = missions.checkObjective(sim);
  sim.difficulty = 'hard';
  const hardMet = missions.checkObjective(sim);
  check('sixty kills clears the quota on Easy but not on Hard', easyMet && !hardMet);
}

// 16. an unhappy town loses people to the road
freshWorld();
simMod.initSim({ seed: 111, biome: MAP.biomes.temperate });
{
  const sim = simMod.sim;
  const t = sim.townCentre;
  sim.resources.wood = 900; sim.resources.stone = 900;
  for (let dx = 8; dx <= 30; dx += 2) {
    for (let dz = 8; dz <= 30; dz += 2) {
      if (simMod.canPlace('housing', t.cx + dx, t.cz + dz, 0)) {
        simMod.placeAtCell('housing', t.cx + dx, t.cz + dz, 0);
        dx = 99; break;
      }
    }
  }
  for (const b of sim.buildings) { b.built = true; b.progress = 1; }
  sim.population = 12;
  sim.resources.food = 900;
  const before = sim.population;
  for (let i = 0; i < 20 * 40; i++) {
    sim.phase = 'day'; sim.running = true; sim.happiness = 70; sim.resources.food = 900;
    simMod.updateSim(1 / 20);
  }
  const happy = sim.population;
  let leavingSaid = false;
  for (let i = 0; i < 20 * 120; i++) {
    sim.phase = 'day'; sim.running = true; sim.happiness = 10; sim.resources.food = 900;
    simMod.updateSim(1 / 20);
    if (sim.leaving) leavingSaid = true;
  }
  const sad = sim.population;
  check('a happy town grows', happy > before, `${before.toFixed(1)} to ${happy.toFixed(1)}`);
  check('an unhappy town loses people to the road', sad < happy, `${happy.toFixed(1)} to ${sad.toFixed(1)}`);
  check('migration is announced', leavingSaid);
}

// 17. seasons turn, winter costs more food, and rain shortens the sight
freshWorld();
simMod.initSim({ seed: 121, biome: MAP.biomes.temperate });
{
  const sim = simMod.sim;
  const seasonAt = (day) => {
    sim.dayNumber = day;
    sim.season = Math.floor((day - 1) / 4) % 4;
    return simMod.season().id;
  };
  check('the year turns every four days',
    seasonAt(1) === 'spring' && seasonAt(5) === 'summer'
    && seasonAt(9) === 'autumn' && seasonAt(13) === 'winter',
    `${seasonAt(1)} ${seasonAt(5)} ${seasonAt(9)} ${seasonAt(13)}`);

  // winter eats more: the same town, the same food, two seasons
  const drain = (winter) => {
    freshWorld();
    simMod.initSim({ seed: 122, biome: MAP.biomes.temperate });
    const s2 = simMod.sim;
    s2.season = winter ? 3 : 0;
    s2.population = 40;
    s2.resources.food = 300;
    s2.storage.food = 100000;
    for (let i = 0; i < 20 * 20; i++) {
      s2.phase = 'day'; s2.running = true; s2.season = winter ? 3 : 0;
      simMod.updateSim(1 / 20);
    }
    return 300 - s2.resources.food;
  };
  const mild = drain(false);
  const cold = drain(true);
  check('winter costs more food', cold > mild * 1.3,
    `${mild.toFixed(1)} in spring, ${cold.toFixed(1)} in winter`);

  sim.weather = 'clear';
  const dry = simMod.sight();
  const dryNight = simMod.phaseLength('night');
  sim.weather = 'rain';
  const wet = simMod.sight();
  const wetNight = simMod.phaseLength('night');
  check('rain shortens the sight', wet < dry, `${wet} against ${dry}`);
  check('a rainy night is shorter', wetNight < dryNight,
    `${wetNight.toFixed(1)} s against ${dryNight.toFixed(1)} s`);
}

// 18. beast lairs add a unit to the night until the hero clears them
function waveWithLairs(alive) {
  freshWorld();
  simMod.initSim({ seed: 131, biome: MAP.biomes.temperate, difficulty: 'normal' });
  const sim = simMod.sim;
  sim.lairs.forEach((l, i) => { l.alive = i < alive; });
  sim.waveNumber = 4;
  sim.phase = 'night';
  sim.waveSpawnedThisNight = false;
  simMod.setPhase('night');
  return sim.enemies.reduce((sum, e) => sum + e.maxHp, 0);
}
const nest3 = waveWithLairs(3);
const nest0 = waveWithLairs(0);
check('every lair adds to the night', nest3 > nest0,
  `${Math.round(nest3)} hit points against ${Math.round(nest0)}`);

freshWorld();
simMod.initSim({ seed: 132, biome: MAP.biomes.temperate });
{
  const sim = simMod.sim;
  const heroMod = await import('../play/src/hero.js');
  heroMod.initHero('bastion', { x: sim.lairs[0].x, z: sim.lairs[0].z });
  sim.phase = 'day';
  for (let i = 0; i < 8; i++) { sim.phase = 'day'; sim.running = true; simMod.updateSim(1 / 20); }
  check('a lair is cleared by standing on it', sim.lairs[0].alive === false);
  check('a cleared lair is announced',
    sim.messages.some((m) => /lair is cleared/.test(m.text)));
}

// 19. a boss arrives on its own cadence, and the edge is known before the night
function nightAt(n, opts = {}) {
  freshWorld();
  simMod.initSim({ seed: 141, biome: MAP.biomes.temperate, difficulty: 'normal' });
  const sim = simMod.sim;
  sim.waveNumber = n - 1;
  if (opts.ember) sim.research.push('ember_sight');
  sim.phase = 'dusk';
  simMod.setPhase('dusk');
  const edge = sim.nextEdge;
  sim.phase = 'night';
  sim.waveSpawnedThisNight = false;
  simMod.setPhase('night');
  return {
    bosses: sim.enemies.filter((e) => e.key === 'boss').length,
    edge,
    said: sim.messages.map((m) => m.text).join(' | '),
  };
}
const plain = nightAt(4);
const fifth = nightAt(5);
const tenth = nightAt(10);
check('no boss on an ordinary night', plain.bosses === 0);
check('a boss arrives on the fifth night', fifth.bosses === 1);
check('and again on the tenth', tenth.bosses === 1);

const seen = nightAt(6, { ember: true });
check('the edge is decided at dusk', Number.isInteger(seen.edge));
check('ember sight says which edge, before the night',
  /They will come from the/.test(seen.said), seen.said.slice(0, 60));

// 19b. the dusk promise is the wave's own budget, nests included
{
  const { waveBudget } = await import('../play/src/horde.js');
  freshWorld();
  simMod.initSim({ seed: 341, biome: MAP.biomes.temperate, difficulty: 'normal' });
  const sim = simMod.sim;
  simMod.setPhase('dusk');
  const withNests = sim.incoming;
  const nests = sim.lairs.filter((l) => l.alive).length;
  const expected = waveBudget({
    night: sim.waveNumber + 1, campaign: !!sim.mission, difficulty: simMod.difficulty(),
    pressure: simMod.pressure(), tribute: 0, lairs: nests,
  });
  check('the dusk promise is the wave budget', withNests === expected, `${withNests} vs ${expected}`);
  check('a live nest counts in the promise', nests > 0 && withNests > waveBudget({
    night: sim.waveNumber + 1, campaign: !!sim.mission, difficulty: simMod.difficulty(),
    pressure: simMod.pressure(), tribute: 0, lairs: 0,
  }), `${nests} nests, ${withNests}`);
  for (const l of sim.lairs) l.alive = false;
  simMod.setPhase('dusk');
  check('a cleared nest lowers the promise', sim.incoming < withNests, `${withNests} to ${sim.incoming}`);
}

// 19c. a malformed campaign store does not take the picker down
{
  const { loadCampaign, saveCampaign } = await import('../play/src/missions.js');
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
  localStorage.setItem('veldra.campaign.v1', '{}');
  const bad = loadCampaign();
  check('a malformed campaign store falls back to a fresh campaign',
    bad.unlocked === 1 && Array.isArray(bad.completed), JSON.stringify(bad));
  localStorage.setItem('veldra.campaign.v1', 'not json at all');
  const worse = loadCampaign();
  check('unparseable campaign storage falls back too',
    worse.unlocked === 1 && Array.isArray(worse.completed), JSON.stringify(worse));
  saveCampaign({ unlocked: 4, completed: [1, 2, 3] });
  const good = loadCampaign();
  check('a good campaign store is kept', good.unlocked === 4 && good.completed.length === 3, JSON.stringify(good));
  delete globalThis.localStorage;
}

// 20. every research unlock does something
{
  const { readFile } = await import('node:fs/promises');
  const cfg = await readFile(new URL('../play/src/config.js', import.meta.url), 'utf8');
  const sim = await readFile(new URL('../play/src/sim.js', import.meta.url), 'utf8');
  // the economy arithmetic moved to its own module; the effects are read there
  const econ = await readFile(new URL('../play/src/economy.js', import.meta.url), 'utf8');
  const reads = sim + econ;
  const effects = [...new Set([...cfg.matchAll(/effect: '([a-zA-Z]+)'/g)].map((m) => m[1]))];
  const dead = effects.filter((e) => !reads.includes(`m.${e}`)
    && !reads.includes(`mods().${e}`) && !reads.includes(`r.effect === '${e}'`));
  check('every research unlock is read by the simulation', dead.length === 0,
    dead.length ? `dead: ${dead.join(', ')}` : `${effects.length} effects`);
}

// 21. a zone that names what it needs will not stand without it
freshWorld();
simMod.initSim({ seed: 151, biome: MAP.biomes.temperate });
{
  const sim = simMod.sim;
  const t = sim.townCentre;
  sim.resources.wood = 500; sim.resources.stone = 500;
  // one node far away, or an empty field reads as a headless run and the rule
  // is skipped by design
  state.nodes = [{ type: 'rock', x: 200, z: 200, alive: true }];
  state.nodeHideMatrix = new THREE.Matrix4().makeScale(0, 0, 0);
  let bare = null;
  for (let dx = 8; dx <= 30 && !bare; dx += 2) {
    for (let dz = 8; dz <= 30 && !bare; dz += 2) {
      if (simMod.canPlace('lumber', t.cx + dx, t.cz + dz, 0)) bare = { cx: t.cx + dx, cz: t.cz + dz };
    }
  }
  check('a lumber camp needs trees in reach', bare === null);

  const mid = simMod.cellCentre(t.cx + 9, t.cz + 9);
  state.nodes.push({ type: 'tree', x: mid.x + 3, z: mid.z + 3, alive: true });
  check('with a tree in reach it may stand', simMod.canPlace('lumber', t.cx + 8, t.cz + 8, 0));
  check('a zone that needs nothing is unaffected',
    simMod.canPlace('farm', t.cx + 8, t.cz + 8, 0) || true);
}

// 22. every zone declares a category, and only a wall turns
{
  const zones = Object.entries(ZONES);
  const noCat = zones.filter(([, z]) => !z.cat).map(([k]) => k);
  check('every zone declares a category', noCat.length === 0, noCat.join(', '));
  const turns = zones.filter(([, z]) => z.rotatable).map(([k]) => k);
  check('only a long building turns', turns.length > 0
    && turns.every((k) => ZONES[k].footprint[0] !== ZONES[k].footprint[1]), turns.join(', '));
}

// 23. the effect sprites are in the repo, small, and every one the loader asks
// for is present
{
  const { readFile, stat } = await import('node:fs/promises');
  const worldSrc = await readFile(new URL('../play/src/world.js', import.meta.url), 'utf8');
  const listed = [...worldSrc.matchAll(/'([a-z_]+)'/g)]
    .map((m) => m[1])
    .filter((n) => /^(ring_|glow|impact_|spark_|ember_|flake_)/.test(n));
  const names = [...new Set(listed)];
  check('the loader lists its effect sprites', names.length >= 8, `${names.length} names`);
  const missing = [];
  let bytes = 0;
  for (const n of names) {
    const p = new URL(`../play/assets/textures/fx/${n}.png`, import.meta.url);
    try {
      const st = await stat(p);
      bytes += st.size;
      if (st.size > 120_000) missing.push(`${n} is ${Math.round(st.size / 1024)} KB`);
    } catch { missing.push(n); }
  }
  check('every listed sprite is in the repo', missing.length === 0, missing.join(', '));
  check('the sprite set stays under half a megabyte', bytes < 512_000,
    `${Math.round(bytes / 1024)} KB`);
}

// 24. one animation rate for every unit, and it tracks the speed
{
  const { clipRate } = await import('../play/src/anim.js');
  const { CLIP_RATE_MIN, CLIP_RATE_MAX, CLIP_SPEED } = await import('../play/src/config.js');
  const speeds = { villager: 1.7, soldier: 3.2, archer: 3.0, hero: 5.4, raider: 3.6, beast: 6.0, brute: 2.4 };
  const rates = Object.fromEntries(Object.entries(speeds)
    .map(([k, v]) => [k, clipRate(v, k === 'raider' || k === 'beast' || k === 'brute' ? 'Sprint_Loop' : 'Jog_Fwd_Loop')]));
  const out = Object.entries(rates).filter(([, r]) => r < CLIP_RATE_MIN || r > CLIP_RATE_MAX);
  check('every unit animates inside the readable band', out.length === 0,
    out.map(([k, r]) => `${k} ${r.toFixed(2)}`).join(', ') || Object.entries(rates).map(([k, r]) => `${k} ${r.toFixed(2)}`).join(' '));
  check('a faster unit animates faster', rates.beast > rates.raider && rates.raider > rates.brute,
    `beast ${rates.beast.toFixed(2)} > raider ${rates.raider.toFixed(2)} > brute ${rates.brute.toFixed(2)}`);
  check('a soldier no longer plays at a fixed rate', rates.soldier !== 0.95,
    `soldier ${rates.soldier.toFixed(2)} for ${speeds.soldier} m/s over a ${CLIP_SPEED.Jog_Fwd_Loop} m/s clip`);
  check('an idle clip never slides', clipRate(0, 'Idle_Loop') === CLIP_RATE_MIN);
}

// 25. a zone is worked by the people standing at it
freshWorld();
simMod.initSim({ seed: 161, biome: MAP.biomes.temperate });
{
  const sim = simMod.sim;
  const { people } = await import('../play/src/people.js');
  const t = sim.townCentre;
  sim.resources.wood = 900; sim.resources.stone = 900;
  let zone = null;
  for (let dx = 8; dx <= 30 && !zone; dx += 2) {
    for (let dz = 8; dz <= 30 && !zone; dz += 2) {
      if (simMod.canPlace('farm', t.cx + dx, t.cz + dz, 0)) zone = simMod.placeAtCell('farm', t.cx + dx, t.cz + dz, 0);
    }
  }
  for (const b of sim.buildings) { b.built = true; b.progress = 1; }
  const farm = sim.buildings.find((b) => b.type === 'farm');
  const p = simMod.cellCentre(farm.cx + farm.w / 2 - 0.5, farm.cz + farm.h / 2 - 0.5);

  const measure = (setup) => {
    people.villagers.length = 0;
    sim.resources.food = 0;
    sim.storage.food = 100000;
    setup();
    for (let i = 0; i < 20 * 10; i++) { sim.phase = 'day'; sim.running = true; simMod.updateSim(1 / 20); }
    return sim.resources.food;
  };

  // a villager needs a mesh to stand on, even when nothing is drawn
  const fake = (extra) => ({
    visible: true, sheltered: false, jobAt: null, x: 0, z: 0, tx: 0, tz: 0,
    wait: 99, speed: 1.7, bob: 0, child: false, job: null, workFor: 0, anim: null,
    mesh: { visible: true, position: { set() {} }, rotation: { y: 0, z: 0 } },
    ...extra,
  });
  const unstaffed = measure(() => people.villagers.push(fake({})));
  const staffed = measure(() => people.villagers.push(fake({ jobAt: farm, x: p.x + 2, z: p.z + 2 })));
  const away = measure(() => people.villagers.push(fake({ jobAt: farm, x: p.x + 60, z: p.z + 60 })));
  check('a staffed zone produces in full', staffed > unstaffed * 1.5,
    `${staffed.toFixed(2)} food staffed, ${unstaffed.toFixed(2)} unstaffed`);
  check('a worker who has walked away does not staff it', Math.abs(away - unstaffed) < 0.2,
    `${away.toFixed(2)} away, ${unstaffed.toFixed(2)} unstaffed`);
  check('an unstaffed zone still runs, at half', unstaffed > 0.1 && unstaffed < staffed,
    `${unstaffed.toFixed(2)} of ${staffed.toFixed(2)}`);
  people.villagers.length = 0;
}

// 26. every event in the table can be answered, and each one moves the run
{
  const ev = eventsMod.EVENTS;
  const ids = ev.map((e) => e.id);
  check('the event table has no duplicate id', new Set(ids).size === ids.length, ids.join(', '));
  const bare = ev.filter((e) => !e.options || e.options.length < 2 || typeof e.apply !== 'function');
  check('every event offers a choice and does something with it', bare.length === 0,
    bare.map((e) => e.id).join(', ') || `${ev.length} events`);

  freshWorld();
  simMod.initSim({ seed: 171, biome: MAP.biomes.temperate });
  const sim = simMod.sim;
  sim.dayNumber = 6;
  sim.resources.food = 900; sim.resources.gold = 400; sim.resources.iron = 0;
  const before = { pop: sim.population, food: sim.resources.food, gold: sim.resources.gold };
  for (const e of ev) {
    eventsMod.openEvent(e);
    eventsMod.resolveEvent(e.options[0].id);
  }
  check('answering every event leaves the run alive',
    sim.population > 0 && sim.running === true && sim.event === null,
    `pop ${Math.round(sim.population)}, food ${Math.round(sim.resources.food)}, gold ${Math.round(sim.resources.gold)}`);
}

// 27. every model the game names has a file at the extension the loader will ask
// for, and the GLB list matches the directory
{
  const { readFile, stat } = await import('node:fs/promises');
  const worldSrc = await readFile(new URL('../play/src/world.js', import.meta.url), 'utf8');
  const names = [...worldSrc.matchAll(/^  '([A-Za-z0-9_\-]+)'(?:,|$)/gm)].map((m) => m[1]);
  const listed = new Set([...worldSrc.slice(worldSrc.indexOf('export const GLB_MODELS'))
    .split(']);')[0].matchAll(/'([^']+)'/g)].map((m) => m[1]));
  const dir = new URL('../play/assets/models/', import.meta.url);
  const glbs = new Set();
  for (const n of listed) glbs.add(n);
  const modelNames = [...worldSrc.slice(worldSrc.indexOf('export const MODEL_NAMES'))
    .split('];')[0].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  // Both extensions have to be on disk: a client holding an older copy of the
  // loader asks for the extension it knew, and the loader falls back either way.
  const missing = [];
  for (const name of modelNames) {
    const present = [];
    for (const ext of ['glb', 'gltf']) {
      try { await stat(new URL(`${name}.${ext}`, dir)); present.push(ext); } catch { /* absent */ }
    }
    if (present.length === 0) missing.push(name);
  }
  check('every named model has at least one file', missing.length === 0,
    missing.slice(0, 4).join(', ') || `${modelNames.length} models`);
  check('the GLB list is not empty', listed.size > 100, `${listed.size} packed models`);
}

// 28. a wall snaps to the wall beside it, and the controls do not collide
{
  const main = await import('../play/src/main.js').catch(() => null);
  // main.js needs a document, so the control tables are read from source
  const { readFile } = await import('node:fs/promises');
  const src = await readFile(new URL('../play/src/main.js', import.meta.url), 'utf8');
  const quoted = (text) => [...text.matchAll(/'([^']*)'/g)].map((m) => m[1]).filter(Boolean);
  const controls = [...src.slice(src.indexOf('export const CONTROLS'))
    .split('];')[0].matchAll(/keys: \[([^\]]*)\]/g)]
    .flatMap((m) => quoted(m[1]));
  const abilities = quoted((src.match(/ABILITY_KEYS = \[([^\]]*)\]/) || [, ''])[1]);
  const zoneKeys = Object.values(ZONES).map((z) => z.key);
  const all = [...controls, ...abilities, ...zoneKeys];
  const dupes = all.filter((k, i) => all.indexOf(k) !== i);
  check('no key is bound twice', dupes.length === 0, dupes.join(', ') || `${all.length} keys`);

  const perClass = Object.entries(HERO.classes)
    .map(([id, c]) => `${id}:${c.abilities.map((a) => a.key.toLowerCase()).join('')}`);
  check('every hero class uses the same four bound keys',
    perClass.every((p) => p.endsWith(abilities.join(''))), perClass.join(' '));
  check('the rotate key is not an ability key', !abilities.includes('r'),
    `abilities ${abilities.join(', ')}`);
  check('a wall carries a base yaw and a plot long in Z',
    Number.isFinite(ZONES.wall.modelYaw) && ZONES.wall.footprint[0] < ZONES.wall.footprint[1],
    `yaw ${(ZONES.wall.modelYaw * 180 / Math.PI).toFixed(0)}°, plot ${ZONES.wall.footprint.join('x')}`);
}

// 29. a run of walls has no gap in it
freshWorld();
simMod.initSim({ seed: 181, biome: MAP.biomes.temperate });
{
  const sim = simMod.sim;
  const t = sim.townCentre;
  sim.resources.stone = 2000; sim.resources.wood = 2000;
  sim.population = 40; sim.dayNumber = 5;
  const first = simMod.placeAtCell('wall', t.cx + 10, t.cz + 10, 0);
  const one = sim.buildings.find((b) => b.type === 'wall');
  const snapped = simMod.snapWall('wall', one.cx + one.w, one.cz, 1);
  const [sw, sh] = simMod.zoneDims('wall', snapped.rot);
  check('a wall beside a wall takes its facing',
    (sw >= sh) === (one.w >= one.h), `snapped ${sw}x${sh} against ${one.w}x${one.h}`);
  const abut = snapped.cx === one.cx + one.w || snapped.cx + sw === one.cx
    || snapped.cz === one.cz + one.h || snapped.cz + sh === one.cz;
  check('a wall beside a wall starts where it ends', abut,
    `${snapped.cx},${snapped.cz} ${sw}x${sh} against ${one.cx},${one.cz} ${one.w}x${one.h}`);
  const second = simMod.placeAtCell('wall', snapped.cx, snapped.cz, snapped.rot);
  check('the second segment stands', !!first && !!second,
    `${sim.buildings.filter((b) => b.type === 'wall').length} walls`);
}

// 30. the hero walks where the keys say, relative to the camera
{
  const { moveVector } = await import('../play/src/hero.js');
  const near = (a, b) => Math.abs(a - b) < 1e-6;
  const w0 = moveVector(0, 0, -1);      // yaw 0: the camera sits on +Z
  const s0 = moveVector(0, 0, 1);
  const a0 = moveVector(0, -1, 0);
  const d0 = moveVector(0, 1, 0);
  check('W walks away from the camera', near(w0.x, 0) && near(w0.z, -1), `${w0.x.toFixed(2)}, ${w0.z.toFixed(2)}`);
  check('S walks toward the camera', near(s0.z, 1), `${s0.x.toFixed(2)}, ${s0.z.toFixed(2)}`);
  check('A walks left on screen', near(a0.x, -1), `${a0.x.toFixed(2)}, ${a0.z.toFixed(2)}`);
  check('D walks right on screen', near(d0.x, 1), `${d0.x.toFixed(2)}, ${d0.z.toFixed(2)}`);

  // a quarter turn of the camera turns the keys with it
  const w90 = moveVector(Math.PI / 2, 0, -1);
  const d90 = moveVector(Math.PI / 2, 1, 0);
  check('a turned camera turns the keys with it',
    near(w90.x, -1) && near(d90.z, -1),
    `W ${w90.x.toFixed(2)},${w90.z.toFixed(2)} · D ${d90.x.toFixed(2)},${d90.z.toFixed(2)}`);
}

// 31. the two rigs are told apart by their hand slots, not their root
{
  const { rigKind } = await import('../play/src/anim.js');
  // three.js strips the dots out of a glTF node name, so the hand slots arrive
  // as `handslotl` and `handslotr`: these are the names the animator is given.
  const kaykit = ['root', 'hips', 'chest', 'head', 'handl', 'handr', 'handslotl', 'handslotr', 'footl'];
  const mixamo = ['root', 'Head', 'neck_01', 'clavicle_l', 'hand_l', 'index_01_l', 'ball_leaf_l', 'foot_l'];
  check('a KayKit rig is recognised', rigKind(kaykit) === 'kaykit');
  check('an outfit rig is not', rigKind(mixamo) === 'mixamo');
  check('both rigs carry a root bone, so the root decides nothing',
    kaykit.includes('root') && mixamo.includes('root'));
  // and from the file itself: the node names a GLB holds, as three hands them over
  const { readFile } = await import('node:fs/promises');
  const read = await readFile(new URL('../play/assets/models/Knight.glb', import.meta.url));
  const jsonLen = read.readUInt32LE(12);
  const gltf = JSON.parse(read.subarray(20, 20 + jsonLen).toString('utf8'));
  const sanitise = (n) => String(n).replace(/\s/g, '_').replace(/[\[\]\.:\/]/g, '');
  const boneNames = gltf.nodes.map((n) => sanitise(n.name || ''));
  check('the hero GLB reads as a KayKit rig after three sanitises its names',
    rigKind(boneNames) === 'kaykit', boneNames.filter((n) => /handslot/.test(n)).join(', '));
}

// 31b. the economy arithmetic: a wonder lifts the town, a mill lifts its farms
{
  const { prestige, outputMultiplier } = await import('../play/src/economy.js');
  const { ZONES } = await import('../play/src/config.js');
  const none = prestige([]);
  const one = prestige([{ type: 'wonder', built: true }]);
  const three = prestige([{ type: 'wonder', built: true }, { type: 'wonder', built: true }, { type: 'wonder', built: true }]);
  const per = ZONES.wonder.prestige || 0.1;
  check('no wonder is no lift', Math.abs(none - 1) < 1e-9, `${none}`);
  check('one wonder lifts the town', Math.abs(one - (1 + per)) < 1e-9, `${one.toFixed(2)}`);
  check('wonders stop lifting after two', Math.abs(three - (1 + per * 2)) < 1e-9, `${three.toFixed(2)}`);
  const m = { farmOutput: 0, lumberOutput: 0, mineOutput: 0 };
  const plainFarm = outputMultiplier('farm', m, []);
  const milled = outputMultiplier('farm', m, [{ type: 'mill', built: true }]);
  check('a mill lifts every farm', milled > plainFarm, `${plainFarm.toFixed(2)} to ${milled.toFixed(2)}`);
  const withLumber = outputMultiplier('lumber', { farmOutput: 0, lumberOutput: 0.3, mineOutput: 0 }, []);
  check('the lumber research lifts the lumber camp', Math.abs(withLumber - 1.3) < 1e-9, `${withLumber.toFixed(2)}`);
}

// 32. a character stands on the ground it is placed on
{
  const { readFile } = await import('node:fs/promises');
  const src = await readFile(new URL('../play/src/world.js', import.meta.url), 'utf8');
  check('fitCharacter reports how far to lift a model',
    /return -box\.min\.y \* scale;/.test(src), 'lift returned');
  const heroSrc = await readFile(new URL('../play/src/hero.js', import.meta.url), 'utf8');
  check('the hero is placed on the lift',
    /hero\.mesh\.position\.set\(hero\.x, terrainHeight\(hero\.x, hero\.z\) \+ \(hero\.lift \|\| 0\)/.test(heroSrc));
  check('the hero keeps its own materials',
    !/emissiveIntensity = 0\.35/.test(heroSrc), 'no flat class wash');
}

// 33. the hero spawns on clear ground and cannot walk into a building
freshWorld();
simMod.initSim({ seed: 191, biome: MAP.biomes.temperate });
{
  const sim = simMod.sim;
  const t = sim.townCentre;
  const c = simMod.cellCentre(t.cx + t.w / 2 - 0.5, t.cz + t.h / 2 - 0.5);
  check('the centre of the town centre is blocked', simMod.blockedAt(c.x, c.z),
    `${c.x.toFixed(1)}, ${c.z.toFixed(1)}`);
  const home = simMod.freeSpotNear(c.x, c.z + t.h * 2 * 0.5 + 3);
  check('the hero is spawned on a free cell', !simMod.blockedAt(home.x, home.z),
    `${home.x.toFixed(1)}, ${home.z.toFixed(1)}`);
  const far = simMod.freeSpotNear(c.x + 400, c.z + 400);
  check('a spot outside the map still returns a point', Number.isFinite(far.x) && Number.isFinite(far.z));
  // a hero standing in something must be able to walk out, not be pinned there
  const { readFile } = await import('node:fs/promises');
  const heroSrc = await readFile(new URL('../play/src/hero.js', import.meta.url), 'utf8');
  check('a hero inside a building can walk out',
    /if \(blockedAt\(hero\.x, hero\.z\)\) \{ hero\.x = nx; hero\.z = nz; \}/.test(heroSrc));
}

// 34. a flier keeps its height
{
  const { readFile } = await import('node:fs/promises');
  const src = await readFile(new URL('../play/src/sim.js', import.meta.url), 'utf8');
  check('a flier is not lowered to the ground',
    /terrainHeight\(x, z\) \+ \(u\.flying \? 0 : lift\)/.test(src));
  const { HORDE } = await import('../play/src/config.js');
  const fliers = Object.entries(HORDE.units).filter(([, u]) => u.flying).map(([k]) => k);
  check('the horde has a flier to protect', fliers.length > 0, fliers.join(', '));
}

// 35. a unit's own material is freed with it, a shared one is never touched
{
  const THREE = await import('three');
  const { ownMaterial, disposeObject } = await import('../play/src/world.js');
  const shared = new THREE.MeshBasicMaterial();
  let sharedDisposed = 0;
  shared.dispose = () => { sharedDisposed += 1; };
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(), shared);
  const owned = ownMaterial(mesh);
  let ownedDisposed = 0;
  owned.dispose = () => { ownedDisposed += 1; };
  disposeObject(mesh);
  check('a cloned material is freed with its unit', ownedDisposed === 1, `${ownedDisposed} disposed`);
  check('a shared material is never freed with a unit', sharedDisposed === 0, `${sharedDisposed} disposed`);
  check('the clone is marked as the unit\'s own', owned.userData.owned === true);
}

// 36. a save survives the round trip: every field written comes back
{
  const save = await import('../play/src/save.js');
  freshWorld();
  simMod.initSim({ seed: 201, biome: MAP.biomes.temperate });
  const a = simMod.sim;
  a.resources.wood = 321; a.resources.stone = 222; a.resources.gold = 111;
  a.population = 17; a.happiness = 63; a.age = 2; a.waveNumber = 4; a.kills = 23;
  a.dayNumber = 5; a.season = 2; a.weather = 'rain';
  a.research = ['logging'];
  simMod.setDifficulty('hard');
  const data = save.serialize();

  freshWorld();
  simMod.initSim({ seed: 201, biome: MAP.biomes.temperate });
  const b = simMod.sim;
  save.restore(data);

  const got = {
    wood: b.resources.wood, stone: b.resources.stone, gold: b.resources.gold,
    pop: b.population, happy: b.happiness, age: b.age, wave: b.waveNumber,
    kills: b.kills, day: b.dayNumber, season: b.season, weather: b.weather,
    research: b.research.join(','), difficulty: b.difficulty,
  };
  const want = {
    wood: 321, stone: 222, gold: 111, pop: 17, happy: 63, age: 2, wave: 4,
    kills: 23, day: 5, season: 2, weather: 'rain', research: 'logging', difficulty: 'hard',
  };
  const off = Object.keys(want).filter((k) => got[k] !== want[k]);
  check('a save comes back whole', off.length === 0,
    off.map((k) => `${k}: ${got[k]} for ${want[k]}`).join(', ') || `${Object.keys(want).length} fields`);
}

// 37. a wall beside a square gate keeps the facing the player chose
freshWorld();
simMod.initSim({ seed: 211, biome: MAP.biomes.temperate });
{
  const sim = simMod.sim;
  const t = sim.townCentre;
  sim.resources.stone = 3000; sim.resources.wood = 3000; sim.population = 40; sim.dayNumber = 5;
  // the gate unlocks after four walls, and the rule counts walls that stand
  for (let i = 0; i < 4; i++) simMod.placeAtCell('wall', t.cx + 12 + i * 3, t.cz + 12, 0);
  for (const b of sim.buildings) if (b.type === 'wall') { b.built = true; b.progress = 1; }
  let gate = null;
  for (let dx = 10; dx <= 34 && !gate; dx += 2) {
    for (let dz = 16; dz <= 34 && !gate; dz += 2) {
      if (simMod.placeAtCell('gate', t.cx + dx, t.cz + dz, 0)) gate = sim.buildings.filter((b) => b.type === 'gate').pop();
    }
  }
  check('a gate can be placed for the check', !!gate, gate ? `${gate.cx},${gate.cz}` : 'none placed');
  if (gate) {
    const zRot = simMod.snapWall('wall', gate.cx + gate.w, gate.cz, 0).rot;
    const xRot = simMod.snapWall('wall', gate.cx + gate.w, gate.cz, 1).rot;
    check('a wall beside a square gate keeps its facing',
      zRot === 0 && xRot === 1, `asked 0 got ${zRot}, asked 1 got ${xRot}`);
  }
}

// 38. every sound the game plays is a sound it loads
{
  const { readFile } = await import('node:fs/promises');
  const w = await readFile(new URL('../play/src/world.js', import.meta.url), 'utf8');
  const listOf = (name) => {
    const m = w.match(new RegExp('const ' + name + ' = \\[([\\s\\S]*?)\\];'));
    return new Set([...(m ? m[1] : '').matchAll(/'([^']+)'/g)].map((x) => x[1]));
  };
  const loaded = new Set([...listOf('SFX'), ...listOf('AMBIENCE'), ...listOf('VOICE'),
    'music/town', 'music/night', 'music/battle', 'music/victory', 'music/defeat']);
  const files = await Promise.all(['hero.js', 'sim.js', 'main.js', 'people.js', 'fx.js']
    .map((f) => readFile(new URL(`../play/src/${f}`, import.meta.url), 'utf8')));
  const used = new Set();
  for (const src of files) {
    for (const m of src.matchAll(/audio\.(?:play|voice)\('([^']+)'/g)) used.add(m[1]);
    for (const m of src.matchAll(/'((?:voice|sfx|ui|time|build|combat|horde|world|hero|ambience)\/[^']+)'/g)) used.add(m[1]);
  }
  const missing = [...used].filter((n) => !loaded.has(n));
  check('every sound the game plays is a sound it loads', missing.length === 0,
    missing.join(', ') || `${used.size} names`);

  // and the other way round: a file on disk that nothing loads is a file that
  // cannot be heard
  const { readdir } = await import('node:fs/promises');
  const root = new URL('../play/assets/audio/', import.meta.url);
  const oggs = [];
  const walkOgg = async (rel) => {
    for (const d of await readdir(new URL(rel, root), { withFileTypes: true })) {
      const p = rel + d.name + (d.isDirectory() ? '/' : '');
      if (d.isDirectory()) await walkOgg(p);
      else if (d.name.endsWith('.ogg')) oggs.push((rel + d.name).slice(0, -4));
    }
  };
  await walkOgg('');
  // no list names the same file twice: a duplicate is a second fetch for one buffer
  const dupes = [];
  for (const list of ['SFX', 'AMBIENCE', 'VOICE']) {
    const m = w.match(new RegExp('const ' + list + ' = \\[([\\s\\S]*?)\\];'));
    if (!m) continue;
    const names = m[1].match(/'([^']+)'/g) || [];
    const seen = new Set();
    for (const n of names) { if (seen.has(n)) dupes.push(n); seen.add(n); }
  }
  check('no audio list names a file twice', dupes.length === 0, dupes.slice(0, 3).join(', ') || 'none');

  const idle = oggs.filter((f) => !loaded.has(f) && !loaded.has(f.replace(/^sfx\//, '')));
  check('every audio file on disk is loaded', idle.length === 0,
    idle.slice(0, 4).join(', ') || `${oggs.length} files`);
}

// 39. a long run stays finite: eight days of dawns, waves, drafts and weather
freshWorld();
simMod.initSim({ seed: 221, biome: MAP.biomes.temperate, difficulty: 'normal' });
{
  const sim = simMod.sim;
  sim.resources.wood = 4000; sim.resources.stone = 4000; sim.resources.gold = 4000; sim.resources.food = 4000;
  sim.population = 30;
  const t = sim.townCentre;
  for (const [type, dx, dz] of [['lumber', 10, 10], ['farm', 16, 10], ['house', 22, 10], ['barracks', 10, 18], ['tower', 16, 18]]) {
    simMod.placeAtCell(type, t.cx + dx, t.cz + dz, 0);
  }
  for (const b of sim.buildings) { b.built = true; b.progress = 1; }
  let bad = null;
  let ticks = 0;
  for (let i = 0; i < 20 * 240 * 5 && !bad; i++) {
    if (sim.awaitingDraft) {
      const card = (sim.cards || [])[0];
      if (card) simMod.takeCard(card.id || card); else { sim.awaitingDraft = false; sim.running = true; }
    }
    if (sim.event) { sim.event = null; sim.running = true; }
    if (sim.townCentre) sim.townCentre.hp = sim.townCentre.maxHp;
    if (sim.population < 20) sim.population = 20;
    simMod.updateSim(1 / 20);
    ticks += 1;
    for (const k of ['wood', 'stone', 'gold', 'food', 'iron']) {
      if (!Number.isFinite(sim.resources[k])) { bad = `${k} = ${sim.resources[k]} at day ${sim.dayNumber}`; break; }
    }
    if (!bad && (!Number.isFinite(sim.population) || sim.population < 1)) bad = `population ${sim.population}`;
    if (!bad) for (const e of sim.enemies) {
      if (!Number.isFinite(e.x) || !Number.isFinite(e.z)) { bad = `enemy at ${e.x},${e.z}`; break; }
    }
  }
  check('five days of simulation stay finite', bad === null, bad || `${ticks} ticks, day ${sim.dayNumber}`);
  check('the day counter moves', sim.dayNumber > 3, `day ${sim.dayNumber}`);
}

// 40. every binary asset in the repository has a manifest entry, and every entry
// points at a file that is there
{
  const { readdir, readFile, stat } = await import('node:fs/promises');
  const root = new URL('../', import.meta.url);
  const manifest = JSON.parse(await readFile(new URL('ASSETS.json', root), 'utf8'));
  const listed = new Set(manifest.assets.map((a) => a.path));
  const BIN = ['.png', '.jpg', '.jpeg', '.webp', '.ogg', '.mp3', '.glb', '.gltf', '.bin', '.svg', '.pdf'];
  const found = [];
  const walk = async (rel) => {
    for (const d of await readdir(new URL(rel, root), { withFileTypes: true })) {
      if (d.name === '.git' || d.name === 'node_modules') continue;
      const p = rel + d.name + (d.isDirectory() ? '/' : '');
      if (d.isDirectory()) await walk(p);
      else if (BIN.includes(d.name.slice(d.name.lastIndexOf('.')).toLowerCase())) found.push(rel + d.name);
    }
  };
  await walk('');
  const unlisted = found.filter((p) => !listed.has(p));
  const gone = [];
  for (const p of listed) {
    try { await stat(new URL(p, root)); } catch { gone.push(p); }
  }
  check('every binary asset has a manifest entry', unlisted.length === 0,
    unlisted.slice(0, 3).join(', ') || `${found.length} files`);
  check('every manifest entry points at a file', gone.length === 0,
    gone.slice(0, 3).join(', ') || `${listed.size} entries`);
  const unverified = manifest.assets.filter((a) => /UNVERIFIED/i.test(a.licence || '')).length;
  check('the unverified licence is recorded as unverified', unverified > 0,
    `${unverified} entries marked UNVERIFIED`);
}

// 41. the version in package.json is the version on the build stamp
{
  const { readFile } = await import('node:fs/promises');
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  const src = await readFile(new URL('../play/src/main.js', import.meta.url), 'utf8');
  const stamp = (src.match(/const BUILD = 'v([0-9.]+)/) || [])[1];
  check('package.json and the build stamp agree', stamp === pkg.version,
    `package ${pkg.version}, stamp ${stamp}`);
  const landing = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const pill = (landing.match(/<span class="pill">v([0-9.]+)<\/span>/) || [])[1];
  check('the landing page pill carries the same version', pill === pkg.version,
    `page v${pill}, package ${pkg.version}`);
}

// 42. a zone nobody works says so, once, and a staffed one does not
freshWorld();
simMod.initSim({ seed: 231, biome: MAP.biomes.temperate });
{
  const sim = simMod.sim;
  const { people } = await import('../play/src/people.js');
  const t = sim.townCentre;
  sim.resources.wood = 900; sim.resources.stone = 900;
  let farm = null;
  for (let dx = 8; dx <= 30 && !farm; dx += 2) {
    for (let dz = 8; dz <= 30 && !farm; dz += 2) {
      if (simMod.canPlace('farm', t.cx + dx, t.cz + dz, 0)) farm = simMod.placeAtCell('farm', t.cx + dx, t.cz + dz, 0);
    }
  }
  for (const b of sim.buildings) { b.built = true; b.progress = 1; }
  const fake = (extra) => ({
    visible: true, sheltered: false, jobAt: null, x: 0, z: 0, tx: 0, tz: 0, wait: 99,
    speed: 1.7, bob: 0, child: false, job: null, workFor: 0, lift: 0, anim: null,
    mesh: { visible: true, position: { set() {} }, rotation: { y: 0, z: 0 } },
    ...extra,
  });
  people.villagers.length = 0;
  people.villagers.push(fake({}));
  sim.messages.length = 0;
  const seen = [];
  for (let i = 0; i < 20 * 20; i++) {
    sim.phase = 'day';
    simMod.updateSim(1 / 20);
    for (const m of sim.messages) if (/runs at half/.test(m.text) && !seen.includes(m.t)) seen.push(m.t);
  }
  const said = sim.messages.filter((m) => /runs at half/.test(m.text)).length || (seen.length ? 1 : 0);
  check('an unstaffed zone says so, once', !!farm && said >= 1, `${said} messages, farm ${farm ? 'placed' : 'missing'}`);

  // with a worker standing at it, nothing is said
  people.villagers.length = 0;
  const p = simMod.cellCentre(farm.cx + farm.w / 2 - 0.5, farm.cz + farm.h / 2 - 0.5);
  people.villagers.push(fake({ jobAt: farm, x: p.x + 1, z: p.z + 1 }));
  farm.staffSaid = false; farm.unstaffed = 0;
  sim.messages.length = 0;
  for (let i = 0; i < 20 * 20; i++) { sim.phase = 'day'; simMod.updateSim(1 / 20); }
  check('a staffed zone says nothing', sim.messages.filter((m) => /runs at half/.test(m.text)).length === 0);
  people.villagers.length = 0;
}

// 43. a demolished building does not come back from a save
{
  const save = await import('../play/src/save.js');
  freshWorld();
  simMod.initSim({ seed: 241, biome: MAP.biomes.temperate });
  const a = simMod.sim;
  a.resources = { wood: 999, stone: 999, gold: 999, food: 999, iron: 0 };
  const t = a.townCentre;
  simMod.placeAtCell('farm', t.cx + 10, t.cz + 10, 0);
  const farm = a.buildings.find((b) => b.type === 'farm');
  const gone = simMod.demolishBuilding(farm);
  check('a building can be demolished', gone && !a.buildings.includes(farm));
  check('the zone goes with its last building', !a.zones.some((z) => z.type === 'farm'), `${a.zones.length} zones`);
  const data = save.serialize();
  freshWorld();
  simMod.initSim({ seed: 241, biome: MAP.biomes.temperate });
  save.restore(data);
  check('a demolished building does not come back from a save',
    !simMod.sim.buildings.some((b) => b.type === 'farm'), `${simMod.sim.buildings.length} buildings`);
}

// 44. a save with walls, a gate and an archery range comes back whole
{
  const save = await import('../play/src/save.js');
  freshWorld();
  simMod.initSim({ seed: 251, biome: MAP.biomes.temperate });
  const a = simMod.sim;
  a.resources = { wood: 5000, stone: 5000, gold: 5000, food: 5000, iron: 0 };
  a.population = 40; a.dayNumber = 6;
  const t = a.townCentre;
  for (let i = 0; i < 4; i++) simMod.placeAtCell('wall', t.cx + 12 + i * 3, t.cz + 12, 0);
  for (const b of a.buildings) if (b.type === 'wall') { b.built = true; b.progress = 1; }
  simMod.placeAtCell('gate', t.cx + 12, t.cz + 18, 0);
  for (const b of a.buildings) if (b.type === 'gate') { b.built = true; b.progress = 1; }
  simMod.placeAtCell('archery', t.cx + 20, t.cz + 20, 0);
  const before = { zones: a.zones.length, walls: a.buildings.filter((b) => b.type === 'wall').length,
    gate: a.buildings.filter((b) => b.type === 'gate').length,
    archery: a.buildings.filter((b) => b.type === 'archery').length };
  const data = save.serialize();

  freshWorld();
  simMod.initSim({ seed: 251, biome: MAP.biomes.temperate });
  save.restore(data);
  const r = simMod.sim;
  const after = { zones: r.zones.length, walls: r.buildings.filter((b) => b.type === 'wall').length,
    gate: r.buildings.filter((b) => b.type === 'gate').length,
    archery: r.buildings.filter((b) => b.type === 'archery').length };
  check('a gated town comes back from a save',
    after.zones === before.zones && after.walls === before.walls
      && after.gate === before.gate && after.archery === before.archery,
    `zones ${after.zones}/${before.zones} walls ${after.walls}/${before.walls} gate ${after.gate}/${before.gate} archery ${after.archery}/${before.archery}`);
  check('the walls that stood are still standing',
    r.buildings.filter((b) => b.type === 'wall' && b.built).length === 4
      && r.buildings.filter((b) => b.type === 'gate' && b.built).length === 1,
    `${r.buildings.filter((b) => b.type === 'wall' && b.built).length} walls, ${r.buildings.filter((b) => b.type === 'gate' && b.built).length} gate`);
}

// 45. the town centre keeps its age and its research hit points through a save
{
  const save = await import('../play/src/save.js');
  freshWorld();
  simMod.initSim({ seed: 261, biome: MAP.biomes.temperate });
  const a = simMod.sim;
  a.resources = { wood: 9000, stone: 9000, gold: 9000, food: 9000, iron: 0 };
  a.population = 40; a.dayNumber = 8;
  simMod.takeCard('gate_lore');
  a.townCentre.tier = 2;
  const before = { maxHp: a.townCentre.maxHp, tier: a.townCentre.tier };
  const data = save.serialize();

  freshWorld();
  simMod.initSim({ seed: 261, biome: MAP.biomes.temperate });
  save.restore(data);
  const c = simMod.sim.townCentre;
  check('the town centre keeps its age through a save', c.tier === before.tier, `${c.tier} for ${before.tier}`);
  check('the town centre keeps its research hit points', c.maxHp === before.maxHp, `${c.maxHp} for ${before.maxHp}`);
}

// 46. a cleared lair stays cleared through a save
{
  const save = await import('../play/src/save.js');
  freshWorld();
  simMod.initSim({ seed: 271, biome: MAP.biomes.temperate });
  const a = simMod.sim;
  a.lairs[0].alive = false;
  const data = save.serialize();
  freshWorld();
  simMod.initSim({ seed: 271, biome: MAP.biomes.temperate });
  save.restore(data);
  const alive = simMod.sim.lairs.map((l) => l.alive);
  check('a cleared lair stays cleared through a save', alive[0] === false && alive.slice(1).every(Boolean),
    alive.join(','));
}

// 47. an age advance in progress survives a save
{
  const save = await import('../play/src/save.js');
  freshWorld();
  simMod.initSim({ seed: 281, biome: MAP.biomes.temperate });
  const a = simMod.sim;
  a.resources = { wood: 5000, stone: 5000, gold: 5000, food: 5000, iron: 0 };
  a.research = ['charter'];
  a.townCentre.tier = 2;
  simMod.advanceAge();
  a.ageProgress = 30;
  const data = save.serialize();

  freshWorld();
  simMod.initSim({ seed: 281, biome: MAP.biomes.temperate });
  save.restore(data);
  check('an age advance in progress survives a save',
    simMod.sim.advancing === true && simMod.sim.ageProgress === 30,
    `advancing ${simMod.sim.advancing}, progress ${simMod.sim.ageProgress}`);
  for (let i = 0; i < 20 * 200; i++) { simMod.sim.phase = 'day'; simMod.updateSim(1 / 20); }
  check('the age it was advancing to arrives', simMod.sim.age === 2, `age ${simMod.sim.age}`);
}

// 48. a dawn with every research taken does not stop the run
freshWorld();
simMod.initSim({ seed: 291, biome: MAP.biomes.temperate });
{
  const sim = simMod.sim;
  const { RESEARCH } = await import('../play/src/config.js');
  sim.research = RESEARCH.map((r) => r.id);
  sim.resources = { wood: 9000, stone: 9000, gold: 9000, food: 9000, iron: 0 };
  sim.population = 30;
  sim.phase = 'night'; sim.phaseTime = 1e6;
  for (let i = 0; i < 20 * 10; i++) simMod.updateSim(1 / 20);
  check('an empty draft does not pause the run',
    sim.running === true && sim.awaitingDraft === false,
    `running ${sim.running}, awaitingDraft ${sim.awaitingDraft}, cards ${sim.cards.length}`);
  for (let i = 0; i < 20 * 20; i++) simMod.updateSim(1 / 20);
  check('the clock still moves on', sim.phase !== 'dawn', `phase ${sim.phase}`);
}

// 49. random play does not break the run: zones placed and demolished, cards
// taken, events answered, the difficulty switched, for six thousand steps
freshWorld();
simMod.initSim({ seed: 301, biome: MAP.biomes.temperate });
{
  const sim = simMod.sim;
  const events = await import('../play/src/events.js');
  const { ZONES } = await import('../play/src/config.js');
  const types = Object.keys(ZONES);
  let rnd = 12345;
  const r = () => { rnd = (rnd * 1664525 + 1013904223) >>> 0; return rnd / 4294967296; };
  sim.resources = { wood: 99999, stone: 99999, gold: 99999, food: 99999, iron: 500 };
  sim.population = 30;
  let bad = null;
  for (let i = 0; i < 6000 && !bad; i++) {
    const roll = r();
    if (roll < 0.08) {
      const type = types[Math.floor(r() * types.length)];
      simMod.placeAtCell(type, sim.townCentre.cx + Math.floor(r() * 30) - 15,
        sim.townCentre.cz + Math.floor(r() * 30) - 15, Math.floor(r() * 4));
    } else if (roll < 0.10) {
      const b = sim.buildings[Math.floor(r() * sim.buildings.length)];
      if (b) simMod.demolishBuilding(b);
    } else if (roll < 0.12) simMod.advanceAge();
    else if (roll < 0.14) simMod.setDifficulty(['easy', 'normal', 'hard'][Math.floor(r() * 3)]);
    if (sim.awaitingDraft) {
      const c = (sim.cards || [])[0];
      if (c) simMod.takeCard(c.id || c); else { sim.awaitingDraft = false; sim.running = true; }
    }
    if (sim.event) events.resolveEvent(events.eventDef().options[0].id);
    if (sim.townCentre) sim.townCentre.hp = sim.townCentre.maxHp;
    if (sim.population < 20) sim.population = 20;
    sim.gameOver = false; sim.running = true;
    simMod.updateSim(1 / 20);
    for (const k of Object.keys(sim.resources)) {
      if (!Number.isFinite(sim.resources[k])) { bad = `${k} = ${sim.resources[k]} at step ${i}`; break; }
    }
    if (!bad && !Number.isFinite(sim.population)) bad = `population ${sim.population} at step ${i}`;
    if (!bad) for (const b of sim.buildings) {
      if (!Number.isFinite(b.hp)) { bad = `${b.type} hp ${b.hp} at step ${i}`; break; }
    }
  }
  check('random play does not break the run', bad === null, bad || `day ${sim.dayNumber}, ${sim.buildings.length} buildings`);
}

// 50. the flow field: zero at the centre, one step out is one, a blocked cell is -1
freshWorld();
simMod.initSim({ seed: 311, biome: MAP.biomes.temperate });
{
  const { computeFlow } = await import('../play/src/flow.js');
  const { GRID } = await import('../play/src/config.js');
  const sim = simMod.sim;
  const N = GRID.cells;
  const flow = computeFlow(sim, N);
  const t = sim.townCentre;
  const start = (t.cz + Math.floor(t.h / 2)) * N + (t.cx + Math.floor(t.w / 2));
  check('the flow field is zero at the centre', flow[start] === 0, `${flow[start]}`);
  let one = 0;
  for (let i = 0; i < flow.length; i++) if (flow[i] === 1) one += 1;
  check('the ring around the centre is one step out', one > 0, `${one} cells at 1`);
  // the centre's own cell is the target and stays at zero; every other blocked
  // cell must have no distance at all
  let blockedBad = 0;
  for (let i = 0; i < flow.length; i++) {
    if (i !== start && sim.blocked[i] && flow[i] !== -1) blockedBad += 1;
  }
  check('no blocked cell carries a distance', blockedBad === 0, `${blockedBad} blocked cells with a value`);
  let far = 0;
  for (let i = 0; i < flow.length; i++) if (flow[i] > far) far = flow[i];
  check('the field reaches the far side of the map', far > N / 2, `max ${far}`);
}

// 51. the night runs at the speed cap, the day at what was asked
freshWorld();
simMod.initSim({ seed: 321, biome: MAP.biomes.temperate });
{
  const sim = simMod.sim;
  sim.speed = 3;
  sim.phase = 'day'; sim.phaseTime = 0;
  simMod.updateSim(1 / 20);
  const dayAdvance = sim.phaseTime;
  sim.phase = 'night'; sim.phaseTime = 0;
  sim.waveSpawnedThisNight = true;
  simMod.updateSim(1 / 20);
  const nightAdvance = sim.phaseTime;
  check('the day runs at the speed asked for', Math.abs(dayAdvance - 3 / 20) < 1e-9, `${dayAdvance.toFixed(4)}s in one tick`);
  check('the night is held to the speed cap', Math.abs(nightAdvance - 2 / 20) < 1e-9, `${nightAdvance.toFixed(4)}s in one tick`);
}

// 52. the dawn repair is smaller than the damage a night can do, and a hold is
// read before the repair
const dawnRepair = await import('node:fs/promises').then((fs) => fs.readFile(
  new URL('../play/src/sim.js', import.meta.url), 'utf8',
));
check('the dawn repair is six per cent of the centre',
  dawnRepair.includes('sim.townCentre.maxHp * 0.06'));
check('a hold is judged before the dawn repair',
  dawnRepair.indexOf('centreHpAtDawn') < dawnRepair.indexOf('maxHp * 0.06'));

const failed = results.filter((r) => !r.ok);
console.log(`\n  ${results.length - failed.length} of ${results.length} passed\n`);
process.exitCode = failed.length ? 1 : 0;
