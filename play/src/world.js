// Veldra — rendering, world generation, camera, audio.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { GRID, NODE_DENSITY, MAP } from './config.js';

export const state = {
  scene: null, camera: null, renderer: null, sun: null, hemi: null,
  clock: new THREE.Clock(),
  models: new Map(),
  cameraTarget: new THREE.Vector3(0, 0, 0),
  cameraDistance: 70,
  cameraYaw: 0,
  raycaster: new THREE.Raycaster(),
  pointer: new THREE.Vector2(),
  groundPlane: null,
};

const MODEL_NAMES = [
  'TownCenter_FirstAge_Level1', 'TownCenter_FirstAge_Level2', 'TownCenter_FirstAge_Level3',
  'Houses_FirstAge_1_Level1', 'Houses_FirstAge_1_Level2', 'Houses_FirstAge_1_Level3',
  'Farm_FirstAge_Level1', 'Farm_FirstAge_Level2', 'Farm_FirstAge_Level3',
  'Storage_FirstAge_Level1', 'Storage_FirstAge_Level2',
  'Barracks_FirstAge_Level1', 'Barracks_FirstAge_Level2', 'Barracks_FirstAge_Level3',
  'Archery_FirstAge_Level1', 'Market_FirstAge_Level1',
  'Wall_FirstAge', 'WatchTower_FirstAge_Level1', 'WatchTower_FirstAge_Level2',
  'Resource_Tree1', 'Resource_Rock_1', 'Resource_Gold_1', 'Mine', 'Enemy_Small', 'Wolf',
];

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export async function initWorld(canvas, opts = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8fb3d9);
  scene.fog = new THREE.Fog(0x8fb3d9, 130, 330);

  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.5, 700);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const hemi = new THREE.HemisphereLight(0xbfd4e8, 0x4a4230, 0.75);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff0d0, 1.5);
  sun.position.set(40, 70, 25);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const d = GRID.half + 10;
  sun.shadow.camera.left = -d; sun.shadow.camera.right = d;
  sun.shadow.camera.top = d; sun.shadow.camera.bottom = -d;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 240;
  sun.shadow.bias = -0.0006;
  scene.add(sun);
  scene.add(sun.target);

  state.scene = scene; state.camera = camera; state.renderer = renderer;
  state.sun = sun; state.hemi = hemi;

  state.biome = opts.biome || MAP.biomes.temperate;
  state.seed = opts.seed || 1;
  buildTerrain(scene, state.biome);
  buildGrid(scene);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  await loadModels();
  setupCameraControls(canvas);
  updateCamera();
  return state;
}

export function terrainHeight(x, z) {
  const h = Math.sin(x * 0.06) * Math.cos(z * 0.05) * 0.7 + Math.sin(x * 0.17 + z * 0.11) * 0.28;
  return h * 0.35;
}

function buildTerrain(scene, biome) {
  const seg = 48;
  const geo = new THREE.PlaneGeometry(GRID.size + 320, GRID.size + 320, seg, seg);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colours = [];
  const [g1, g2, g3] = biome.grass;
  const c1 = new THREE.Color(g1);
  const c2 = new THREE.Color(g2);
  const c3 = new THREE.Color(g3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const h = Math.sin(x * 0.06) * Math.cos(z * 0.05) * 0.7 + Math.sin(x * 0.17 + z * 0.11) * 0.28;
    pos.setY(i, h * 0.35);
    const t = (Math.sin(x * 0.21) * Math.cos(z * 0.19) + 1) * 0.5;
    const c = c1.clone().lerp(t > 0.5 ? c2 : c3, Math.abs(t - 0.5) * 1.4);
    colours.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
  const ground = new THREE.Mesh(geo, mat);
  ground.receiveShadow = true;
  ground.name = 'ground';
  scene.add(ground);
  state.groundPlane = ground;
}

function buildGrid(scene) {
  const grid = new THREE.GridHelper(GRID.size, GRID.cells, 0x2f3a24, 0x3d4a2e);
  grid.material.opacity = 0.16;
  grid.material.transparent = true;
  grid.position.y = 0.05;
  scene.add(grid);
}

async function loadModels() {
  const loader = new GLTFLoader();
  const jobs = MODEL_NAMES.map((name) =>
    loader.loadAsync(`assets/models/${name}.gltf`).then((g) => {
      const root = g.scene;
      root.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = true;
          o.receiveShadow = true;
          if (o.material) o.material = o.material.clone();
        }
      });
      state.models.set(name, root);
    }).catch((e) => console.warn('model failed', name, e.message))
  );
  await Promise.all(jobs);
}

export function model(name) {
  const m = state.models.get(name);
  if (!m) return null;
  return m.clone(true);
}

// Place scattered resource nodes: trees, rocks, gold outcrops.
export function scatterResources(seed, biome) {
  const b = biome || MAP.biomes.temperate;
  const rnd = makeRng(seed);
  const nodes = [];
  const push = (type, modelName, count, minR, maxR, targetHeight) => {
    for (let i = 0; i < count; i++) {
      const a = rnd() * Math.PI * 2;
      const r = minR + rnd() * (maxR - minR);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (Math.abs(x) > GRID.half - 4 || Math.abs(z) > GRID.half - 4) continue;
      if (r < 14) continue; // keep the town centre clear
      const obj = model(modelName);
      if (!obj) continue;
      // normalise to a real-world height: these models are authored ~1 unit tall
      const box = new THREE.Box3().setFromObject(obj);
      const size = new THREE.Vector3();
      box.getSize(size);
      const sc = (targetHeight / Math.max(size.y, 0.001)) * (0.85 + rnd() * 0.4);
      obj.scale.setScalar(sc);
      obj.position.set(x, 0, z);
      obj.rotation.y = rnd() * Math.PI * 2;
      state.scene.add(obj);
      nodes.push({ type, x, z, obj, alive: true });
    }
  };
  push('tree', 'Resource_Tree1', b.trees, 22, GRID.half - 6, 4.6 * b.treeScale);
  push('rock', 'Resource_Rock_1', b.rocks, 24, GRID.half - 6, 1.7);
  push('gold', 'Resource_Gold_1', b.gold, 44, GRID.half - 6, 1.6);
  state.nodes = nodes;
  return nodes;
}

export function showCandidates(cells, cellCentre) {
  const group = new THREE.Group();
  for (const c of cells) {
    const p = cellCentre(c.cx, c.cz);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(3.4, 4.2, 24),
      new THREE.MeshBasicMaterial({ color: 0xd89a4e, transparent: true, opacity: 0.75, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(p.x, terrainHeight(p.x, p.z) + 0.15, p.z);
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xd89a4e, transparent: true, opacity: 0.55 })
    );
    post.position.set(p.x, terrainHeight(p.x, p.z) + 3, p.z);
    group.add(ring, post);
  }
  state.scene.add(group);
  return group;
}

// ---------------------------------------------------------------- camera

function setupCameraControls(canvas) {
  let dragging = false, lastX = 0, lastY = 0;
  const keys = new Set();

  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' && e.isPrimary) {
      dragging = true; state.dragging = true; state.panMoved = 0; lastX = e.clientX; lastY = e.clientY;
      try { canvas.setPointerCapture(e.pointerId); } catch { /* not captured */ }
      return;
    }
    if (e.button === 2 || e.button === 1 || e.shiftKey) {
      dragging = true; state.dragging = true; state.panMoved = 0; lastX = e.clientX; lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    state.panMoved = (state.panMoved || 0) + Math.hypot(dx, dy);
    const k = state.cameraDistance * 0.0016;
    const right = new THREE.Vector3(Math.cos(state.cameraYaw), 0, -Math.sin(state.cameraYaw));
    const fwd = new THREE.Vector3(Math.sin(state.cameraYaw), 0, Math.cos(state.cameraYaw));
    state.cameraTarget.addScaledVector(right, -dx * k);
    state.cameraTarget.addScaledVector(fwd, -dy * k * 1.2);
    clampTarget();
    updateCamera();
  });
  canvas.addEventListener('pointerup', (e) => {
    dragging = false; state.dragging = false;
    try { canvas.releasePointerCapture(e.pointerId); } catch { /* not captured */ }
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoomBy(Math.sign(e.deltaY) * 0.16);
  }, { passive: false });

  // Middle-drag zooms, so a trackpad or a mouse without a wheel can still pull back.
  let zoomDrag = false, lastZoomY = 0;
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button === 1) {
      zoomDrag = true; lastZoomY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
      e.preventDefault();
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!zoomDrag) return;
    zoomBy((e.clientY - lastZoomY) * 0.006);
    lastZoomY = e.clientY;
  });
  canvas.addEventListener('pointerup', (e) => {
    if (zoomDrag) { zoomDrag = false; try { canvas.releasePointerCapture(e.pointerId); } catch { /* not captured */ } }
  });

  // Two-finger pinch on touch devices.
  const touches = new Map();
  let pinchStart = 0, pinchDist = 0;
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'touch' || !touches.has(e.pointerId)) return;
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.size === 2) {
      const [a, b] = [...touches.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (!pinchDist) { pinchDist = d; pinchStart = state.cameraDistance; }
      else state.cameraDistance = THREE.MathUtils.clamp(pinchStart * (pinchDist / d), 12, 260);
      updateCamera();
    }
  });
  const endTouch = (e) => {
    if (e.pointerType === 'touch') { touches.delete(e.pointerId); if (touches.size < 2) pinchDist = 0; }
  };
  canvas.addEventListener('pointerup', endTouch);
  canvas.addEventListener('pointercancel', endTouch);

  window.addEventListener('keydown', (e) => keys.add(e.key.toLowerCase()));
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur', () => keys.clear());

  state.panKeys = keys;
}

export function panCamera(dt) {
  const k = state.panKeys;
  if (!k || k.size === 0) return;
  const speed = state.cameraDistance * 0.9 * dt;
  const right = new THREE.Vector3(Math.cos(state.cameraYaw), 0, -Math.sin(state.cameraYaw));
  const fwd = new THREE.Vector3(Math.sin(state.cameraYaw), 0, Math.cos(state.cameraYaw));
  let moved = false;
  if (k.has('w') || k.has('arrowup')) { state.cameraTarget.addScaledVector(fwd, -speed); moved = true; }
  if (k.has('s') || k.has('arrowdown')) { state.cameraTarget.addScaledVector(fwd, speed); moved = true; }
  if (k.has('a') || k.has('arrowleft')) { state.cameraTarget.addScaledVector(right, -speed); moved = true; }
  if (k.has('d') || k.has('arrowright')) { state.cameraTarget.addScaledVector(right, speed); moved = true; }
  if (moved) { clampTarget(); updateCamera(); }
}

// Ease the camera onto a moving point, so the hero stays on screen.
export function followTarget(x, z, dt, strength = 3.2) {
  if (state.dragging) return;
  const k = Math.min(1, dt * strength);
  state.cameraTarget.x += (x - state.cameraTarget.x) * k;
  state.cameraTarget.z += (z - state.cameraTarget.z) * k;
  clampTarget();
  updateCamera();
}

export function zoomBy(factor) {
  state.cameraDistance = THREE.MathUtils.clamp(state.cameraDistance * (1 + factor), 12, 260);
  updateCamera();
}

function clampTarget() {
  const lim = GRID.half + 6;
  state.cameraTarget.x = THREE.MathUtils.clamp(state.cameraTarget.x, -lim, lim);
  state.cameraTarget.z = THREE.MathUtils.clamp(state.cameraTarget.z, -lim, lim);
}

export function updateCamera() {
  const pitch = THREE.MathUtils.degToRad(56);
  const d = state.cameraDistance;
  state.camera.position.set(
    state.cameraTarget.x + Math.sin(state.cameraYaw) * Math.cos(pitch) * d,
    state.cameraTarget.y + Math.sin(pitch) * d,
    state.cameraTarget.z + Math.cos(state.cameraYaw) * Math.cos(pitch) * d
  );
  state.camera.lookAt(state.cameraTarget);
}

// Screen point -> ground position. Returns null when the ray misses.
export function pickGround(clientX, clientY) {
  const rect = state.renderer.domElement.getBoundingClientRect();
  state.pointer.set(
    ((clientX - rect.left) / rect.width) * 2 - 1,
    -((clientY - rect.top) / rect.height) * 2 + 1
  );
  state.raycaster.setFromCamera(state.pointer, state.camera);
  const hits = state.raycaster.intersectObject(state.groundPlane, false);
  if (!hits.length) return null;
  return hits[0].point;
}

// ---------------------------------------------------------------- lighting

// t: 0 = full day, 1 = full night.
export function setDaylight(t) {
  const dayCol = new THREE.Color(0x8fb3d9);
  const duskCol = new THREE.Color(0x2a1f2e);
  const nightCol = new THREE.Color(0x1a2438);
  const c = t < 0.5
    ? dayCol.clone().lerp(duskCol, t * 2)
    : duskCol.clone().lerp(nightCol, (t - 0.5) * 2);
  state.scene.background = c;
  state.scene.fog.color = c;

  const sunI = THREE.MathUtils.lerp(1.5, 0.55, Math.min(1, t * 1.5));
  state.sun.intensity = sunI;
  state.sun.color.setHSL(0.09, 0.5, THREE.MathUtils.lerp(0.95, 0.4, t));
  state.hemi.intensity = THREE.MathUtils.lerp(0.75, 0.46, t);
  state.hemi.color.setHSL(0.58, 0.25, THREE.MathUtils.lerp(0.85, 0.25, t));

  const ang = THREE.MathUtils.lerp(0.7, 0.15, t);
  state.sun.position.set(
    Math.cos(ang) * 70,
    Math.sin(ang) * 90 + 8,
    Math.sin(ang * 0.6) * 45
  );
  state.sun.target.position.set(0, 0, 0);
}

// ---------------------------------------------------------------- audio

export const audio = {
  ctx: null,
  buffers: new Map(),
  master: null,
  enabled: true,
  async init() {
    if (this.ctx) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) { this.enabled = false; return; }
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.55;
    this.master.connect(this.ctx.destination);
    const names = [
      'ui/ui_click', 'ui/research_take', 'ui/upgrade_complete',
      'time/dawn_bell', 'time/dusk_horn', 'time/wave_warning',
      'build/build_start', 'build/build_complete', 'build/chop_wood',
      'build/coin', 'combat/sword_hit', 'combat/wall_break',
      'horde/horde_roar', 'world/discovery',
    ];
    await Promise.all(names.map(async (n) => {
      try {
        const res = await fetch(`assets/audio/sfx/${n}.ogg`);
        const buf = await res.arrayBuffer();
        this.buffers.set(n, await this.ctx.decodeAudioData(buf));
      } catch { /* a missing sound must not break the game */ }
    }));
  },
  play(name, gain = 1, rate = 1) {
    if (!this.enabled || !this.ctx || !this.buffers.has(name)) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.buffers.get(name);
    src.playbackRate.value = rate;
    const g = this.ctx.createGain();
    g.gain.value = gain;
    src.connect(g).connect(this.master);
    src.start();
  },
  resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
};
