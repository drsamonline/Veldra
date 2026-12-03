# Audio

Two separate questions, two separate answers: the **music** you already have from Google Flow,
and the **sound effects**, which now ship in this repo.

---

## 1. Your Flow soundtrack

### Will it work as game audio?

Mechanically, yes — but not as a straight drop-in, and the licence needs one decision from you
before it matters.

**On rights.** Google's position is that it will not claim ownership of what you generate. That
sentence appears in Google's Terms of Service and is repeated on the Flow help page. It is a
promise not to claim the file. It is not a licence that spells out what you may do with it, and
Google has not published a Flow-specific additional terms document — the link resolves to the
account-wide consumer Terms.

Commercial use comes from a different page. Google's help article on AI Plus benefits lists
"Commercial use rights" among what Flow's Starter plan includes, so on a paid tier commercial use
is stated. For the free tier, no Google page states it either way. (Sources: Google Flow Help, "Get started with Google Flow"; Google One Help on AI Plus benefits; Google Terms of Service, policies.google.com/terms.)

Two clauses matter more than they look:

- The terms bar passing generated content off as human work. If you credit the soundtrack, credit
  it as AI-assisted.
- Google embeds SynthID in Veo output. Invisible, but it means the provenance of the file is
  detectable — do not plan around it being undetectable.

**What that means for Veldra.** The project is already noncommercial by default: the Aethelgard
art you would use for the UI is PolyForm Noncommercial. So Flow music on a free build is
consistent with everything else in the repo. If you ever sell it, two things have to change
together — the art licence, and the tier you generated the music on. Keep the prompts and the
generation dates; if there is ever a dispute, that record is your evidence.

This is a reading of published terms, not legal advice. If money gets serious, ask a lawyer.

### Will it work technically?

Three things will bite, and all three are fixable:

**Looping.** AI-generated music almost never loops cleanly — it fades out, or ends on a phrase
that does not resolve into the opening. Do not try to force a 3-minute track to loop. Instead:

- Cut a 60–90 second section that is harmonically static (no key change, no build).
- Crossfade the last 1.5 s into the first 1.5 s with an equal-power curve, and trim to the
  crossfade point. That gives a seamless loop without an audible seam.
- Keep the original full track as a one-shot "dawn theme" that plays once at the start of a
  mission and then hands over to the loop.

**Format.** Export as **OGG Vorbis** (or Opus). Do not use MP3 for anything that loops — MP3
frames add silence at the head and tail, which turns a perfect loop into a click. Every browser
that runs Three.js decodes OGG natively.

**Stems.** If Flow gives you stems, use them: one day bed, one night bed, one combat layer, all
the same length and tempo. Crossfade between them on game state instead of composing three
separate tracks. That is what makes the transition from day to dusk to night feel scored rather
than switched.

### Mix targets

| Bus | Integrated loudness | True peak | Notes |
|---|---|---|---|
| Music | −18 LUFS | −1 dBTP | Duck −6 dB when a wave spawns, recover over 2 s |
| Ambience | −24 LUFS | −3 dBTP | Wind, distant birds, night insects |
| SFX | −16 to −12 LUFS | −1 dBTP | Per-sound peak −3 dBFS, as shipped |
| UI | −20 LUFS | −3 dBTP | Always quieter than the world |

Mono for anything positional, stereo for music and ambience. 44.1 kHz throughout — resampling in
the browser is a waste of a decode.

---

## 2. The sound effects

39 one-shots, all generated. Nothing sampled, nothing downloaded, no third-party licence.

```
assets/audio/
├── sfx/         39  generated one-shots (below)
│   ├── ui/        7   clicks, panels, research, upgrades, age advance
│   ├── time/      3   dawn bell, dusk horn, wave warning
│   ├── build/     9   hammer, chop, felling, mining, coin, trade, harvest
│   ├── combat/   10   swings, hits, block, crossbow, arrow, death, wall, gate, tower
│   ├── horde/     4   roar, growl, screech, boss
│   ├── hero/      3   level-up, cast, ready
│   └── world/     3   footsteps, discovery
├── ambience/     5  rain and thunder beds, 20–64 s, stereo   (CluckFox, CC0)
├── voice/hero/  13  melee efforts: attack, heavy, crit, hit, death, block  (CC0)
│   └── cast/    18  cast lines, three voices × six lines      (Cici Fyre, CC0)
└── retro/        7  optional 32-bit UI set                    (BrainzPlayz, CC0)
```

**Total 82 files, 3.7 MB.** All CC0 or generated — nothing in this tree needs an attribution
line or a licence file shipped with the build.

**Format:** mono OGG Vorbis, 44.1 kHz, peak −3 dBFS. 363 KB for the whole set.

**They are synthesised, not recorded.** Every sound is built from noise, oscillators and filters
in `tools/gen_sfx.py`. That gives you three things a downloaded pack does not:

- No licence to track, ever, for any of them.
- The generator is in the repo, so a sound that is wrong is a number to change, not a file to
  replace. `chop_wood` too dull? Raise the bandpass centre from 1300 Hz.
- The whole set regenerates in three seconds: `python3 tools/gen_sfx.py`.

**They will sound stylised, not cinematic.** That suits a flat-shaded low-poly game, and it is the
same approach as `eldervale` and `neon-velocity`. If you later want recorded audio, the file names
and folder structure are already the contract — drop replacements in and nothing else changes.

### Event map

| Game event | File | Positional | Volume |
|---|---|---|---|
| Any button | `ui/ui_click` | no | 0.5 |
| Hover | `ui/ui_hover` | no | 0.25 |
| Panel open / close | `ui/ui_open`, `ui/ui_close` | no | 0.5 |
| Research card taken | `ui/research_take` | no | 0.7 |
| Building reaches a new tier | `ui/upgrade_complete` | yes | 0.8 |
| Age 1 → Age 2 | `ui/age_advance` | no | 1.0 |
| Dawn | `time/dawn_bell` | no | 0.8 |
| Dusk | `time/dusk_horn` | no | 0.9 |
| Wave spawns | `time/wave_warning` | no | 0.9 |
| Build task starts | `build/build_start` | yes | 0.6 |
| Build task finishes | `build/build_complete` | yes | 0.7 |
| Lumber camp working | `build/chop_wood` | yes | 0.5, randomised ±10% |
| Tree depleted | `build/tree_fall` | yes | 0.8 |
| Quarry working | `build/mine_stone` | yes | 0.5 |
| Iron or gold mine working | `build/mine_ore` | yes | 0.5 |
| Gold income tick | `build/coin` | no | 0.3 |
| Market trade | `build/trade` | yes | 0.6 |
| Farm harvest | `build/farm_harvest` | yes | 0.5 |
| Melee swing | `combat/sword_swing` | yes | 0.5 |
| Melee connect | `combat/sword_hit` | yes | 0.7 |
| Shield block | `combat/shield_block` | yes | 0.6 |
| Archer fires | `combat/crossbow_fire` | yes | 0.6 |
| Arrow lands | `combat/arrow_hit` | yes | 0.5 |
| Tower fires | `combat/tower_fire` | yes | 0.6 |
| Soldier dies | `combat/soldier_death` | yes | 0.7 |
| Wall takes damage | `combat/wall_hit` | yes | 0.6 |
| Wall segment destroyed | `combat/wall_break` | yes | 0.9 |
| Gate closes at dusk | `combat/gate_close` | yes | 0.8 |
| Horde spawns | `horde/horde_roar` | no | 1.0 |
| Beast attacks | `horde/beast_growl` | yes | 0.6 |
| Alien attacks | `horde/alien_screech` | yes | 0.6 |
| Boss enters | `horde/boss_roar` | no | 1.0 |
| Hero levels up | `hero/hero_levelup` | no | 0.9 |
| Ability cast | `hero/ability_cast` | yes | 0.7 |
| Ability off cooldown | `hero/ability_ready` | no | 0.3 |
| Hero footstep | `world/footstep_grass`, `world/footstep_stone` | yes | 0.3, surface-dependent |
| Discovery made | `world/discovery` | no | 0.8 |
| Rain, outdoor | `ambience/rain_porch_01–03` | no, looped | 0.35 |
| Rain, indoor | `ambience/rain_chimney_01–02` | no, looped | 0.30 |
| Hero melee effort | `voice/hero/melee_attack1–3` | yes | 0.5, random variant |
| Hero heavy attack | `voice/hero/melee_heavyattack1–2` | yes | 0.6 |
| Hero critical hit | `voice/hero/melee_crit1–2` | yes | 0.6 |
| Hero takes damage | `voice/hero/melee_hit1–3` | yes | 0.5 |
| Hero blocks | `voice/hero/melee_defend1` | yes | 0.5 |
| Hero dies | `voice/hero/melee_death1–2` | yes | 0.8 |
| Ability cast — Ember | `voice/hero/cast/v1–3_fire` | yes | 0.7 |
| Ability cast — Warden | `voice/hero/cast/v1–3_wind` | yes | 0.7 |
| Ability cast — Bastion | `voice/hero/cast/v1–3_curse` | yes | 0.7 |
| Heal or ward | `voice/hero/cast/v1–3_heal` | yes | 0.6 |
| Hero hurt (vocal) | `voice/hero/cast/v1–3_damaged1` | yes | 0.5 |

### Wiring it into Three.js

```js
// The context cannot start before a user gesture — unlock on the first click.
const listener = new THREE.AudioListener();
camera.add(listener);

const loader = new THREE.AudioLoader();
const buffers = new Map();

async function load(name) {
  const buf = await loader.loadAsync(`assets/audio/sfx/${name}.ogg`);
  buffers.set(name, buf);
  return buf;
}

// Pool the one-shots. Creating an Audio per play is a garbage-collector trap
// when forty units are dying at once on night eight.
function play(name, position, volume = 0.7) {
  const buf = buffers.get(name);
  if (!buf) return;
  if (position) {
    const s = new THREE.PositionalAudio(listener);
    s.setBuffer(buf);
    s.setRefDistance(6);
    s.setVolume(volume);
    const anchor = new THREE.Object3D();
    anchor.position.copy(position);
    scene.add(anchor);
    anchor.add(s);
    s.play();
    s.onEnded = () => scene.remove(anchor);
  } else {
    const s = new THREE.Audio(listener);
    s.setBuffer(buf);
    s.setVolume(volume);
    s.play();
  }
}
```

**Cap the concurrency.** On night eight with 40 units dying, unbounded positional audio will
stutter the main thread. Limit to 16 simultaneous positional sources, and drop the quietest when
the cap is hit. Nothing in a wave is important enough to stall a frame for.

---

## 3. The five supplied packs

You sent five packs. Three are in the asset library, two are not — and the reason is worth
recording, because it is the difference between a licence and a vibe.

| Pack | Author | Licence as declared | Where it went |
|---|---|---|---|
| CluckFox — Rain and Thunder | CluckFox | **CC0**, explicit public-domain dedication inside the archive | `GAMEASSETS` kit + Veldra ambience |
| RPG Voice Starter Pack | Cici Fyre | **CC0** — page asset metadata, and listed CC0 on OpenGameArt | `GAMEASSETS` kit + Veldra hero cast |
| Retro Sounds 32-Bit | BrainzPlayz | **CC0** — page asset metadata, author confirms in comments | `GAMEASSETS` kit + Veldra `retro/` |
| Warrior Voice Pack | John Carroll | Page metadata says **CC0**; the description says "royalty free… however reselling or incorporating is prohibited" | Veldra voice only — **not** added to the public repo |
| FreeSFX | unknown | **None.** No licence file, no readme, mixed sample rates and channel counts | Not used, not added |

### Why the Warrior pack is held back

The itch.io asset-metadata field on the page says CC0, and the author's other pack comments
say the clips are public domain. But the description carries the line "reselling or
incorporating is prohibited", which reads as a restriction on redistribution. Putting it in
a public CC0 library is redistribution. Using it inside a game is not.

So it is used, but not published. If you want it in the library, the clean move is one
message to the author confirming the CC0 tag supersedes that sentence — then it can go in
with a clear conscience.

### Why FreeSFX is not used at all

222 files across 22 categories, three different sample rates and both mono and stereo — a
compilation rather than a pack. No licence file, no readme, no author. Filenames like
`Retro Alarm 02` suggest a download-site compilation, and those sites typically require
attribution and forbid redistribution.

Using audio whose terms you cannot read is the one audio mistake that cannot be fixed after
release. It stays out of both the game and the library unless you can produce the source
page and its terms.

---

## 4. If you still want a downloaded pack

The sandbox this was built in could not reach them, and it is worth knowing why, because you may
want to fetch them yourself:

| Source | Status | What it has |
|---|---|---|
| Kenney.nl | not reachable from the build sandbox | CC0 packs: impact, interface, RPG audio, sci-fi |
| OpenGameArt.org | not reachable | CC0 and CC-BY, quality varies wildly |
| Freesound.org | reachable, needs an API key | Huge, mixed CC0 and CC-BY — track the licence per file |
| Pixabay | reachable, needs an API key | CC0-equivalent, curated |

If you pull from Freesound, keep a `LICENCE.txt` beside the file with the sound's ID, author and
licence, because CC-BY sounds need attribution and CC0 sounds do not — and mixing them up is the
one mistake that cannot be fixed after release.
