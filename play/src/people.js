// Veldra — townsfolk. Villagers walk the town by day and shelter by night.

import * as THREE from 'three';
import { state, model, terrainHeight, fitCharacter } from './world.js';
import { sim, worldToCell } from './sim.js';
import { makeAnimator } from './anim.js';

const MAX_VILLAGERS = 34;
const WALK = 1.7;

export const people = {
  villagers: [],
  ready: false,
};

function makeVillager(i) {
  const name = i % 2 === 0 ? 'Male_Peasant' : 'Female_Peasant';
  const m = model(name);
  if (!m) return null;
  fitCharacter(m, 2.1);
  m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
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
    } else {
      v.wait = night ? 2 + Math.random() * 3 : 0.6 + Math.random() * 2.4;
      pickTarget(v, sim, night);
    }

    if (v.anim) {
      const moving = v.wait <= 0 && dist > 0.6;
      v.anim.play(moving ? 'Jog_Fwd_Loop' : 'Idle_Loop', 0.18, Math.min(1.6, Math.max(0.6, v.speed / 1.7)));
      v.anim.update(dt);
    }
    v.mesh.position.set(v.x, terrainHeight(v.x, v.z), v.z);
    v.mesh.rotation.z = 0;
  }
}

export function resetPeople() {
  for (const v of people.villagers) {
    if (v.mesh) state.scene.remove(v.mesh);
  }
  people.villagers = [];
  people.ready = false;
}
