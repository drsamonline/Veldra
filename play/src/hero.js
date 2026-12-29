// Veldra — the hero: the one unit the player drives.

import * as THREE from 'three';
import { HERO, SITE_COUNT, GRID } from './config.js';
import { sim, blockedAt } from './sim.js';
import { state, model, audio, terrainHeight, fitCharacter, ownMaterial, disposeObject } from './world.js';
import { makeAnimator, clipRate } from './anim.js';
import { spawnRing } from './fx.js';

export const hero = {
  cls: null,
  x: 0, z: 0,
  hp: 0, maxHp: 0, damage: 0, range: 0, speed: 0, ranged: false,
  level: 1, xp: 0, points: 0,
  cooldowns: {},
  buffs: { shield: 0, mark: 0, rally: 0, ward: 0 },
  mesh: null,
  alive: true,
  facing: 0,
  attacking: 0,
  sites: [],
  collected: 0,
  moveTarget: null,
};

const keys = new Set();
let mouseWorld = { x: 0, z: 0 };

export function heroKeys() { return keys; }
export function setMouseWorld(p) { if (p) mouseWorld = p; }

// The movement a key asks for, relative to the camera. W is up the screen, which
// is away from a camera that sits on the +sin/+cos side of the town.
export function moveVector(yaw, dx, dz) {
  const len = Math.hypot(dx, dz) || 1;
  const fwd = { x: -Math.sin(yaw), z: -Math.cos(yaw) };
  const right = { x: Math.cos(yaw), z: -Math.sin(yaw) };
  return { x: (fwd.x * -dz + right.x * dx) / len, z: (fwd.z * -dz + right.z * dx) / len };
}

export function moveHeroTo(p) {
  if (!hero.cls || !hero.alive || !p) return;
  hero.moveTarget = { x: p.x, z: p.z };
}

export function initHero(classId, spawn) {
  const def = HERO.classes[classId];
  if (!def) return null;
  hero.cls = classId;
  hero.maxHp = def.hp;
  hero.hp = def.hp;
  hero.damage = def.damage;
  hero.range = def.range;
  hero.speed = def.speed;
  hero.ranged = !!def.ranged;
  hero.level = 1;
  hero.xp = 0;
  hero.points = 0;
  hero.cooldowns = {};
  hero.alive = true;
  hero.x = spawn ? spawn.x : 0;
  hero.z = spawn ? spawn.z : 0;
  hero.home = { x: hero.x, z: hero.z };

  // a person, not a blob: the hero is a rigged ranger in the class colour
  // each class gets its own body from the adventurer pack
  const def0 = HERO.classes[hero.cls] || {};
  const m = model(def0.model || 'Male_Ranger');
  if (m) {
    const lift = fitCharacter(m, 2.0);
    hero.lift = Number.isFinite(lift) ? lift : 0;
    // The adventurer keeps its own textures. Painting the whole body in the
    // class colour turned a knight into an orange doll; the class is shown by a
    // ring at the feet and by the bar, not by a flat wash.
    m.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true;
      o.receiveShadow = true;
      if (o.material) {
        ownMaterial(o);
        o.material.metalness = 0;
        o.material.roughness = 0.85;
      }
    });
    m.position.set(hero.x, terrainHeight(hero.x, hero.z) + lift, hero.z);
    state.scene.add(m);
    hero.mesh = m;
    hero.animator = makeAnimator(m);
  }
  // A ring on the ground under the hero: the one cue that survives a crowd.
  const ringGeo = new THREE.RingGeometry(0.75, 1.05, 24);
  const ringMat = new THREE.MeshBasicMaterial({
    color: def.colour, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(hero.x, terrainHeight(hero.x, hero.z) + 0.06, hero.z);
  state.scene.add(ring);
  hero.ring = ring;
  return def;
}

export function heroDef() {
  return hero.cls ? HERO.classes[hero.cls] : null;
}

export function heroAbilities() {
  const d = heroDef();
  return d ? d.abilities : [];
}

// ---------------------------------------------------------------- movement

export function bindHeroKeys() {
  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;
    const k = e.key.toLowerCase();
    if (['w', 'a', 's', 'd'].includes(k)) keys.add(k);
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (['w', 'a', 's', 'd'].includes(k)) keys.delete(k);
  });
  window.addEventListener('blur', () => keys.clear());
}

export function stepHero(dt, enemies, soldiers) {
  if (!hero.cls || !hero.alive) return;
  const def = heroDef();

  // cooldowns and buffs
  for (const k of Object.keys(hero.cooldowns)) {
    const was = hero.cooldowns[k];
    hero.cooldowns[k] = Math.max(0, hero.cooldowns[k] - dt);
    if (was > 0 && hero.cooldowns[k] === 0) audio.play('hero/ability_ready', 0.3);
  }
  for (const k of Object.keys(hero.buffs)) {
    hero.buffs[k] = Math.max(0, hero.buffs[k] - dt);
  }

  // tap-to-move: walk to the point the player tapped
  if (hero.moveTarget) {
    const tx = hero.moveTarget.x - hero.x, tz = hero.moveTarget.z - hero.z;
    const d = Math.hypot(tx, tz);
    if (d < 0.8) {
      hero.moveTarget = null;
    } else {
      const step = Math.min(d, hero.speed * dt);
      hero.x += (tx / d) * step;
      hero.z += (tz / d) * step;
      hero.facing = Math.atan2(tx, tz);
      hero.moving = true;
    }
  }

  // movement, relative to the camera yaw
  let dx = 0, dz = 0;
  if (keys.has('w')) dz -= 1;
  if (keys.has('s')) dz += 1;
  if (keys.has('a')) dx -= 1;
  if (keys.has('d')) dx += 1;
  if (dx || dz) {
    const { x: mx, z: mz } = moveVector(state.cameraYaw, dx, dz);
    // A unit does not walk through a building. Each axis is tried on its own, so
    // a wall stops one direction and the other still slides along it. A unit
    // already standing inside something is never trapped: it walks out.
    const nx = hero.x + mx * hero.speed * dt;
    const nz = hero.z + mz * hero.speed * dt;
    if (blockedAt(hero.x, hero.z)) { hero.x = nx; hero.z = nz; }
    else if (!blockedAt(nx, nz)) { hero.x = nx; hero.z = nz; }
    else if (!blockedAt(nx, hero.z)) hero.x = nx;
    else if (!blockedAt(hero.x, nz)) hero.z = nz;
    hero.facing = Math.atan2(mx, mz);
    hero.moveTarget = null;
    hero.moving = true;
    // a footstep on a slow cadence, stone near a building and grass elsewhere
    hero.stepCd = (hero.stepCd || 0) - dt;
    if (hero.stepCd <= 0) {
      hero.stepCd = 0.34;
      const paved = sim.buildings.some((b) => b.built
        && Math.hypot((b.cx + b.w / 2) * 2 - GRID.half - hero.x,
          (b.cz + b.h / 2) * 2 - GRID.half - hero.z) < Math.max(b.w, b.h) * 2 + 2);
      audio.play(paved ? 'world/footstep_stone' : 'world/footstep_grass', 0.12,
        0.95 + Math.random() * 0.1, { x: hero.x, z: hero.z });
    }
    const lim = GRID.half - 3;
    hero.x = THREE.MathUtils.clamp(hero.x, -lim, lim);
    hero.z = THREE.MathUtils.clamp(hero.z, -lim, lim);
  }

  // auto-attack the nearest enemy in reach
  hero.attacking = Math.max(0, hero.attacking - dt);
  let target = null, bestD = Infinity;
  for (const e of enemies) {
    const d = Math.hypot(e.x - hero.x, e.z - hero.z);
    if (d < hero.range && d < bestD) { bestD = d; target = e; }
  }
  if (target) {
    const mult = 1 + (hero.buffs.mark > 0 ? 0.5 : 0);
    target.hp -= hero.damage * mult * dt;
    hero.attacking = 0.2;
    if (Math.random() < dt * 2.2) {
      const light = ['voice/hero/melee_attack1', 'voice/hero/melee_attack2', 'voice/hero/melee_attack3'];
      const heavy = ['voice/hero/melee_heavyattack1', 'voice/hero/melee_heavyattack2'];
      const pool = hero.cls === 'bastion' && Math.random() < 0.35 ? heavy : light;
      audio.play(pool[Math.floor(Math.random() * pool.length)], 0.18, 0.95 + Math.random() * 0.2);
    }
  }

  // pick up exploration sites
  for (const s of hero.sites) {
    if (s.taken) continue;
    if (Math.hypot(s.x - hero.x, s.z - hero.z) < HERO.pickupRadius) {
      s.taken = true;
      hero.collected += 1;
      if (s.mesh) { state.scene.remove(s.mesh); disposeObject(s.mesh); }
      s.onTake();
    }
  }

  if (hero.mesh) {
    hero.mesh.position.set(hero.x, terrainHeight(hero.x, hero.z) + (hero.lift || 0), hero.z);
    hero.mesh.rotation.y = hero.facing;
  }
  if (hero.ring) {
    hero.ring.position.set(hero.x, terrainHeight(hero.x, hero.z) + 0.06, hero.z);
    hero.ring.visible = hero.alive;
  }
  if (hero.animator) {
    const moving = dx !== 0 || dz !== 0 || !!hero.moveTarget;
    hero.animator.play(moving ? 'Jog_Fwd_Loop' : 'Idle_Loop', 0.18, clipRate(hero.speed, 'Jog_Fwd_Loop'));
    hero.animator.update(dt);
  }
}

// ---------------------------------------------------------------- abilities

export function castAbility(index, enemies, soldiers, effects) {
  const def = heroDef();
  if (!def || !hero.alive) return false;
  const ab = def.abilities[index];
  if (!ab) return false;
  if ((hero.cooldowns[ab.id] || 0) > 0) return false;

  const near = enemies.filter((e) => Math.hypot(e.x - hero.x, e.z - hero.z) <= (ab.radius || ab.dash || 8));
  hero.cooldowns[ab.id] = ab.cooldown;
  audio.play('hero/ability_cast', 0.5);
  const castPool = {
    warden: ['voice/hero/cast/v1_wind', 'voice/hero/cast/v2_wind', 'voice/hero/cast/v3_wind',
      'voice/hero/cast/v1_ice', 'voice/hero/cast/v2_ice', 'voice/hero/cast/v3_ice'],
    bastion: ['voice/hero/cast/v1_curse', 'voice/hero/cast/v2_curse', 'voice/hero/cast/v3_curse'],
    ember: ['voice/hero/cast/v1_fire', 'voice/hero/cast/v2_fire', 'voice/hero/cast/v3_fire'],
  }[hero.cls];
  const castLine = castPool ? castPool[Math.floor(Math.random() * castPool.length)] : null;
  if (ab.heal) {
    const heals = ['voice/hero/cast/v1_heal', 'voice/hero/cast/v2_heal', 'voice/hero/cast/v3_heal'];
    audio.voice(heals[Math.floor(Math.random() * heals.length)], 0.45);
  }
  else if (castLine) audio.voice(castLine, 0.45);

  if (ab.damage && ab.targets) {
    near.sort((a, b) => Math.hypot(a.x - hero.x, a.z - hero.z) - Math.hypot(b.x - hero.x, b.z - hero.z));
    for (const e of near.slice(0, ab.targets)) e.hp -= ab.damage;
  } else if (ab.damage) {
    for (const e of near) e.hp -= ab.damage;
  }
  if (ab.root) for (const e of near) e.rooted = Math.max(e.rooted || 0, ab.root);
  if (ab.mark) hero.buffs.mark = ab.mark;
  if (ab.block) hero.buffs.shield = ab.seconds;
  if (ab.armour) hero.buffs.ward = ab.seconds;
  if (ab.buff) hero.buffs.rally = ab.seconds;
  if (ab.heal) {
    const amount = ab.heal > 1 ? ab.heal : hero.maxHp * ab.heal;
    hero.hp = Math.min(hero.maxHp, hero.hp + amount);
    if (ab.radius) {
      for (const s of soldiers) {
        if (Math.hypot(s.x - hero.x, s.z - hero.z) < ab.radius) s.hp = Math.min(s.maxHp, s.hp + amount);
      }
    }
  }
  if (ab.burn) {
    for (const e of near) e.burn = { dps: ab.burn, seconds: ab.seconds };
  }
  if (ab.dash) {
    const dx = mouseWorld.x - hero.x, dz = mouseWorld.z - hero.z;
    const len = Math.hypot(dx, dz) || 1;
    hero.x += (dx / len) * ab.dash;
    hero.z += (dz / len) * ab.dash;
  }
  const ringColour = ab.heal ? 0x6fbf73 : ab.block || ab.armour || ab.buff ? 0x6f9fd8 : 0xd89a4e;
  const ringName = hero.cls === 'ember' ? 'ember_ring'
    : hero.cls === 'bastion' ? 'ring_feather' : 'ring_soft';
  spawnRing(hero.x, hero.z, ab.radius || ab.dash || 3, ringColour, 0.45, ringName);
  if (effects) effects.push({ x: hero.x, z: hero.z, r: ab.radius || ab.dash || 3, t: 0.45 });
  return true;
}

// ---------------------------------------------------------------- progress

export function addXp(amount) {
  hero.xp += amount;
  const table = HERO.xpPerLevel;
  while (hero.level < table.length && hero.xp >= table[hero.level]) {
    hero.level += 1;
    hero.points += 1;
    hero.maxHp += 12;
    if (hero.alive) hero.hp = hero.maxHp;
    hero.damage += 2;
    audio.play('hero/hero_levelup', 0.6);
  }
}

export function damageHero(amount) {
  if (!hero.alive) return;
  const blocking = hero.buffs.shield > 0;
  if (blocking) audio.play('combat/shield_block', 0.3, 0.95 + Math.random() * 0.1, { x: hero.x, z: hero.z });
  if (blocking && Math.random() < 0.25) {
    audio.play('voice/hero/melee_defend1', 0.3, 0.95 + Math.random() * 0.1, { x: hero.x, z: hero.z });
  } else if (Math.random() < 0.12) {
    const hurt = { warden: 'voice/hero/cast/v2_damaged1', bastion: 'voice/hero/cast/v3_damaged1',
      ember: 'voice/hero/cast/v1_damaged1' }[hero.cls];
    if (hurt && Math.random() < 0.5) audio.voice(hurt, 0.3, { x: hero.x, z: hero.z });
    else {
      const hits = ['voice/hero/melee_hit1', 'voice/hero/melee_hit2', 'voice/hero/melee_hit3'];
      audio.voice(hits[Math.floor(Math.random() * hits.length)], 0.32, { x: hero.x, z: hero.z });
    }
  }
  if (amount >= 12 && Math.random() < 0.4) {
    audio.play(Math.random() < 0.5 ? 'voice/hero/melee_crit1' : 'voice/hero/melee_crit2',
      0.3, 1, { x: hero.x, z: hero.z });
  }
  const block = blocking ? 0.6 : 0;
  const armour = hero.buffs.ward > 0 ? 0.2 : 0;
  hero.hp -= amount * (1 - block) * (1 - armour);
  if (hero.hp <= 0) {
    hero.hp = 0;
    hero.alive = false;
    if (hero.animator) hero.animator.once('Death01');
    if (hero.mesh) hero.mesh.visible = false;
    audio.voice(Math.random() < 0.5 ? 'voice/hero/melee_death1' : 'voice/hero/melee_death2', 0.6, { x: hero.x, z: hero.z });
  }
}

export function reviveHero() {
  hero.alive = true;
  hero.hp = hero.maxHp * 0.6;
  if (hero.mesh) hero.mesh.visible = true;
  if (hero.home) { hero.x = hero.home.x; hero.z = hero.home.z; }
}

// ---------------------------------------------------------------- sites

export function placeSites(rng, onTake) {
  hero.sites = [];
  const kinds = ['cache', 'ruin', 'survivors', 'lair'];
  for (let i = 0; i < SITE_COUNT; i++) {
    const a = rng() * Math.PI * 2;
    const r = 26 + rng() * (GRID.half - 34);
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const kind = kinds[Math.floor(rng() * kinds.length)];

    // A real object marks the place, with a low glowing ring so it can be found
    // from the game camera.
    const SITE_MODEL = {
      cache: 'Crate_Stack1',
      ruin: 'Mountain_Single',
      survivors: 'Barrel',
      lair: 'Mine',
    };
    const SITE_TINT = { cache: 0xd8a84e, ruin: 0x8a7ad0, survivors: 0x5aa0d0, lair: 0x9a4a4a };
    const group = new THREE.Group();
    group.position.set(x, terrainHeight(x, z), z);
    const body = model(SITE_MODEL[kind]);
    if (body) {
      fitCharacter(body, kind === 'ruin' ? 3.4 : 2.0);
      body.traverse((o) => {
        if (o.isMesh && o.material) {
          ownMaterial(o);
          o.material.emissive = new THREE.Color(SITE_TINT[kind]);
          o.material.emissiveIntensity = 0.25;
        }
      });
      group.add(body);
    }
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.6, 2.1, 20),
      new THREE.MeshBasicMaterial({
        color: SITE_TINT[kind], transparent: true, opacity: 0.55,
        side: THREE.DoubleSide, depthWrite: false,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.12;
    group.add(ring);
    state.scene.add(group);
    const mesh = group;

    hero.sites.push({ x, z, kind, mesh, taken: false, onTake: () => onTake(kind, x, z) });
  }
}

