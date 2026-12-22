// Veldra — short-lived visual effects: ability rings, hit bursts.

import * as THREE from 'three';
import { state, terrainHeight } from './world.js';

const live = [];
const ringGeo = new THREE.RingGeometry(0.55, 0.75, 24);
const burstGeo = new THREE.SphereGeometry(0.35, 8, 6);
// A bolt is one thin cylinder reused for every arrow and tower shot, so a
// hundred shots a night cost one geometry and no textures.
const boltGeo = new THREE.CylinderGeometry(0.055, 0.02, 1, 5);
const UP = new THREE.Vector3(0, 1, 0);
const AIM = new THREE.Vector3();
const Q = new THREE.Quaternion();

// A flat sprite on the ground, drawn from the effect textures when they are
// loaded and from the plain ring when they are not. `additive` is what makes a
// ring read as light rather than as paint.
const planeGeo = new THREE.PlaneGeometry(1, 1);

function sprite(name, x, z, size, colour, life, opts = {}) {
  const tex = state.fxTex ? state.fxTex.get(name) : null;
  if (!tex) return null;
  const mat = new THREE.MeshBasicMaterial({
    map: tex, color: colour, transparent: true, opacity: opts.opacity ?? 0.9,
    depthWrite: false, side: THREE.DoubleSide,
    blending: opts.additive === false ? THREE.NormalBlending : THREE.AdditiveBlending,
  });
  const mesh = new THREE.Mesh(planeGeo, mat);
  mesh.position.set(x, terrainHeight(x, z) + (opts.lift ?? 0.22), z);
  if (opts.upright) mesh.rotation.y = opts.facing || 0;
  else mesh.rotation.x = -Math.PI / 2;
  mesh.scale.setScalar(size);
  state.scene.add(mesh);
  live.push({
    mesh, mat, t: 0, life, radius: size, sprite: true,
    grow: opts.grow ?? 1.4, lift: opts.rise ?? 0, base: mat.opacity,
  });
  return mesh;
}

export function spawnRing(x, z, radius = 4, colour = 0xd89a4e, life = 0.45, name = 'ring_soft') {
  if (sprite(name, x, z, radius * 1.6, colour, life, { grow: 1.5 })) return;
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

export function spawnBurst(x, z, colour = 0xd4645a, name = 'impact_star') {
  // A billboard star where the hit lands, upright so it faces the camera plane.
  if (sprite(name, x, z, 2.6, colour, 0.32, { upright: true, lift: 1.0, grow: 1.9 })) return;
  const mat = new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity: 0.9, depthWrite: false });
  const mesh = new THREE.Mesh(burstGeo, mat);
  mesh.position.set(x, terrainHeight(x, z) + 0.9, z);
  state.scene.add(mesh);
  live.push({ mesh, mat, t: 0, life: 0.3, radius: 0.35, burst: true });
}

// An arrow in flight: a short tracer that crosses from the shooter to the
// target in a fixed time and fades out on arrival. Purely visual; the damage
// was already applied by the shooter.
export function spawnBolt(fromX, fromZ, toX, toZ, colour = 0xe0cf9a, life = 0.22) {
  const mat = new THREE.MeshBasicMaterial({
    color: colour, transparent: true, opacity: 0.95, depthWrite: false,
  });
  const mesh = new THREE.Mesh(boltGeo, mat);
  const y0 = terrainHeight(fromX, fromZ) + 1.35;
  const y1 = terrainHeight(toX, toZ) + 1.05;
  const dist = Math.hypot(toX - fromX, toZ - fromZ) || 1;
  AIM.set(toX - fromX, y1 - y0, toZ - fromZ).normalize();
  Q.setFromUnitVectors(UP, AIM);
  mesh.quaternion.copy(Q);
  const len = Math.min(2.2, dist);
  mesh.scale.set(1, len, 1);
  mesh.position.set(fromX, y0, fromZ);
  state.scene.add(mesh);
  live.push({ mesh, mat, t: 0, life, bolt: true, fromX, fromZ, y0, toX, toZ, y1, len, dist });
}

export function stepFx(dt) {
  for (let i = live.length - 1; i >= 0; i--) {
    const f = live[i];
    f.t += dt;
    const k = f.t / f.life;
    if (k >= 1) {
      state.scene.remove(f.mesh);
      f.mat.dispose();
      live.splice(i, 1);
      continue;
    }
    if (f.sprite) {
      f.mesh.scale.setScalar(f.radius * (1 + k * (f.grow - 1)));
      if (f.lift) f.mesh.position.y += dt * f.lift;
      f.mat.opacity = f.base * (1 - k);
      continue;
    }
    if (f.bolt) {
      // The head crosses the whole distance; the tail trails a fixed length
      // behind it, so the mesh is centred on the midpoint of that run.
      const head = Math.min(f.dist, k * (f.dist + f.len));
      const tail = Math.max(0, head - f.len);
      const mid = (head + tail) * 0.5;
      const u = mid / f.dist;
      f.mesh.position.set(
        f.fromX + (f.toX - f.fromX) * u,
        f.y0 + (f.y1 - f.y0) * u,
        f.fromZ + (f.toZ - f.fromZ) * u,
      );
      f.mesh.scale.set(1, Math.max(0.05, head - tail), 1);
      f.mat.opacity = 0.95 * (1 - k * 0.4);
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
