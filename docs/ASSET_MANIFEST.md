# Asset Manifest

**State: complete.** Three audio kits have since been added to `GAMEASSETS`; see section 8.

Every asset Veldra needs, mapped to a specific kit and file in
[GAMEASSETS](https://github.com/drsamonline/GAMEASSETS) and
[GAMEASSETS2](https://github.com/drsamonline/GAMEASSETS2).

The two asset repositories are not copied here — 2.3 GB stays where it is. This file is the
contract between the design and the asset library: what to load, from where, and in what state.

**Paths are not uniform.** Every kit nests its exports differently. Do not assume
`files/<Format>/` — use the table below.

---

## Where the glTF lives

| Kit | Repo | glTF path (under `kits/<kit>/`) | Count |
|---|---|---|---|
| quaternius-archery-progression | GAMEASSETS2 | `files/glTF/` | 128 |
| quaternius-medieval-village-megakit | GAMEASSETS | `files/Medieval Village MegaKit[Standard]/glTF/` | 176 |
| quaternius-ultimate-nature | GAMEASSETS2 | `files/glTF/` | 36 |
| quaternius-stylized-nature-megakit | GAMEASSETS2 | `files/glTF/` | 68 |
| quaternius-modular-scifi-megakit | GAMEASSETS2 | `files/glTF/` → `Walls/` 84, `Platforms/` 38, `Decals/` 29, `Props/` 28, `Columns/` 8, `Aliens/` 3 | 190 |
| quaternius-fantasy-props-megakit | GAMEASSETS | `files/Exports/glTF/` | 94 |
| quaternius-stylised-characters-items | GAMEASSETS | `files/Characters/GLTF/` 12, `files/Environment/GLTF/` 66 | 78 |
| quaternius-weapons | GAMEASSETS | `files/Guns/glTF/` 20, `files/Modular Parts/glTF/` 59 | 79 |
| quaternius-animals | GAMEASSETS | `files/glTF/` | 12 |
| quaternius-universal-base-characters | GAMEASSETS | `files/Universal Base Characters[Standard]/Base Characters/Godot - UE/` and `.../Hairstyles/` | 18 |
| quaternius-modular-character-outfits | GAMEASSETS | `files/Modular Character Outfits - Fantasy[Standard]/Exports/glTF (Godot-Unreal)/` → `Modular Parts/` 20, `Outfits/` 4 | 24 |
| quaternius-universal-animation-library | GAMEASSETS | `files/Unreal-Godot/` (`.glb`) | 2 |
| kenney-fantasy-town-kit | GAMEASSETS | `files/Models/GLB format/` | 167 |
| kenney-city-kit-roads | GAMEASSETS2 | `files/Models/GLB format/` | 95 |

**No glTF at all — FBX/OBJ/.blend only:**

| Kit | Repo | Convert from |
|---|---|---|
| quaternius-modular-architecture | GAMEASSETS2 | `files/FBX/` — 92 files |
| quaternius-modular-houses | GAMEASSETS2 | `files/Models with Materials/FBX/` — 102 files |
| quaternius-weapon-attachments | GAMEASSETS | `files/FBX/` — 55 files |

**State key.**

| State | Meaning |
|---|---|
| Ready | Usable as-is. glTF or GLB. |
| Convert | FBX only — needs a glTF pass before the browser can load it. |
| Assemble | Built from modular pieces at runtime, not a single model. |
| Recolour | Existing model with a material change. |
| Missing | Does not exist in the library. |

---

## 1. The town progression set

The most important kit in the library for Veldra, and its folder name is misleading.
`quaternius-archery-progression` is not an archery pack — it is a complete RTS building
progression set: **every building type in two ages, three levels each.**

```
GAMEASSETS2/kits/quaternius-archery-progression/files/glTF/
```

128 glTF, 128 FBX, 128 .blend, 138 preview PNG · CC0-1.0 · **Ready**

**Building types**, each in `_FirstAge_` and `_SecondAge_`, each at `_Level1`, `_Level2`, `_Level3`:

```
TownCenter      Houses_1        Houses_2        Houses_3
Farm            Barracks        Archery         Market
Storage         Temple          Port            WatchTower
TowerHouse      Windmill        Wonder
```

**Walls and towers:**

```
Wall_FirstAge            Wall_SecondAge
WallTowers_FirstAge      WallTowers_SecondAge
WonderWalls_FirstAge     WonderWalls_SecondAge
```

**Resource nodes and terrain pieces:**

```
Resource_Tree1           Resource_Tree1_Cut
Resource_Tree2           Resource_Tree2_Cut
Resource_PineTree        Resource_PineTree_Cut
Resource_Rock_1/2/3      Resource_Gold_1/2/3
Logs    Rock    Barrel    Crate    Mine
Mountain_*   MountainSnow_*
```

The `_Cut` variants are the harvested state — swap to them when a lumber camp has taken the
tree and the map visibly depletes.

**Design consequence.** Six visible states per building is the entire progression depth. The
plan is built around exactly that: two ages, three tiers. A third age means new art.

---

## 2. Characters

| System | Kit | Path under `kits/<kit>/` | State |
|---|---|---|---|
| Bodies | quaternius-universal-base-characters | `files/Universal Base Characters[Standard]/Base Characters/Godot - UE/` | Ready |
| Hair and brows | quaternius-universal-base-characters | `.../Hairstyles/Origin at 0/glTF (Godot)/` | Ready |
| Outfits | quaternius-modular-character-outfits | `files/Modular Character Outfits - Fantasy[Standard]/Exports/glTF (Godot-Unreal)/Modular Parts/` | Ready |
| Animation | quaternius-universal-animation-library | `files/Unreal-Godot/` | Ready |

**Bodies:** `Superhero_Male_FullBody.gltf`, `Superhero_Female_FullBody.gltf`.

**Hair:** `Hair_Long`, `Hair_Buns`, `Hair_Beard`, `Hair_Buzzed`, `Hair_SimpleParted`, plus
`Eyebrows_Regular`, `Eyebrows_Female`.

**Outfits are split into parts**, prefixed `Male_` or `Female_`:

```
Male_Peasant_Arms      Male_Peasant_Body      Male_Peasant_Feet      Male_Peasant_Legs
Female_Peasant_Arms    Female_Peasant_Body    Female_Peasant_Feet    Female_Peasant_Legs
Male_Ranger_Arms       Male_Ranger_Body       Male_Ranger_Feet       Male_Ranger_Legs
Female_Ranger_Arms     Female_Ranger_Body     Female_Ranger_Feet     Female_Ranger_Legs
Male_Ranger_Acc_Pauldron      Female_Ranger_Acc_Pauldrons
Female_Ranger_Head_Hood
```

Two outfit sets exist: **Peasant** for villagers, **Ranger** for soldiers and archers. A pre-joined `Male_Peasant.gltf` exists for cases where swappable parts are unnecessary.

That is the whole visual variety for townsfolk. The hero is a ranger with different colouring.
Accept it or plan new outfits.

**Animation:** `UAL1_Standard` and `UAL1_Standard_RM` — one file each holding the full standard
humanoid set. `_RM` is the root-motion variant; use the non-RM file and drive movement in code.

---

## 3. The horde

| System | Kit | Path | State |
|---|---|---|---|
| Core enemies | quaternius-stylised-characters-items | `files/Characters/GLTF/` | Ready, **no animation** |
| Alien enemies | quaternius-modular-scifi-megakit | `files/glTF/Aliens/` | Ready, **no animation** |
| Beasts | quaternius-animals | `files/glTF/` | Ready |

| Unit | Model | Source |
|---|---|---|
| Raider | `Enemy_Small` | stylised-characters-items |
| Swarm | `Enemy_ExtraSmall` | stylised-characters-items |
| Flier | `Enemy_Flying` | stylised-characters-items |
| Brute | `Enemy_Large` | stylised-characters-items |
| Cyclop | `Alien_Cyclop` | scifi-megakit |
| Scolitex | `Alien_Scolitex` | scifi-megakit |
| Oculichrysalis (boss) | `Alien_Oculichrysalis` | scifi-megakit |
| Beast | `Wolf` | animals |

**On the theme.** The "Stylised Characters, Enemies and Items" kit is a low-poly **space** kit —
astronauts, mechs, rovers, planets, spaceships. Its enemies sit naturally beside the sci-fi
Megakit's aliens. That is why the horde in this design is alien rather than fantasy: the library
supports it and does not support a goblin army.

**Every horde model is a static mesh with no animation.** The single biggest visual risk in the
project. Either rig them, or fake motion procedurally — bob, lean, lunge — which is cheaper and
often looks better at this art scale.

---

## 4. Environment

| System | Kit | Path | State |
|---|---|---|---|
| Forests, rocks, ground cover | quaternius-ultimate-nature | `files/glTF/` | Ready |
| Meadow dressing | quaternius-stylized-nature-megakit | `files/glTF/` | Ready |
| Town decoration | kenney-fantasy-town-kit | `files/Models/GLB format/` | Ready |
| Town clutter and props | quaternius-fantasy-props-megakit | `files/Exports/glTF/` | Ready |
| Medieval wall modules | quaternius-medieval-village-megakit | `files/Medieval Village MegaKit[Standard]/glTF/` | Ready |

**Trees by biome** — what makes random maps read as different places:

```
Temperate   NormalTree_1–5, MapleTree_1–5, BirchTree_1–5
Boreal      PineTree_1–5, DeadTree
Arid        PalmTree_1–5, Rock_1–5
Blighted    DeadTree_1–10, TwistedTree_1–5
Meadow      CommonTree_1–5, Fern, Mushroom, RockPath, Pebble
```

**Kenney fantasy town** covers the decorative layer a growing town needs: `road`, `road-bend`,
`road-corner`, `road-curb`, `fence`, `hedge`, `gate`, `fountain-round`, `fountain-square`,
`lantern`, `banner-green`, `banner-red`, `cart`, `stall`, `watermill`, `windmill`, `pillar`,
`chimney`, `blade`.

**Props that double as weapons** — a survival town arming itself with tools: `Sword_Bronze`,
`Axe_Bronze`, `Pickaxe_Bronze`, `Shield_Wooden`, `Anvil`, `Workbench`, `Dummy`, `Torch_Metal`,
`WeaponStand`, `Whetstone`, `Cauldron`, `Chest_Wood`, `Banner_1/2`.

---

## 5. Weapons

| System | Kit | Path | State |
|---|---|---|---|
| Guns | quaternius-weapons | `files/Guns/glTF/` | Ready |
| Modular parts | quaternius-weapons | `files/Modular Parts/glTF/` | Ready |
| Attachments | quaternius-weapon-attachments | `files/FBX/` | **Convert** |

**The weapons kit is modern firearms** — assault rifles, SMGs, sniper rifles, pistols, shotguns,
grenades. The only period-appropriate models are `Crossbow_1` and `Crossbow_2`.

**Gap:** no bows, no spears, no swords beyond `Sword_Bronze` and Kenney's `blade`. The design
turns this into a feature — peasants defending with axes and pickaxes, crossbows for ranged —
but a proper medieval armoury is new art.

---

## 6. Story and set pieces

| System | Kit | Path | State |
|---|---|---|---|
| Alien Gate | quaternius-modular-scifi-megakit | `files/glTF/Walls/`, `Decals/`, `Platforms/`, `Props/`, `Columns/` | Ready |
| Dungeon (mission 9) | quaternius-modular-architecture | `files/FBX/` | **Convert** |
| Hero fallback model | quaternius-modular-architecture | `files/FBX/Character_Animated.fbx` | **Convert** |

**Dungeon pieces:** `Doors_GothicArch`, `Wall_ArchRound_Overgrown`, `Floor_*`, `Stairs`,
`Rail_*`, `BearTrap_Open`, `BearTrap_Closed`, `Chest_Gold`, `Torch`, `Statue_Fox`, `Statue_Stag`,
`BridgeSection`.

`Character_Animated.fbx` is a pre-rigged, pre-animated character — worth a look as a shortcut for
the hero before assembling one from parts.

---

## 7. Interface art

| System | Path | Files | State |
|---|---|---|---|
| Achievements, UI sprites | `GAMEASSETS/own/aethelgard-sprites/files/achievements/` | 286 WebP | Ready, **NC licence** |
| Class portraits, companions | `GAMEASSETS/own/aethelgard-vector-overhaul/files/` | 204 PNG/SVG | Ready, **NC licence** |
| Icons | `GAMEASSETS/own/drsamonline-icons/files/` | 16 SVG | Ready, **NC licence** |
| Badges | `GAMEASSETS/own/drsamonline-project-badges/files/` | 198 SVG | Ready, **NC licence** |

The vector overhaul has exactly the class portraits the hero system wants — `class_warrior`,
`class_mage`, `class_ranger`, `class_thief`, `class_archer`, `class_berserker`, `class_defender`,
`class_duelist` — plus companions.

**Licensing blocks commercial use.** All of `own/` is PolyForm Noncommercial 1.0.0. Use it for a
free build; redraw for a paid one.

---

## 8. Audio kits

Three audio kits were added to `GAMEASSETS/kits/` — all CC0, all with a licence record inside
the kit folder. See `docs/AUDIO.md` for how they are used in the game.

| Kit | Files | Size | Licence record | Used for |
|---|---|---|---|---|
| `cluckfox-rain-and-thunder` | 5 FLAC | 41.1 MB | Author's own CC0 dedication, kept verbatim as `LICENSE` | Rain and thunder ambience beds |
| `cicifyre-rpg-voice-starter` | 90 WAV | 9.0 MB | `LICENCE-NOTE.md` — page metadata and OpenGameArt listing both CC0 | Hero cast lines, three voices |
| `brainzplayz-retro-sounds-32-bit` | 60 WAV | 3.2 MB | `LICENCE-NOTE.md` — page metadata CC0, author confirmation quoted | Optional 32-bit UI set |

Two further packs were supplied and **not** added: the Warrior Voice Pack (page metadata says
CC0, description prohibits redistribution — used in the game only) and FreeSFX (no licence,
no author, no readme). Both are documented in `docs/AUDIO.md`.

Adding a kit requires the catalogue to be regenerated in the asset repository
(`python3 tools/build_catalog.py`); `CATALOG.md`, `catalog.json` and `by-type/` are all
generated and should not be edited by hand.

---

## 9. Not used, and why

| Kit | Why not |
|---|---|
| `GAMEASSETS/kits/kenney-scribble-planes` | 2D side-scrolling plane art. No 3D models. |
| `GAMEASSETS2/kits/kenney-tiny-city` | 2D isometric PNG tiles. No 3D models. |
| `GAMEASSETS2/kits/kenney-city-kit-roads` | Modern asphalt, electricity poles, dumpsters. Wrong period. Kenney's fantasy town kit covers roads in period. |
| `GAMEASSETS2/kits/quaternius-modular-houses` | 20th-century suburban with AC units and casino signage. Wrong period. |
| `GAMEASSETS/own/hellgate-art`, `own/retro-strike-branding` | Key art for other projects. |
| `GAMEASSETS/own/aethelgard-example-graphics`, `own/aethelgard-mod-art` | Duplicates of the sprite set in other formats. |

**One kit worth reconsidering:** `GAMEASSETS2/kits/kenney-skyboxes-space` — 8 space skybox PNGs.
Not in the design yet, but a night sky with something wrong in it is exactly the tone this game
wants, and the Gate needs a sky to sit under.

---

## 10. Conversion list

Three kits ship without glTF and need a one-time conversion pass before the browser can load
them. Batch them through `gltf-transform` or a headless Blender script into a single derived
folder, and never convert again.

| Kit | Files | Formats present |
|---|---|---|
| quaternius-modular-architecture | 92 | FBX, OBJ, .blend |
| quaternius-modular-houses | 102 | FBX, OBJ, .blend |
| quaternius-weapon-attachments | 55 | FBX, .blend |

Everything else already exports glTF or GLB and loads directly.

---

## 11. Summary

| | Kits | Ready | Convert | Missing |
|---|---|---|---|---|
| Buildings | 1 | 128 glTF | | |
| Characters | 3 | 44 glTF | | outfit variety |
| Horde | 3 | 93 glTF | | **animation** |
| Environment | 5 | 542 glTF + 167 GLB | | |
| Weapons | 2 | 79 glTF | 55 FBX | bows, spears |
| Story | 2 | 190 glTF | 92 FBX | |
| Interface | 4 | 704 images | | NC licence |
| Audio | 3 | 155 files | 53 MB | |

**Still missing entirely:** UI panels and fonts, particle VFX, ground textures. See section 14
of the design plan.

**Audio is closed.** 82 files ship in `assets/audio/`: 39 generated one-shots, 5 ambience
beds, 31 hero voice lines and 7 optional retro UI sounds — see `docs/AUDIO.md`. Three CC0
audio kits were added to `GAMEASSETS` (section 8). Music comes from Google Flow, outside the
asset library.
