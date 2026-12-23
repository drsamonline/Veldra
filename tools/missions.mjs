// Veldra — campaign playthrough harness.
//
// Plays every campaign mission against the real simulation, with a scripted
// player, and reports what happened. It runs in Node with no browser: three.js
// is the vendored module, and the renderer is never created, so a mission costs
// a second rather than a graphics card.
//
//   node tools/missions.mjs                    every mission, normal difficulty
//   node tools/missions.mjs --mission=7        one mission
//   node tools/missions.mjs --diff=hard        one difficulty
//   node tools/missions.mjs --free             build without paying, which is
//                                              what placement did before the
//                                              cost was charged
//   node tools/missions.mjs --hero=ember        pick the hero class
//   node tools/missions.mjs --json             machine-readable output
//
// Exit code is 0 when every mission is winnable by this player, 1 otherwise.

import { register } from 'node:module';

register('./three-loader.mjs', import.meta.url);

const THREE = await import('three');
const world = await import('../play/src/world.js');
const simMod = await import('../play/src/sim.js');
const heroMod = await import('../play/src/hero.js');
const { MISSIONS, actFor, killTarget } = await import('../play/src/missions.js');
const { eventDef, resolveEvent } = await import('../play/src/events.js');
const { MAP, ZONES, DIFFICULTY, AGE2, AGE3 } = await import('../play/src/config.js');

const args = new Map();
for (const raw of process.argv.slice(2)) {
  const [k, v] = raw.replace(/^--/, '').split('=');
  args.set(k, v === undefined ? '1' : v);
}
const DT = 0.25;                 // seconds of simulation per step
const MAX_SECONDS = 5200;        // one run cannot outlast this

// ---------------------------------------------------------------- world

// The simulation expects a scene to add meshes to and a sun to dim. Nothing is
// rendered, so these are the objects the game would have made, minus the GPU.
// The renderer is never built, so the scenery is never scattered. A run that
// ignores harvesting would be testing a different economy, so the same node
// field is laid out here: the counts and radii from scatterResources.
function scatterNodes(seed) {
  const { state } = world;
  const rnd = world.makeRng(seed);
  const nodes = [];
  const push = (type, count, minR, maxR) => {
    for (let i = 0; i < count; i++) {
      const a = rnd() * Math.PI * 2;
      const r = minR + rnd() * (maxR - minR);
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      nodes.push({ type, x, z, alive: true });
    }
  };
  const half = 72;
  push('tree', 150, 22, half - 6);
  push('rock', 55, 24, half - 6);
  push('gold', 14, 44, half - 6);
  state.nodes = nodes;
  state.nodeHideMatrix = new THREE.Matrix4().makeScale(0, 0, 0);
}

function headlessWorld() {
  const { state } = world;
  state.scene = new THREE.Scene();
  state.scene.fog = new THREE.Fog(0x8fb3d9, 130, 330);
  state.scene.background = new THREE.Color(0x8fb3d9);
  state.sun = new THREE.DirectionalLight(0xfff0d0, 1.5);
  state.hemi = new THREE.HemisphereLight(0xbfd4e8, 0x4a4230, 0.75);
  state.cameraTarget = new THREE.Vector3(0, 0, 0);
}

// ---------------------------------------------------------------- player

const CARD_ORDER = [
  'charter',
  'crop_rotation', 'carpentry', 'granary', 'masonry', 'deep_veins', 'trade_road', 'terraced',
  'star_chart', 'deep_hearth', 'dawn_rite', 'long_watch', 'gate_lore',
  'palisade', 'bolt_loops', 'steel_crossbow', 'garrison_drill', 'muster', 'signal_fires',
  'siege_bolts', 'ash_ward', 'wardens_oath', 'relic_hunt', 'ember_sight',
];

function takeBestCard(sim) {
  const cards = sim.cards || [];
  if (!cards.length) { sim.awaitingDraft = false; sim.running = true; return null; }
  const pick = [...cards].sort(
    (a, b) => CARD_ORDER.indexOf(a.id) - CARD_ORDER.indexOf(b.id),
  )[0];
  simMod.takeCard(pick.id);
  return pick.id;
}

const countOf = (sim, type) => sim.buildings.filter((b) => b.type === type).length;
const builtOf = (sim, type) => sim.buildings.filter((b) => b.type === type && b.built).length;

// Output per second of one resource. Queued buildings count at their base rate,
// because a farm that is still going up is already a decision the town has made.
function rateOf(sim, res, includeQueued = false) {
  const bio = sim.biome || MAP.biomes.temperate;
  let sum = 0;
  for (const b of sim.buildings) {
    if (!b.built && !includeQueued) continue;
    const z = ZONES[b.type];
    if (!z || !z.output || z.output[res] === undefined) continue;
    let r = z.output[res] * (b.yield === undefined ? 1 : b.yield);
    if (res === 'wood') r *= bio.wood;
    else if (res === 'food') r *= bio.food;
    else if (res === 'stone') r *= bio.stone;
    else if (res === 'gold') r *= bio.goldYield;
    sum += r;
  }
  return sum;
}

// What the player wants next, most urgent first. One entry per decision, so a
// shortage of stone simply pushes the next item up the list.
function wants(sim, mission) {
  const obj = mission ? mission.objective : null;
  const pop = sim.population;
  const cap = sim.capacity || 6;
  const day = sim.dayNumber;
  const order = [];
  const add = (type, target) => {
    if (!order.some((w) => w.type === type)) order.push({ type, target });
  };

  const food = rateOf(sim, 'food', true);
  const wood = rateOf(sim, 'wood', true);
  const stone = rateOf(sim, 'stone', true);
  const eat = pop * 0.018;
  const count = (t) => countOf(sim, t);

  // Production that lands on a full bin is thrown away, so a full bin is a
  // build order for a warehouse, not a sign that things are going well.
  const nearCap = (r) => (sim.resources[r] || 0) >= (sim.storage[r] || 300) - 25;
  const storageWant = (nearCap('food') || nearCap('wood') || nearCap('stone'))
    && count('storage') < 3 ? count('storage') + 1 : 0;

  // Housing is built for the objective, plus a margin, and then stops: a town
  // twice the size of the one the objective asks for eats its own wood supply.
  const capTarget = obj && obj.type === 'population' ? obj.value + 8 : Math.min(80, pop + 14);

  // Wood pays for everything else, so it is the first thing that must exist.
  if (count('lumber') < 2) add('lumber', 2);
  if (wood < 0.6 + pop * 0.02 && count('lumber') < 8) add('lumber', count('lumber') + 1);
  if (food < eat * 1.25 + 0.15) add('farm', count('farm') + 1);
  // Defence is bought before the town grows: a late act needs a wall of towers
  // whatever the housing queue says.
  const act = mission ? actFor(mission.id).id : 1;
  const towerTarget = 1 + act;
  if (pop >= 8 && count('barracks') < 1) add('barracks', 1);
  if (day >= 3 && count('archery') < 1) add('archery', 1);
  if (day >= 3 && count('tower') < towerTarget) add('tower', towerTarget);
  // A housing zone is four houses, and capacity counts only the houses that are
  // finished, so the target is counted in houses or the bot keeps placing zones
  // while the queue catches up.
  const housesNeeded = Math.ceil(Math.max(0, capTarget - 6) / 6);
  if (count('house') < housesNeeded) add('housing', count('housing') + 1);
  if (count('lumber') >= 1 && count('quarry') < 1) add('quarry', 1);
  if (stone < 0.4 + pop * 0.012 && count('quarry') < 6) add('quarry', count('quarry') + 1);
  if (storageWant) add('storage', storageWant);
  if (pop >= 20 && count('goldmine') < 1) add('goldmine', 1);
  if (count('storage') >= 1 && count('market') < 1) add('market', 1);
  if (pop >= 8 && count('well') < 1) add('well', 1);
  if (count('farm') >= 2 && count('mill') < 1) add('mill', 1);
  if (pop >= 24 && count('barracks') < 2) add('barracks', 2);
  if (pop >= 25 && count('temple') < 1) add('temple', 1);

  // With three nights left, a player stops expanding and starts holding. The
  // bot does the same: defence jumps the queue.
  const nightsLeft = mission ? mission.nights - sim.dayNumber + 1 : Infinity;
  if (nightsLeft <= 3) {
    const defence = [];
    if (count('tower') < 4) defence.push({ type: 'tower', target: 4 });
    if (count('archery') < 1) defence.push({ type: 'archery', target: 1 });
    if (count('barracks') < 2) defence.push({ type: 'barracks', target: 2 });
    for (const w of defence.reverse()) order.unshift(w);
  }

  if (obj) {
    // Walls are counted as standing, not as placed: the horde breaks them, and a
    // wall that fell is a wall the town has to raise again.
    if (obj.type === 'walls' || obj.type === 'hold') {
      const want = obj.type === 'walls' ? obj.value : 10;
      if (builtOf(sim, 'wall') < want) {
        add('wall', count('wall') + (want - builtOf(sim, 'wall')));
        order.unshift(order.pop());
      }
    }
    // a population objective is already carried by capTarget, which counts the
    // houses a town needs; adding a housing zone here counted zones, not houses,
    // and never stopped
    if (obj.type === 'stock') {
      // enough farms to fill the store faster than the town eats it, and enough
      // warehouses that the store is bigger than the number asked for
      const need = Math.max(1, Math.ceil((eat * 1.6 + 0.2) / 0.9));
      add('farm', need);
      add('storage', 3);
    }
    if (obj.type === 'kills') {
      add('tower', Math.max(4, count('tower')));
      add('archery', Math.max(2, count('archery')));
    }
    if (obj.type === 'hold') {
      add('tower', Math.max(4, count('tower')));
      add('archery', Math.max(2, count('archery')));
    }
    if (obj.type === 'hero') add('tower', Math.max(3, count('tower')));
  }
  return order;
}

// A camp has to stand on the ground it works, so the bot scores candidate plots
// by how much of the right resource is in reach and takes the best of them.
const WORKS = { lumber: 'tree', quarry: 'rock', ironmine: 'rock', goldmine: 'gold' };

function findSpot(sim, type) {
  const t = sim.townCentre;
  const [w, h] = simMod.zoneDims(type, 0);
  const ox = t.cx + t.w / 2;
  const oz = t.cz + t.h / 2;
  const kind = WORKS[type];
  let best = null;
  let bestScore = -1;
  const free = [];
  for (let r = 5; r <= 30; r += 1.5) {
    for (let a = 0; a < 28; a++) {
      const ang = (a / 28) * Math.PI * 2 + r;
      const cx = Math.round(ox + Math.cos(ang) * r) - Math.floor(w / 2);
      const cz = Math.round(oz + Math.sin(ang) * r) - Math.floor(h / 2);
      if (!simMod.canPlace(type, cx, cz, 0)) continue;
      if (!kind) return { cx, cz };
      free.push({ cx, cz });
    }
  }
  if (!kind) return null;
  for (const spot of free.slice(0, 60)) {
    const p = simMod.cellCentre(spot.cx + w / 2 - 0.5, spot.cz + h / 2 - 0.5);
    const score = world.nodesNear(p.x, p.z, 14, kind).length;
    if (score > bestScore) { bestScore = score; best = spot; }
  }
  return best;
}

// A player saving for the next age stops spending wood on anything that can
// wait. The reserve is what makes the age reachable at all: income is a
// trickle, and a town that keeps building never banks it.
function ageReserve(sim, mission) {
  const obj = mission && mission.objective;
  // only a mission whose objective is the age itself is worth starving the
  // town for; everywhere else the age is a bonus and the objective comes first
  const saving = obj ? obj.type === 'age' : true;
  if (!saving) return null;
  if (obj && obj.type === 'age' && sim.age >= obj.value) return null;
  // Nothing is banked before the town can hold a night: the age is not worth
  // saving for with an empty wall.
  if (countOf(sim, 'barracks') < 1 || builtOf(sim, 'tower') < 2
    || countOf(sim, 'archery') < 1) return null;
  const plan = sim.age >= 2 ? AGE3 : AGE2;
  if (!sim.townCentre || sim.townCentre.tier < plan.centreTier) return null;
  return { wood: plan.wood, stone: plan.stone, gold: plan.gold };
}

// A reserve may hold back the optional, never the load-bearing: a town that
// stops feeding or housing itself has saved for an age it will not reach.
const ESSENTIAL = new Set(['lumber', 'farm']);

const blocked = new Map();   // why the last attempt at a type did not happen

function build(sim, type, reserve) {
  if (!simMod.zoneUnlocked(type)) { blocked.set(type, 'locked'); return false; }
  const price = simMod.buildPrice(type);
  if (!price.affordable) { blocked.set(type, `no ${price.missing}`); return false; }
  if (reserve && !ESSENTIAL.has(type)) {
    for (const [res, amt] of Object.entries(price.cost)) {
      const left = (sim.resources[res] || 0) - amt;
      if (left < (reserve[res] || 0)) { blocked.set(type, `reserved ${res}`); return false; }
    }
  }
  const spot = findSpot(sim, type);
  if (!spot) { blocked.set(type, 'no ground'); return false; }
  const ok = !!simMod.placeAtCell(type, spot.cx, spot.cz, 0);
  blocked.set(type, ok ? 'built' : 'refused');
  return ok;
}

// A dawn can ask a question instead of offering a card. The bot answers it the
// way a careful player would: pay when the town can afford it, take people when
// there is food for them.
function answerEvent(sim) {
  const event = eventDef();
  if (!event) { sim.awaitingEvent = false; sim.running = true; return; }
  const rich = ['wood', 'stone', 'gold'].reduce((a, r) => Math.max(a, sim.resources[r] || 0), 0);
  const choice = (() => {
    if (event.id === 'caravan') return (sim.resources.food || 0) >= 120 ? 'take' : 'turn';
    if (event.id === 'tribute') return builtOf(sim, 'tower') >= 3 || rich < 300 ? 'refuse' : 'pay';
    if (event.id === 'market') {
      if ((sim.resources.wood || 0) > 400) return 'sellWood';
      if ((sim.resources.gold || 0) > 200 && (sim.resources.stone || 0) < 200) return 'buyStone';
      return 'pass';
    }
    if (event.id === 'sickness') return (sim.resources.food || 0) >= 200 ? 'tend' : 'isolate';
    if (event.id === 'wanderer') return (sim.resources.gold || 0) >= 220 ? 'hire' : 'feed';
    if (event.id === 'scrap') return 'dig';
    if (event.id === 'trader') {
      if ((sim.resources.wood || 0) >= 400 && (sim.resources.stone || 0) < 200) return 'buy';
      if ((sim.resources.iron || 0) >= 120) return 'sell';
      return 'pass';
    }
    return event.options[0].id;
  })();
  resolveEvent(choice);
}

// The scripted player's whole turn: one draft pick, one age advance, one build.
// A player does not sign the charter with an empty wall: the age is bought only
// once the town can still hold a night afterwards.
function readyForAge(sim, mission) {
  const act = mission ? actFor(mission.id).id : 1;
  const towers = builtOf(sim, 'tower');
  return towers >= Math.min(3, 1 + act) && countOf(sim, 'barracks') >= 1;
}

function decide(sim, mission) {
  if (sim.awaitingEvent) { answerEvent(sim); return; }
  if (sim.awaitingDraft) { takeBestCard(sim); return; }
  if (simMod.canAdvanceAge() && readyForAge(sim, mission)) { simMod.advanceAge(); return; }
  const reserve = ageReserve(sim, mission);
  for (const w of wants(sim, mission)) {
    if (countOf(sim, w.type) >= w.target) continue;
    if (build(sim, w.type, reserve)) return;
  }
}

// The hero walks at the nearest knot of enemies by night, and stands in the
// middle of town by day, which is what a player watching the walls would do.
function driveHero(sim) {
  const hero = heroMod.hero;
  if (!hero.cls || !hero.alive) return;
  // by day the hero goes out to the nearest nest, which is the whole point of
  // lairs: clear them or carry them into the night
  if (sim.phase !== 'night' || !sim.enemies.length) {
    const lair = (sim.lairs || []).find((l) => l.alive);
    if (lair && sim.phase === 'day') heroMod.moveHeroTo({ x: lair.x, z: lair.z });
    return;
  }
  let best = null;
  let bestD = Infinity;
  for (const e of sim.enemies) {
    const d = Math.hypot(e.x - hero.x, e.z - hero.z);
    if (d < bestD) { bestD = d; best = e; }
  }
  if (!best) return;
  if (bestD > 3) heroMod.moveHeroTo({ x: best.x, z: best.z });
  // abilities on cooldown, cast at whatever is in reach
  if (bestD < 7) {
    heroMod.castAbility(1, sim.enemies, sim.soldiers);
    heroMod.castAbility(0, sim.enemies, sim.soldiers);
  }
}

// ---------------------------------------------------------------- one run

function play(mission, opts) {
  headlessWorld();
  scatterNodes(mission ? 7000 + mission.id * 31 : 4242);
  const biome = MAP.biomes[mission ? mission.biome : 'temperate'] || MAP.biomes.temperate;
  const seed = mission ? 7000 + mission.id * 31 : 4242;
  simMod.initSim({ biome, seed, mission, difficulty: opts.difficulty });
  simMod.setChargeBuilds(opts.charge);
  heroMod.initHero(opts.hero, { x: 0, z: 0 });

  const sim = simMod.sim;
  blocked.clear();
  const trace = [];
  let t = 0;
  let steps = 0;
  let lastDay = sim.dayNumber;
  let events = 0;
  while (!sim.gameOver && !sim.missionComplete && t < MAX_SECONDS) {
    if (sim.dayNumber !== lastDay) {
      lastDay = sim.dayNumber;
      trace.push({
        day: sim.dayNumber, pop: Math.round(sim.population), cap: sim.capacity || 0,
        wood: Math.round(sim.resources.wood), stone: Math.round(sim.resources.stone),
        food: Math.round(sim.resources.food), foodCap: Math.round(sim.storage.food || 0),
        gold: Math.round(sim.resources.gold), age: sim.age,
        centre: sim.townCentre ? sim.townCentre.tier : 0,
        research: sim.research.join(','),
      });
    }
    if (sim.awaitingEvent) events += 1;
    decide(sim, mission);
    driveHero(sim);
    simMod.updateSim(DT);
    t += DT;
    steps += 1;
    // a draft that arrives while the loop is mid-step still needs answering
    if (sim.awaitingDraft && !sim.cards.length) { sim.awaitingDraft = false; sim.running = true; }
  }

  const outcome = sim.missionComplete ? 'win'
    : sim.missionFailed ? 'out-of-nights'
    : sim.gameOver ? 'centre-fallen'
    : t >= MAX_SECONDS ? 'timeout'
    : 'stopped';

  return {
    id: mission ? mission.id : 'free',
    name: mission ? mission.name : 'Free play',
    objective: mission
      ? `${mission.objective.type}${mission.objective.value
        ? ` ${mission.objective.type === 'kills' ? killTarget(mission.objective, opts.difficulty) : mission.objective.value}`
        : ''}`
      : 'endless',
    nights: mission ? mission.nights : null,
    outcome,
    day: sim.dayNumber,
    nights: sim.nightsSurvived ?? sim.waveNumber,
    pop: Math.round(sim.population),
    kills: sim.kills || 0,
    age: sim.age,
    heroLevel: sim.heroLevel || 1,
    events,
    research: sim.research.length,
    zones: sim.zones.length,
    centreHp: sim.townCentre ? Math.round(sim.townCentre.hp) : 0,
    centreMax: sim.townCentre ? Math.round(sim.townCentre.maxHp) : 0,
    seconds: Math.round(t),
    steps,
    trace,
    counts: sim.buildings.reduce((a, b) => { a[b.type] = (a[b.type] || 0) + 1; return a; }, {}),
    blocked: Object.fromEntries(blocked),
    soldiers: sim.soldiers.length,
    defence: sim.buildings.filter((b) => b.built && ['tower', 'wall', 'barracks', 'archery'].includes(b.type)).length,
    lastMessages: sim.messages.map((m) => m.text),
  };
}

// ---------------------------------------------------------------- main

const only = args.has('mission') ? Number(args.get('mission')) : null;
const diff = args.has('diff') && DIFFICULTY[args.get('diff')] ? args.get('diff') : 'normal';
const hero = ['warden', 'bastion', 'ember'].includes(args.get('hero')) ? args.get('hero') : 'bastion';
const charge = !args.has('free');
const asJson = args.has('json');

const runs = MISSIONS.filter((m) => only === null || m.id === only)
  .map((m) => play(m, { difficulty: diff, hero, charge }));

if (args.has('why')) {
  for (const r of runs) {
    console.log(`\n${r.id}. ${r.name} — ${r.outcome}`);
    console.log(`  built: ${Object.entries(r.counts).map(([k, v]) => `${k} ${v}`).join(', ')}`);
    console.log(`  last attempt: ${Object.entries(r.blocked).map(([k, v]) => `${k}: ${v}`).join(', ')}`);
    console.log(`  standing: ${r.defence} defensive works, ${r.soldiers} soldiers`);
  }
  console.log('');
}

if (args.has('trace')) {
  for (const r of runs) {
    console.log(`\n${r.id}. ${r.name} — ${r.outcome}`);
    for (const d of r.trace) {
      console.log(`  day ${String(d.day).padStart(2)}  pop ${String(d.pop).padStart(3)}/${String(d.cap).padEnd(3)}  wood ${String(d.wood).padStart(4)}  stone ${String(d.stone).padStart(4)}  food ${String(d.food).padStart(4)}/${String(d.foodCap).padEnd(4)}  gold ${String(d.gold).padStart(4)}  age ${d.age}  centre t${d.centre}  ${d.research}`);
    }
  }
  console.log('');
}

if (asJson) {
  console.log(JSON.stringify({ difficulty: diff, hero, charge, runs }, null, 2));
} else {
  const pad = (v, n) => String(v).padEnd(n);
  const num = (v, n) => String(v).padStart(n);
  const row = (r) => [
    pad(`${r.id}. ${r.name}`.slice(0, 26), 27),
    pad(r.objective, 15),
    num(r.nights, 6),
    num(r.day, 5),
    num(r.pop, 5),
    num(r.kills, 6),
    num(r.age, 4),
    num(r.heroLevel, 4),
    num(`${r.centreHp}/${r.centreMax}`, 10),
    num(r.events, 3),
    r.outcome,
  ].join(' ');
  console.log(`\nVeldra campaign playthrough · ${DIFFICULTY[diff].name} · hero ${hero} · ${charge ? 'builds paid for' : 'builds free'}\n`);
  console.log(`  ${pad('mission', 27)} ${pad('objective', 15)} ${num('night', 6)} ${num('day', 5)} ${num('pop', 5)} ${num('kills', 6)} ${num('age', 4)} ${num('lv', 4)} ${num('centre', 10)} ${num('ev', 3)}  outcome`);
  for (const r of runs) console.log(`  ${row(r)}`);
  const wins = runs.filter((r) => r.outcome === 'win').length;
  console.log(`\n  ${wins} of ${runs.length} won\n`);
}

process.exitCode = runs.every((r) => r.outcome === 'win') ? 0 : 1;
