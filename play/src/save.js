// Veldra — save and load. One slot in localStorage, plus export and import.

import { sim, placeAtCell, refreshBuildingMesh, setChargeBuilds, setDifficulty, message } from './sim.js';
import { hero, initHero } from './hero.js';

const KEY = 'veldra.save.v1';
const VERSION = 1;

export function serialize() {
  return {
    v: VERSION,
    savedAt: new Date().toISOString(),
    seed: sim.seed,
    biomeKey: sim.biomeKey || null,
    missionId: sim.mission ? sim.mission.id : null,
    site: { cx: sim.townCentre.cx, cz: sim.townCentre.cz },
    clock: { phase: sim.phase, phaseTime: sim.phaseTime, dayNumber: sim.dayNumber, speed: sim.speed },
    resources: { ...sim.resources },
    population: sim.population,
    happiness: sim.happiness,
    research: [...sim.research],
    age: sim.age,
    waveNumber: sim.waveNumber,
    kills: sim.kills || 0,
    difficulty: sim.difficulty || 'normal',
    season: sim.season || 0,
    weather: sim.weather || 'clear',
    zones: sim.zones.map((z) => ({ type: z.type, cx: z.cx, cz: z.cz, rot: z.rot || 0 })),
    buildings: sim.buildings.map((b) => ({
      type: b.type, tier: b.tier, built: b.built, progress: b.progress, hp: b.hp,
    })),
    hero: hero.cls
      ? { cls: hero.cls, x: hero.x, z: hero.z, level: hero.level, xp: hero.xp, hp: hero.hp }
      : null,
  };
}

export function hasSave() {
  try { return !!localStorage.getItem(KEY); } catch { return false; }
}

export function readSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || data.v !== VERSION) return null;
    return data;
  } catch { return null; }
}

// A full browser store used to fail without a word, and an autosave that fails
// silently is worse than one that says so: the run looks saved and is not.
let warnedFull = false;

export function writeSave() {
  try {
    const data = serialize();
    localStorage.setItem(KEY, JSON.stringify(data));
    warnedFull = false;
    return data;
  } catch (err) {
    if (!warnedFull) {
      warnedFull = true;
      const full = err && (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED');
      message(full
        ? 'Browser storage is full: export the run to a file'
        : 'This run could not be saved', 'warn');
    }
    return null;
  }
}

export function clearSave() {
  try { localStorage.removeItem(KEY); } catch { /* storage unavailable */ }
}

// Rebuild a run from a save. Zones are replayed in order, so the building list
// comes out in the same order it was written.
export function restore(data) {
  setChargeBuilds(false);
  try {
    for (const z of data.zones || []) {
      placeAtCell(z.type, z.cx, z.cz, z.rot || 0);
    }
  } finally {
    setChargeBuilds(true);
  }

  const saved = data.buildings || [];
  const n = Math.min(saved.length, sim.buildings.length);
  for (let i = 0; i < n; i++) {
    const b = sim.buildings[i];
    const s = saved[i];
    if (!s || s.type !== b.type) continue;
    b.tier = s.tier ?? 0;
    b.built = !!s.built;
    b.progress = s.progress ?? 1;
    if (b.built) {
      b.hp = s.hp ?? b.maxHp;
      refreshBuildingMesh(b);
    } else if (!sim.queue.includes(b)) {
      sim.queue.push(b);
    }
  }

  sim.resources = { ...sim.resources, ...(data.resources || {}) };
  sim.population = data.population ?? sim.population;
  sim.happiness = data.happiness ?? sim.happiness;
  sim.research = [...(data.research || [])];
  sim.age = data.age || 1;
  sim.waveNumber = data.waveNumber || 0;
  sim.kills = data.kills || 0;
  setDifficulty(data.difficulty || 'normal');
  sim.season = data.season || 0;
  sim.weather = data.weather === 'rain' ? 'rain' : 'clear';
  sim.phase = data.clock?.phase || 'dawn';
  sim.phaseTime = data.clock?.phaseTime || 0;
  sim.dayNumber = data.clock?.dayNumber || 1;
  sim.speed = data.clock?.speed || 1;
  sim.awaitingDraft = false;
  sim.running = true;

  if (data.hero?.cls) {
    initHero(data.hero.cls, { x: data.hero.x, z: data.hero.z });
    hero.level = data.hero.level || 1;
    hero.xp = data.hero.xp || 0;
    hero.hp = Math.min(hero.maxHp, data.hero.hp || hero.maxHp);
    hero.x = data.hero.x;
    hero.z = data.hero.z;
  }
  return true;
}
