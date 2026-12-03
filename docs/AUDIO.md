# Audio

The game has two audio subsystems. Music is external, supplied from Google Flow. Effects ship
in this repository and need no licence record.

---

## Music

### Rights

Google states that it does not claim ownership of Flow output. The statement appears in the
Google Terms of Service and is repeated on the Flow help page. It is a promise not to claim
the file, not a licence describing permitted use. No Flow-specific additional terms document
exists; the terms link on the Flow pages resolves to the account-wide consumer Terms.

Commercial use is addressed separately. Google's help article on AI Plus benefits lists
"Commercial use rights" among the Flow Starter plan inclusions, so a paid tier carries
commercial use. For the free tier no Google page states the position either way.

Sources: Google Flow Help, "Get started with Google Flow"; Google One Help on AI Plus
benefits; Google Terms of Service at policies.google.com/terms.

Two further clauses bear on release. The terms prohibit presenting generated content as human
work, so any credit describes the soundtrack as AI-assisted. Google embeds SynthID in Veo
output: invisible, but detectable.

The project is noncommercial by default, because the Aethelgard interface art is PolyForm
Noncommercial. Flow music on a free build is therefore consistent with the rest of the
repository. A paid release requires two changes together: the art licence, and the generation
tier. Prompts and generation dates are worth retaining as provenance.

This section records published terms. It is not legal advice.

### Looping

Generated music rarely loops cleanly. It fades out, or closes on a phrase that does not
resolve into its own opening. A three-minute track forced into a loop produces an audible
seam on every pass.

Three techniques avoid that:

- Cut a section of 60 to 90 seconds that is harmonically static, with no key change and no
  build.
- Crossfade the last 1.5 seconds into the first 1.5 seconds using an equal-power curve, then
  trim to the crossfade point.
- Keep the full track as a one-shot dawn theme that plays once at mission start and hands
  over to the loop.

### Format

OGG Vorbis or Opus. MP3 is unsuitable for anything that loops: frame padding adds silence at
the head and tail, which converts a clean loop into a click. Every browser that runs Three.js
decodes OGG natively.

### Stems

Where stems are available, one day bed, one night bed and one combat layer, all the same
length and tempo, crossfaded on game state, score the day-to-night transition better than
three separately composed tracks.

### Mix targets

| Bus | Integrated loudness | True peak | Notes |
|---|---|---|---|
| Music | −18 LUFS | −1 dBTP | Ducks −6 dB on wave spawn, recovers over 2 s |
| Ambience | −24 LUFS | −3 dBTP | Wind, distant birds, night insects |
| SFX | −16 to −12 LUFS | −1 dBTP | Per-sound peak −3 dBFS as shipped |
| UI | −20 LUFS | −3 dBTP | Always below the world mix |

Mono for positional sources, stereo for music and ambience. 44.1 kHz throughout; resampling
in the browser wastes a decode.

---

## Sound effects

Eighty-two files in four sets. Nothing sampled from an external library without a recorded
licence.

```
assets/audio/
├── sfx/         39  generated one-shots
│   ├── ui/        7   clicks, panels, research, upgrades, age advance
│   ├── time/      3   dawn bell, dusk horn, wave warning
│   ├── build/     9   hammer, chop, felling, mining, coin, trade, harvest
│   ├── combat/   10   swings, hits, block, crossbow, arrow, death, wall, gate, tower
│   ├── horde/     4   roar, growl, screech, boss
│   ├── hero/      3   level-up, cast, ready
│   └── world/     3   footsteps, discovery
├── ambience/     5  rain and thunder beds, 20–64 s, stereo      CluckFox, CC0
├── voice/hero/  13  melee efforts: attack, heavy, crit, hit, death, block
│   └── cast/    18  cast lines, three voices × six lines        Cici Fyre, CC0
└── retro/        7  optional 32-bit UI set                      BrainzPlayz, CC0
```

All of it is CC0 or generated, so no attribution line and no licence file travels with a
build.

### Generated one-shots

Every sound in `sfx/` is built from noise, oscillators and filters in `tools/gen_sfx.py`.
Nothing is recorded or downloaded.

The generator being in the repository changes maintenance: a sound that is wrong is a number
to change rather than a file to replace. The `chop_wood` bandpass centre sits at 1300 Hz, for
instance, and raising it brightens the chop. The full set regenerates in about three seconds
with `python3 tools/gen_sfx.py`.

The result is stylised rather than cinematic, which suits flat-shaded low-poly geometry. It is
the same approach used in `eldervale` and `neon-velocity`.

Mono, 44.1 kHz, OGG Vorbis, peak −3 dBFS, 363 KB for the set.

### Ambience

Five weather recordings from the CluckFox kit, 20 to 64 seconds each, stereo 48 kHz,
converted to OGG at −6 dBFS. Kept untrimmed and unfaded so a crossfaded loop has no dip at
the seam.

Three are outdoor captures (porch) and two are indoor (chimney), which gives the game two
distinct rain characters without a second library.

### Voice

Thirty-one lines, all mono and under two seconds.

The melee set is thirteen efforts from the Warrior Voice Pack: three attacks, two heavy
attacks, two critical hits, three damage reactions, a block and two deaths.

The cast set is six lines from each of the three voices in the Cici Fyre pack, mapped onto
the hero classes: `fire` for Ember, `wind` for Warden, `curse` for Bastion, plus `heal` and
`damaged1` shared. `ice` is spare.

### Retro UI

Seven effects held as an alternative interface set rather than wired into the default mix.
The 32-bit tonal centre differs enough from the synthesised set that using both at once
reads as two different games. `retro/` exists as a complete swap, not a supplement.

### Event map

| Game event | File | Positional | Volume |
|---|---|---|---|
| Any button | `sfx/ui/ui_click` | no | 0.5 |
| Hover | `sfx/ui/ui_hover` | no | 0.25 |
| Panel open / close | `sfx/ui/ui_open`, `sfx/ui/ui_close` | no | 0.5 |
| Research card taken | `sfx/ui/research_take` | no | 0.7 |
| Building reaches a new tier | `sfx/ui/upgrade_complete` | yes | 0.8 |
| Age 1 to Age 2 | `sfx/ui/age_advance` | no | 1.0 |
| Dawn | `sfx/time/dawn_bell` | no | 0.8 |
| Dusk | `sfx/time/dusk_horn` | no | 0.9 |
| Wave spawns | `sfx/time/wave_warning` | no | 0.9 |
| Build task starts | `sfx/build/build_start` | yes | 0.6 |
| Build task finishes | `sfx/build/build_complete` | yes | 0.7 |
| Lumber camp working | `sfx/build/chop_wood` | yes | 0.5, randomised ±10% |
| Tree depleted | `sfx/build/tree_fall` | yes | 0.8 |
| Quarry working | `sfx/build/mine_stone` | yes | 0.5 |
| Iron or gold mine working | `sfx/build/mine_ore` | yes | 0.5 |
| Gold income tick | `sfx/build/coin` | no | 0.3 |
| Market trade | `sfx/build/trade` | yes | 0.6 |
| Farm harvest | `sfx/build/farm_harvest` | yes | 0.5 |
| Melee swing | `sfx/combat/sword_swing` | yes | 0.5 |
| Melee connect | `sfx/combat/sword_hit` | yes | 0.7 |
| Shield block | `sfx/combat/shield_block` | yes | 0.6 |
| Archer fires | `sfx/combat/crossbow_fire` | yes | 0.6 |
| Arrow lands | `sfx/combat/arrow_hit` | yes | 0.5 |
| Tower fires | `sfx/combat/tower_fire` | yes | 0.6 |
| Soldier dies | `sfx/combat/soldier_death` | yes | 0.7 |
| Wall takes damage | `sfx/combat/wall_hit` | yes | 0.6 |
| Wall segment destroyed | `sfx/combat/wall_break` | yes | 0.9 |
| Gate closes at dusk | `sfx/combat/gate_close` | yes | 0.8 |
| Horde spawns | `sfx/horde/horde_roar` | no | 1.0 |
| Beast attacks | `sfx/horde/beast_growl` | yes | 0.6 |
| Alien attacks | `sfx/horde/alien_screech` | yes | 0.6 |
| Boss enters | `sfx/horde/boss_roar` | no | 1.0 |
| Hero levels up | `sfx/hero/hero_levelup` | no | 0.9 |
| Ability cast | `sfx/hero/ability_cast` | yes | 0.7 |
| Ability off cooldown | `sfx/hero/ability_ready` | no | 0.3 |
| Hero footstep | `sfx/world/footstep_grass`, `sfx/world/footstep_stone` | yes | 0.3, surface-dependent |
| Discovery made | `sfx/world/discovery` | no | 0.8 |
| Rain, outdoor | `ambience/rain_porch_01–03` | no, looped | 0.35 |
| Rain, indoor | `ambience/rain_chimney_01–02` | no, looped | 0.30 |
| Hero melee effort | `voice/hero/melee_attack1–3` | yes | 0.5, random variant |
| Hero heavy attack | `voice/hero/melee_heavyattack1–2` | yes | 0.6 |
| Hero critical hit | `voice/hero/melee_crit1–2` | yes | 0.6 |
| Hero takes damage | `voice/hero/melee_hit1–3` | yes | 0.5 |
| Hero blocks | `voice/hero/melee_defend1` | yes | 0.5 |
| Hero dies | `voice/hero/melee_death1–2` | yes | 0.8 |
| Ability cast, Ember | `voice/hero/cast/v1–3_fire` | yes | 0.7 |
| Ability cast, Warden | `voice/hero/cast/v1–3_wind` | yes | 0.7 |
| Ability cast, Bastion | `voice/hero/cast/v1–3_curse` | yes | 0.7 |
| Heal or ward | `voice/hero/cast/v1–3_heal` | yes | 0.6 |
| Hero hurt, vocal | `voice/hero/cast/v1–3_damaged1` | yes | 0.5 |

### Reference implementation

```js
// The context cannot start before a user gesture.
const listener = new THREE.AudioListener();
camera.add(listener);

const loader = new THREE.AudioLoader();
const buffers = new Map();

async function load(name) {
  const buf = await loader.loadAsync(`assets/audio/${name}.ogg`);
  buffers.set(name, buf);
  return buf;
}

// Pool the one-shots. Creating an Audio per play is a garbage-collector trap
// when forty units die at once on night eight.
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

Concurrency needs a cap. Night eight can put forty units on the field, and unbounded
positional sources will stutter the main thread. Sixteen simultaneous positional sources with
the quietest dropped at the limit holds frame time; no single wave sound is worth a stalled
frame.

---

## Licence audit of the supplied packs

Five packs were supplied. Three entered the asset library, two did not.

| Pack | Author | Licence as declared | Disposition |
|---|---|---|---|
| CluckFox — Rain and Thunder | CluckFox | CC0, explicit public-domain dedication inside the archive | `GAMEASSETS` kit, used for ambience |
| RPG Voice Starter Pack | Cici Fyre | CC0, page asset metadata and OpenGameArt listing | `GAMEASSETS` kit, used for hero cast |
| Retro Sounds 32-Bit | BrainzPlayz | CC0, page asset metadata plus author confirmation | `GAMEASSETS` kit, held as `retro/` |
| Warrior Voice Pack | John Carroll | Page metadata says CC0; description prohibits redistribution | Used in the game, not published |
| FreeSFX | unknown | None: no licence, no author, no readme | Not used, not published |

### Warrior Voice Pack

The itch.io asset-metadata field declares CC0, and the author's comments on a sibling pack
describe the clips as public domain. The pack description also says:

> "this voice acting pack is royalty free! You can use this for personal or commercial
> projects without giving credit, however reselling or incorporating is prohibited."

Use inside a game is permitted under either reading. Publication in a public CC0 library is
redistribution, which one of the two sentences forbids. The contradiction needs the author's
resolution before the kit can be added; the pack may be used locally with the terms recorded
alongside it.

### FreeSFX

222 files across 22 categories, three sample rates and both mono and stereo: a compilation
rather than a pack, with no licence file, no author and no distribution URL. The filenames
point at a download-site compilation, and those sites typically require attribution while
forbidding redistribution.

Nothing can be quoted and nobody can be asked, so the terms cannot be established. Excluded
from the library and from the game.

---

## External sources

The build environment could not reach Kenney.nl or OpenGameArt, and Freesound and Pixabay
both require an API key.

| Source | Access | Content |
|---|---|---|
| Kenney.nl | not reachable | CC0 packs: impact, interface, RPG audio, sci-fi |
| OpenGameArt.org | not reachable | CC0 and CC-BY, quality varies |
| Freesound.org | API key required | Large, mixed CC0 and CC-BY, licence tracked per file |
| Pixabay | API key required | CC0-equivalent, curated |

Freesound requires a `LICENCE.txt` beside each file recording sound ID, author and licence.
CC-BY sounds need attribution and CC0 sounds do not, and the distinction cannot be corrected
after release.

---

## Status

Complete: generated one-shot set, ambience, hero voice, retro UI set, event map, licence
audit of all five supplied packs, three kits published to `GAMEASSETS`.

Open: music. The Flow soundtrack is not in the repository, and its looping has not been
prepared.
