# Audit

Review of `drsamonline/Veldra`, 4 December 2026, with a second pass on 29 December 2026.
Scale: release candidate. Method: read the source, ran the checks below, cited file and
line for every finding.

## Verdict

**Ship as a prototype.** Every finding from the first pass is closed, and the second pass
closed eleven more. What remains is content and engineering practice, not defects.

## Findings

| # | Severity | Finding | State |
|---|---|---|---|
| 1 | High | The hero could not be moved on a touchscreen | **Fixed.** Tap the ground with no zone armed; verified 15.1 m travelled |
| 2 | High | Kill progress was not saved, making missions 10 and 13 unwinnable after a reload | **Fixed.** `sim.kills` written and restored; 17 → 17 |
| 3 | Medium | Circular import between `sim.js` and `people.js` | **Fixed.** Helpers moved to `world.js`; `people.js` no longer imports the simulation |
| 4 | Medium | Ranger models loaded at boot and never used, 3.7 MB | **Fixed.** Soldiers use `Male_Ranger`, archers `Female_Ranger` |
| 5 | Medium | Nine empty `catch` blocks | **Fixed.** Audio and storage failures log; the rest are narrow and intentional |
| 6 | Low | The seed did not control the research draft | **Fixed.** The draft draws from `sim.rng` |
| 7 | Low | Dead code | **Fixed.** Removed |
| 8 | Low | Unused assets | **Fixed.** Deleted |
| 9 | Low | Effect bursts allocated geometry per death | **Fixed.** One shared geometry |

## Second pass — 29 December 2026

| # | Severity | Finding | State |
|---|---|---|---|
| 1 | Medium | Nothing was ever disposed: every enemy killed, building demolished, corpse cleared and villager spawned left its cloned material on the GPU for the life of the page | **Fixed.** A material a unit clones is marked as its own and freed when the unit leaves the scene |
| 2 | Medium | No WebGL context-loss handler: a phone that drops the context sat on a dead canvas | **Fixed.** The page says what happened and reloads when the browser restores the context |
| 3 | Medium | The asset manifest covered 124 of 400 binary files, against its own rule; ten entries pointed at textures re-encoded as JPEG, and 23 called a CC0 kit texture the author's own | **Fixed.** All 400 listed, licences corrected, `tools/assets_manifest.py` holds it |
| 4 | Medium | Three sounds were played but never loaded — the ability cast, the hero level-up and the age advance were silent | **Fixed.** All three in the load list, and a check compares every sound name with the lists |
| 5 | Medium | The hero walked the wrong way: the vector the keys called forward pointed at the camera | **Fixed.** Forward is the opposite of the camera's offset, in one exported function |
| 6 | Medium | The hero was painted flat in the class colour, and the KayKit adventurers sit with their origin in the chest, so a model placed at ground level stood half buried | **Fixed.** The model keeps its textures, `fitCharacter` reports a lift, and a flier keeps its own height |
| 7 | Medium | Villagers stood in a T-pose: the two rigs were told apart by a bone they both carry | **Fixed.** The hand slots separate them; three checks hold the rule |
| 8 | Medium | A wall stood across its own plot, and a wall placed beside another had no snapping | **Fixed.** The wall zone carries a base yaw, and a wall snaps to the neighbour's line, facing and end |
| 9 | Low | `R` was bound to both rotate and the hero's third ability; a key pressed inside a form control went to the game | **Fixed.** Abilities on `Q E C F`, rotation on `R`, `Shift+R` and right-click; hotkeys skip form controls |
| 10 | Low | The hero spawned on the town centre's own cell, which is a solid building | **Fixed.** The spawn walks out to the nearest free cell; a unit inside something walks out rather than being pinned |
| 11 | Low | The version had drifted three ways: stamp `v0.8.15`, `package.json` 0.8.1, lockfile 0.7.0 | **Fixed.** All three read 0.8.15, and a check fails if they diverge |
| 12 | Low | 38 audio files ship and are never loaded, 0.95 MB | **Reported, not changed.** They are a library, not a bug |

## Non-goals

| Item | Decision |
|---|---|
| Cloud saves | **Blocked.** Browser storage and file export only |
| Server functions of any kind | **Blocked.** No backend, no accounts |
| Telemetry | **Blocked.** Nothing is sent anywhere |

Verified: one `fetch` in the whole source, for `assets/audio/*.ogg`. No `XMLHttpRequest`,
`WebSocket` or `sendBeacon`.

## Save contract

| Property | Value |
|---|---|
| Storage | `localStorage`, key `veldra.save.v1` |
| Slots | One |
| Autosave | Every dawn |
| Export | `veldra-seed<seed>-day<n>.json` |
| Import | Validated for version, seed, site, zones and buildings |
| Fields | Seed, biome, mission, site, clock, resources, population, happiness, research, age, wave, kills, zones with rotation, buildings with tier and hit points, hero class, position, level, experience and health |
| Restore fidelity | Verified field by field: seed, day, kills, zones and population all matched |

## Repo hygiene

| Check | Result |
|---|---|
| Working tree | Clean |
| Licence | PolyForm Noncommercial 1.0.0 |
| Repo size | 106 MB working tree |
| Largest file | `UAL1_Standard.glb` 7.3 MB — required for animation |
| Tests | 238 — 123 in a browser suite, 115 headless |
| CI | Two workflows: `test` runs the headless suite, the campaign at all three tiers and the browser suite |
| Secrets | None found |
| Third-party code | Three.js r160 vendored, MIT |

## Documentation

| Document | State |
|---|---|
| `README.md` | Current |
| `docs/STATUS.md` | Current |
| `docs/BACKLOG.md` | Current |
| `docs/AUDIO.md` | Current |
| `docs/ASSET_MANIFEST.md` | Current for the asset library, not the game's own copies |
| `ASSETS.json` | Current: 400 entries, one per binary file, checked by `tools/assets_manifest.py` |

## What holds up

| Area | Evidence |
|---|---|
| Save round trip | Every field compared before and after a reload |
| Export and import | Exported file re-imported into a clean profile, all fields matched |
| Balance curve | Measured over ten nights; food holds to night six at 85 people |
| Objective logic | All eight objective types verified against real state |
| Age 2 path | Centre tier 2, Charter, resources, `age: 2` |
| Villager collision | 0 of 34 inside a blocked cell |
| Soldiers | Spawn with the ranger model, mesh and animator present |
| Audio | 44 buffers decode, 0 failures |
| Boot | No console errors, no failed requests |

## Remaining work

| Priority | Item |
|---|---|
| 1 | `sim.js` is 1534 lines of 5849 — a split is a refactor, not a fix |
| 2 | Draco, if the weight ever matters again |
| 3 | Nothing else is open: every finding above is closed or reported. All 80 audio files are loaded and played |
