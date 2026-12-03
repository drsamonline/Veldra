// Veldra — bootstrap, frame loop, interface.

import * as THREE from 'three';
import { GRID, ZONES, RESOURCES, RESOURCE_LABEL, CLOCK, BRANCH_LABEL } from './config.js';
import { initWorld, state, pickGround, panCamera, audio, updateCamera, scatterResources, terrainHeight } from './world.js';
import {
  sim, initSim, placeZone, canPlace, updateSim, phaseLength,
  message, cellCentre, worldToCell, builders, setPhase,
  takeCard, canAdvanceAge, advanceAge, mods,
} from './sim.js';

const BUILD = 'v0.6.0 · 2026-12-03';

let selectedZone = null;
let rendering = true;
let simLoop = true;
let ghost = null;
let last = performance.now();
let accumulator = 0;
const STEP = 1 / 60;

const el = (id) => document.getElementById(id);

async function boot() {
  const canvas = el('view');
  await initWorld(canvas);
  scatterResources(20261203);
  initSim();
  // Test and debug handle. Not part of the interface.
  window.__RESEARCH_BY_ID = Object.fromEntries(
    (await import('./config.js')).RESEARCH.map((r) => [r.id, r])
  );
  window.__veldra = { sim, placeZone, ZONES, state, setPhase, step: (dt) => updateSim(dt),
    takeCard, canAdvanceAge, advanceAge, mods, setSpeed,
    setRendering: (v) => { rendering = v; },
    setSimLoop: (v) => { simLoop = v; } };
  buildPalette();
  makeGhost();
  document.querySelectorAll('.spd').forEach((b) => {
    b.addEventListener('click', () => setSpeed(Number(b.dataset.speed)));
  });
  setSpeed(1);
  bindInput(canvas);
  el('build-stamp').textContent = BUILD;
  el('loading').classList.add('hidden');
  requestAnimationFrame(frame);
}

function buildPalette() {
  const wrap = el('palette');
  wrap.innerHTML = '';
  for (const [key, z] of Object.entries(ZONES)) {
    const btn = document.createElement('button');
    btn.className = 'zone-btn';
    btn.dataset.zone = key;
    const cost = Object.entries(z.cost).map(([r, v]) => `${v} ${RESOURCE_LABEL[r].toLowerCase()}`).join(' · ');
    btn.innerHTML = `<span class="key">${z.key}</span><span class="zname">${z.label}</span><span class="zcost">${cost}</span>`;
    btn.addEventListener('click', () => selectZone(key));
    wrap.appendChild(btn);
  }
}

function setSpeed(n) {
  sim.speed = n;
  document.querySelectorAll('.spd').forEach((b) => {
    b.classList.toggle('active', Number(b.dataset.speed) === n);
  });
}

function selectZone(key) {
  selectedZone = selectedZone === key ? null : key;
  document.querySelectorAll('.zone-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.zone === selectedZone);
  });
  if (ghost) ghost.visible = !!selectedZone;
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
    if (!selectedZone) { ghost.visible = false; return; }
    const p = pickGround(e.clientX, e.clientY);
    if (!p) { ghost.visible = false; return; }
    ghost.visible = true;
    const z = ZONES[selectedZone];
    const [w, h] = z.footprint;
    const c = worldToCell(p.x, p.z);
    const cx = c.cx - Math.floor(w / 2), cz = c.cz - Math.floor(h / 2);
    const centre = cellCentre(cx + w / 2 - 0.5, cz + h / 2 - 0.5);
    ghost.position.set(centre.x, terrainHeight(centre.x, centre.z) + 0.12, centre.z);
    ghost.scale.set(w * GRID.cellSize, 1, h * GRID.cellSize);
    ghost.material.color.setHex(canPlace(selectedZone, cx, cz) ? 0x66ddaa : 0xdd6666);
  });

  // The brush stays active after a placement, so a wall run or a row of farms is one
  // selection. Escape or a right-click clears it.
  canvas.addEventListener('click', (e) => {
    audio.resume();
    if (!selectedZone || e.button === 2) return;
    const p = pickGround(e.clientX, e.clientY);
    if (!p) return;
    placeZone(selectedZone, p.x, p.z);
  });

  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (selectedZone) selectZone(selectedZone);
  });

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    for (const [key, z] of Object.entries(ZONES)) {
      if (z.key === k) { selectZone(key); return; }
    }
    if (k === 'escape' && selectedZone) selectZone(selectedZone);
    if (k === ' ') { sim.running = !sim.running; e.preventDefault(); }
    if (k === ',' || k === '-') setSpeed(Math.max(1, sim.speed - 1));
    if (k === '.' || k === '=') setSpeed(Math.min(3, sim.speed + 1));
  });
}

function frame(now) {
  window.__frames = (window.__frames || 0) + 1;
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  accumulator += dt;
  if (simLoop) {
    while (accumulator >= STEP) {
      updateSim(STEP);
      accumulator -= STEP;
    }
  }
  panCamera(dt);
  updateHud(dt);
  if (rendering) state.renderer.render(state.scene, state.camera);
  requestAnimationFrame(frame);
}

let lastDraft = null;

function renderDraft() {
  const panel = el('draft');
  if (!sim.awaitingDraft || !sim.cards.length) {
    panel.classList.remove('shown');
    lastDraft = null;
    return;
  }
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
  if (!sim.research.length) { wrap.innerHTML = '<span class="chips-empty">Nothing yet</span>'; return; }
  const items = sim.research.map((id) => {
    const r = window.__RESEARCH_BY_ID?.[id];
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
  el('phase').textContent = sim.phase.toUpperCase();
  el('phase').className = 'phase ' + sim.phase;
  el('timer').textContent = `${Math.ceil(remaining)}s`;
  el('day').textContent = `Day ${sim.dayNumber}`;

  const pending = sim.queue.filter((b) => !b.built);
  const q = el('queue');
  if (pending.length === 0) {
    q.innerHTML = '<div class="q-empty">Nothing under construction</div>';
  } else {
    q.innerHTML = pending.slice(0, 5).map((b, i) => {
      const label = b.type === 'house' ? 'House' : (ZONES[b.type]?.label || b.type);
      const pinned = sim.pins.includes(b);
      return `<div class="q-item${pinned ? ' pinned' : ''}" data-i="${i}"><span>${label}</span><span class="bar"><i style="width:${Math.round(b.progress * 100)}%"></i></span></div>`;
    }).join('');
    q.querySelectorAll('.q-item').forEach((row) => {
      row.addEventListener('click', () => {
        const b = pending[Number(row.dataset.i)];
        const at = sim.pins.indexOf(b);
        if (at >= 0) sim.pins.splice(at, 1);
        else if (sim.pins.length < 3) sim.pins.push(b);
        updateHud(1);
      });
    });
  }

  renderDraft();
  renderChips();

  const ageBtn = el('age-btn');
  if (canAdvanceAge() && !sim.advancing) ageBtn.classList.add('shown');
  else ageBtn.classList.remove('shown');
  if (sim.advancing) {
    ageBtn.classList.add('shown');
    ageBtn.disabled = true;
    ageBtn.textContent = `Age 2 in ${Math.ceil(sim.ageSeconds - sim.ageProgress)}s`;
  } else if (ageBtn.classList.contains('shown')) {
    ageBtn.disabled = false;
    ageBtn.textContent = 'Enter Age 2';
  }

  el('msgs').innerHTML = sim.messages.map((m) => `<div class="msg ${m.kind}">${m.text}</div>`).join('');

  if (sim.gameOver && !el('gameover').classList.contains('shown')) {
    el('gameover').classList.add('shown');
    el('go-day').textContent = sim.dayNumber;
  }
}

el('restart').addEventListener('click', () => location.reload());
el('age-btn').addEventListener('click', () => { advanceAge(); updateHud(1); });

boot().catch((err) => {
  console.error(err);
  el('loading').innerHTML = `<div class="err">Failed to start: ${err.message}</div>`;
});
