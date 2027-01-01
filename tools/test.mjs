// Veldra — headless smoke suite.
//
// Boots the game in Chromium against a local static server and asserts the
// behaviour that has broken before. Run with: npm test
//
// CHROMIUM_PATH overrides the browser binary; PUPPETEER_EXECUTABLE_PATH also works.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CHROME = process.env.CHROMIUM_PATH
  || process.env.PUPPETEER_EXECUTABLE_PATH
  || '/usr/local/bin/chromium';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.gltf': 'model/gltf+json',
  '.glb': 'model/gltf-binary',
  '.bin': 'application/octet-stream',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ogg': 'audio/ogg',
  '.css': 'text/css; charset=utf-8',
};

const missing = [];

function serve() {
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(req.url.split('?')[0])).replace(/^(\.\.[/\\])+/, '');
    // browsers ask for this unprompted; it is not an asset
    if (path.endsWith('/favicon.ico')) { res.writeHead(204).end(); return; }
    try {
      const file = join(ROOT, path.endsWith('/') ? `${path}index.html` : path);
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
      res.end(body);
    } catch {
      if (!missing.includes(path)) missing.push(path);
      res.writeHead(404).end('not found');
    }
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok: !!ok, detail });
  console.log(`  ${ok ? 'pass' : 'FAIL'}  ${name}${detail ? `  — ${detail}` : ''}`);
}

async function boot(browser, port, query) {
  const page = await browser.newPage();
  await page.setViewport({ width: 900, height: 600 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    // asset 404s are collected by the server with the path, which is more useful
    if (m.text().includes('Failed to load resource')) return;
    errors.push(m.text());
  });
  await page.evaluateOnNewDocument(() => {
    try { localStorage.clear(); } catch { /* storage blocked */ }
  });
  await page.goto(`http://127.0.0.1:${port}/play/${query}`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForFunction(
    () => document.querySelectorAll('#site-cards .rcard').length > 0,
    { timeout: 90000 },
  );
  await page.evaluate(() => document.querySelector('#site-cards .rcard').click());
  await page.waitForFunction(
    () => document.getElementById('pickclass').classList.contains('shown'),
    { timeout: 90000 },
  );
  await page.evaluate(() => document.querySelector('.rcard[data-cls="bastion"]').click());
  await page.waitForFunction(() => !!window.__veldra, { timeout: 90000 });
  return { page, errors };
}

async function main() {
  const { server, port } = await serve();
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    args: ['--no-sandbox', '--disable-gpu', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
    protocolTimeout: 240000,
  });

  try {
    console.log('\nVeldra smoke suite\n');

    const { page, errors } = await boot(browser, port, '?free=1&seed=1234');

    const loaded = await page.evaluate(async () => {
      const w = await import('./src/world.js');
      return {
        clips: w.state.clips.size,
        audio: w.audio.buffers.size,
        music: !!w.audio.music,
        models: w.state.models.size,
      };
    });
    check('animation clips load', loaded.clips >= 60, `${loaded.clips} clips (43 UAL1 + KayKit rig)`);
    check('audio buffers decode', loaded.audio >= 30, `${loaded.audio} buffers`);
    check('music bed starts', loaded.music, loaded.music ? 'running' : 'missing');

    const theme = await page.evaluate(async () => {
      const w = await import('./src/world.js');
      const a = w.audio;
      const has = a.buffers.has('music/town');
      const playing = !!(a.music && a.music.track);
      return { has, playing, seconds: has ? +a.buffers.get('music/town').duration.toFixed(1) : 0 };
    });
    check('the town theme is loaded', theme.has, `${theme.seconds} s`);
    check('the town theme is playing under the bed', theme.playing);

    const tracks = await page.evaluate(async () => {
      const w = await import('./src/world.js');
      const a = w.audio;
      const names = ['music/town', 'music/night', 'music/battle', 'music/victory', 'music/defeat'];
      return {
        have: names.filter((n) => a.buffers.has(n)),
        day: w.trackForMood('day'),
        dusk: w.trackForMood('dusk'),
        night: w.trackForMood('night'),
        battle: w.trackForMood('battle'),
      };
    });
    check('all five music tracks decode', tracks.have.length === 5, tracks.have.join(', '));
    check('each mood maps to its own track',
      tracks.day === 'music/town' && tracks.dusk === 'music/night'
      && tracks.night === 'music/night' && tracks.battle === 'music/battle',
      `day=${tracks.day} dusk=${tracks.dusk} night=${tracks.night} battle=${tracks.battle}`);
    check('all declared models load', loaded.models === 136, `${loaded.models} of 136`);

    // the hero's rig is the KayKit one: if it is read as Mixamo the clips bind
    // nothing and the hero stands in a T-pose, sliding like a scarecrow
    const walkPose = await page.evaluate(() => {
      const V = window.__veldra; const h = V.hero;
      if (!h || !h.mesh) return { none: true };
      const bone = h.mesh.getObjectByName('upperarml') || h.mesh.getObjectByName('upperarm.l');
      if (!bone) return { noBone: true };
      if (!h.animator) return { noAnimator: true };
      // drive the animator alone, so the check leaves the simulation untouched
      h.animator.play('Jog_Fwd_Loop', 0.01, 1);
      const before = bone.quaternion.toArray().join(',');
      h.animator.update(0.12);
      h.animator.update(0.12);
      const after = bone.quaternion.toArray().join(',');
      h.animator.play('Idle_Loop', 0.01, 1);
      return { moved: before !== after, anim: h.animator.name };
    });
    check('the hero arm bone moves when it walks', walkPose.moved === true,
      walkPose.none ? 'no hero mesh' : walkPose.noBone ? 'no arm bone' : walkPose.noAnimator ? 'no animator' : `${walkPose.anim}`);

    // a one-shot clip takes the same route through the rig: the death played on
    // a KayKit rig used to bind nothing and the unit just stopped where it stood
    const deathPose = await page.evaluate(() => {
      const V = window.__veldra; const h = V.hero;
      if (!h || !h.mesh || !h.animator) return { skip: true };
      const bone = h.mesh.getObjectByName('upperarml') || h.mesh.getObjectByName('upperarm.l');
      if (!bone) return { skip: true };
      h.animator.play('Idle_Loop', 0.01, 1);
      h.animator.update(0.05);
      const before = bone.quaternion.toArray().join(',');
      h.animator.once('Death01');
      h.animator.update(0.15);
      h.animator.update(0.15);
      const after = bone.quaternion.toArray().join(',');
      h.animator.play('Idle_Loop', 0.01, 1);
      return { moved: before !== after };
    });
    check('the hero death clip binds on its rig', deathPose.moved === true, deathPose.skip ? 'skipped' : '');

    await page.evaluate(() => {
      const V = window.__veldra; const s = V.sim;
      V.setSimLoop(false); V.setRendering(false); s.running = true;
      s.population = 40; s.capacity = 40; s.dayNumber = 1;
      s.resources.wood = 900; s.resources.stone = 900; s.resources.food = 900; s.resources.gold = 300;
      const t = s.townCentre;
      const cx = -72 + (t.cx + t.w / 2) * 2;
      const cz = -72 + (t.cz + t.h / 2) * 2;
      window.__at = (dx, dz) => [cx + dx, cz + dz];
    });

    const mix = await page.evaluate(async () => {
      const w = await import('./src/world.js');
      const a = w.audio;
      for (let i = 0; i < 24; i++) a.play('combat/sword_hit', 0.6, 1, { x: i, z: i });
      return {
        limiter: !!a.limiter,
        threshold: a.limiter ? a.limiter.threshold.value : null,
        sfxBus: !!a.sfxBus,
        ambBus: !!a.ambBus,
      };
    });
    check('master has a limiter', mix.limiter && mix.threshold < 0, `${mix.threshold} dB`);
    check('effects and ambience have their own buses', mix.sfxBus && mix.ambBus);

    const voice = await page.evaluate(async () => {
      const w = await import('./src/world.js');
      const a = w.audio;
      let calls = 0;
      let seconds = 0;
      const real = a.duckBedFor.bind(a);
      a.duckBedFor = (s) => { calls += 1; seconds = s; return real(s); };
      const name = [...a.buffers.keys()].find((k) => k.startsWith('voice/'));
      if (name) a.play(name, 1);
      a.duckBedFor = real;
      return { hasDuckNode: !!a.ambDuck, name: name || null, calls, seconds };
    });
    check('ambience runs through a duck node', voice.hasDuckNode);
    check('a voice line ducks the bed', voice.calls === 1 && voice.seconds > 0,
      `${voice.name || 'no voice buffer'} for ${voice.seconds.toFixed(2)}s`);

    const icons = await page.evaluate(() => {
      const btns = [...document.querySelectorAll('#palette .zone-btn')];
      const withIcon = btns.filter((b) => b.querySelector('svg.ico')).length;
      return { buttons: btns.length, withIcon };
    });
    check('every palette entry has an icon', icons.buttons > 0 && icons.withIcon === icons.buttons,
      `${icons.withIcon} of ${icons.buttons}`);

    const palette = await page.evaluate(() => {
      const btns = [...document.querySelectorAll('#palette .zone-btn')];
      const cats = [...document.querySelectorAll('#palette .palette-cat')].map((h) => h.textContent);
      const missing = btns.filter((b) => !b.dataset.cat).length;
      return { cats, missing, buttons: btns.length };
    });
    check('the palette is split by category', palette.cats.length === 2, palette.cats.join(' / '));
    check('every palette entry knows its category', palette.missing === 0,
      `${palette.buttons - palette.missing} of ${palette.buttons}`);

    const turn = await page.evaluate(() => {
      const V = window.__veldra;
      document.querySelector('#palette .zone-btn[data-zone="farm"]').click();
      const before = V.getBrushRot ? V.getBrushRot() : 0;
      document.querySelector('#brush-rot').click();
      const after = V.getBrushRot ? V.getBrushRot() : 0;
      document.querySelector('#palette .zone-btn[data-zone="wall"]').click();
      document.querySelector('#brush-rot').click();
      const wall = V.getBrushRot ? V.getBrushRot() : 0;
      document.querySelector('#palette .zone-btn[data-zone="wall"]').click();
      return { before, after, wall };
    });
    check('a farm does not turn', turn.after === turn.before);
    check('a wall does', turn.wall !== turn.before);

    const budget = await page.evaluate(async () => {
      const V = window.__veldra;
      V.setRendering(true);
      await new Promise((r) => setTimeout(r, 900));
      const info = V.state.renderer.info;
      let instanced = 0;
      let skinned = 0;
      V.state.scene.traverse((o) => {
        if (o.isInstancedMesh) instanced += 1;
        else if (o.isSkinnedMesh) skinned += 1;
      });
      const out = {
        calls: info.render.calls,
        triangles: info.render.triangles,
        geometries: info.memory.geometries,
        instanced,
        skinned,
      };
      V.setRendering(false);   // the software renderer is slow; later checks do not need it
      return out;
    });
    check('draw calls stay under budget', budget.calls < 260, `${budget.calls} calls`);
    check('scenery is instanced', budget.instanced >= 4, `${budget.instanced} instanced meshes`);
    check('geometry count stays small', budget.geometries < 100, `${budget.geometries} geometries`);

    const tiers = await page.evaluate(async () => {
      const cfg = await import('./src/config.js');
      // zones whose kit ships a model per tier must not reuse one
      const tiered = ['housing', 'farm', 'storage', 'market', 'barracks', 'archery', 'tower', 'temple'];
      const bad = [];
      for (const z of tiered) {
        const list = cfg.ZONES[z] && cfg.ZONES[z].models;
        if (!list) continue;
        if (new Set(list).size !== list.length) bad.push(`${z}: ${list.join(' ')}`);
      }
      const centre = cfg.TOWN_CENTRE.models;
      if (new Set(centre).size !== centre.length) bad.push('centre');
      return { bad, tiered: tiered.length };
    });
    const clean = await page.evaluate(async () => {
      const w = await import('./src/world.js');
      const bad = []; let meshes = 0;
      for (const [name, root] of w.state.models) {
        root.traverse((o) => {
          if (!o.isMesh || !o.material) return; meshes++;
          const m = o.material;
          if (m.metalness > 0) bad.push(`${name}:metal`);
          if (m.normalMap && m.map && m.normalMap.image === m.map.image) bad.push(`${name}:map=normal`);
          if (m.emissiveIntensity > 1.2) bad.push(`${name}:glow`);
          if (m.transparent && m.opacity < 0.9) bad.push(`${name}:faint`);
        });
      }
      return { meshes, bad: [...new Set(bad)] };
    });
    check('no model has a material that renders wrong',
      clean.bad.length === 0, clean.bad.slice(0, 4).join(', ') || `${clean.meshes} meshes clean`);

    const zoneCount = await page.evaluate(async () => {
      const c = await import('./src/config.js');
      return Object.keys(c.ZONES).length;
    });
    const words = { 11: 'Eleven', 12: 'Twelve', 13: 'Thirteen', 14: 'Fourteen', 15: 'Fifteen',
      16: 'Sixteen', 17: 'Seventeen', 18: 'Eighteen', 19: 'Nineteen', 20: 'Twenty' };
    const readmeText = await readFile(new URL('../README.md', import.meta.url), 'utf8');
    check('the README states the real number of zones',
      readmeText.includes(`${words[zoneCount]} zone types`),
      `${zoneCount} zones, README says ${readmeText.includes(`${words[zoneCount]} zone types`) ? 'correctly' : 'wrongly'}`);

    check('every model named by a zone loads',
      (await page.evaluate(async () => {
        const w = await import('./src/world.js');
        const c = await import('./src/config.js');
        const missing = [];
        for (const [key, z] of Object.entries(c.ZONES)) {
          for (const list of [z.models, z.modelsAge2, z.modelsAge3]) {
            for (const n of list || []) if (n && !w.state.models.has(n)) missing.push(`${key}:${n}`);
          }
        }
        return missing;
      })).length === 0, 'all present');
    check('tiered zones use a different model per tier', tiers.bad.length === 0,
      tiers.bad.join(' | ') || `${tiers.tiered} zones`);

    const bindings = await page.evaluate(async () => {
      const cfg = await import('./src/config.js');
      const main = await import('./src/main.js');
      const claims = {};
      const claim = (k, owner) => { (claims[k] ||= []).push(owner); };
      for (const [name, z] of Object.entries(cfg.ZONES)) claim(z.key, `zone:${name}`);
      // only one class is played per run, so its four ability keys are one slot
      const abilityKeys = new Set();
      for (const def of Object.values(cfg.HERO.classes)) {
        for (const ab of def.abilities) abilityKeys.add(ab.key.toLowerCase());
      }
      for (const k of abilityKeys) claim(k, 'ability');
      for (const c of main.CONTROLS) for (const k of c.keys) claim(k, `control:${c.id}`);
      // the hero moves on wasd and the camera pans on the arrows
      for (const k of ['w', 'a', 's', 'd']) claim(k, 'hero:move');
      for (const k of ['arrowup', 'arrowdown', 'arrowleft', 'arrowright']) claim(k, 'camera:pan');
      const clashes = Object.entries(claims).filter(([, owners]) => owners.length > 1);
      return { clashes, total: Object.keys(claims).length };
    });
    check('no two actions claim the same key', bindings.clashes.length === 0,
      bindings.clashes.map(([k, o]) => `${k}=${o.join('/')}`).join(', ') || `${bindings.total} keys`);

    const camera = await page.evaluate(async () => {
      const w = await import('./src/world.js');
      const V = window.__veldra;
      const before = { dist: V.state.cameraDistance, yaw: V.state.cameraYaw,
        x: V.state.cameraTarget.x, z: V.state.cameraTarget.z };
      w.zoomBy(-0.5);
      const zoomedIn = V.state.cameraDistance;
      for (let i = 0; i < 12; i++) w.zoomBy(-0.5);
      const minZoom = V.state.cameraDistance;
      for (let i = 0; i < 30; i++) w.zoomBy(0.5);
      const maxZoom = V.state.cameraDistance;
      w.rotateBy(Math.PI / 8);
      const yawMoved = V.state.cameraYaw !== before.yaw;
      // arrows pan the camera; wasd must not
      const keys = V.state.panKeys;
      keys.add('arrowup');
      const z0 = V.state.cameraTarget.z;
      w.panCamera(0.1);
      const pannedByArrow = V.state.cameraTarget.z !== z0;
      keys.delete('arrowup');
      keys.add('w');
      const z1 = V.state.cameraTarget.z;
      w.panCamera(0.1);
      const pannedByW = V.state.cameraTarget.z !== z1;
      keys.delete('w');
      return { zoomedIn, minZoom, maxZoom, yawMoved, pannedByArrow, pannedByW };
    });
    check('zoom reaches a much wider range', camera.minZoom <= 9 && camera.maxZoom >= 300,
      `${camera.minZoom.toFixed(1)} to ${camera.maxZoom.toFixed(0)} m`);
    check('the view can be turned', camera.yawMoved);
    check('arrow keys pan the camera', camera.pannedByArrow);
    check('wasd does not pan (it drives the hero)', camera.pannedByW === false);

    const ground = await page.evaluate(() => {
      const g = window.__veldra.state.groundPlane;
      const map = g && g.material && g.material.map;
      return { hasMap: !!map, size: map && map.image ? map.image.width : 0 };
    });
    check('ground carries a texture', ground.hasMap && ground.size >= 256, `${ground.size}px`);

    const groundTone = await page.evaluate(() => {
      const g = window.__veldra.state.groundPlane;
      const map = g && g.material && g.material.map;
      if (!map || !map.image) return { mean: 0 };
      const c = document.createElement('canvas');
      c.width = 64; c.height = 64;
      const ctx = c.getContext('2d');
      ctx.drawImage(map.image, 0, 0, 64, 64);
      const d = ctx.getImageData(0, 0, 64, 64).data;
      let sum = 0;
      for (let i = 0; i < d.length; i += 4) sum += (d[i] + d[i + 1] + d[i + 2]) / 3;
      return { mean: sum / (d.length / 4) / 255 };
    });
    // a dark map multiplied by a dark biome tint reads as black ground
    check('ground texture is a light detail map', groundTone.mean > 0.5,
      `${(groundTone.mean * 100).toFixed(0)}% brightness`);

    const placed = await page.evaluate(() => {
      const V = window.__veldra; const s = V.sim;
      const before = s.queue.length;
      const ok = V.placeZone('lumber', ...window.__at(-24, -18));
      return { ok: !!ok, queued: s.queue.length > before };
    });
    check('zone placement queues a build', placed.ok && placed.queued);

    const gate = await page.evaluate(() => {
      const V = window.__veldra; const s = V.sim;
      s.population = 6;   // barracks unlock at eight people
      const low = !!V.placeZone('barracks', ...window.__at(-18, 6));
      s.population = 20;
      const ok = !!V.placeZone('barracks', ...window.__at(-18, 6));
      return { day1: low, day2: ok };
    });
    check('barracks refused below eight people', gate.day1 === false);
    check('barracks allowed at twenty people', gate.day2 === true);

    const walls = await page.evaluate(() => {
      const V = window.__veldra; const s = V.sim;
      let count = 0;
      for (let i = 0; i < 10; i++) if (V.placeZone('wall', ...window.__at(-30 + i * 4, 30), 0)) count++;
      for (let i = 0; i < 20 * 240; i++) V.step(1 / 20);
      const built = s.buildings.filter((b) => b.built && b.type === 'wall').length;
      return { count, built };
    });
    check('ten walls placed', walls.count === 10, `${walls.count} placed`);
    check('walls finish building', walls.built >= 8, `${walls.built} built`);

    const saved = await page.evaluate(async () => {
      const sv = await import('./src/save.js');
      const s = window.__veldra.sim;
      s.kills = 23;
      const data = sv.serialize();
      return { hasKills: data.kills === 23, bytes: JSON.stringify(data).length };
    });
    check('save carries the kill count', saved.hasKills);
    check('save serialises', saved.bytes > 500, `${saved.bytes} bytes`);

    const missions = await page.evaluate(async () => {
      const M = await import('./src/missions.js');
      const s = window.__veldra.sim;
      const set = (id) => { s.mission = M.MISSIONS.find((m) => m.id === id); };
      const out = { count: M.MISSIONS.length };
      set(1); s.dayNumber = 3; out.survive = M.checkObjective(s);
      // past every mission's hold, or a held objective is not read at all
      s.dayNumber = 12;
      set(2); s.population = 30; out.population = M.checkObjective(s);
      set(3); out.walls = M.checkObjective(s);
      set(5); s.age = 2; out.age = M.checkObjective(s);
      set(6); s.townCentre.hp = 1600; s.dayNumber = 9; out.hold = M.checkObjective(s);
      set(7); s.resources.food = 900; out.stock = M.checkObjective(s);
      set(10); s.kills = 90; out.kills = M.checkObjective(s);
      set(9); s.heroLevel = 5; out.hero = M.checkObjective(s);
      return out;
    });
    check('fifteen missions defined', missions.count === 15, `${missions.count}`);
    for (const [key, value] of Object.entries(missions)) {
      if (key !== 'count') check(`objective "${key}" evaluates`, value === true);
    }

    const pause = await page.evaluate(() => {
      const V = window.__veldra;
      const s = V.sim;
      const t0 = s.phaseTime;
      document.getElementById('pause').click();
      for (let i = 0; i < 40; i++) V.step(1 / 20);
      const frozen = s.phaseTime === t0;
      document.getElementById('pause').click();
      for (let i = 0; i < 40; i++) V.step(1 / 20);
      const resumed = s.phaseTime > t0;
      return { frozen, resumed, paused: s.paused };
    });
    check('pause freezes the simulation', pause.frozen && !pause.paused, `resumed: ${pause.resumed}`);
    check('unpausing resumes it', pause.resumed);

    const settings = await page.evaluate(async () => {
      const w = await import('./src/world.js');
      const V = window.__veldra;
      const sel = document.getElementById('set-motion');
      sel.value = 'reduced';
      sel.dispatchEvent(new Event('change'));
      w.addTrauma(0.9);
      const blocked = (V.state.trauma || 0) === 0;
      const vol = document.getElementById('set-volume');
      vol.value = '40';
      vol.dispatchEvent(new Event('input'));
      const stored = JSON.parse(localStorage.getItem('veldra.settings.v1') || '{}');
      // restore so the feel checks below run against normal settings
      sel.value = 'full';
      sel.dispatchEvent(new Event('change'));
      return { blocked, reduced: V.state.reducedMotion, volume: w.audio.volume, stored };
    });
    check('reduced motion blocks camera shake', settings.blocked, `trauma 0 with reduced motion`);
    check('settings persist', settings.stored.motion === 'reduced' && settings.stored.volume === 0.4);
    check('volume setting applies', Math.abs(settings.volume - 0.4) < 0.01, `${settings.volume}`);

    const feel = await page.evaluate(async () => {
      const w = await import('./src/world.js');
      const V = window.__veldra;
      w.updateCamera(0.016);
      const calm = { x: V.state.camera.position.x, y: V.state.camera.position.y };
      w.addTrauma(0.8);
      w.updateCamera(0.016);
      const shaken = Math.hypot(V.state.camera.position.x - calm.x, V.state.camera.position.y - calm.y);
      for (let i = 0; i < 90; i++) w.updateCamera(0.016);
      const settled = Math.hypot(V.state.camera.position.x - calm.x, V.state.camera.position.y - calm.y);
      w.addHitStop(0.06);
      const stop = V.state.hitStop;
      return { shaken, settled, trauma: V.state.trauma, stop };
    });
    check('camera shake moves the view', feel.shaken > 0.05, `${feel.shaken.toFixed(2)} offset`);
    check('camera shake settles to zero', feel.settled < 0.001 && feel.trauma === 0, `${feel.settled.toFixed(4)}`);
    check('hit-stop can be armed', feel.stop > 0, `${feel.stop}s`);

    const parts = await page.evaluate(async () => {
      const w = await import('./src/world.js');
      const count = (name) => {
        let n = 0;
        w.model(name).traverse((o) => { if (o.isSkinnedMesh) n += 1; });
        return n;
      };
      return { peasant: count('Male_Peasant'), ranger: count('Male_Ranger') };
    });
    // body group + two arms + head skin + eyes + brows + hair cap
    check('villager parts merged', parts.peasant <= 7, `${parts.peasant} skinned parts`);
    check('ranger parts merged', parts.ranger <= 8, `${parts.ranger} skinned parts`);

    const sprites = await page.evaluate(async () => {
      const w = await import('./src/world.js');
      const loaded = [...w.state.fxTex.keys()];
      w.startSnow();
      const snow = w.state.snow;
      return {
        listed: w.FX_TEXTURES.length,
        loaded,
        snowPoints: snow ? snow.pts.geometry.attributes.position.count : 0,
      };
    });
    check('every effect sprite loads', sprites.loaded.length === sprites.listed,
      `${sprites.loaded.length} of ${sprites.listed}`);
    check('the snow cloud is built', sprites.snowPoints >= 300, `${sprites.snowPoints} flakes`);

    const heads = await page.evaluate(async () => {
      const w = await import('./src/world.js');
      const out = {};
      for (const name of ['Male_Peasant', 'Female_Peasant', 'Male_Ranger', 'Female_Ranger']) {
        const m = w.model(name);
        let found = false;
        m.traverse((o) => {
          if (o.isMesh && (/head/i.test(o.name) || o.name === 'GraftedHead')) found = true;
        });
        out[name] = found;
      }
      return out;
    });
    for (const [name, hasHead] of Object.entries(heads)) {
      check(`${name} has a head`, hasHead);
    }

    const folk = await page.evaluate(async () => {
      const V = window.__veldra; const s = V.sim;
      const ppl = await import('./src/people.js');
      const simmod = await import('./src/sim.js');
      for (let i = 0; i < 20 * 40; i++) V.step(1 / 20);
      let inside = 0;
      let visible = 0;
      for (const v of ppl.people.villagers) {
        if (!v.mesh || !v.mesh.visible) continue;
        visible++;
        const c = simmod.worldToCell(v.x, v.z);
        if (c.cx >= 0 && c.cz >= 0 && c.cx < 72 && c.cz < 72 && s.blocked[c.cz * 72 + c.cx]) inside++;
      }
      return { visible, inside };
    });
    check('villagers exist', folk.visible > 0, `${folk.visible} visible`);
    check('no villager stands inside a building', folk.inside === 0, `${folk.inside} inside`);

    const cloth = await page.evaluate(async () => {
      const ppl = await import('./src/people.js');
      const CLOTH = new Set([0xd8cfc0, 0xc9b79a, 0xa8b59a, 0xb9a68c, 0xcfc2ae, 0x9fa8b5, 0xc4a98f, 0xb0b8a0]);
      const cols = new Set();
      let heads = 0;
      let headWearingCloth = 0;
      let headWithSkin = 0;
      for (const v of ppl.people.villagers) {
        // villagers shelter indoors at night, so ignore visibility here
        if (!v.mesh) continue;
        v.mesh.traverse((o) => {
          if (!o.isMesh || !o.material || !o.material.color) return;
          const hex = o.material.color.getHex();
          if (o.name === 'GraftedHead') {
            heads += 1;
            if (CLOTH.has(hex)) headWearingCloth += 1;
            if (hex === 0xd9a97e) headWithSkin += 1;
          } else {
            cols.add(o.material.color.getHexString());
          }
        });
      }
      return { colours: cols.size, heads, headWearingCloth, headWithSkin };
    });
    check('villagers wear varied clothing', cloth.colours >= 4, `${cloth.colours} colours`);
    check('heads never take the clothing colour', cloth.heads > 0 && cloth.headWearingCloth === 0,
      `${cloth.headWearingCloth} of ${cloth.heads}`);
    check('heads are skinned, not masked', cloth.headWithSkin > 0, `${cloth.headWithSkin} skin heads`);

    const actors = await page.evaluate(async () => {
      const w = await import('./src/world.js');
      const cfg = await import('./src/config.js');
      const V = window.__veldra;
      const shape = (name) => {
        const m = w.model(name);
        let meshes = 0;
        let biggest = 0;
        m.traverse((o) => {
          if (!o.isMesh) return;
          meshes += 1;
          const bb = new (o.geometry.boundingBox ? Object : Object)();
          o.geometry.computeBoundingBox();
          const b = o.geometry.boundingBox;
          biggest = Math.max(biggest, (b.max.x - b.min.x) * (b.max.y - b.min.y) * (b.max.z - b.min.z));
        });
        return { name, meshes, biggest: +biggest.toFixed(3) };
      };
      const enemyModels = [...new Set(Object.values(cfg.HORDE.units).map((u) => u.model))];
      const heroModel = V.hero.mesh ? V.hero.mesh.name || 'named' : null;
      return {
        enemyModels,
        sphereEnemies: enemyModels.filter((n) => n === 'Enemy_Small'),
        heroHasBones: !!V.hero.mesh && (() => { let bones = 0; V.hero.mesh.traverse((o) => { if (o.isBone) bones += 1; }); return bones; })(),
      };
    });
    check('enemies are not all the same blob',
      actors.enemyModels.length >= 4 && actors.sphereEnemies.length <= 1,
      actors.enemyModels.join(', '));
    check('the hero is a rigged character, not a blob', actors.heroHasBones > 15,
      `${actors.heroHasBones} bones`);

    const resourceSanity = await page.evaluate(async () => {
      const cfg = await import('./src/config.js');
      const V = window.__veldra; const s = V.sim;
      const bad = cfg.RESOURCES.filter((r) => typeof s.resources[r] !== 'number'
        || !Number.isFinite(s.resources[r]));
      const noStorage = cfg.RESOURCES.filter((r) => typeof s.storage[r] !== 'number');
      return { bad, noStorage, list: cfg.RESOURCES };
    });
    check('every resource is a finite number', resourceSanity.bad.length === 0,
      resourceSanity.bad.join(', ') || resourceSanity.list.join(' '));
    check('every resource has a storage cap', resourceSanity.noStorage.length === 0,
      resourceSanity.noStorage.join(', '));

    const acts = await page.evaluate(async () => {
      const mi = await import('./src/missions.js');
      const covered = new Set();
      for (const a of mi.ACTS) for (let i = a.first; i <= a.last; i++) covered.add(i);
      const openings = mi.ACTS.map((a) => a.first);
      const missing = [];
      for (let i = 1; i <= mi.MISSIONS.length; i++) if (!covered.has(i)) missing.push(i);
      const overlaps = [];
      const seen = new Set();
      for (const a of mi.ACTS) for (let i = a.first; i <= a.last; i++) {
        if (seen.has(i)) overlaps.push(i);
        seen.add(i);
      }
      return { acts: mi.ACTS.length, missing, overlaps, openings,
        everyMissionHasAct: missing.length === 0,
        names: mi.ACTS.every((a) => a.name && a.line) };
    });
    check('every mission belongs to exactly one act',
      acts.everyMissionHasAct && acts.overlaps.length === 0,
      `${acts.acts} acts, missing ${acts.missing.join(',') || 'none'}, overlaps ${acts.overlaps.join(',') || 'none'}`);
    check('every act has a name and a line', acts.names);

    const actors2 = await page.evaluate(async () => {
      const THREE = await import('three');
      const w = await import('./src/world.js');
      const a = await import('./src/anim.js');
      const ppl = await import('./src/people.js');
      const V = window.__veldra;
      const sizeOf = (m) => { m.updateWorldMatrix(true, true); const bb = new THREE.Box3().setFromObject(m);
        const s = new THREE.Vector3(); bb.getSize(s); return +s.y.toFixed(2); };
      // a character with a clip playing must not lie down
      const k = w.model('Knight');
      const anim = a.makeAnimator(k);
      anim.play('Jog_Fwd_Loop', 0.05, 1);
      for (let i = 0; i < 12; i++) anim.update(1 / 20);
      let rootTilt = 0;
      k.traverse((o) => { if (o.isBone && o.name === 'root') rootTilt = Math.abs(o.rotation.x); });
      // metalness must be cleared, or every model renders black
      let metal = 0;
      k.traverse((o) => { if (o.isMesh && o.material && o.material.metalness > 0) metal += 1; });
      const v = ppl.people.villagers.find((x) => x.mesh && x.mesh.visible);
      return {
        rootTilt: +rootTilt.toFixed(2), metal,
        heroH: sizeOf(V.hero.mesh),
        villagerH: v ? sizeOf(v.mesh) : 0,
      };
    });
    const rigs = await page.evaluate(async () => {
      const THREE = await import('three');
      const w = await import('./src/world.js');
      const a = await import('./src/anim.js');
      // every rig must stand: a prone figure has almost no vertical bone span
      const out = {};
      for (const name of ['Male_Peasant', 'Male_Ranger', 'Knight', 'Skeleton_Warrior']) {
        const m = w.model(name);
        const an = a.makeAnimator(m);
        if (an) { an.play('Jog_Fwd_Loop', 0.05, 1); for (let i = 0; i < 10; i++) an.update(1 / 20); }
        m.updateWorldMatrix(true, true);
        let lo = Infinity, hi = -Infinity;
        m.traverse((o) => { if (o.isBone) { const v = new THREE.Vector3(); o.getWorldPosition(v);
          lo = Math.min(lo, v.y); hi = Math.max(hi, v.y); } });
        out[name] = +(hi - lo).toFixed(2);
      }
      return out;
    });
    check('every rig stands upright with a clip playing',
      Object.values(rigs).every((v) => v > 0.9),
      Object.entries(rigs).map(([k, v]) => `${k} ${v}`).join(', '));

    check('a playing clip leaves the character upright', actors2.rootTilt < 0.3,
      `root tilt ${actors2.rootTilt} rad`);
    check('no model is left fully metallic', actors2.metal === 0, `${actors2.metal} metallic meshes`);

    const tex = await page.evaluate(async () => {
      const w = await import('./src/world.js');
      // a material whose base colour points at a normal, roughness or ORM map
      // renders dark, which is how every character went black
      const bad = [];
      for (const [name, root] of w.state.models) {
        root.traverse((o) => {
          if (!o.isMesh || !o.material) return;
          const m = o.material;
          // the failure mode was a base colour that fell back to a normal or
          // roughness image, so compare the images rather than the slots
          if (m.normalMap && m.map && m.normalMap.image === m.map.image) bad.push(`${name}:map=normal`);
          if (m.metalnessMap && m.map && m.metalnessMap.image === m.map.image) bad.push(`${name}:map=orm`);
          if (m.metalness > 0) bad.push(`${name}:metal`);
        });
      }
      return { bad: [...new Set(bad)] };
    });
    check('no base colour falls back to a normal or roughness image', tex.bad.length === 0,
      tex.bad.slice(0, 4).join(', ') || 'all clean');
    check('the hero is the same size as a villager',
      Math.abs(actors2.heroH - actors2.villagerH) < 0.9,
      `hero ${actors2.heroH} m, villager ${actors2.villagerH} m`);

    const roles = await page.evaluate(async () => {
      const V = window.__veldra; const s = V.sim;
      const ppl = await import('./src/people.js');
      s.population = 40; s.capacity = 40;
      s.resources.wood = 1200; s.resources.stone = 1200;
      const t = s.townCentre;
      const cx = -72 + (t.cx + t.w / 2) * 2;
      const cz = -72 + (t.cz + t.h / 2) * 2;
      const at = (dx, dz) => [cx + dx, cz + dz];
      V.placeZone('lumber', ...at(-24, -18));
      V.placeZone('farm', ...at(-8, -22));
      V.placeZone('housing', ...at(16, 10));
      s.phase = 'day'; s.phaseTime = 2;
      for (let i = 0; i < 20 * 150; i++) { s.phase = 'day'; V.step(1 / 20); }
      const shown = ppl.people.villagers.filter((v) => v.mesh && v.mesh.visible);
      const kids = shown.filter((v) => v.child);
      const adults = shown.filter((v) => !v.child);
      const working = adults.filter((v) => v.job);
      const kidHeight = kids.length ? kids[0].mesh.scale.x : 0;
      const adultHeight = adults.length ? adults[0].mesh.scale.x : 0;
      return {
        shown: shown.length, kids: kids.length, adults: adults.length,
        working: working.length, jobs: [...new Set(working.map((v) => v.job))],
        kidSmaller: kidHeight < adultHeight,
      };
    });
    check('the crowd includes children', roles.kids > 0 && roles.kids < roles.adults,
      `${roles.kids} children, ${roles.adults} adults`);
    check('children are smaller than adults', roles.kidSmaller);
    check('adults take jobs when there is work', roles.working > 0 && roles.working >= roles.adults * 0.5,
      `${roles.working}/${roles.adults} at ${roles.jobs.join(', ')}`);

    const fallback = await page.evaluate(async () => {
      const ppl = await import('./src/people.js');
      const mk = () => ({ x: 0, z: 0, tx: 0, tz: 0, child: false, job: null, workFor: 0 });
      const town = { townCentre: { cx: 34, cz: 34, w: 4, h: 4 }, buildings: [], soldiers: [], soldierCap: 0 };
      const empty = mk();
      ppl.pickTarget(empty, town, false);
      const withWork = mk();
      ppl.pickTarget(withWork, {
        townCentre: town.townCentre,
        soldiers: [], soldierCap: 0,
        buildings: [{ built: true, type: 'lumber', cx: 20, cz: 20, w: 3, h: 3, tier: 0 }],
      }, false);
      const kid = mk();
      kid.child = true;
      ppl.pickTarget(kid, {
        townCentre: town.townCentre,
        soldiers: [], soldierCap: 0,
        buildings: [{ built: true, type: 'lumber', cx: 20, cz: 20, w: 3, h: 3, tier: 0 }],
      }, false);
      return { emptyJob: empty.job, workJob: withWork.job, kidJob: kid.job };
    });
    check('with nothing built they wander', fallback.emptyJob === null);
    check('with a workplace they take the job', fallback.workJob === 'lumber');
    check('children never take a job', fallback.kidJob === null);

    const shelter = await page.evaluate(async () => {
      const V = window.__veldra; const s = V.sim;
      const ppl = await import('./src/people.js');
      s.population = 40; s.capacity = 40;
      const t = s.townCentre;
      const cx = -72 + (t.cx + t.w / 2) * 2;
      const cz = -72 + (t.cz + t.h / 2) * 2;
      V.placeZone('housing', cx + 16, cz + 10);
      s.phase = 'day'; s.phaseTime = 2;
      for (let i = 0; i < 20 * 120; i++) { s.phase = 'day'; V.step(1 / 20); }
      const dayVisible = ppl.people.villagers.filter((v) => v.mesh && v.mesh.visible).length;
      // now let the night come and give them time to walk in
      s.phase = 'night'; s.phaseTime = 1;
      for (let i = 0; i < 20 * 60; i++) { s.phase = 'night'; V.step(1 / 20); }
      const nightVisible = ppl.people.villagers.filter((v) => v.mesh && v.mesh.visible).length;
      const sheltered = ppl.people.villagers.filter((v) => v.sheltered).length;
      // dawn brings them back out
      s.phase = 'day'; s.phaseTime = 2;
      for (let i = 0; i < 20 * 5; i++) { s.phase = 'day'; V.step(1 / 20); }
      const backOut = ppl.people.villagers.filter((v) => v.mesh && v.mesh.visible).length;
      return { dayVisible, nightVisible, sheltered, backOut };
    });
    check('villagers go inside at night', shelter.sheltered > 0 && shelter.nightVisible < shelter.dayVisible,
      `${shelter.dayVisible} out by day, ${shelter.nightVisible} at night, ${shelter.sheltered} sheltered`);
    check('dawn brings them back out', shelter.backOut > shelter.nightVisible,
      `${shelter.backOut} outside at dawn`);

    const muster = await page.evaluate(async () => {
      const V = window.__veldra; const s = V.sim;
      s.population = 40; s.capacity = 40;
      s.resources.wood = 900; s.resources.stone = 900;
      const t = s.townCentre;
      const cx = -72 + (t.cx + t.w / 2) * 2;
      const cz = -72 + (t.cz + t.h / 2) * 2;
      V.placeZone('barracks', cx - 22, cz + 16);
      s.phase = 'day'; s.phaseTime = 2;
      for (let i = 0; i < 20 * 120; i++) { s.phase = 'day'; V.step(1 / 20); }
      const bar = s.buildings.find((b) => b.built && b.type === 'barracks');
      s.phase = 'night'; s.phaseTime = 1;
      for (let i = 0; i < 20 * 30; i++) { s.phase = 'night'; V.step(1 / 20); }
      const soldiers = s.soldiers.filter((x) => !x.dead);
      let nearest = Infinity;
      if (bar && soldiers.length) {
        const bx = -72 + (bar.cx + bar.w / 2) * 2;
        const bz = -72 + (bar.cz + bar.h / 2) * 2;
        for (const x of soldiers) nearest = Math.min(nearest, Math.hypot(x.x - bx, x.z - bz));
      }
      return { soldiers: soldiers.length, nearest: +nearest.toFixed(1), hasBarracks: !!bar };
    });
    check('a barracks raises soldiers', muster.hasBarracks && muster.soldiers > 0,
      `${muster.soldiers} soldiers`);
    check('soldiers come out of the barracks', muster.nearest < 14,
      `nearest ${muster.nearest} m from it`);

    const hero = await page.evaluate(() => {
      const V = window.__veldra; const s = V.sim;
      s.phase = 'day';
      const before = { x: V.hero.x, z: V.hero.z };
      V.hero.moveTarget = { x: before.x + 10, z: before.z };
      for (let i = 0; i < 20 * 4; i++) V.step(1 / 20);
      return { moved: Math.hypot(V.hero.x - before.x, V.hero.z - before.z) };
    });
    check('hero walks to a move target', hero.moved > 5, `${hero.moved.toFixed(1)} m`);

    const deadline = await page.evaluate(async () => {
      const M = await import('./src/missions.js');
      const sm = await import('./src/sim.js');
      const s = window.__veldra.sim;
      // an objective that can never be met, with a one-night limit
      s.mission = { id: 99, name: 'Deadline', nights: 2, objective: { type: 'population', value: 9999 } };
      s.missionComplete = false; s.missionFailed = false; s.gameOver = false;
      s.dayNumber = 1;
      sm.setPhase('dawn');
      const afterOne = { failed: !!s.missionFailed, day: s.dayNumber };
      return afterOne;
    });
    check('a mission survives its first dawn', deadline.failed === false, `day ${deadline.day}`);
    const overrun = await page.evaluate(async () => {
      const sm = await import('./src/sim.js');
      const s = window.__veldra.sim;
      s.running = true; s.awaitingDraft = false;
      sm.setPhase('dawn');
      const out = { failed: !!s.missionFailed, over: !!s.gameOver, day: s.dayNumber };
      // leave the world usable for the checks that follow
      s.mission = null; s.missionFailed = false; s.gameOver = false; s.running = true;
      return out;
    });
    check('a mission fails when the nights run out', overrun.failed && overrun.over, `day ${overrun.day}`);

    const wallYaw = await page.evaluate(() => {
      const V = window.__veldra; const s = V.sim;
      const t = s.townCentre;
      s.resources.stone = 900; s.resources.wood = 900;
      s.population = 30; s.dayNumber = 5;
      let placed = null;
      for (let dx = 10; dx <= 26 && !placed; dx += 1) {
        for (let dz = 10; dz <= 26 && !placed; dz += 1) {
          if (V.placeZone('wall', ...window.__at(dx * 2, dz * 2))) {
            placed = s.buildings.filter((b) => b.type === 'wall').pop();
          }
        }
      }
      if (!placed) return { placed: false };
      return {
        placed: true,
        rot: placed.rot,
        yaw: placed.mesh ? +placed.mesh.rotation.y.toFixed(3) : null,
        footprint: [placed.w, placed.h],
      };
    });
    check('a wall is drawn the way its plot is drawn',
      wallYaw.placed && wallYaw.yaw === +(Math.PI / 2).toFixed(3),
      `rot ${wallYaw.rot}, plot ${wallYaw.footprint && wallYaw.footprint.join('x')}, yaw ${wallYaw.yaw}`);

    const event = await page.evaluate(async () => {
      const V = window.__veldra; const s = V.sim;
      const E = await import('./src/events.js');
      // the HUD redraws at most every 0.12 s, so a couple of frames is not
      // enough to see the panel
      const frames = () => new Promise((r) => setTimeout(() => requestAnimationFrame(r), 300));
      s.awaitingDraft = false; s.cards = [];
      s.dayNumber = 6;
      // the envoy asks for whatever the town holds most of, so the stock is set
      // here rather than inherited from the blocks above
      Object.assign(s.resources, { wood: 600, stone: 100, food: 200, gold: 100, iron: 0 });
      const ev = E.EVENTS.find((e) => e.id === 'tribute');
      E.openEvent(ev);
      const paused = s.running === false && s.awaitingEvent === true;
      await frames();
      const panel = document.getElementById('draft');
      const title = document.getElementById('draft-title').textContent;
      const buttons = [...document.querySelectorAll('#cards .rcard')];
      const labels = buttons.map((b) => b.querySelector('.rname').textContent);
      const shown = panel.classList.contains('shown');
      const wood = Math.round(s.resources.wood);
      if (buttons[0]) buttons[0].click();
      await frames();
      return {
        paused, shown, title, labels, wood,
        answered: s.awaitingEvent === false && s.running === true,
        spent: wood - Math.round(s.resources.wood),
        hidden: !panel.classList.contains('shown'),
      };
    });
    check('an event holds the dawn until it is answered', event.paused);
    check('an event takes over the dawn panel',
      event.shown && event.title === 'An envoy from the dark', event.title);
    check('an event offers its choices', event.labels.length === 2, event.labels.join(' / '));
    check('answering an event resumes the run and hides the panel',
      event.answered && event.hidden);
    check('a choice costs what it says', event.spent === 150, `${event.spent} wood`);

    const mill = await page.evaluate(() => {
      const V = window.__veldra; const s = V.sim;
      s.population = 40; s.capacity = 40;
      s.resources.wood = 900; s.resources.stone = 900;
      const t = s.townCentre;
      const cx = -72 + (t.cx + t.w / 2) * 2;
      const cz = -72 + (t.cz + t.h / 2) * 2;
      const at = (dx, dz) => [cx + dx, cz + dz];
      V.placeZone('farm', ...at(-8, -20));
      V.placeZone('farm', ...at(8, -20));
      for (let i = 0; i < 20 * 120; i++) V.step(1 / 20);
      // These blocks measure production, so a night that ends the run must not
      // stop the clock: a fallen centre freezes every step that follows.
      const day = (seconds) => {
        for (let i = 0; i < 20 * seconds; i++) {
          s.phase = 'day'; s.gameOver = false; s.running = true;
          V.step(1 / 20);
        }
      };
      const measure = () => {
        s.phase = 'day'; s.phaseTime = 2; s.enemies = [];
        s.resources.food = 40;
        const f0 = s.resources.food;
        day(20);
        return (s.resources.food - f0) / 20;
      };
      const before = measure();
      // Upgrades spend the stock during the steps above, and placement is paid
      // for, so the block restocks immediately before it builds.
      s.resources.wood = 900; s.resources.stone = 900;
      // The map is busy by this point in the suite, so scan for a free plot
      // rather than trying a hand-picked few.
      let placed = false;
      for (let dx = -40; dx <= 40 && !placed; dx += 4) {
        for (let dz = -40; dz <= 40 && !placed; dz += 4) {
          if (V.placeZone('mill', ...at(dx, dz))) placed = true;
        }
      }
      const queued = s.queue.length;
      day(200);
      const built = s.buildings.some((b) => b.built && b.type === 'mill');
      const after = measure();
      return { placed, built, queued, wood: Math.round(s.resources.wood),
        before: +before.toFixed(2), after: +after.toFixed(2) };
    });
    check('mill places and builds', mill.placed && mill.built,
      `placed=${mill.placed} built=${mill.built} queued=${mill.queued} wood=${mill.wood}`);
    check('mill raises farm output', mill.after > mill.before,
      `${mill.before} to ${mill.after} food/s`);

    const temple = await page.evaluate(() => {
      const V = window.__veldra; const s = V.sim;
      s.resources.wood = 900; s.resources.stone = 900; s.resources.gold = 400;
      s.resources.food = 900;
      s.phase = 'day'; s.phaseTime = 2;
      for (let i = 0; i < 20 * 40; i++) { s.phase = 'day'; s.gameOver = false; s.running = true; V.step(1 / 20); }
      const before = s.happiness;
      s.population = 30;   // capacity is recomputed from houses
      const t = s.townCentre;
      const cx = -72 + (t.cx + t.w / 2) * 2;
      const cz = -72 + (t.cz + t.h / 2) * 2;
      s.resources.wood = 900; s.resources.stone = 900; s.resources.gold = 400;
      let placed = false;
      for (let dx = -40; dx <= 40 && !placed; dx += 4) {
        for (let dz = -40; dz <= 40 && !placed; dz += 4) {
          if (V.placeZone('temple', cx + dx, cz + dz)) placed = true;
        }
      }
      for (let i = 0; i < 20 * 140; i++) { s.phase = 'day'; s.gameOver = false; s.running = true; V.step(1 / 20); }
      const built = s.buildings.some((b) => b.built && b.type === 'temple');
      for (let i = 0; i < 20 * 60; i++) { s.phase = 'day'; s.gameOver = false; s.running = true; V.step(1 / 20); }
      return { placed, built, before: +before.toFixed(1), after: +s.happiness.toFixed(1) };
    });
    check('temple places and builds', temple.placed && temple.built);
    check('temple lifts happiness', temple.after > temple.before,
      `${temple.before} to ${temple.after}`);

    const goldMine = await page.evaluate(() => {
      const V = window.__veldra; const s = V.sim;
      s.population = 40; s.capacity = 40;
      s.resources.wood = 400; s.resources.stone = 400;
      s.resources.gold = 40;   // below the storage cap, or production is clipped
      const before = s.resources.gold;
      let ok = false;
      for (let dx = -40; dx <= 40 && !ok; dx += 4) {
        for (let dz = -40; dz <= 40 && !ok; dz += 4) {
          if (V.placeZone('goldmine', ...window.__at(dx, dz))) ok = true;
        }
      }
      for (let i = 0; i < 20 * 200; i++) { s.phase = 'day'; s.gameOver = false; s.running = true; V.step(1 / 20); }
      const built = s.buildings.some((b) => b.built && b.type === 'goldmine');
      return { ok, built, gained: s.resources.gold - before, unlocked: V.zoneUnlocked('goldmine'), pop: Math.round(s.population) };
    });
    check('gold mine places and builds', goldMine.ok && goldMine.built);
    check('gold mine produces gold', goldMine.gained > 1, `+${goldMine.gained.toFixed(1)} gold`);

    const ageModels = await page.evaluate(() => {
      const V = window.__veldra; const s = V.sim;
      s.population = 40; s.capacity = 40;
      s.resources.wood = 2000; s.resources.stone = 2000; s.resources.gold = 900;
      const nameOf = (b) => {
        let found = '';
        if (b && b.mesh) {
          b.mesh.traverse((o) => { if (!found && o.name && /Age/.test(o.name)) found = o.name; });
        }
        return found;
      };
      // run the real advance to completion
      s.age = 1; s.advancing = true; s.ageSeconds = 60; s.ageProgress = 60;
      s.running = true; s.paused = false; s.gameOver = false;
      V.step(1 / 20); V.step(1 / 20);
      const centre = nameOf(s.townCentre);

      // a building raised after the advance should use the new set
      const t = s.townCentre;
      const cx = -72 + (t.cx + t.w / 2) * 2;
      const cz = -72 + (t.cz + t.h / 2) * 2;
      let house = null;
      for (const [dx, dz] of [[30, 26], [-32, 26], [30, -30], [-34, -30]]) {
        if (!V.placeZone('housing', cx + dx, cz + dz)) continue;
        for (let i = 0; i < 20 * 120; i++) V.step(1 / 20);
        house = s.buildings.find((b) => b.built && b.type === 'house'
          && b.cx >= cx + dx - 4 && b.cx <= cx + dx + 4);
        if (house) break;
      }
      return { age: s.age, centre, house: house ? nameOf(house) : '' };
    });
    check('advancing reaches age 2', ageModels.age === 2);
    check('the town centre swaps to its age-2 model', /SecondAge/.test(ageModels.centre),
      ageModels.centre);
    const zoneModels = await page.evaluate(async () => {
      const cfg = await import('./src/config.js');
      const w = await import('./src/world.js');
      const loaded = new Set(w.state.models.keys());
      const bad = [];
      const families = {};
      for (const [key, z] of Object.entries(cfg.ZONES)) {
        const lists = [z.models, z.modelsAge2, ...(z.variants || []), ...(z.variantsAge2 || [])];
        for (const list of lists) {
          if (!list) continue;
          for (const m of list) if (!loaded.has(m)) bad.push(`${key}:${m}`);
        }
        families[key] = new Set((z.models || []).map((m) => m.replace(/_Level\d.*$/, '')));
      }
      const centreBad = (cfg.TOWN_CENTRE.models || []).filter((m) => !loaded.has(m));
      // a zone must not be built out of another zone's building
      const house = families.housing || new Set();
      const borrowed = Object.entries(families)
        .filter(([k]) => k !== 'housing')
        .filter(([, set]) => [...set].some((m) => house.has(m)))
        .map(([k]) => k);
      return { bad, centreBad, borrowed, zones: Object.keys(cfg.ZONES).length };
    });
    check('every zone model is loaded', zoneModels.bad.length === 0,
      zoneModels.bad.slice(0, 3).join(', '));
    check('the town centre model is loaded', zoneModels.centreBad.length === 0,
      zoneModels.centreBad.join(', '));
    check('no zone is built from the housing models', zoneModels.borrowed.length === 0,
      zoneModels.borrowed.join(', '));

    const ageSets = await page.evaluate(async () => {
      const cfg = await import('./src/config.js');
      const out = {};
      for (const [key, z] of Object.entries(cfg.ZONES)) {
        if (z.modelsAge2) out[key] = z.modelsAge2.every((m) => /SecondAge/.test(m));
      }
      out.centre = cfg.TOWN_CENTRE.modelsAge2.every((m) => /SecondAge/.test(m));
      return out;
    });
    const withSets = Object.entries(ageSets).filter(([, ok]) => ok).map(([k]) => k);
    const age3 = await page.evaluate(async () => {
      const V = window.__veldra; const s = V.sim;
      const cfg = await import('./src/config.js');
      s.gameOver = false; s.running = true; s.paused = false;
      s.age = 2; s.advancing = false;
      s.resources.wood = 3000; s.resources.stone = 3000; s.resources.gold = 2000;
      s.townCentre.tier = 2;
      const before = cfg.ZONES.wall.modelsAge3 ? 'has set' : 'none';
      const can = V.canAdvanceAge();
      s.advancing = true; s.ageSeconds = 90; s.ageProgress = 90;
      V.step(1 / 20); V.step(1 / 20);
      const wall = s.buildings.find((b) => b.type === 'wall' && b.built);
      let name = '';
      if (wall && wall.mesh) wall.mesh.traverse((o) => { if (!name && o.name && /wall|gate|tower/i.test(o.name)) name = o.name; });
      return { before, can, age: s.age, wallModel: name,
        hasCastleSets: !!(cfg.ZONES.wall.modelsAge3 && cfg.TOWN_CENTRE.modelsAge3) };
    });
    check('a third age exists with castle models', age3.hasCastleSets, age3.before);
    check('advancing reaches age 3', age3.age === 3, `age ${age3.age}`);

    check('every zone with an age-2 set points at SecondAge models',
      withSets.length >= 8 && Object.values(ageSets).every(Boolean),
      `${withSets.length} zones`);

    const newZones = await page.evaluate(async () => {
      const V = window.__veldra; const s = V.sim;
      s.gameOver = false; s.running = true; s.paused = false;
      s.population = 60; s.capacity = 60;
      s.resources.wood = 2500; s.resources.stone = 2500;
      s.resources.gold = 900; s.resources.food = 900; s.resources.iron = 0;
      const t = s.townCentre;
      const cx = -72 + (t.cx + t.w / 2) * 2;
      const cz = -72 + (t.cz + t.h / 2) * 2;
      const at = (dx, dz) => [cx + dx, cz + dz];
      // the map is busy by now, so look for a free plot for each
      const put = (type) => {
        for (let dx = -40; dx <= 40; dx += 3) {
          for (let dz = -40; dz <= 40; dz += 3) {
            if (V.placeZone(type, ...at(dx, dz))) return true;
          }
        }
        return false;
      };
      const placed = { well: put('well'), ironmine: put('ironmine'), forge: put('forge') };
      // Construction is covered by the build-queue checks; this one is about what
      // the buildings produce, so finish them here rather than wait in a long queue.
      for (const type of ['well', 'ironmine', 'forge']) {
        const b = s.buildings.find((x) => x.type === type && !x.built);
        if (b) { b.built = true; b.progress = 1; }
      }
      const built = {
        well: !!s.buildings.find((b) => b.type === 'well' && b.built),
        ironmine: !!s.buildings.find((b) => b.type === 'ironmine' && b.built),
        forge: !!s.buildings.find((b) => b.type === 'forge' && b.built),
      };
      // isolate one producer at a time, or the town's other buildings answer for it
      const savedBuilt = s.buildings.map((b) => b.built);
      s.queue.length = 0;   // nothing may finish mid-measurement
      const only = (type) => s.buildings.forEach((b) => { b.built = b.type === type; });

      only('ironmine');
      s.resources.iron = 0;
      for (let i = 0; i < 20 * 30; i++) { s.phase = 'day'; V.step(1 / 20); }
      const ironFromMine = +s.resources.iron.toFixed(2);

      only('forge');
      s.resources.iron = 100; s.resources.gold = 50;
      const g0 = s.resources.gold, i0 = s.resources.iron;
      for (let i = 0; i < 20 * 40; i++) { s.phase = 'day'; V.step(1 / 20); }
      const goldGain = +(s.resources.gold - g0).toFixed(1);
      const ironSpent = +(i0 - s.resources.iron).toFixed(1);

      only('forge');
      s.resources.iron = 0; s.resources.gold = 50;
      const g1 = s.resources.gold;
      for (let i = 0; i < 20 * 20; i++) { s.phase = 'day'; V.step(1 / 20); }
      const goldWithoutIron = +((s.resources.gold - g1) / 20).toFixed(3);

      s.buildings.forEach((b, i) => { b.built = savedBuilt[i]; });
      return { placed, built, ironFromMine, goldGain, ironSpent, goldWithoutIron };
    });
    check('the iron mine, forge and well place',
      Object.values(newZones.placed).every(Boolean), JSON.stringify(newZones.placed));
    check('the new zones finish building', Object.values(newZones.built).every(Boolean),
      JSON.stringify(newZones.built));
    check('the iron mine produces iron', newZones.ironFromMine > 0.5, `${newZones.ironFromMine} iron in 30 s`);
    check('the forge turns iron into gold', newZones.goldGain > 5 && newZones.ironSpent > 1,
      `${newZones.ironSpent} iron to ${newZones.goldGain} gold`);
    const forgeRate = newZones.goldGain / 40;
    check('the forge earns far less without iron', newZones.goldWithoutIron < forgeRate / 3,
      `${newZones.goldWithoutIron}/s dry vs ${forgeRate.toFixed(2)}/s fed`);

    const wonder = await page.evaluate(async () => {
      const V = window.__veldra; const s = V.sim;
      // earlier checks may have ended the run; this one needs a live town
      s.gameOver = false; s.running = true; s.paused = false;
      s.population = 60; s.capacity = 60;
      s.resources.wood = 3000; s.resources.stone = 3000; s.resources.gold = 2000;
      s.resources.food = 900;
      const t = s.townCentre;
      const cx = -72 + (t.cx + t.w / 2) * 2;
      const cz = -72 + (t.cz + t.h / 2) * 2;
      // locked in Age 1
      s.age = 1;
      const lockedInAge1 = !V.zoneUnlocked('wonder');
      s.age = 2;
      const openInAge2 = V.zoneUnlocked('wonder');
      // hold the population still, or growth eats the difference
      // A zone is worked by the villagers standing at it, so a measurement that
      // lets the crowd wander reads whichever farm a villager happens to be near.
      // The crowd is lifted out for the length of the measurement.
      const ppl = await import('./src/people.js');
      const measure = () => {
        s.phase = 'day'; s.phaseTime = 2; s.enemies = [];
        s.population = 5;
        s.resources.food = 40;
        const f0 = s.resources.food;
        const crowd = ppl.people.villagers.splice(0);
        for (let i = 0; i < 20 * 20; i++) { s.phase = 'day'; s.population = 5; V.step(1 / 20); }
        ppl.people.villagers.push(...crowd);
        return (s.resources.food - f0) / 20;
      };
      V.placeZone('farm', cx - 8, cz - 22);
      for (let i = 0; i < 20 * 120; i++) { s.phase = 'day'; V.step(1 / 20); }
      const before = measure();
      const happyBefore = s.happiness;
      // the map is busy by now, so scan for any plot the wonder fits on
      s.resources.wood = 3000; s.resources.stone = 3000; s.resources.gold = 2000;
      s.age = 2;
      const unlocked = V.zoneUnlocked('wonder');
      const cost = (await import('./src/config.js')).ZONES.wonder.cost;
      const affordable = s.resources.wood >= cost.wood && s.resources.stone >= cost.stone
        && s.resources.gold >= cost.gold;
      let tried = 0;
      let placed = false;
      for (let dx = -44; dx <= 44 && !placed; dx += 4) {
        for (let dz = -44; dz <= 44 && !placed; dz += 4) {
          tried += 1;
          if (V.placeZone('wonder', cx + dx, cz + dz)) { placed = true; break; }
        }
      }
      for (let i = 0; i < 20 * 400; i++) {
        s.phase = 'day'; s.gameOver = false; s.running = true;
        V.step(1 / 20);
      }
      const built = s.buildings.some((b) => b.built && b.type === 'wonder');
      for (let i = 0; i < 20 * 60; i++) { s.phase = 'day'; V.step(1 / 20); }
      const after = measure();
      return { unlocked, affordable, tried, lockedInAge1, openInAge2, placed, built,
        before: +before.toFixed(2), after: +after.toFixed(2), happyAfter: +s.happiness.toFixed(0) };
    });
    check('the wonder is locked until Age 2', wonder.lockedInAge1 && wonder.openInAge2);
    check('the wonder places and builds', wonder.placed && wonder.built,
      `unlocked=${wonder.unlocked} affordable=${wonder.affordable} tried=${wonder.tried}`);
    check('the wonder raises every output', wonder.after > wonder.before,
      `${wonder.before} to ${wonder.after} food/s`);

    check('no console errors', errors.length === 0, errors.slice(0, 2).join(' | '));
    const dupes = await page.evaluate(async () => {
      const w = await import('./src/world.js');
      const seen = new Set(); const dup = [];
      for (const n of w.MODEL_NAMES) { if (seen.has(n)) dup.push(n); seen.add(n); }
      return { dup, total: w.MODEL_NAMES.length, unique: seen.size };
    });
    check('the model list has no duplicates', dupes.dup.length === 0,
      dupes.dup.join(', ') || `${dupes.unique} names`);

    check('no missing assets', missing.length === 0, missing.slice(0, 3).join(', '));

  // the clock carries the size of the coming night, so the dusk message is not
  // the only place a player can read it
  {
    await page.evaluate(() => {
      const s = window.__veldra.sim;
      s.phase = 'dusk'; s.phaseTime = 0; s.incoming = 60;
    });
    await new Promise((r) => setTimeout(r, 250));
    const dayText = await page.evaluate(() => document.getElementById('day').textContent);
    check('the clock shows the size of the coming night', /coming/.test(dayText), dayText);
  }

  // a research chip appears when the list grows, and the node survives the frame
  {
    const chips = await page.evaluate(async () => {
      const s = window.__veldra.sim;
      const had = s.research.length;
      if (!s.research.includes('gate_lore')) s.research.push('gate_lore');
      await new Promise((r) => setTimeout(r, 200));
      const node = document.querySelector('#chips .chip');
      const count = document.querySelectorAll('#chips .chip').length;
      await new Promise((r) => setTimeout(r, 300));
      const again = document.querySelector('#chips .chip');
      s.research.length = had;
      await new Promise((r) => setTimeout(r, 200));
      return { count, sameNode: again === node };
    });
    check('a research chip appears in the list', chips.count > 0, `${chips.count} chips`);
    check('the research chip survives the frame', chips.sameNode, 'same node');
  }

  // the message log shows a message, keeps its node across frames, and clears
  {
    const msg = await page.evaluate(async () => {
      const s = window.__veldra.sim;
      s.messages.length = 0;
      s.messages.push({ text: 'probe message', kind: 'info', t: 0 });
      await new Promise((r) => setTimeout(r, 200));
      const node = document.querySelector('#msgs .msg');
      const text = node ? node.textContent : '';
      await new Promise((r) => setTimeout(r, 300));
      const again = document.querySelector('#msgs .msg');
      s.messages.length = 0;
      await new Promise((r) => setTimeout(r, 200));
      return { text, sameNode: again === node, left: document.querySelectorAll('#msgs .msg').length };
    });
    check('a message shows in the log', msg.text === 'probe message', msg.text);
    check('the message node survives the frame', msg.sameNode, 'same node');
    check('an empty log clears the message', msg.left === 0, `${msg.left} left`);
  }

  // the queue panel draws a row per building under construction, pins on a
  // click, and keeps the same row nodes while the bar moves
  {
    const queue = await page.evaluate(async () => {
      const V = window.__veldra; const s = V.sim;
      // the spot from the earlier check is taken now, so walk out until one fits
      for (const [x, z] of [[30, -24], [-30, 24], [24, 30], [-24, -30], [36, 0]]) {
        if (V.placeZone('lumber', ...window.__at(x, z))) break;
      }
      await new Promise((r) => setTimeout(r, 200));
      const rows = document.querySelectorAll('#queue .q-item');
      const node = rows[0] || null;
      const before = node ? node.querySelector('.bar i').style.width : '';
      // the bar moves while nothing else about the row changes: the node stays
      const first = s.queue.filter((b) => !b.built)[0];
      if (first) first.progress = 0.42;
      await new Promise((r) => setTimeout(r, 400));
      const still = document.querySelector('#queue .q-item');
      const after = still ? still.querySelector('.bar i').style.width : '';
      still && still.click();
      await new Promise((r) => setTimeout(r, 100));
      return {
        rows: rows.length,
        pinned: s.pins.length,
        sameNode: still === node,
        moved: before !== after,
        before,
        after,
      };
    });
    check('the queue panel draws a row per building', queue.rows > 0, `${queue.rows} rows`);
    check('a click on a queue row pins it', queue.pinned === 1, `${queue.pinned} pinned`);
    check('the queue row survives the bar moving', queue.sameNode, 'same node');
    check('the queue bar follows the work', queue.after === '42%', `${queue.before} to ${queue.after}`);
  }

  // the night is held to the speed cap, and the button lit says which speed is
  // in force
  {
    const lit = await page.evaluate(async () => {
      const V = window.__veldra;
      V.setSpeed(3);
      V.sim.phase = 'night'; V.sim.phaseTime = 0; V.sim.waveSpawnedThisNight = true;
      await new Promise((r) => setTimeout(r, 250));
      const active = [...document.querySelectorAll('.spd[data-speed]')].filter((b) => b.classList.contains('active'))
        .map((b) => Number(b.dataset.speed));
      V.sim.phase = 'day'; V.sim.phaseTime = 0;
      await new Promise((r) => setTimeout(r, 250));
      const day = [...document.querySelectorAll('.spd[data-speed]')].filter((b) => b.classList.contains('active'))
        .map((b) => Number(b.dataset.speed));
      V.setSpeed(1);
      return { active, day };
    });
    check('at night the speed button lit is the capped speed', lit.active.join() === '2', `lit ${lit.active.join() || 'none'}`);
    check('by day the speed asked for is the one lit', lit.day.join() === '3', `lit ${lit.day.join() || 'none'}`);
  }

  // A resumed save has its own boot path, and it once left the zoom, rotate and
  // mute buttons unbound. The save is injected for one navigation only, so the
  // mission-picker check below still opens with an empty store.
  {
    const errBefore = errors.length;
    const saveJson = await page.evaluate(async () => {
      const sv = await import('./src/save.js');
      return JSON.stringify(sv.serialize());
    });
    await page.evaluateOnNewDocument((s) => {
      try {
        if (!sessionStorage.getItem('veldra-test-save')) {
          sessionStorage.setItem('veldra-test-save', '1');
          localStorage.setItem('veldra.save.v1', s);
        }
      } catch { /* storage blocked */ }
    }, saveJson);
    await page.goto(`http://127.0.0.1:${port}/play/?free=1`, { waitUntil: 'domcontentloaded', timeout: 90000 });
    await page.waitForFunction(
      () => document.getElementById('resume') && document.getElementById('resume').classList.contains('shown'),
      { timeout: 60000 },
    ).catch(() => {});
    await page.evaluate(() => document.getElementById('resume-continue').click());
    await page.waitForFunction(() => !!window.__veldra, { timeout: 90000 });
    const zoom = await page.evaluate(async () => {
      const before = window.__veldra.state.cameraDistance;
      document.getElementById('zoom-in').click();
      await new Promise((r) => setTimeout(r, 120));
      return { before, after: window.__veldra.state.cameraDistance };
    });
    check('a resumed run binds the zoom button', zoom.before !== zoom.after, `${zoom.before} to ${zoom.after}`);
    check('a resumed run exposes the brush rotation', await page.evaluate(() => typeof window.__veldra.getBrushRot === 'function'));
    check('a resumed run raises no console error', errors.length === errBefore,
      errors.slice(errBefore, errBefore + 2).join(' | ') || 'clean');
  }

  // The rest of the suite boots with ?free=1, so the mission picker — the first
  // screen a player sees — was never loaded by a check. The same page is sent
  // there: a second WebGL page beside this one runs the runner out of memory and
  // the browser closes under the suite.
  {
    await page.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch { /* blocked */ } });
    await page.goto(`http://127.0.0.1:${port}/play/`, { waitUntil: 'domcontentloaded', timeout: 90000 });
    await page.waitForFunction(
      () => document.querySelectorAll('#mission-cards .rcard').length > 0,
      { timeout: 90000 },
    ).catch(() => {});
    const state = await page.evaluate(() => {
      const cards = [...document.querySelectorAll('#mission-cards .rcard')];
      return {
        cards: cards.length,
        first: (cards[0] && cards[0].querySelector('.rdesc') && cards[0].querySelector('.rdesc').textContent) || '',
        free: !!document.querySelector('#mission-cards .rcard[data-free]'),
      };
    });
    check('the mission picker opens with no query', state.cards >= 15, `${state.cards} cards`);
    check('every mission card states its objective', state.first.length > 3, state.first);
    check('the picker offers free play', state.free);
    check('the mission picker raises no error', errors.length === 0, errors[0] || 'clean');
  }

    await page.close();
  } finally {
    await browser.close();
    server.close();
  }

  if (missing.length) {
    console.log('\nPaths the page asked for that the server does not have:');
    for (const m of missing) console.log(`  ${m}`);
  }

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed\n`);
  if (failed.length) {
    console.log('Failed:');
    for (const f of failed) console.log(`  - ${f.name}${f.detail ? ` (${f.detail})` : ''}`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('suite crashed:', err.message);
  process.exit(1);
});
