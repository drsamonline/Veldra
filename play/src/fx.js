// Veldra — short-lived visual effects: ability rings, hit bursts.

import * as THREE from 'three';
import { state, terrainHeight } from './world.js';

const live = [];
const ringGeo = new THREE.RingGeometry(0.55, 0.75, 24);

export function spawnRing(x, z, radius = 4, colour = 0xd89a4e, life = 0.45) {
  const mat = new THREE.MeshBasicMaterial({
    color: colour, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false,
  });
  const mesh = new THREE.Mesh(ringGeo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, terrainHeight(x, z) + 0.18, z);
  mesh.scale.setScalar(0.6);
  state.scene.add(mesh);
  live.push({ mesh, mat, t: 0, life, radius });
}

export function spawnBurst(x, z, colour = 0xd4645a) {
  const mat = new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity: 0.9, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), mat);
  mesh.position.set(x, terrainHeight(x, z) + 0.9, z);
  state.scene.add(mesh);
  live.push({ mesh, mat, t: 0, life: 0.3, radius: 0.35, burst: true });
}

export function stepFx(dt) {
  for (let i = live.length - 1; i >= 0; i--) {
    const f = live[i];
    f.t += dt;
    const k = f.t / f.life;
    if (k >= 1) {
      state.scene.remove(f.mesh);
      if (f.burst) f.mesh.geometry.dispose();
      f.mat.dispose();
      live.splice(i, 1);
      continue;
    }
    if (f.burst) {
      f.mesh.position.y += dt * 1.4;
      f.mesh.scale.setScalar(1 + k * 1.6);
    } else {
      f.mesh.scale.setScalar(0.6 + k * f.radius * 1.6);
    }
    f.mat.opacity = 0.85 * (1 - k);
  }
}

export function clearFx() {
  for (const f of live) {
    state.scene.remove(f.mesh);
    if (f.burst) f.mesh.geometry.dispose();
    f.mat.dispose();
  }
  live.length = 0;
}
