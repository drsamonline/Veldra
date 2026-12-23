// Veldra — townsfolk. Villagers walk the town by day and shelter by night.

import * as THREE from 'three';
import { state, model, terrainHeight, fitCharacter, worldToCell, makeRng } from './world.js';
import { makeAnimator, clipRate } from './anim.js';

const MAX_VILLAGERS = 34;
const ANIM_RADIUS = 42;   // inside this a villager animates every step
const ANIM_EVERY = 2;     // mixers advance every second step, with the time owed
let animTick = 0;
const WALK = 1.7;

export const people = {
  villagers: [],
  ready: false,
};

// Every choice a villager makes draws from this stream, so a seed reproduces
// the same crowd. It is reseeded whenever the simulation starts, which is what
// makes `?seed=` a promise rather than a suggestion.
let rng = Math.random;

export function seedPeople(seed) {
  rng = makeRng(((seed >>> 0) ^ 0x5f356495) >>> 0);
  for (const v of people.villagers) {
    v.wait = rng() * 2;
    v.speed = (v.child ? WALK * 1.5 : WALK) * (0.85 + rng() * 0.3);
    v.bob = rng() * 6.28;
    v.x = 0; v.z = 0; v.tx = 0; v.tz = 0;
    v.visible = false; v.sheltered = false; v.job = null; v.jobAt = null; v.workFor = 0;
    if (v.mesh) v.mesh.visible = false;
  }
}

// A small palette so a crowd reads as people rather than copies. The head keeps
// its own material, so faces stay natural while the clothing varies.
const CLOTH = [0xd8cfc0, 0xc9b79a, 0xa8b59a, 0xb9a68c, 0xcfc2ae, 0x9fa8b5, 0xc4a98f, 0xb0b8a0];
// Hair is built from the skull in world.js, so the only variation available is
// its colour. Six tones cover the crowd without a texture.
const HAIR = [0x3a2a1e, 0x241a12, 0x5a3a22, 0x7a5230, 0x2e1f18, 0x6b6b63];

function makeVillager(i) {
  const name = i % 2 === 0 ? 'Male_Peasant' : 'Female_Peasant';
  const m = model(name);
  if (!m) return null;
  const child = i % 4 === 3;
  const lift = fitCharacter(m, child ? 1.25 : 2.1);
  const cloth = CLOTH[i % CLOTH.length];
  const hair = HAIR[i % HAIR.length];
  m.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true;
    o.receiveShadow = true;
    if (o.name === 'GraftedHead') return;      // the face keeps its own materials
    if (o.name === 'HairCap') {
      o.material = o.material.clone();
      o.material.color.setHex(hair);
      o.material.metalness = 0;
      o.material.roughness = 0.9;
      o.material.needsUpdate = true;
      return;
    }
    if (o.material) {
      o.material = o.material.clone();
      // The outfit textures are correct; keep them and tint lightly for variety.
      o.material.color.setHex(cloth);
      o.material.metalness = 0;
      o.material.roughness = 0.9;
      if (o.material.emissive) o.material.emissive.setHex(0x000000);
      o.material.needsUpdate = true;
    }
  });
  m.visible = false;
  state.scene.add(m);
  return m;
}

export function initPeople() {
  if (people.ready) return;
  for (let i = 0; i < MAX_VILLAGERS; i++) {
    const mesh = makeVillager(i);
    if (!mesh) continue;
    const child = i % 4 === 3;
    people.villagers.push({
      mesh, anim: makeAnimator(mesh), x: 0, z: 0, tx: 0, tz: 0, wait: rng() * 2,
      // children run; adults walk to their work
      speed: (child ? WALK * 1.5 : WALK) * (0.85 + rng() * 0.3),
      bob: rng() * 6.28, visible: false, child, job: null, workFor: 0,
    });
  }
  people.ready = true;
}

// Where a villager stands to do the job. A worker stands at the edge of the
// building, not inside it, and faces the work.
const JOB_BUILDINGS = ['lumber', 'quarry', 'mine', 'farm', 'goldmine', 'storage', 'market', 'barracks', 'archery'];

function jobSpot(b) {
  const bx = -72 + (b.cx + b.w / 2) * 2;
  const bz = -72 + (b.cz + b.h / 2) * 2;
  const r = Math.max(b.w, b.h) * 1 + 1.2;
  const a = rng() * Math.PI * 2;
  return { x: bx + Math.cos(a) * r, z: bz + Math.sin(a) * r };
}

export function pickTarget(v, sim, night) {
  const t = sim.townCentre;
  const cx = -72 + (t.cx + t.w / 2) * 2;
  const cz = -72 + (t.cz + t.h / 2) * 2;

  if (night) {
    // shelter beside the nearest house, or at the centre if there is none
    let best = null, bestD = Infinity;
    for (const b of sim.buildings) {
      if (!b.built || b.type !== 'house') continue;
      const bx = -72 + (b.cx + b.w / 2) * 2;
      const bz = -72 + (b.cz + b.h / 2) * 2;
      const d = Math.hypot(bx - v.x, bz - v.z);
      if (d < bestD) { bestD = d; best = { x: bx, z: bz }; }
    }
    const target = best || { x: cx, z: cz };
    v.tx = target.x + (rng() - 0.5) * 3;
    v.tz = target.z + (rng() - 0.5) * 3;
    return;
  }

  // Children play near the centre and never take a job.
  if (v.child) {
    v.job = null;
    v.jobAt = null;
    const a = rng() * Math.PI * 2;
    const r = 3 + rng() * 9;
    v.tx = cx + Math.cos(a) * r;
    v.tz = cz + Math.sin(a) * r;
    return;
  }

  // Adults work at whatever the town has built. A barracks draws recruits:
  // the garrison is raised by people walking in and training, not by magic.
  const military = sim.buildings.filter((b) => b.built && (b.type === 'barracks' || b.type === 'archery'));
  const underStrength = sim.soldiers.filter((s) => !s.dead).length < (sim.soldierCap || 0);
  if (military.length && underStrength && rng() < 0.35) {
    const b = military[Math.floor(rng() * military.length)];
    v.job = 'train';
    v.jobAt = b;
    const spot = jobSpot(b);
    v.tx = spot.x;
    v.tz = spot.z;
    v.workFor = 4 + rng() * 4;
    return;
  }
  const workplaces = sim.buildings.filter((b) => b.built && JOB_BUILDINGS.includes(b.type));
  if (workplaces.length) {
    const b = workplaces[Math.floor(rng() * workplaces.length)];
    v.job = b.type;
    v.jobAt = b;      // the building this villager actually stands at
    const spot = jobSpot(b);
    v.tx = spot.x;
    v.tz = spot.z;
    v.workFor = 3 + rng() * 5;
    return;
  }

  // Nothing built to work at: wander, which is the only option left.
  v.job = null;
  v.jobAt = null;
  const a = rng() * Math.PI * 2;
  const r = 4 + rng() * 16;
  v.tx = cx + Math.cos(a) * r;
  v.tz = cz + Math.sin(a) * r;
}

export function stepPeople(dt, sim) {
  if (!people.ready) return;
  animTick += 1;
  const animDt = dt * ANIM_EVERY;
  const animate = animTick % ANIM_EVERY === 0;
  const night = sim.phase === 'night' || sim.phase === 'dusk';
  const wanted = Math.max(0, Math.min(MAX_VILLAGERS, Math.round(sim.population * 0.75)));

  for (let i = 0; i < people.villagers.length; i++) {
    const v = people.villagers[i];
    const active = i < wanted;

    if (!active) {
      if (v.mesh.visible) v.mesh.visible = false;
      continue;
    }

    if (!v.visible) {
      // appear at the settlement the first time
      const t = sim.townCentre;
      v.x = -72 + (t.cx + t.w / 2) * 2 + (rng() - 0.5) * 6;
      v.z = -72 + (t.cz + t.h / 2) * 2 + (rng() - 0.5) * 6;
      v.visible = true;
      v.mesh.visible = true;
      pickTarget(v, sim, night);
    }

    // Inside a house for the night: nothing to draw, nothing to hit.
    if (v.sheltered) {
      if (night) {
        if (v.mesh.visible) v.mesh.visible = false;
        continue;
      }
      v.sheltered = false;
      v.mesh.visible = true;
      v.x = v.shelterX;
      v.z = v.shelterZ;
      pickTarget(v, sim, night);
    }

    const dx = v.tx - v.x, dz = v.tz - v.z;
    const dist = Math.hypot(dx, dz);

    if (v.wait > 0) {
      v.wait -= dt;
    } else if (dist > 0.6) {
      const step = Math.min(dist, v.speed * dt);
      const nx = v.x + (dx / dist) * step;
      const nz = v.z + (dz / dist) * step;
      const here = worldToCell(v.x, v.z);
      const there = worldToCell(nx, nz);
      const inGrid = (c) => c.cx >= 0 && c.cz >= 0 && c.cx < 72 && c.cz < 72;
      const stuck = inGrid(here) && sim.blocked[here.cz * 72 + here.cx];
      if (!stuck && inGrid(there) && sim.blocked[there.cz * 72 + there.cx]) {
        // about to walk into a building: choose somewhere else
        v.wait = 0.3 + rng() * 0.8;
        pickTarget(v, sim, night);
        continue;
      }
      v.x = nx;
      v.z = nz;
      v.mesh.rotation.y = Math.atan2(dx, dz);
      v.bob += dt * 9;
    } else if (night) {
      // reached the door: go inside until dawn
      v.sheltered = true;
      v.shelterX = v.x;
      v.shelterZ = v.z;
      v.mesh.visible = false;
      continue;
    } else {
      if (!v.child && v.job) {
        // arrived at the workplace: stand and work the shift
        v.wait = v.workFor || 4;
      } else {
        v.wait = v.child ? 0.4 + rng() * 0.8 : 0.6 + rng() * 2.4;
      }
      pickTarget(v, sim, night);
    }

    // Skinning is the whole cost of the crowd. A villager near the camera
    // animates every step so the walk reads as motion; one far away holds a pose.
    if (v.anim) {
      const cam = state.cameraTarget;
      const distCam = cam ? Math.hypot(v.x - cam.x, v.z - cam.z) : 0;
      const near = distCam < ANIM_RADIUS;
      const moving = v.wait <= 0 && dist > 0.6;
      // standing at a workplace is a job, not idling
      const working = !v.child && v.job && !moving;
      const clip = working ? 'Interact' : moving ? 'Jog_Fwd_Loop' : 'Idle_Loop';
      if (near || animate) {
        v.anim.play(clip, 0.18, clipRate(v.speed, clip));
        v.anim.update(near ? dt : animDt);
      }
    }
    v.mesh.position.set(v.x, terrainHeight(v.x, v.z) + (v.lift || 0), v.z);
    v.mesh.rotation.z = 0;
  }
}

