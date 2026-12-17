// Veldra — townsfolk. Villagers walk the town by day and shelter by night.

import * as THREE from 'three';
import { state, model, terrainHeight, fitCharacter, worldToCell } from './world.js';
import { makeAnimator } from './anim.js';

const MAX_VILLAGERS = 34;
const ANIM_RADIUS = 42;   // inside this a villager animates every step
const ANIM_EVERY = 2;     // mixers advance every second step, with the time owed
let animTick = 0;
const WALK = 1.7;

export const people = {
  villagers: [],
  ready: false,
};

// A small palette so a crowd reads as people rather than copies. The head keeps
// its own material, so faces stay natural while the clothing varies.
const CLOTH = [0xd8cfc0, 0xc9b79a, 0xa8b59a, 0xb9a68c, 0xcfc2ae, 0x9fa8b5, 0xc4a98f, 0xb0b8a0];

function makeVillager(i) {
  const name = i % 2 === 0 ? 'Male_Peasant' : 'Female_Peasant';
  const m = model(name);
  if (!m) return null;
  fitCharacter(m, 2.1);
  const cloth = CLOTH[i % CLOTH.length];
  m.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true;
    o.receiveShadow = true;
    if (o.name !== 'GraftedHead' && o.material) {
      o.material = o.material.clone();
      o.material.color.setHex(cloth);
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
    people.villagers.push({
      mesh, anim: makeAnimator(mesh), x: 0, z: 0, tx: 0, tz: 0, wait: Math.random() * 2,
      speed: WALK * (0.8 + Math.random() * 0.5), bob: Math.random() * 6.28,
      visible: false,
    });
  }
  people.ready = true;
}

function pickTarget(v, sim, night) {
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
    v.tx = target.x + (Math.random() - 0.5) * 3;
    v.tz = target.z + (Math.random() - 0.5) * 3;
    return;
  }

  const a = Math.random() * Math.PI * 2;
  const r = 4 + Math.random() * 16;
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
      v.x = -72 + (t.cx + t.w / 2) * 2 + (Math.random() - 0.5) * 6;
      v.z = -72 + (t.cz + t.h / 2) * 2 + (Math.random() - 0.5) * 6;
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
        v.wait = 0.3 + Math.random() * 0.8;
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
      v.wait = 0.6 + Math.random() * 2.4;
      pickTarget(v, sim, night);
    }

    // Skinning is the whole cost of the crowd. A villager near the camera
    // animates every step so the walk reads as motion; one far away holds a pose.
    if (v.anim) {
      const cam = state.cameraTarget;
      const distCam = cam ? Math.hypot(v.x - cam.x, v.z - cam.z) : 0;
      const near = distCam < ANIM_RADIUS;
      const moving = v.wait <= 0 && dist > 0.6;
      if (near || animate) {
        v.anim.play(moving ? 'Jog_Fwd_Loop' : 'Idle_Loop', 0.18, Math.min(1.6, Math.max(0.6, v.speed / 1.7)));
        v.anim.update(near ? dt : animDt);
      }
    }
    v.mesh.position.set(v.x, terrainHeight(v.x, v.z), v.z);
    v.mesh.rotation.z = 0;
  }
}

