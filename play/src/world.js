// Veldra — rendering, world generation, camera, audio.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skeletonClone } from 'three/addons/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GRID, NODE_DENSITY, MAP } from './config.js';

export const state = {
  clips: new Map(),
  fxTex: new Map(),          // effect sprites, from assets/textures/fx
  snow: null,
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

export const MODEL_NAMES = [
  'TownCenter_FirstAge_Level1', 'TownCenter_FirstAge_Level2', 'TownCenter_FirstAge_Level3', 'Houses_FirstAge_1_Level1', 'Houses_FirstAge_1_Level2',
  'Houses_FirstAge_1_Level3', 'Houses_FirstAge_2_Level1', 'Houses_FirstAge_2_Level2', 'Houses_FirstAge_2_Level3', 'Houses_FirstAge_3_Level1',
  'Houses_FirstAge_3_Level2', 'Houses_FirstAge_3_Level3', 'Houses_SecondAge_2_Level1', 'Houses_SecondAge_2_Level2', 'Houses_SecondAge_2_Level3',
  'Houses_SecondAge_3_Level1', 'Houses_SecondAge_3_Level2', 'Houses_SecondAge_3_Level3', 'Storage_FirstAge_Level1', 'Storage_FirstAge_Level2',
  'Barracks_FirstAge_Level1', 'Barracks_FirstAge_Level2', 'Barracks_FirstAge_Level3', 'Archery_FirstAge_Level1', 'Market_FirstAge_Level1',
  'Windmill_FirstAge', 'Windmill_SecondAge', 'Temple_FirstAge_Level1', 'Temple_FirstAge_Level2', 'Temple_FirstAge_Level3',
  'Temple_SecondAge_Level1', 'Temple_SecondAge_Level2', 'Temple_SecondAge_Level3', 'Archery_SecondAge_Level1', 'Archery_SecondAge_Level2',
  'Archery_SecondAge_Level3', 'Barracks_SecondAge_Level1', 'Barracks_SecondAge_Level2', 'Barracks_SecondAge_Level3', 'Farm_SecondAge_Level1',
  'Farm_SecondAge_Level2', 'Farm_SecondAge_Level3', 'Houses_SecondAge_1_Level1', 'Houses_SecondAge_1_Level2', 'Houses_SecondAge_1_Level3',
  'Market_SecondAge_Level1', 'Market_SecondAge_Level2', 'Market_SecondAge_Level3', 'Storage_SecondAge_Level1', 'Storage_SecondAge_Level2',
  'Storage_SecondAge_Level3', 'TownCenter_SecondAge_Level1', 'TownCenter_SecondAge_Level2', 'TownCenter_SecondAge_Level3', 'Wall_SecondAge',
  'WatchTower_SecondAge_Level1', 'WatchTower_SecondAge_Level2', 'WatchTower_SecondAge_Level3', 'Wall_FirstAge', 'WatchTower_FirstAge_Level1',
  'WatchTower_FirstAge_Level2', 'Resource_Tree1', 'Resource_Tree2', 'Resource_Tree_Group', 'Resource_Rock_1',
  'Resource_Rock_2', 'Resource_Gold_1', 'Wolf', 'Fox', 'Bull',
  'Husky', 'Crate', 'Crate_Stack1', 'Barrel', 'Mountain_Single',
  'village_Blacksmith', 'village_Sawmill', 'village_Inn', 'village_Bell_Tower', 'village_Stable',
  'village_Mill', 'village_House_1', 'village_House_2', 'village_House_3', 'village_House_4',
  'ore_Iron_Ore_Chunk', 'ore_Rockfall_Debris_Pile', 'mon_Imp', 'mon_Puglin', 'Knight',
  'Mage', 'Ranger', 'Rogue', 'Skeleton_Mage', 'Skeleton_Warrior',
  'building_well_green', 'building_mine_green', 'Wonder_FirstAge_Level1', 'Wonder_FirstAge_Level2', 'Wonder_FirstAge_Level3',
  'Wonder_SecondAge_Level1', 'Wonder_SecondAge_Level2', 'Wonder_SecondAge_Level3', 'WallTowers_FirstAge', 'WallTowers_SecondAge',
  'TowerHouse_FirstAge', 'TowerHouse_SecondAge', 'Rock', 'Rock_Group', 'MountainLarge_Single',
  'Archery_FirstAge_Level2', 'Archery_FirstAge_Level3', 'Market_FirstAge_Level2', 'Market_FirstAge_Level3', 'Storage_FirstAge_Leve3',
  'WatchTower_FirstAge_Level3', 'Farm_FirstAge_Level1_Wheat', 'Farm_FirstAge_Level2_Wheat', 'Farm_FirstAge_Level3_Wheat', 'Superhero_Male_FullBody',
  'Superhero_Female_FullBody', 'Mine', 'Enemy_Small', 'Male_Peasant', 'Female_Peasant',
  'Male_Ranger', 'Female_Ranger', 'tower-square-top-roof-high', 'tower-square', 'tower-square-mid-door',
  'tower-base', 'wall', 'wall-half', 'wall-corner', 'gate',
  'metal-gate',
];

export const cellCentre = (cx, cz) => ({
  x: -GRID.half + (cx + 0.5) * GRID.cellSize,
  z: -GRID.half + (cz + 0.5) * GRID.cellSize,
});
export const worldToCell = (x, z) => ({
  cx: Math.floor((x + GRID.half) / GRID.cellSize),
  cz: Math.floor((z + GRID.half) / GRID.cellSize),
});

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

  // A lost WebGL context is normal on a phone or after a long session. Nothing
  // here can rebuild the GPU resources in place, so the page says what happened
  // and reloads when the browser hands the context back.
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    const hint = document.getElementById('hint');
    if (hint) hint.textContent = 'The graphics context was lost. The town reloads when the browser restores it.';
  });
  canvas.addEventListener('webglcontextrestored', () => {
    location.reload();
  });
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
  await loadFxTextures();
  setupCameraControls(canvas);
  updateCamera();
  return state;
}

// A resource node is one tree, one rock or one outcrop. Taking it out of the
// world is one operation, so the same call serves a building's footprint and a
// camp that has worked the ground around it flat.
export function hideNode(n) {
  if (!n || !n.alive) return false;
  n.alive = false;
  if (n.imeshes) {
    for (const im of n.imeshes) {
      im.setMatrixAt(n.index, state.nodeHideMatrix);
      im.instanceMatrix.needsUpdate = true;
    }
  } else if (n.obj) {
    state.scene.remove(n.obj);
  }
  return true;
}

// Alive nodes of one kind within a radius of a point. Node kinds are the ones
// scatterResources writes: tree, rock, gold, peak.
export function nodesNear(x, z, radius, type) {
  const out = [];
  if (!state.nodes) return out;
  const r2 = radius * radius;
  for (const n of state.nodes) {
    if (!n.alive || n.type !== type) continue;
    const dx = n.x - x, dz = n.z - z;
    if (dx * dx + dz * dz <= r2) out.push(n);
  }
  return out;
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

  // A tiling ground texture over the vertex colours, so the terrain is not a
  // flat wash of colour at close range.
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
  new THREE.TextureLoader().load('assets/textures/ground.png', (tex) => {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(48, 48);
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    mat.map = tex;
    mat.needsUpdate = true;
  });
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
  // only meaningful while a brush is armed, so it starts hidden
  grid.visible = false;
  grid.name = 'buildGrid';
  state.buildGrid = grid;
  scene.add(grid);
}

// The effect sprites. A missing one is not an error: the effects fall back to
// the geometry they used before, so a broken texture costs a look, not a run.
export const FX_TEXTURES = [
  'ring_soft', 'ring_feather', 'glow', 'impact_star', 'impact_splat',
  'spark_ring', 'ember_ring', 'flake_a', 'flake_b', 'flake_c',
];

async function loadFxTextures() {
  const loader = new THREE.TextureLoader();
  await Promise.all(FX_TEXTURES.map((name) => new Promise((resolve) => {
    loader.load(`assets/textures/fx/${name}.png`, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      state.fxTex.set(name, tex);
      resolve();
    }, undefined, () => resolve());
  })));
}

// Snow is a single Points cloud that follows the camera target: one draw call
// for the whole sky, and nothing to update when the weather clears.
export function startSnow(count = 420) {
  if (state.snow || !state.scene) return state.snow;
  const rnd = makeRng(0x5eed);
  const pos = new Float32Array(count * 3);
  const fall = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (rnd() - 0.5) * 150;
    pos[i * 3 + 1] = rnd() * 46 + 2;
    pos[i * 3 + 2] = (rnd() - 0.5) * 150;
    fall[i] = 2.2 + rnd() * 2.6;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    size: 1.5, map: state.fxTex.get('flake_a') || null, transparent: true,
    depthWrite: false, opacity: 0.85, sizeAttenuation: true,
  });
  if (mat.color) mat.color.setHex(0xffffff);
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.name = 'snow';
  pts.visible = false;
  state.scene.add(pts);
  state.snow = { pts, fall, count };
  return state.snow;
}

export function setSnow(on) {
  if (!state.scene) return;
  if (on) {
    startSnow();
    if (state.snow) state.snow.pts.visible = true;
  } else if (state.snow) {
    state.snow.pts.visible = false;
  }
}

export function stepSnow(dt) {
  const snow = state.snow;
  if (!snow || !snow.pts.visible) return;
  const p = snow.pts.geometry.attributes.position;
  const cx = state.cameraTarget.x;
  const cz = state.cameraTarget.z;
  for (let i = 0; i < snow.count; i++) {
    let y = p.getY(i) - snow.fall[i] * dt;
    let x = p.getX(i) + Math.sin((y + i) * 0.6) * dt * 0.7;
    let z = p.getZ(i);
    if (y < 0) { y += 48; }
    // keep the field over the town, not over the ground it started on
    if (x - cx > 75) x -= 150; else if (cx - x > 75) x += 150;
    if (z - cz > 75) z -= 150; else if (cz - z > 75) z += 150;
    p.setXYZ(i, x, y, z);
  }
  p.needsUpdate = true;
}

// Every model that ships as a GLB. A GLB is one file, so a model that carries
// its own buffer costs a third less than the glTF that encodes it as base64;
// the rest keep their .gltf and their separate .bin.
export const GLB_MODELS = new Set([
  'Archery_FirstAge_Level1', 'Archery_FirstAge_Level2', 'Archery_FirstAge_Level3', 'Archery_SecondAge_Level1', 'Archery_SecondAge_Level2',
  'Archery_SecondAge_Level3', 'Barracks_FirstAge_Level1', 'Barracks_FirstAge_Level2', 'Barracks_FirstAge_Level3', 'Barracks_SecondAge_Level1',
  'Barracks_SecondAge_Level2', 'Barracks_SecondAge_Level3', 'Barrel', 'Bull', 'Crate',
  'Crate_Stack1', 'Enemy_Small', 'Farm_FirstAge_Level1_Wheat', 'Farm_FirstAge_Level2_Wheat', 'Farm_FirstAge_Level3_Wheat',
  'Farm_SecondAge_Level1', 'Farm_SecondAge_Level2', 'Farm_SecondAge_Level3', 'Fox', 'Houses_FirstAge_1_Level1',
  'Houses_FirstAge_1_Level2', 'Houses_FirstAge_1_Level3', 'Houses_FirstAge_2_Level1', 'Houses_FirstAge_2_Level2', 'Houses_FirstAge_2_Level3',
  'Houses_FirstAge_3_Level1', 'Houses_FirstAge_3_Level2', 'Houses_FirstAge_3_Level3', 'Houses_SecondAge_1_Level1', 'Houses_SecondAge_1_Level2',
  'Houses_SecondAge_1_Level3', 'Houses_SecondAge_2_Level1', 'Houses_SecondAge_2_Level2', 'Houses_SecondAge_2_Level3', 'Houses_SecondAge_3_Level1',
  'Houses_SecondAge_3_Level2', 'Houses_SecondAge_3_Level3', 'Husky', 'Knight', 'Mage',
  'Market_FirstAge_Level1', 'Market_FirstAge_Level2', 'Market_FirstAge_Level3', 'Market_SecondAge_Level1', 'Market_SecondAge_Level2',
  'Market_SecondAge_Level3', 'Mine', 'MountainLarge_Single', 'Mountain_Single', 'Ranger',
  'Resource_Gold_1', 'Resource_Rock_1', 'Resource_Rock_2', 'Resource_Tree1', 'Resource_Tree2',
  'Resource_Tree_Group', 'Rig_Medium_General', 'Rig_Medium_MovementBasic', 'Rock', 'Rock_Group',
  'Rogue', 'Skeleton_Mage', 'Skeleton_Warrior', 'Storage_FirstAge_Leve3', 'Storage_FirstAge_Level1',
  'Storage_FirstAge_Level2', 'Storage_SecondAge_Level1', 'Storage_SecondAge_Level2', 'Storage_SecondAge_Level3', 'Temple_FirstAge_Level1',
  'Temple_FirstAge_Level2', 'Temple_FirstAge_Level3', 'Temple_SecondAge_Level1', 'Temple_SecondAge_Level2', 'Temple_SecondAge_Level3',
  'TowerHouse_FirstAge', 'TowerHouse_SecondAge', 'TownCenter_FirstAge_Level1', 'TownCenter_FirstAge_Level2', 'TownCenter_FirstAge_Level3',
  'TownCenter_SecondAge_Level1', 'TownCenter_SecondAge_Level2', 'TownCenter_SecondAge_Level3', 'UAL1_Standard', 'WallTowers_FirstAge',
  'WallTowers_SecondAge', 'Wall_FirstAge', 'Wall_SecondAge', 'WatchTower_FirstAge_Level1', 'WatchTower_FirstAge_Level2',
  'WatchTower_FirstAge_Level3', 'WatchTower_SecondAge_Level1', 'WatchTower_SecondAge_Level2', 'WatchTower_SecondAge_Level3', 'Windmill_FirstAge',
  'Windmill_SecondAge', 'Wolf', 'Wonder_FirstAge_Level1', 'Wonder_FirstAge_Level2', 'Wonder_FirstAge_Level3',
  'Wonder_SecondAge_Level1', 'Wonder_SecondAge_Level2', 'Wonder_SecondAge_Level3', 'gate', 'metal-gate',
  'tower-base', 'tower-square', 'tower-square-mid-door', 'tower-square-top-roof-high', 'wall',
  'wall-corner', 'wall-half',
]);

async function loadModels() {
  const loader = new GLTFLoader();

  // A model is looked for at its packed extension first and at the other one
  // second. A client holding an older copy of this file asks for the extension
  // it knew about, so both have to be on disk and either has to be enough.
  const loadModel = async (name) => {
    const order = GLB_MODELS.has(name) ? ['glb', 'gltf'] : ['gltf', 'glb'];
    let last = null;
    for (const ext of order) {
      try { return await loader.loadAsync(`assets/models/${name}.${ext}`); } catch (e) { last = e; }
    }
    throw last || new Error(`no file for ${name}`);
  };
  const jobs = MODEL_NAMES.map((name) =>
    loadModel(name).then((g) => {
      const root = g.scene;
      root.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = true;
          o.receiveShadow = true;
          if (o.material) {
            ownMaterial(o);
            // These kits ship metalness 1 with no environment map, and a metal
            // with nothing to reflect renders black. They are stylised flat-shaded
            // assets; nothing here is meant to be metal.
            if ('metalness' in o.material) o.material.metalness = 0;
            if ('roughness' in o.material) o.material.roughness = 0.9;
            if (o.material.emissive && o.material.emissiveIntensity > 1) {
              o.material.emissiveIntensity = 1;
            }
          }
        }
      });
      state.models.set(name, root);
    }).catch((e) => console.warn('model failed', name, e.message))
  );
  // The shared clip set, retargeted onto every rigged character.
  try {
    const anim = await loader.loadAsync('assets/models/UAL1_Standard.glb');
    for (const clip of anim.animations || []) state.clips.set(clip.name, clip);
  } catch (e) {
    console.warn('animation library failed', e.message);
  }
  // The KayKit rig is a second skeleton, so its clips are kept apart by prefix and
  // only offered to models that were built on it.
  for (const file of ['Rig_Medium_MovementBasic', 'Rig_Medium_General']) {
    try {
      const g = await loader.loadAsync(`assets/models/${file}.glb`);
      for (const clip of g.animations || []) {
        // The rig's root bone carries the Z-up to Y-up correction. The clips also
        // animate that bone, in Z-up space, which flattens the character on its
        // back the moment a clip plays. Keep the bind pose and drop those tracks.
        const kept = clip.tracks.filter((t) => !/^(root|hips)\.quaternion$/.test(t.name));
        const fixed = new THREE.AnimationClip(clip.name, clip.duration, kept);
        state.clips.set(`kk:${clip.name}`, fixed);
      }
    } catch (e) {
      console.warn('kaykit clips failed', file, e.message);
    }
  }

  await Promise.all(jobs);
}

// Height of a character, measured from its bones. Box3 measures the bind pose of a
// SkinnedMesh and reports nonsense once the skeleton is bound.
export function characterHeight(obj) {
  let minY = Infinity, maxY = -Infinity, bones = 0;
  const p = new THREE.Vector3();
  obj.updateWorldMatrix(true, true);
  obj.traverse((o) => {
    if (!o.isBone) return;
    o.getWorldPosition(p);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
    bones += 1;
  });
  if (bones > 2 && maxY > minY) return maxY - minY;
  const box = new THREE.Box3().setFromObject(obj);
  return Math.max(box.max.y - box.min.y, 0.01);
}

// A material that belongs to one instance — cloned so it can be tinted — is that
// instance's to free. Everything else (geometry, textures, the model's own
// materials) is shared by every copy and must never be disposed from here.
export function ownMaterial(o) {
  if (!o.isMesh || !o.material) return null;
  o.material = o.material.clone();
  o.material.userData = { ...(o.material.userData || {}), owned: true };
  return o.material;
}

export function disposeObject(obj) {
  if (!obj) return;
  obj.traverse((o) => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) if (m && m.userData && m.userData.owned) m.dispose();
  });
}

export function fitCharacter(obj, targetHeight) {
  // Bones are a good ruler for the outfit rigs, whose skeleton spans the whole
  // body. The KayKit rigs stop at the neck, so the bone span under-measures by
  // half and the character comes out twice its height. Take the larger reading
  // when the box clearly exceeds the skeleton.
  const bones = characterHeight(obj);
  const box = new THREE.Box3().setFromObject(obj);
  const boxH = Math.max(box.max.y - box.min.y, 0.01);
  const h = boxH > bones * 1.25 ? boxH : bones;
  const scale = targetHeight / Math.max(h, 0.01);
  obj.scale.setScalar(scale);
  // A kit's origin is not always at its feet. The KayKit adventurers sit with
  // their origin inside the chest, so a model placed at ground level is buried
  // to the waist. Return how far to lift it so its lowest point stands on the
  // ground it is placed on.
  return -box.min.y * scale;
}

// The peasant outfits in this kit ship without a head: the head belongs to the
// base character the outfit is layered over. Every part here is exported from the
// same 65-joint rig in the same order, so a head can be bound onto any of them.
// The base character carries a head, but it is welded into one body mesh and
// clipping it leaves shoulder patches. The ranger's hooded head is a separate
// part on the same rig and grafts cleanly, so every human wears one.
const FACE_HEAD = {
  Male_Peasant: 'Superhero_Male_FullBody',
  Female_Peasant: 'Superhero_Female_FullBody',
  Male_Ranger: 'Superhero_Male_FullBody',
  Female_Ranger: 'Superhero_Female_FullBody',
};
const HEAD_BONES = /^(Head|neck_01)$/i;

// The head is welded into one body mesh, and a bounding-box clip drags the arms
// in with it because they sit at shoulder height in the bind pose. The skin
// weights know better: a head vertex is the one the Head bone drives.
function extractHeadByBones(mesh) {
  const geo = mesh.geometry;
  const skinIndex = geo.attributes.skinIndex;
  const skinWeight = geo.attributes.skinWeight;
  if (!skinIndex || !skinWeight) return null;
  const skeleton = mesh.skeleton;
  const headJoints = new Set();
  skeleton.bones.forEach((b, i) => { if (HEAD_BONES.test(b.name)) headJoints.add(i); });
  if (!headJoints.size) return null;

  const pos = geo.attributes.position;
  const idx = geo.index;
  const count = idx ? idx.count : pos.count;
  const keep = [];
  const dominated = (v) => {
    let best = -1;
    let bestW = 0;
    for (let k = 0; k < 4; k++) {
      const w = skinWeight.getComponent(v, k);
      if (w > bestW) { bestW = w; best = skinIndex.getComponent(v, k); }
    }
    return headJoints.has(best);
  };
  for (let i = 0; i < count; i += 3) {
    const a = idx ? idx.getX(i) : i;
    const b = idx ? idx.getX(i + 1) : i + 1;
    const c = idx ? idx.getX(i + 2) : i + 2;
    if (dominated(a) && dominated(b) && dominated(c)) keep.push(a, b, c);
  }
  if (!keep.length) return null;

  const out = new THREE.BufferGeometry();
  for (const name of Object.keys(geo.attributes)) {
    const src = geo.attributes[name];
    const size = src.itemSize;
    const arr = new Float32Array(keep.length * size);
    for (let i = 0; i < keep.length; i++) {
      for (let k = 0; k < size; k++) arr[i * size + k] = src.array[keep[i] * size + k];
    }
    out.setAttribute(name, new THREE.BufferAttribute(arr, size));
  }
  return out;
}

function bindPart(geometry, material, source, skeleton, bindMatrix) {
  const mesh = new THREE.SkinnedMesh(geometry, material);
  mesh.bindMode = source.bindMode;
  // Bind in the host's space: the source's bind matrix belongs to a different
  // rest pose and leaves the head floating above the neck.
  mesh.bind(skeleton, bindMatrix || source.bindMatrix);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}

// No model in the kit carries hair. The base character ships eyes, brows and a
// bald skull, and the only hair materials in the whole set are the ones the brows
// use, so every human in the town is bald by construction. The skull shell above
// the hairline is taken from the head itself, pushed out five per cent and drawn
// in a hair tone: it follows the Head bone because it carries the same weights as
// the skin underneath it, and it costs no asset.
const HAIRLINE_BACK = 0.40;    // height fraction of the head, at the nape

function buildHairCap(headGeo, eye) {
  const pos = headGeo.attributes.position;
  if (!pos) return null;
  const box = new THREE.Box3().setFromBufferAttribute(pos);
  const centre = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const height = Math.max(size.y, 0.001);
  const forward = new THREE.Vector3();
  if (eye && eye.centre) forward.copy(eye.centre).sub(centre).setY(0);
  if (forward.lengthSq() < 1e-8) forward.set(0, 0, 1);
  forward.normalize();
  // The hairline at the face is set from the eyes themselves, so it clears the
  // brow on every head rather than on one of them.
  const eyeTop = eye && Number.isFinite(eye.top) ? (eye.top - box.min.y) / height : 0.62;
  const HAIRLINE_FRONT = THREE.MathUtils.clamp(eyeTop + 0.12, 0.62, 0.92);

  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const mid = new THREE.Vector3(), rel = new THREE.Vector3();
  const keep = [];
  for (let i = 0; i + 2 < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i);
    b.fromBufferAttribute(pos, i + 1);
    c.fromBufferAttribute(pos, i + 2);
    mid.copy(a).add(b).add(c).multiplyScalar(1 / 3);
    const h = (mid.y - box.min.y) / height;
    rel.copy(mid).sub(centre).setY(0);
    const facing = rel.lengthSq() > 1e-8 ? rel.normalize().dot(forward) : 1;
    const line = HAIRLINE_BACK + (HAIRLINE_FRONT - HAIRLINE_BACK) * Math.max(0, facing);
    if (h < line) continue;
    keep.push(i, i + 1, i + 2);
  }
  if (!keep.length) return null;

  const out = new THREE.BufferGeometry();
  for (const name of Object.keys(headGeo.attributes)) {
    const src = headGeo.attributes[name];
    const n = src.itemSize;
    const arr = new Float32Array(keep.length * n);
    for (let i = 0; i < keep.length; i++) {
      for (let k = 0; k < n; k++) arr[i * n + k] = src.array[keep[i] * n + k];
    }
    out.setAttribute(name, new THREE.BufferAttribute(arr, n));
  }
  // Push the shell out so it sits on the head instead of fighting it for the
  // same depth. The growth is sideways and slightly up: growing it away from the
  // centre in every direction drops the hairline onto the brow.
  const p = out.attributes.position;
  const lift = height * 0.02;
  for (let i = 0; i < p.count; i++) {
    a.fromBufferAttribute(p, i);
    p.setXYZ(
      i,
      centre.x + (a.x - centre.x) * 1.05,
      a.y + lift,
      centre.z + (a.z - centre.z) * 1.05,
    );
  }
  p.needsUpdate = true;
  return out;
}

function eyeBoxOf(source) {
  let found = null;
  source.traverse((o) => {
    if (found || !o.isMesh || !/eyes?$/i.test(o.name)) return;
    const g = o.geometry;
    if (!g || !g.attributes.position) return;
    const box = new THREE.Box3().setFromBufferAttribute(g.attributes.position);
    found = { centre: box.getCenter(new THREE.Vector3()), top: box.max.y };
  });
  return found;
}

function graftHead(character, sourceName) {
  const src = state.models.get(sourceName);
  if (!src) return;
  let target = null;
  character.traverse((o) => { if (o.isSkinnedMesh && !target) target = o; });
  if (!target || !target.skeleton) return;

  let added = 0;
  src.traverse((o) => {
    // the eye and brow meshes are plain meshes, not skinned, and they carry the
    // only facial detail the base character has
    if (!o.isSkinnedMesh && o.isMesh) {
      if (!/face|eye|brow|hair/i.test(o.name)) return;
      const mat = ownMaterial(o);
      if (mat && mat.color) { mat.color.setHex(0xffffff); if (mat.emissive) mat.emissive.setHex(0x000000); }
      const detail = new THREE.Mesh(o.geometry, mat);
      detail.name = 'GraftedHead';
      detail.castShadow = true;
      detail.frustumCulled = false;
      character.add(detail);
      added += 1;
      return;
    }
    if (!o.isSkinnedMesh) return;
    // eyes, brows and hair are already small separate meshes; take them whole
    // the base character calls its eye and brow meshes Face and Face.001
    const isDetail = /face|eye|brow|hair/i.test(o.name);
    const geometry = isDetail ? o.geometry : extractHeadByBones(o);
    if (!geometry) return;
    // the base character's material is near-white; warm it to a skin tone so the
    // face does not read as a mask
    const mat = ownMaterial(o);
    if (mat && mat.color) {
      const isHair = /hair/i.test(o.name);
      const isDetail = /face|eye|brow|hair/i.test(o.name);
      // hair, eyes and brows keep their own look; only the skin is a flat tone
      mat.color.setHex(isHair ? 0x4a3524 : isDetail ? 0xffffff : 0xd9a97e);
      if (!isDetail) { mat.map = null; mat.vertexColors = false; }
      if (mat.emissive) mat.emissive.setHex(0x000000);
      if ('metalness' in mat) mat.metalness = 0;
      if ('roughness' in mat) mat.roughness = 0.85;
      mat.needsUpdate = true;
    }
    const head = bindPart(geometry, mat, o, target.skeleton, target.bindMatrix);
    head.name = 'GraftedHead';
    character.add(head);
    added += 1;
    if (!isDetail) {
      // the skin head is the one part that needs hair over it
      const capGeo = buildHairCap(geometry, eyeBoxOf(src));
      if (capGeo) {
        const capMat = new THREE.MeshStandardMaterial({
          color: 0x3a2a1e, roughness: 0.85, metalness: 0,
        });
        const cap = bindPart(capGeo, capMat, o, target.skeleton, target.bindMatrix);
        cap.name = 'HairCap';
        character.add(cap);
        added += 1;
      }
    }
  });
  return added;
}

// A villager is several skinned meshes on one skeleton. Parts that share a
// material and an attribute set merge into a single mesh, which halves the
// skinned draw calls for the crowd.
function mergeSharedParts(character) {
  const groups = new Map();
  const attrs = (g) => Object.keys(g.attributes).sort().join(',');
  character.traverse((o) => {
    if (!o.isSkinnedMesh || o.name === 'GraftedHead') return;
    // Materials are cloned per part on load, so group by name. Parts must also
    // carry the same attributes: one peasant arm ships an extra uv1, and mixing
    // it in would fail the merge for the whole material.
    const mat = o.material ? (o.material.name || o.material.uuid) : 'none';
    const key = `${mat}|${attrs(o.geometry)}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(o);
  });
  let merged = 0;
  for (const parts of groups.values()) {
    if (parts.length < 2) continue;
    try {
      const geometry = mergeGeometries(parts.map((p) => p.geometry), false);
      if (!geometry) continue;
      const base = parts[0];
      const mesh = new THREE.SkinnedMesh(geometry, base.material);
      mesh.bindMode = base.bindMode;
      mesh.bind(base.skeleton, base.bindMatrix);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      mesh.name = base.name;
      for (const p of parts) p.parent.remove(p);
      character.add(mesh);
      merged += 1;
    } catch (err) {
      console.warn('skinned merge skipped', parts[0].name, err.message);
    }
  }
  return merged;
}

export function model(name) {
  const m = state.models.get(name);
  if (!m) return null;
  // Skinned characters need their skeleton rebound; a plain clone collapses them.
  let skinned = false;
  m.traverse((o) => { if (o.isSkinnedMesh) skinned = true; });
  const out = skinned ? skeletonClone(m) : m.clone(true);
  if (FACE_HEAD[name]) graftHead(out, FACE_HEAD[name]);
  if (skinned) mergeSharedParts(out);
  return out;
}

// Place scattered resource nodes: trees, rocks, gold outcrops.
// Each type becomes one InstancedMesh: 260 scenery pieces used to cost 260 draw
// calls, now they cost three.
export function scatterResources(seed, biome) {
  const b = biome || MAP.biomes.temperate;
  const rnd = makeRng(seed);
  const nodes = [];
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  const tmp = new THREE.Object3D();

  const push = (type, modelName, count, minR, maxR, targetHeight) => {
    const src = state.models.get(modelName);
    if (!src) return;
    const parts = [];
    src.traverse((o) => { if (o.isMesh) parts.push(o); });
    if (!parts.length) return;
    src.updateWorldMatrix(true, true);
    const box = new THREE.Box3().setFromObject(src);
    const size = box.getSize(new THREE.Vector3());
    const baseScale = targetHeight / Math.max(size.y, 0.001);

    const items = [];
    for (let i = 0; i < count; i++) {
      const a = rnd() * Math.PI * 2;
      const r = minR + rnd() * (maxR - minR);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (Math.abs(x) > GRID.half - 4 || Math.abs(z) > GRID.half - 4) continue;
      if (r < 14) continue; // keep the town centre clear
      items.push({ x, z, sc: baseScale * (0.85 + rnd() * 0.4), rot: rnd() * Math.PI * 2 });
    }
    if (!items.length) return;

    // A tree is a trunk and a canopy: instance every part, or only the first shows.
    const meshes = parts.map((part) => {
      const im = new THREE.InstancedMesh(part.geometry, part.material, items.length);
      im.castShadow = true;
      im.receiveShadow = true;
      im.name = `scenery_${type}`;
      state.scene.add(im);
      return im;
    });

    items.forEach((it, i) => {
      tmp.position.set(it.x, 0, it.z);
      tmp.rotation.set(0, it.rot, 0);
      tmp.scale.setScalar(it.sc);
      tmp.updateMatrix();
      for (const im of meshes) im.setMatrixAt(i, tmp.matrix);
      nodes.push({ type, x: it.x, z: it.z, imeshes: meshes, index: i, alive: true });
    });
    for (const im of meshes) im.instanceMatrix.needsUpdate = true;
  };

  // More than one shape per resource, or a forest is one tree copied 40 times.
  push('tree', 'Resource_Tree1', Math.round(b.trees * 0.6), 22, GRID.half - 6, 4.6 * b.treeScale);
  push('tree', 'Resource_Tree2', Math.round(b.trees * 0.25), 22, GRID.half - 6, 4.2 * b.treeScale);
  push('tree', 'Resource_Tree_Group', Math.round(b.trees * 0.15), 24, GRID.half - 6, 5.0 * b.treeScale);
  push('rock', 'Resource_Rock_1', Math.round(b.rocks * 0.6), 24, GRID.half - 6, 1.7);
  push('rock', 'Resource_Rock_2', Math.round(b.rocks * 0.2), 24, GRID.half - 6, 1.5);
  push('rock', 'Rock_Group', Math.round(b.rocks * 0.2), 26, GRID.half - 6, 2.2);
  push('peak', 'MountainLarge_Single', 3, 60, GRID.half - 6, 9);
  push('gold', 'Resource_Gold_1', b.gold, 44, GRID.half - 6, 1.6);
  state.nodes = nodes;
  state.nodeHideMatrix = zero;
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
    if (e.pointerType === 'touch') return;
    if (e.button === 2 || e.button === 1 || e.shiftKey) {
      dragging = true; state.dragging = true; state.panMoved = 0; lastX = e.clientX; lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    state.panHoldUntil = performance.now() + 2500;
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

  // Touch: one finger pans, two fingers pinch and twist.
  const touches = new Map();
  const touchPrev = new Map();
  let pinchStart = 0, pinchDist = 0, twistStart = 0, twistYaw = 0;

  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    if (touches.size >= 2 && !touches.has(e.pointerId)) { touches.clear(); touchPrev.clear(); }
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    touchPrev.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.size === 2) {
      const [a, b] = [...touches.values()];
      pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
      pinchStart = state.cameraDistance;
      twistStart = Math.atan2(b.y - a.y, b.x - a.x);
      twistYaw = state.cameraYaw;
      dragging = false;
      state.dragging = false;
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'touch' || !touches.has(e.pointerId)) return;
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.size === 1) {
      const prev = touchPrev.get(e.pointerId);
      const now = touches.get(e.pointerId);
      if (prev) {
        const dx = now.x - prev.x, dy = now.y - prev.y;
        const k = state.cameraDistance * 0.0016;
        const right = new THREE.Vector3(Math.cos(state.cameraYaw), 0, -Math.sin(state.cameraYaw));
        const fwd = new THREE.Vector3(Math.sin(state.cameraYaw), 0, Math.cos(state.cameraYaw));
        state.cameraTarget.addScaledVector(right, -dx * k);
        state.cameraTarget.addScaledVector(fwd, -dy * k);
        state.panMoved = (state.panMoved || 0) + Math.hypot(dx, dy);
        state.panHoldUntil = performance.now() + 2500;
        clampTarget();
        updateCamera();
      }
      touchPrev.set(e.pointerId, { x: now.x, y: now.y });
      return;
    }
    if (touches.size === 2 && pinchDist > 0) {
      const [a, b] = [...touches.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      state.cameraDistance = THREE.MathUtils.clamp(pinchStart * (pinchDist / Math.max(d, 1)), 8, 400);
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      let delta = ang - twistStart;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      state.cameraYaw = twistYaw - delta;
      updateCamera();
    }
  });

  const endTouch = (e) => {
    if (e.pointerType !== 'touch') return;
    touches.delete(e.pointerId);
    touchPrev.delete(e.pointerId);
    if (touches.size < 2) pinchDist = 0;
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
  // Arrow keys pan the camera. WASD drives the hero, and using both for the
  // camera made the two fight each other.
  if (k.has('arrowup')) { state.cameraTarget.addScaledVector(fwd, -speed); moved = true; }
  if (k.has('arrowdown')) { state.cameraTarget.addScaledVector(fwd, speed); moved = true; }
  if (k.has('arrowleft')) { state.cameraTarget.addScaledVector(right, -speed); moved = true; }
  if (k.has('arrowright')) { state.cameraTarget.addScaledVector(right, speed); moved = true; }
  if (moved) { clampTarget(); updateCamera(); }
}

// Ease the camera onto a moving point, so the hero stays on screen.
export function followTarget(x, z, dt, strength = 3.2) {
  if (state.dragging) return;
  // a deliberate pan wins for a couple of seconds before the camera returns
  if (state.panHoldUntil && performance.now() < state.panHoldUntil) return;
  const k = Math.min(1, dt * strength);
  state.cameraTarget.x += (x - state.cameraTarget.x) * k;
  state.cameraTarget.z += (z - state.cameraTarget.z) * k;
  clampTarget();
  updateCamera();
}

export function rotateBy(rad) {
  state.cameraYaw += rad;
  updateCamera();
}

export function zoomBy(factor) {
  state.cameraDistance = THREE.MathUtils.clamp(state.cameraDistance * (1 + factor), 8, 400);
  updateCamera();
}

function clampTarget() {
  const lim = GRID.half + 6;
  state.cameraTarget.x = THREE.MathUtils.clamp(state.cameraTarget.x, -lim, lim);
  state.cameraTarget.z = THREE.MathUtils.clamp(state.cameraTarget.z, -lim, lim);
}

// Camera shake. Trauma decays every frame and the offset is applied to the
// camera only: moving the world instead would desync picking and collision.
export function addTrauma(amount) {
  if (state.reducedMotion) return;
  state.trauma = Math.min(1, (state.trauma || 0) + amount);
}

// A brief freeze on a heavy impact. The frame loop consumes less time rather
// than the simulation running slower, so nothing else changes speed.
export function addHitStop(seconds) {
  if (state.reducedMotion) return;
  state.hitStop = Math.max(state.hitStop || 0, seconds);
}

export function updateCamera(dt = 0.016) {
  const pitch = THREE.MathUtils.degToRad(56);
  const d = state.cameraDistance;
  state.camera.position.set(
    state.cameraTarget.x + Math.sin(state.cameraYaw) * Math.cos(pitch) * d,
    state.cameraTarget.y + Math.sin(pitch) * d,
    state.cameraTarget.z + Math.cos(state.cameraYaw) * Math.cos(pitch) * d
  );

  if (state.trauma > 0) {
    state.trauma = Math.max(0, state.trauma - dt * 1.6);
    const s = state.trauma * state.trauma;   // quadratic: small knocks stay subtle
    const t = performance.now() * 0.001;
    const amp = 0.9 * s * (d / 70);
    state.camera.position.x += Math.sin(t * 37.1) * amp;
    state.camera.position.y += Math.sin(t * 41.7) * amp * 0.6;
    state.camera.position.z += Math.cos(t * 33.3) * amp;
  }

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
// Which recording belongs to a mood. Kept pure so it can be checked without a
// live audio device, which headless browsers do not reliably provide.
export function trackForMood(mood) {
  if (mood === 'battle') return 'music/battle';
  return (mood === 'night' || mood === 'dusk') ? 'music/night' : 'music/town';
}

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

const SFX = [
  'ui/ui_click', 'ui/ui_open', 'ui/ui_close', 'ui/ui_hover', 'ui/research_take', 'ui/upgrade_complete', 'ui/age_advance',
  'time/dawn_bell', 'time/dusk_horn', 'time/wave_warning',
  'build/build_start', 'build/build_complete', 'build/chop_wood',
  'build/coin', 'build/trade', 'build/tree_fall', 'build/mine_ore', 'build/mine_stone', 'build/farm_harvest',
  'combat/sword_hit', 'combat/sword_swing', 'combat/wall_break', 'combat/wall_hit', 'combat/shield_block',
  'combat/crossbow_fire', 'combat/soldier_death',
  'horde/horde_roar', 'horde/boss_roar', 'horde/beast_growl', 'horde/alien_screech', 'world/discovery',
  'world/footstep_grass', 'world/footstep_stone',
  'combat/tower_fire', 'combat/gate_close', 'combat/arrow_hit', 'hero/ability_cast', 'hero/ability_ready', 'hero/hero_levelup',
];
const AMBIENCE = ['ambience/rain_porch_01', 'ambience/rain_porch_02', 'ambience/rain_porch_03',
  'ambience/rain_chimney_01', 'ambience/rain_chimney_02'];
const VOICE = [
  'voice/hero/melee_attack1', 'voice/hero/melee_attack2', 'voice/hero/melee_attack3',
  'voice/hero/melee_heavyattack1', 'voice/hero/melee_heavyattack2',
  'voice/hero/melee_hit1', 'voice/hero/melee_hit2', 'voice/hero/melee_hit3',
  'voice/hero/melee_death1', 'voice/hero/melee_death2',
  'voice/hero/melee_crit1', 'voice/hero/melee_crit2', 'voice/hero/melee_defend1',
  'voice/hero/cast/v1_fire', 'voice/hero/cast/v2_wind', 'voice/hero/cast/v3_curse',
  'voice/hero/cast/v1_heal', 'voice/hero/cast/v2_heal', 'voice/hero/cast/v3_heal',
  'voice/hero/cast/v1_ice', 'voice/hero/cast/v2_ice', 'voice/hero/cast/v3_ice',
  'voice/hero/cast/v1_wind', 'voice/hero/cast/v2_wind', 'voice/hero/cast/v3_wind',
  'voice/hero/cast/v1_curse', 'voice/hero/cast/v2_curse', 'voice/hero/cast/v3_curse',
  'voice/hero/cast/v1_fire', 'voice/hero/cast/v2_fire', 'voice/hero/cast/v3_fire',
  'voice/hero/cast/v1_damaged1', 'voice/hero/cast/v2_damaged1', 'voice/hero/cast/v3_damaged1',
];

export const audio = {
  ctx: null,
  buffers: new Map(),
  master: null,
  ambBus: null,
  ambSource: null,
  ambName: null,
  enabled: true,
  muted: false,

  async init() {
    if (this.ctx) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) { this.enabled = false; return; }
    this.ctx = new Ctx();
    // A limiter on the master so thirty units attacking at once cannot clip.
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.55;
    this.limiter = this.ctx.createDynamicsCompressor();
    this.limiter.threshold.value = -8;
    this.limiter.knee.value = 6;
    this.limiter.ratio.value = 12;
    this.limiter.attack.value = 0.004;
    this.limiter.release.value = 0.18;
    this.master.connect(this.limiter).connect(this.ctx.destination);

    // Separate buses, so a voice line can duck the bed without touching effects.
    this.sfxBus = this.ctx.createGain();
    this.sfxBus.gain.value = 1;
    this.sfxBus.connect(this.master);

    // A voice line should not fight the rain, so the bed runs through a node
    // that can be pulled down for the length of the line.
    this.ambDuck = this.ctx.createGain();
    this.ambDuck.gain.value = 1;
    this.ambDuck.connect(this.sfxBus);

    this.ambBus = this.ctx.createGain();
    this.ambBus.gain.value = 0;
    this.ambBus.connect(this.ambDuck);

    this.failed = [];
    const load = async (folder, name) => {
      try {
        const res = await fetch(`assets/audio/${folder}${name}.ogg`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buf = await res.arrayBuffer();
        this.buffers.set(name, await this.ctx.decodeAudioData(buf));
      } catch (err) {
        this.failed.push(`${name}: ${err.message}`);
        console.warn('audio failed', name, err.message);
      }
    };
    await Promise.all([
      ...SFX.map((n) => load('sfx/', n)),
      ...AMBIENCE.map((n) => load('', n)),
      ...VOICE.map((n) => load('', n)),
      load('', 'music/town'), load('', 'music/night'), load('', 'music/battle'), load('', 'music/victory'), load('', 'music/defeat'),
    ]);
  },

  // pos, when given, attenuates by distance from the camera and pans by side.
  play(name, gain = 1, rate = 1, pos = null) {
    if (this.muted || !this.enabled || !this.ctx || !this.buffers.has(name)) return;
    if (!Number.isFinite(gain) || !Number.isFinite(rate)) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.buffers.get(name);
    src.playbackRate.value = rate;
    const g = this.ctx.createGain();
    let vol = gain;

    let panner = null;
    if (pos) {
      const dx = pos.x - state.cameraTarget.x;
      const dz = pos.z - state.cameraTarget.z;
      const d = Math.hypot(dx, dz);
      vol *= Math.max(0, 1 - d / 46);
      if (vol <= 0.01) return;
      if (this.ctx.createStereoPanner) {
        panner = this.ctx.createStereoPanner();
        const right = Math.cos(state.cameraYaw);
        const side = (dx * right - dz * Math.sin(state.cameraYaw)) / 30;
        const pan = Math.max(-1, Math.min(1, side));
        if (Number.isFinite(pan)) panner.pan.value = pan;
        else console.warn('bad pan', JSON.stringify({ side, yaw: state.cameraYaw, x: pos.x, z: pos.z }));
      }
    }
    if (!Number.isFinite(vol) || vol <= 0.001) return;
    g.gain.value = vol;
    if (panner) src.connect(g).connect(panner).connect(this.sfxBus);
    else src.connect(g).connect(this.sfxBus);
    src.start();

    if (name.startsWith('voice/')) this.duckBedFor(src.buffer.duration / rate);
  },

  voice(name, gain = 0.5, pos = null) {
    if (!this.buffers.has(name)) return;
    this.play(name, gain, 0.94 + Math.random() * 0.12, pos);
  },

  // A slow drone bed, built from oscillators so no music file is needed.
  startMusic() {
    if (!this.ctx || this.music) return;
    const g = this.ctx.createGain();
    g.gain.value = 0;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 760;
    filter.Q.value = 0.6;
    const oscs = [55, 82.5, 110, 164.8].map((f, i) => {
      const o = this.ctx.createOscillator();
      o.type = i % 2 ? 'sine' : 'triangle';
      o.frequency.value = f;
      o.detune.value = (i - 1.5) * 4;
      const og = this.ctx.createGain();
      og.gain.value = i === 0 ? 0.5 : 0.22;
      // slow swell so the pad breathes
      const lfo = this.ctx.createOscillator();
      const lg = this.ctx.createGain();
      lfo.frequency.value = 0.03 + i * 0.011;
      lg.gain.value = 0.12;
      lfo.connect(lg).connect(og.gain);
      lfo.start();
      o.connect(og).connect(filter);
      o.start();
      return o;
    });
    filter.connect(g).connect(this.master);
    g.gain.setTargetAtTime(0.10, this.ctx.currentTime, 3);
    this.music = { g, filter, oscs };

    // A recorded town theme sits under the drone: the drone carries the night,
    // the track carries the day. Same gain and filter, so mood and ducking apply
    // to both without special cases.
    this.musicTrackName = null;
    this.setMusicTrack('music/town');
  },

  // One source at a time, crossfaded by the shared gain: the bed keeps playing,
  // only the recording behind it changes.
  setMusicTrack(name) {
    if (!this.ctx || !this.music || this.musicTrackName === name) return;
    if (this.ctx.state === 'closed') return;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    const buf = this.buffers.get(name);
    if (!buf) return;
    if (this.music.track) { try { this.music.track.stop(); } catch { /* already stopped */ } }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(this.music.filter);
    src.start();
    this.music.track = src;
    this.musicTrackName = name;
  },

  // A one-shot over the bed, for the moment a mission ends.
  playJingle(name) {
    if (!this.ctx || !this.music || !this.buffers.has(name)) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.buffers.get(name);
    src.connect(this.music.filter);
    src.start();
  },

  duckMusic(on) {
    if (!this.music) return;
    this.music.g.gain.setTargetAtTime(on ? 0.035 : (this.musicNight ? 0.075 : 0.10), this.ctx.currentTime, 0.8);
  },

  setMusicMood(mood) {
    if (!this.music) return;
    const night = mood === 'night' || mood === 'dusk';
    this.musicNight = night;
    this.music.filter.frequency.setTargetAtTime(night ? 320 : 820, this.ctx.currentTime, 2.5);
    this.music.g.gain.setTargetAtTime(night ? 0.075 : 0.10, this.ctx.currentTime, 2);
    this.setMusicTrack(trackForMood(mood));
  },

  startAmbience(name) {
    if (!this.ctx || !this.buffers.has(name) || this.ambName === name) return;
    if (this.ambSource) { try { this.ambSource.stop(); } catch { /* already stopped */ } }
    const src = this.ctx.createBufferSource();
    src.buffer = this.buffers.get(name);
    src.loop = true;
    src.connect(this.ambBus);
    src.start();
    this.ambSource = src;
    this.ambName = name;
    // set the level outright: a scheduled ramp from 0 read back as 0 and stayed silent
    this.ambBus.gain.cancelScheduledValues(this.ctx.currentTime);
    this.ambBus.gain.value = 0.22;
  },

  setAmbienceLevel(v) {
    if (this.ambBus) this.ambBus.gain.setTargetAtTime(v, this.ctx.currentTime, 1.5);
  },

  setMuted(m) {
    this.muted = m;
    this.applyVolume();
  },

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
    this.applyVolume();
  },

  applyVolume() {
    if (!this.master || !this.ctx) return;
    const target = this.muted ? 0 : 0.55 * (this.volume ?? 1);
    this.master.gain.setTargetAtTime(target, this.ctx.currentTime, 0.1);
  },

  // Pull the ambience down for the length of a spoken line, then let it back.
  duckBedFor(seconds) {
    if (!this.ambDuck || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.ambDuck.gain.cancelScheduledValues(now);
    this.ambDuck.gain.setTargetAtTime(0.25, now, 0.12);
    this.ambDuck.gain.setTargetAtTime(1, now + Math.max(0.3, seconds), 0.4);
  },

  resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
};
