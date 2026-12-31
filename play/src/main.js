// Every binding in the game, in one place. A key may appear once: the check in
// tools/test.mjs fails if two actions claim the same key, which is how the
// watchtower lost its hotkey and how R stopped rotating walls.
export const ABILITY_KEYS = ['q', 'e', 'c', 'f'];

export const CONTROLS = [
  { id: 'escape', keys: ['escape'], label: 'Cancel the armed zone' },
  { id: 'pause', keys: [' '], label: 'Pause' },
  { id: 'demolish', keys: ['x'], label: 'Demolish' },
  { id: 'turn-left', keys: ['['], label: 'Turn the view left' },
  { id: 'turn-right', keys: [']'], label: 'Turn the view right' },
  { id: 'slower', keys: [',', '-'], label: 'Slower' },
  { id: 'faster', keys: ['.', '='], label: 'Faster' },
];

export const CONTROL_BY_KEY = (() => {
  const map = {};
  for (const c of CONTROLS) for (const k of c.keys) map[k] = c;
  return map;
})();

// Veldra — bootstrap, frame loop, interface.

import * as THREE from 'three';
import { GRID, ZONES, RESOURCES, RESOURCE_LABEL, CLOCK, BRANCH_LABEL, HERO, MAP, RESEARCH, DIFFICULTY, DIFFICULTY_ORDER } from './config.js';
import { initWorld, state, pickGround, panCamera, audio, updateCamera, zoomBy, scatterResources, terrainHeight, followTarget, makeRng, showCandidates, rotateBy, disposeObject } from './world.js';
import {
  sim, initSim, placeZone, placeAtCell, canPlace, updateSim, phaseLength,
  message, cellCentre, worldToCell, builders, setPhase, zoneDims, zoneUnlocked, unlockText, nextAgeCost,
  takeCard, canAdvanceAge, advanceAge, mods, setDifficulty, difficulty, season, isWinter, sight,
  snapWall, freeSpotNear, demolishBuilding,
} from './sim.js';
import { hero, initHero, heroDef, castAbility, bindHeroKeys, setMouseWorld, moveHeroTo } from './hero.js';
import { iconFor } from './icons.js';
import { hasSave, readSave, writeSave, clearSave, restore } from './save.js';
import { MISSIONS, ACTS, actFor, isActOpening, loadCampaign, saveCampaign, objectiveText } from './missions.js';
import { eventDef, resolveEvent } from './events.js';

const BUILD = 'v0.8.44 · 2026-12-31';
const RESEARCH_BY_ID = Object.fromEntries(RESEARCH.map((r) => [r.id, r]));

let selectedZone = null;
let brushRot = 0;
let audioReady = false;
let demolish = false;
const HINT = document.getElementById('hint') ? document.getElementById('hint').textContent : '';
let rendering = true;
let simLoop = true;
let ghost = null;
let last = performance.now();
let accumulator = 0;
const STEP = 1 / 60;

const el = (id) => document.getElementById(id);

async function boot() {
  const canvas = el('view');

  const saved = hasSave() ? readSave() : null;
  if (saved) {
    const resume = await askResume(saved);
    if (resume) { await startFromSave(canvas, saved); return; }
    clearSave();
  }

  const params = new URLSearchParams(location.search);
  const campaign = loadCampaign();
  // The difficulty is decided before the mission picker, because the cards show
  // the kill quota for the tier in force.
  const tier = DIFFICULTY[params.get('diff')] ? params.get('diff')
    : (DIFFICULTY[loadSettings().difficulty] ? loadSettings().difficulty : 'normal');
  const forced = Number(params.get('mission'));
  const mission = params.get('free') ? null
    : (forced ? MISSIONS.find((x) => x.id === forced) || null : await askMission(campaign, tier));
  const seed = mission
    ? 7000 + mission.id * 31
    : (Number(params.get('seed')) || Math.floor(Math.random() * 1e9));
  const rng = makeRng(seed);
  const biomeKeys = Object.keys(MAP.biomes);
  const biomeKey = mission ? mission.biome
    : (params.get('biome') && MAP.biomes[params.get('biome')]
      ? params.get('biome') : biomeKeys[Math.floor(rng() * biomeKeys.length)]);
  const biome = MAP.biomes[biomeKey];

  await initWorld(canvas, { seed, biome });
  scatterResources(seed, biome);

  window.__map = { seed, biomeKey, biome };
  window.__save = { writeSave, clearSave, readSave };

  const candidates = makeCandidates(rng);
  const markers = showCandidates(candidates, cellCentre);
  renderSitePicker(candidates, biome, (chosen) => {
    state.scene.remove(markers);
    initSim({ site: chosen, biome, seed, mission, difficulty: tier });
    sim.biomeKey = biomeKey;
    sim.onMissionComplete = (mm) => onMissionComplete(mm, campaign);
    if (tier !== 'normal') message(`${DIFFICULTY[tier].name} difficulty`, 'info');
    if (mission) {
      message(`Mission ${mission.id}: ${mission.name}`, 'good');
      if (mission.story) message(mission.story, 'info');
      if (isActOpening(mission.id)) {
        const act = actFor(mission.id);
        message(`Act ${act.id} · ${act.name}`, 'good');
        message(act.line, 'info');
      }
    }
    window.__veldra = { sim, placeZone, ZONES, state, setPhase, step: (dt) => updateSim(dt),
      takeCard, canAdvanceAge, advanceAge, mods, setSpeed, hero, zoneUnlocked, unlockText, castAbility,
      resolveEvent, eventDef,
      setRendering: (v) => { rendering = v; },
      setSimLoop: (v) => { simLoop = v; },
      getBrushRot: () => brushRot };
    buildPalette();
    makeGhost();
    bindHeroKeys();
    bindSpeedButtons();
    bindUiToggle();
    bindSaveButton();
    bindMuteButton();
    bindRotateButtons();
    sim.onDawn = () => { writeSave(); };
    renderClassPicker();
  });

  bindInput(canvas);
  el('build-stamp').textContent = `${BUILD} · seed ${seed} · ${DIFFICULTY[tier].name.toLowerCase()}`;
  el('biome').textContent = biome.name;
  el('loading').classList.add('hidden');
  requestAnimationFrame(frame);
}

function demolishAt(p) {
  const hit = sim.buildings.find((b) => {
    if (!b.built || !b.mesh || b.type === 'centre') return false;
    const x0 = -GRID.half + b.cx * GRID.cellSize;
    const z0 = -GRID.half + b.cz * GRID.cellSize;
    return p.x >= x0 && p.x <= x0 + b.w * GRID.cellSize && p.z >= z0 && p.z <= z0 + b.h * GRID.cellSize;
  });
  return hit ? demolishBuilding(hit) : false;
}

function askMission(campaign, tier = 'normal') {
  return new Promise((resolve) => {
    const wrap = el('mission-cards');
    const cards = MISSIONS.map((mi) => {
      const opensAct = isActOpening(mi.id);
      const locked = mi.id > campaign.unlocked;
      const done = campaign.completed.includes(mi.id);
      const act = actFor(mi.id);
      const header = opensAct ? `<div style="width:100%;margin:10px 0 2px;color:#d89a4e;font-size:11px;letter-spacing:.14em;text-transform:uppercase">Act ${act.id} · ${act.name}</div>` : '';
      return header + `<button class="rcard${locked ? ' locked' : ''}${done ? ' done' : ''}" data-id="${mi.id}" ${locked ? 'disabled' : ''}>
        <span class="branch" style="color:#d89a4e">mission ${mi.id}</span>
        <span class="rname">${mi.name}</span>
        <span class="rdesc">${objectiveText(mi, tier)}</span>
        <span class="story">${mi.story || ''}</span>
      </button>`;
    }).join('');
    wrap.innerHTML = cards + `<button class="rcard" data-free="1">
      <span class="branch" style="color:#7fa85c">free</span>
      <span class="rname">Free play</span>
      <span class="rdesc">Endless survival on a random map.</span>
    </button>`;
    wrap.querySelectorAll('.rcard').forEach((b) => {
      b.addEventListener('click', () => {
        if (b.classList.contains('locked')) return;
        el('missions').classList.remove('shown');
        resolve(b.dataset.free ? null : MISSIONS.find((x) => x.id === Number(b.dataset.id)));
      });
    });
    el('missions').classList.add('shown');
  });
}

function onMissionComplete(mission, campaign) {
  const next = MISSIONS.find((x) => x.id === mission.id + 1);
  campaign.completed = [...new Set([...campaign.completed, mission.id])];
  campaign.unlocked = Math.max(campaign.unlocked, next ? next.id : mission.id);
  saveCampaign(campaign);
  clearSave();

  el('victory-title').textContent = `${mission.name} complete`;
  const storyEl = el('victory-story');
  if (storyEl) storyEl.textContent = mission.epilogue || '';
  audio.playJingle('music/victory');
  el('victory-sub').textContent = next ? `Mission ${next.id} unlocked: ${next.name}` : 'That is the campaign.';
  el('victory-next').style.display = next ? '' : 'none';
  el('victory-next-desc').textContent = next ? objectiveText(next, sim.difficulty) : '';
  el('victory-next').onclick = () => { location.search = next ? `?mission=${next.id}` : '?free=1'; };
  el('victory-free').onclick = () => {
    el('victory').classList.remove('shown');
    sim.running = true;
    sim.mission = null;
  };
  el('victory').classList.add('shown');
}

function askResume(saved) {
  return new Promise((resolve) => {
    el('resume-detail').textContent =
      `Day ${saved.clock?.dayNumber || 1} · ${saved.biomeKey || 'map'} · seed ${saved.seed}`;
    el('resume').classList.add('shown');
    el('resume-continue').addEventListener('click', () => {
      el('resume').classList.remove('shown');
      resolve(true);
    }, { once: true });
    el('resume-new').addEventListener('click', () => {
      el('resume').classList.remove('shown');
      resolve(false);
    }, { once: true });
  });
}

async function startFromSave(canvas, data) {
  const biomeKey = data.biomeKey && MAP.biomes[data.biomeKey] ? data.biomeKey : 'temperate';
  const biome = MAP.biomes[biomeKey];
  await initWorld(canvas, { seed: data.seed, biome });
  scatterResources(data.seed, biome);
  window.__map = { seed: data.seed, biomeKey, biome };
  window.__save = { writeSave, clearSave, readSave };

  const mission = data.missionId ? (MISSIONS.find((x) => x.id === data.missionId) || null) : null;
  initSim({ site: data.site, biome, seed: data.seed, mission, difficulty: data.difficulty });
  sim.biomeKey = biomeKey;
  sim.onMissionComplete = (mm) => onMissionComplete(mm, loadCampaign());
  restore(data);

  window.__veldra = { sim, placeZone, ZONES, state, setPhase, step: (dt) => updateSim(dt),
    takeCard, canAdvanceAge, advanceAge, mods, setSpeed, hero, zoneUnlocked, unlockText, castAbility,
    resolveEvent, eventDef,
    setRendering: (v) => { rendering = v; },
    setSimLoop: (v) => { simLoop = v; },
    getBrushRot: () => brushRot };

  buildPalette();
  makeGhost();
  bindHeroKeys();
  bindSpeedButtons();
  bindUiToggle();
  bindSaveButton();
  bindMuteButton();
  bindRotateButtons();
  sim.onDawn = () => { writeSave(); };

  if (hero.cls) {
    el('hero-bar').classList.add('shown');
    document.body.classList.add('has-hero');
  } else {
    renderClassPicker();
  }

  bindInput(canvas);
  el('build-stamp').textContent = `${BUILD} · seed ${data.seed} · ${DIFFICULTY[sim.difficulty].name.toLowerCase()}`;
  el('biome').textContent = biome.name;
  el('loading').classList.add('hidden');
  requestAnimationFrame(frame);
}

function bindRotateButtons() {
  el('rot-left').addEventListener('click', () => rotateBy(-Math.PI / 8));
  el('rot-right').addEventListener('click', () => rotateBy(Math.PI / 8));
  el('zoom-in').addEventListener('click', () => zoomBy(-0.18));
  el('zoom-out').addEventListener('click', () => zoomBy(0.18));
  el('brush-rot').addEventListener('click', () => {
    if (!turnBrush()) message('Nothing to turn', 'info');
  });
}

function bindMuteButton() {
  bindSettings();
  el('mute').addEventListener('click', () => {
    unlockAudio();
    audio.setMuted(!audio.muted);
    el('mute').textContent = audio.muted ? '🔇' : '🔊';
  });
}

function exportSave() {
  const data = writeSave();
  if (!data) { message('Could not read the run', 'warn'); return; }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `veldra-seed${data.seed}-day${data.clock?.dayNumber || 1}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  message('Run exported', 'good');
}

function importSave(file) {
  const reader = new FileReader();
  reader.onload = () => {
    let data;
    try {
      data = JSON.parse(String(reader.result));
    } catch {
      message('That file is not a Veldra run', 'warn');
      return;
    }
    const ok = data && data.v === 1 && Number.isFinite(data.seed)
      && data.site && Array.isArray(data.zones) && Array.isArray(data.buildings);
    if (!ok) { message('That file is not a Veldra run', 'warn'); return; }
    try {
      localStorage.setItem('veldra.save.v1', JSON.stringify(data));
    } catch {
      message('Could not store the run', 'warn');
      return;
    }
    message('Run imported. Reloading.', 'good');
    setTimeout(() => location.reload(), 600);
  };
  reader.readAsText(file);
}

const SETTINGS_KEY = 'veldra.settings.v1';

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* storage blocked */ }
  return { motion: 'full', volume: 1, difficulty: 'normal' };
}

function saveSettings(s) {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch { /* storage blocked */ }
}

function applySettings(s) {
  state.reducedMotion = s.motion === 'reduced';
  if (state.trauma) state.trauma = 0;
  audio.setVolume(s.volume);
}

function bindSettings() {
  const settings = loadSettings();
  const panel = el('settings-panel');
  const motion = el('set-motion');
  const volume = el('set-volume');
  const tier = el('set-diff');
  if (tier) {
    if (!DIFFICULTY[settings.difficulty]) settings.difficulty = 'normal';
    tier.innerHTML = DIFFICULTY_ORDER
      .map((id) => `<option value="${id}">${DIFFICULTY[id].name}</option>`).join('');
    // the run in progress wins over the stored setting: the panel shows the
    // terms the town is actually living under
    if (DIFFICULTY[sim.difficulty]) settings.difficulty = sim.difficulty;
    tier.value = settings.difficulty;
    saveSettings(settings);
    tier.addEventListener('change', () => {
      settings.difficulty = DIFFICULTY[tier.value] ? tier.value : 'normal';
      saveSettings(settings);
      // a run in progress takes the new tier from the next night, so a player
      // who has misjudged the night can step it down without losing the town
      setDifficulty(settings.difficulty);
      const note = el('set-diff-note');
      if (note) note.textContent = `${DIFFICULTY[difficulty().id].note} Applies from the next night.`;
      message(`Difficulty: ${DIFFICULTY[difficulty().id].name}`, 'info');
    });
    const note = el('set-diff-note');
    if (note) note.textContent = DIFFICULTY[settings.difficulty].note;
  }
  motion.value = settings.motion;
  volume.value = String(Math.round(settings.volume * 100));
  applySettings(settings);

  el('settings').addEventListener('click', () => panel.classList.toggle('shown'));
  motion.addEventListener('change', () => {
    settings.motion = motion.value;
    saveSettings(settings);
    applySettings(settings);
  });
  volume.addEventListener('input', () => {
    settings.volume = Number(volume.value) / 100;
    saveSettings(settings);
    applySettings(settings);
  });
}

function bindSaveButton() {
  el('export').addEventListener('click', exportSave);
  el('import').addEventListener('click', () => el('import-file').click());
  el('import-file').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) importSave(f);
    e.target.value = '';
  });
  el('save').addEventListener('click', () => {
    const ok = !!writeSave();
    message(ok ? 'Run saved' : 'Could not save', ok ? 'good' : 'warn');
  });
}

function unlockAudio() {
  if (audioReady) return;
  audioReady = true;
  audio.init().then(() => {
    audio.resume();
    const biomeName = (state.biome && state.biome.name) || '';
    // a desert does not get rain
    if (biomeName === 'Arid oasis') return;
    const beds = ['ambience/rain_porch_01', 'ambience/rain_porch_02', 'ambience/rain_chimney_01'];
    audio.startMusic();
    audio.startAmbience(beds[Math.floor(Math.random() * beds.length)]);
  }).catch(() => { /* audio is optional */ });
}

function bindSpeedButtons() {
  document.querySelectorAll('.spd[data-speed]').forEach((b) => {
    b.addEventListener('click', () => setSpeed(Number(b.dataset.speed)));
  });
  setSpeed(1);
  el('pause').addEventListener('click', togglePause);
}

function bindUiToggle() {
  el('ui-toggle').addEventListener('click', () => document.body.classList.toggle('ui-collapsed'));
  // phones start with the panels out of the way
  if (window.innerWidth < 760) document.body.classList.add('ui-collapsed');
}

function makeCandidates(rng) {
  const out = [];
  const base = rng() * Math.PI * 2;
  for (let i = 0; i < MAP.siteCount; i++) {
    const a = base + (i * Math.PI * 2) / MAP.siteCount + (rng() - 0.5) * 0.5;
    const r = MAP.minSiteGap + rng() * 12;
    const cx = Math.round((Math.cos(a) * r + GRID.half) / GRID.cellSize) - 3;
    const cz = Math.round((Math.sin(a) * r + GRID.half) / GRID.cellSize) - 3;
    out.push({
      cx: Math.max(4, Math.min(GRID.cells - 11, cx)),
      cz: Math.max(4, Math.min(GRID.cells - 11, cz)),
      angle: a,
    });
  }
  return out;
}

function renderSitePicker(candidates, biome, onPick) {
  const wrap = el('site-cards');
  el('picksite-sub').textContent =
    `${biome.name}. ${biome.note}`;
  const compass = (a) => {
    const n = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    return ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'][
      Math.round(n / (Math.PI / 4)) % 8
    ];
  };
  wrap.innerHTML = candidates.map((c, i) => `
    <button class="rcard" data-i="${i}">
      <span class="branch" style="color:#7fa85c">site ${i + 1}</span>
      <span class="rname">${compass(c.angle).replace(/^./, (s) => s.toUpperCase())} ground</span>
      <span class="rdesc">${Math.round(c.cx)} · ${Math.round(c.cz)} on the grid</span>
    </button>`).join('');
  wrap.querySelectorAll('.rcard').forEach((b) => {
    b.addEventListener('click', () => {
      el('picksite').classList.remove('shown');
      onPick(candidates[Number(b.dataset.i)]);
    });
  });
  el('picksite').classList.add('shown');
}

function renderClassPicker() {
  const wrap = el('class-cards');
  wrap.innerHTML = Object.entries(HERO.classes).map(([id, c]) => `
    <button class="rcard" data-cls="${id}">
      <span class="branch" style="color:#d89a4e">${c.hp} HP · ${c.ranged ? 'ranged' : 'melee'}</span>
      <span class="rname">${c.name}</span>
      <span class="rdesc">${c.blurb}</span>
    </button>`).join('');
  wrap.querySelectorAll('.rcard').forEach((b) => {
    b.addEventListener('click', () => {
      const t = sim.townCentre;
      // Outside the town centre, not inside it: a hero spawned on the building's
      // own cell stands in the middle of a solid block.
      const c = t ? cellCentre(t.cx + t.w / 2 - 0.5, t.cz + t.h / 2 - 0.5) : { x: 0, z: 0 };
      const home = freeSpotNear(c.x, c.z + (t ? t.h * GRID.cellSize * 0.5 + 3 : 0));
      initHero(b.dataset.cls, home);
      el('pickclass').classList.remove('shown');
      el('hero-bar').classList.add('shown');
      document.body.classList.add('has-hero');
      unlockAudio();
    });
  });
  el('pickclass').classList.add('shown');
}

function renderAbilityBar() {
  const def = heroDef();
  if (!def) return;
  const wrap = el('abilities');
  const sig = def.abilities.map((a) => a.id + (hero.cooldowns[a.id] > 0 ? Math.ceil(hero.cooldowns[a.id]) : '')).join('|');
  if (wrap.dataset.sig === sig) return;
  wrap.dataset.sig = sig;
  wrap.innerHTML = def.abilities.map((a) => {
    const cd = hero.cooldowns[a.id] || 0;
    return `<div class="ab${cd > 0 ? '' : ' ready'}" data-ab="${a.id}">
      <span class="k">${a.key}</span><span class="n">${a.name}</span>
      ${cd > 0 ? `<span class="cd">${Math.ceil(cd)}</span>` : ''}
    </div>`;
  }).join('');
}

let paletteSig = '';

function buildPalette() {
  const wrap = el('palette');
  const sig = Object.keys(ZONES).map((k) => `${k}:${zoneUnlocked(k) ? 1 : 0}`).join(',');
  if (sig === paletteSig) return;
  paletteSig = sig;
  wrap.innerHTML = '';
  // The catalogue carries a category for every zone and the palette had never
  // read it. The entries are grouped, not merely labelled: the catalogue order
  // interleaves the two, so the grouping is a sort.
  const order = ['econ', 'mil'];
  const entries = Object.entries(ZONES).sort((a, b) => {
    const ia = order.indexOf(a[1].cat);
    const ib = order.indexOf(b[1].cat);
    return (ia < 0 ? order.length : ia) - (ib < 0 ? order.length : ib);
  });
  let shownCat = null;
  for (const [key, z] of entries) {
    const open = zoneUnlocked(key);
    if (z.cat && z.cat !== shownCat) {
      shownCat = z.cat;
      const head = document.createElement('div');
      head.className = 'palette-cat';
      head.textContent = z.cat === 'mil' ? 'Military' : 'Economy';
      wrap.appendChild(head);
    }
    const btn = document.createElement('button');
    btn.className = 'zone-btn' + (open ? '' : ' locked') + (z.cat ? ` cat-${z.cat}` : '');
    btn.dataset.zone = key;
    btn.dataset.cat = z.cat || '';
    const cost = Object.entries(z.cost).map(([r, v]) => `${v} ${RESOURCE_LABEL[r].toLowerCase()}`).join(' · ');
    btn.innerHTML = open
      ? `${iconFor(key)}<span class="key">${z.key}</span><span class="zname">${z.label}</span><span class="zcost">${cost}</span>`
      : `${iconFor(key)}<span class="key">${z.key}</span><span class="zname">${z.label}</span><span class="zlock">${unlockText(key)}</span>`;
    btn.addEventListener('click', () => { if (zoneUnlocked(key)) selectZone(key); });
    btn.addEventListener('pointerenter', () => audio.play('ui/ui_hover', 0.18));
    wrap.appendChild(btn);
  }
}

function setSpeed(n) {
  sim.speed = n;
  sim.paused = false;
  document.querySelectorAll('.spd[data-speed]').forEach((b) => {
    b.classList.toggle('active', Number(b.dataset.speed) === n);
  });
  const pause = el('pause');
  if (pause) {
    pause.classList.remove('active');
    pause.textContent = '❚❚';
  }
}

function togglePause() {
  sim.paused = !sim.paused;
  const pause = el('pause');
  if (pause) {
    pause.classList.toggle('active', sim.paused);
    pause.textContent = sim.paused ? '▶' : '❚❚';
  }
  document.querySelectorAll('.spd[data-speed]').forEach((b) => {
    b.classList.toggle('active', !sim.paused && Number(b.dataset.speed) === sim.speed);
  });
}

// Only a building that says it turns will turn. A farm rotated to face east is
// the same farm, and the footprint swap only ever confuses the placement.
// R turns a building that turns, Shift+R turns it back. A wall also turns
// itself when it snaps to a neighbour, so a run never has to be lined up by hand.
function turnBrush(step = 1) {
  if (!selectedZone) return false;
  const z = ZONES[selectedZone];
  if (!z || !z.rotatable) {
    message(`${z ? z.label : 'That'} does not turn`, 'info');
    return false;
  }
  brushRot = (brushRot + (step > 0 ? 1 : 3)) % 4;
  message(`Facing ${['north', 'east', 'south', 'west'][brushRot]}`, 'info');
  return true;
}

// Where a zone would land: the cell under the pointer, snapped if it is a wall.
// The ghost and the click both read this, so what is drawn is what is placed.
function spotFor(type, worldX, worldZ, rot) {
  const [w, h] = zoneDims(type, rot);
  const c = worldToCell(worldX, worldZ);
  return snapWall(type, c.cx - Math.floor(w / 2), c.cz - Math.floor(h / 2), rot);
}

function placeZoneAt(type, worldX, worldZ, rot) {
  const spot = spotFor(type, worldX, worldZ, rot);
  return placeAtCell(type, spot.cx, spot.cz, spot.rot);
}

function selectZone(key) {
  const was = selectedZone;
  selectedZone = selectedZone === key ? null : key;
  audio.play(selectedZone ? 'ui/ui_open' : 'ui/ui_close', 0.35);
  // a building that does not turn starts square
  if (!selectedZone || !ZONES[selectedZone] || !ZONES[selectedZone].rotatable) brushRot = 0;
  document.querySelectorAll('.zone-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.zone === selectedZone);
  });
  if (ghost) ghost.visible = !!selectedZone;
  if (state.buildGrid) state.buildGrid.visible = !!selectedZone;
}

function makeGhost() {
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ color: 0x66ddaa, transparent: true, opacity: 0.32, depthWrite: false });
  ghost = new THREE.Mesh(geo, mat);
  ghost.visible = false;
  state.scene.add(ghost);
}

function bindInput(canvas) {
  canvas.addEventListener('pointermove', (e) => {
    setMouseWorld(pickGround(e.clientX, e.clientY));
    if (!selectedZone) { ghost.visible = false; return; }
    const p = pickGround(e.clientX, e.clientY);
    if (!p) { ghost.visible = false; return; }
    ghost.visible = true;
    // The plot shows the wall where it will actually go, snap included, so the
    // green rectangle is the answer and not a suggestion.
    const spot = spotFor(selectedZone, p.x, p.z, brushRot);
    const [w, h] = zoneDims(selectedZone, spot.rot);
    const centre = cellCentre(spot.cx + w / 2 - 0.5, spot.cz + h / 2 - 0.5);
    ghost.position.set(centre.x, terrainHeight(centre.x, centre.z) + 0.12, centre.z);
    ghost.scale.set(w * GRID.cellSize, 1, h * GRID.cellSize);
    ghost.material.color.setHex(canPlace(selectedZone, spot.cx, spot.cz, spot.rot) ? 0x66ddaa : 0xdd6666);
  });

  // The brush stays active after a placement, so a wall run or a row of farms is one
  // selection. Escape or a right-click clears it.
  canvas.addEventListener('click', (e) => {
    unlockAudio();
    if (demolish && e.button !== 2) {
      const p = pickGround(e.clientX, e.clientY);
      if (p && demolishAt(p)) return;
    }
    if (!selectedZone && hero.cls) {
      // no zone armed: a tap walks the hero there
      if ((state.panMoved || 0) > 12) { state.panMoved = 0; return; }
      const p = pickGround(e.clientX, e.clientY);
      if (p) moveHeroTo(p);
      return;
    }
    if (!selectedZone || e.button === 2) return;
    // a drag that ended here was a pan, not a tap
    if ((state.panMoved || 0) > 12) { state.panMoved = 0; return; }
    const p = pickGround(e.clientX, e.clientY);
    if (!p) return;
    placeZoneAt(selectedZone, p.x, p.z, brushRot);
  });

  // Right-click turns the armed building, and cancels when nothing is armed:
  // one button for the thing a player does most while placing.
  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (!selectedZone) return;
    if (ZONES[selectedZone] && ZONES[selectedZone].rotatable) turnBrush(-1);
    else selectZone(selectedZone);
  });

  window.addEventListener('keydown', (e) => {
    // A key pressed inside a control is that control's, not the game's.
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;
    const k = e.key.toLowerCase();
    for (const [key, z] of Object.entries(ZONES)) {
      if (z.key === k) { selectZone(key); return; }
    }
    // R turns the armed brush; with nothing armed it is the hero's third ability.
    // R turns the armed building; with nothing armed it is free, because the
    // hero's third ability moved to C.
    if (k === 'r') {
      if (selectedZone) turnBrush(e.shiftKey ? -1 : 1);
      return;
    }
    if (ABILITY_KEYS.includes(k)) {
      const idx = ABILITY_KEYS.indexOf(k);
      if (castAbility(idx, sim.enemies, sim.soldiers)) updateHud(1);
      return;
    }
    const action = CONTROL_BY_KEY[k];
    if (!action) return;
    if (action.id === 'escape') { if (selectedZone) selectZone(selectedZone); return; }
    if (action.id === 'pause') { togglePause(); e.preventDefault(); return; }
    if (action.id === 'demolish') {
      demolish = !demolish;
      el('hint').textContent = demolish
        ? 'Demolish: click a building to remove it and recover half its cost'
        : HINT;
      return;
    }
    if (action.id === 'turn-left') { rotateBy(-Math.PI / 8); return; }
    if (action.id === 'turn-right') { rotateBy(Math.PI / 8); return; }
    if (action.id === 'slower') { setSpeed(Math.max(CLOCK.speeds[0], sim.speed - 1)); return; }
    if (action.id === 'faster') { setSpeed(Math.min(CLOCK.speeds[CLOCK.speeds.length - 1], sim.speed + 1)); }
  });
}

function frame(now) {
  window.__frames = (window.__frames || 0) + 1;
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  accumulator += dt;
  if (state.hitStop > 0) {
    state.hitStop = Math.max(0, state.hitStop - dt);
    accumulator -= dt * 0.8;
  }
  if (simLoop) {
    while (accumulator >= STEP) {
      updateSim(STEP);
      accumulator -= STEP;
    }
  }
  panCamera(dt);
  if (hero.cls && hero.alive) followTarget(hero.x, hero.z, dt);
  updateCamera(dt);
  updateHud(dt);
  if (rendering) state.renderer.render(state.scene, state.camera);
  requestAnimationFrame(frame);
}

let lastDraft = null;
let lastQueueSig = null;
let lastMsgSig = null;
let lastChipsSig = null;
let lastMood = null;
let lastDuck = null;

function renderDraft() {
  const panel = el('draft');
  // An event and a draft share one panel: a dawn offers one of them, never both.
  if (sim.awaitingEvent) {
    const event = eventDef();
    if (!event) { panel.classList.remove('shown'); return; }
    if (lastDraft === `event:${event.id}`) return;
    lastDraft = `event:${event.id}`;
    el('draft-title').textContent = event.title;
    el('draft-sub').textContent = event.body;
    el('cards').innerHTML = event.options.map((o) => `
      <button class="rcard" data-choice="${o.id}">
        <span class="branch" style="color:#d89a4e">choice</span>
        <span class="rname">${o.label}</span>
        <span class="rdesc">${o.desc}</span>
      </button>`).join('');
    el('cards').querySelectorAll('.rcard').forEach((btn) => {
      btn.addEventListener('click', () => { resolveEvent(btn.dataset.choice); renderDraft(); });
    });
    panel.classList.add('shown');
    return;
  }
  if (!sim.awaitingDraft || !sim.cards.length) {
    panel.classList.remove('shown');
    lastDraft = null;
    return;
  }
  el('draft-title').textContent = 'Dawn';
  el('draft-sub').textContent = 'One choice. Choose what the town becomes next.';
  const key = sim.cards.map((c) => c.id).join(',');
  if (key === lastDraft) return;
  lastDraft = key;
  el('cards').innerHTML = sim.cards.map((c) => `
    <button class="rcard ${c.branch}" data-id="${c.id}">
      <span class="branch">${BRANCH_LABEL[c.branch]}</span>
      <span class="rname">${c.name}</span>
      <span class="rdesc">${c.desc}</span>
    </button>`).join('');
  el('cards').querySelectorAll('.rcard').forEach((btn) => {
    btn.addEventListener('click', () => { takeCard(btn.dataset.id); renderDraft(); });
  });
  panel.classList.add('shown');
}

function renderChips() {
  const wrap = el('chips');
  // the research list changes once a dawn, not once a frame
  const sig = sim.research.join(',');
  if (sig === lastChipsSig) return;
  lastChipsSig = sig;
  if (!sim.research.length) { wrap.innerHTML = '<span class="chips-empty">Nothing yet</span>'; return; }
  const items = sim.research.map((id) => {
    const r = RESEARCH_BY_ID[id];
    return `<span class="chip ${r ? r.branch : ''}">${r ? r.name : id}</span>`;
  });
  wrap.innerHTML = items.join('');
}

let hudClock = 0;
function updateHud(dt) {
  hudClock += dt;
  if (hudClock < 0.12) return;
  hudClock = 0;

  for (const r of RESOURCES) {
    el(`res-${r}`).textContent = Math.floor(sim.resources[r]);
    el(`res-${r}`).parentElement.classList.toggle('full', sim.resources[r] >= (sim.storage[r] || 300) - 1);
  }
  el('pop').textContent = `${Math.floor(sim.population)}/${sim.capacity || 0}`;
  el('happy').textContent = Math.round(sim.happiness);
  el('builders').textContent = builders();

  const remaining = Math.max(0, phaseLength(sim.phase) - sim.phaseTime);
  el('phase').className = 'phase ' + sim.phase + (sim.weather === 'rain' ? ' rain' : '');
  el('timer').textContent = `${Math.ceil(remaining)}s`;
  // The dusk message scrolls away; the clock keeps the size of the coming night
  // in front of the player until it lands.
  const coming = (sim.phase === 'dusk' || sim.phase === 'night') && sim.incoming > 0
    ? ` · ~${Math.ceil(sim.incoming / 6)} coming` : '';
  el('day').textContent = `Day ${sim.dayNumber} · ${season().name}${coming}`;
  el('phase').textContent = `${sim.phase.toUpperCase()}${sim.weather === 'rain' ? ' · RAIN' : ''}`;
  // The night is held to the speed cap, so the button lit is the speed in force
  const inForce = Math.min(sim.speed, sim.phase === 'night' ? CLOCK.nightSpeedCap : Infinity);
  document.querySelectorAll('.spd[data-speed]').forEach((b) => {
    b.classList.toggle('active', !sim.paused && Number(b.dataset.speed) === inForce);
  });

  const pending = sim.queue.filter((b) => !b.built);
  const q = el('queue');
  const shown = pending.slice(0, 5);
  // The rows are rebuilt only when the row itself changes. The bars move every
  // frame, and rebuilding the markup with them was sixty rewrites a second.
  const qsig = `${pending.length}|${shown.map((b) => b.type + (sim.pins.includes(b) ? '!' : '')).join(',')}`;
  if (qsig !== lastQueueSig) {
    lastQueueSig = qsig;
    if (pending.length === 0) {
      q.innerHTML = '<div class="q-empty">Nothing under construction</div>';
    } else {
      q.innerHTML = shown.map((b, i) => {
        const label = b.type === 'house' ? 'House' : (ZONES[b.type]?.label || b.type);
        const pinned = sim.pins.includes(b);
        return `<div class="q-item${pinned ? ' pinned' : ''}" data-i="${i}"><span>${label}</span><span class="bar"><i style="width:${Math.round(b.progress * 100)}%"></i></span></div>`;
      }).join('');
      q.querySelectorAll('.q-item').forEach((row) => {
        row.addEventListener('click', () => {
          // read the queue at click time: the row outlives the list it was drawn from
          const list = sim.queue.filter((b) => !b.built).slice(0, 5);
          const b = list[Number(row.dataset.i)];
          if (!b) return;
          const at = sim.pins.indexOf(b);
          if (at >= 0) sim.pins.splice(at, 1);
          else if (sim.pins.length < 3) sim.pins.push(b);
          updateHud(1);
        });
      });
    }
  } else if (shown.length) {
    q.querySelectorAll('.q-item .bar i').forEach((bar, i) => {
      bar.style.width = `${Math.round(shown[i].progress * 100)}%`;
    });
  }

  if (hero.cls) {
    const d = heroDef();
    el('hero-name').textContent = d.name;
    el('hero-lvl').textContent = `Lv ${hero.level}`;
    const nextXp = HERO.xpPerLevel[hero.level] || hero.xp;
    el('hero-xp-label').textContent = `${Math.floor(hero.xp)} / ${nextXp}`;
    el('hero-hp-fill').style.width = `${Math.max(0, (hero.hp / hero.maxHp) * 100)}%`;
    const prevXp = HERO.xpPerLevel[hero.level - 1] || 0;
    el('hero-xp-fill').style.width = `${Math.min(100, Math.max(0, ((hero.xp - prevXp) / Math.max(1, nextXp - prevXp)) * 100))}%`;
    renderAbilityBar();
  }

  // The mood and the duck are set when they change: calling both every frame
  // scheduled a gain automation event sixty times a second.
  const inBattle = sim.phase === 'night' && sim.enemies.length > 0;
  const mood = inBattle ? 'battle' : sim.phase;
  if (mood !== lastMood) { lastMood = mood; audio.setMusicMood(mood); }
  const duck = sim.enemies.length > 0;
  if (duck !== lastDuck) { lastDuck = duck; audio.duckMusic(duck); }
  buildPalette();
  renderDraft();
  renderChips();

  // Show the age gate as soon as the charter is signed, so the player can see
  // what is missing instead of guessing.
  const ageBtn = el('age-btn');
  const charter = mods().charter;
  const eligible = canAdvanceAge();
  const nextAge = sim.age >= 2 ? 3 : 2;
  const cost = nextAgeCost();
  if (charter && cost && !sim.advancing) {
    ageBtn.classList.add('shown');
    ageBtn.classList.toggle('ready', eligible);
    if (eligible) {
      ageBtn.textContent = `Enter Age ${nextAge}`;
    } else {
      const need = [];
      for (const [res, amt] of Object.entries(cost)) {
        const have = Math.floor(sim.resources[res] || 0);
        if (have < amt) need.push(`${amt - have} ${res}`);
      }
      ageBtn.textContent = need.length ? `Age ${nextAge} · need ${need.join(', ')}` : `Enter Age ${nextAge}`;
    }
  } else {
    ageBtn.classList.remove('shown');
  }
  if (sim.advancing) {
    ageBtn.classList.add('shown');
    ageBtn.disabled = true;
    ageBtn.classList.remove('ready');
    ageBtn.textContent = `Age ${sim.age >= 2 ? 3 : 2} in ${Math.ceil(sim.ageSeconds - sim.ageProgress)}s`;
  } else {
    ageBtn.disabled = false;
  }

  // The log is rewritten only when a message changes; the list is short and the
  // frame runs sixty times a second.
  const msgSig = sim.messages.map((m) => m.kind + m.text).join('|');
  if (msgSig !== lastMsgSig) {
    lastMsgSig = msgSig;
    el('msgs').innerHTML = sim.messages.map((m) => `<div class="msg ${m.kind}">${m.text}</div>`).join('');
  }

  if (sim.gameOver && !el('gameover').classList.contains('shown')) {
    el('gameover').classList.add('shown');
    audio.playJingle('music/defeat');
    el('go-day').textContent = sim.dayNumber;
    const title = el('go-title');
    if (title) {
      title.textContent = sim.missionFailed
        ? 'Out of nights'
        : 'The town has fallen';
    }
  }
}

el('restart').addEventListener('click', () => location.reload());
el('newmap').addEventListener('click', () => { clearSave(); location.search = ''; });
el('age-btn').addEventListener('click', () => { advanceAge(); updateHud(1); });

boot().catch((err) => {
  console.error(err);
  el('loading').innerHTML = `<div class="err">Failed to start: ${err.message}</div>`;
});
