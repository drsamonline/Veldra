# Audit

Review of `drsamonline/Veldra` at `faf857a`, 4 December 2026. Scale: release candidate.
Method: read the source, ran the checks below, cited file and line for every finding.

## Verdict

**Ship as a prototype, block as a release.** Nothing here loses a player's data or exposes
them to another party, but two defects make missions unwinnable in normal use and the repo
carries 4 MB of assets the game never loads.

## Findings, ordered

| # | Severity | Finding | Evidence | Effect |
|---|---|---|---|---|
| 1 | High | The hero cannot be moved on a touchscreen | `hero.js:79` binds `keydown` only; no pointer or touch path exists in the file | On a phone the hero is stranded at spawn. Half the game's action layer is unreachable on the platform the UI was adapted for |
| 2 | High | Kill progress is not saved | `save.js:9` `serialize()` writes zones, buildings, resources, research, age, hero — not `sim.kills` | Missions 10 and 13 count kills. Reloading resets the counter to zero and the mission becomes unwinnable |
| 3 | Medium | Circular import between the simulation and the townsfolk | `sim.js:11` imports from `people.js`; `people.js:5` imports `sim` from `sim.js` | Works today because both sides only touch the binding inside functions. Any top-level use of `sim` in `people.js` throws at load |
| 4 | Medium | Ranger models are loaded at boot and never used | `world.js:30` lists them; no unit, zone or code path references `Male_Ranger` or `Female_Ranger` | 3.7 MB of downloads and parse time on every first load, for nothing |
| 5 | Medium | Nine empty `catch` blocks | `missions.js` 2, `save.js` 4, `world.js` 3 | Failures are silent. A storage or audio error is indistinguishable from success |
| 6 | Low | The seed does not control everything | 23 `Math.random` calls in `sim.js`, `people.js`, `hero.js` — research draft at `sim.js:97` | Terrain and scatter are reproducible; the research offer and villager layout are not. A shared seed does not reproduce a run |
| 7 | Low | Dead code | `resetPeople` `people.js:130`, `resetHero` `hero.js:273`, `clearFx` `fx.js:51` | Never called. Three functions to maintain and mislead |
| 8 | Low | Unused assets | `play/assets/audio/retro/` — 7 files, no reference in any source | Repo weight |
| 9 | Low | Effect bursts allocate geometry per death | `fx.js:22` builds a `SphereGeometry` per burst | Churn during large waves; the ring pool reuses its geometry, the burst does not |

## Repo hygiene

| Check | Result |
|---|---|
| Working tree | Clean |
| Licence | PolyForm Noncommercial 1.0.0, present |
| `.gitignore` | Covers `node_modules`, `dist`, `build`, `.DS_Store`, `*.log` |
| Repo size | 29 MB working tree, 19 MB history |
| Largest file | `UAL1_Standard.glb` 7.6 MB — required for animation |
| Second largest | `Wolf.gltf` 3.2 MB — one enemy type |
| Tests | None |
| CI | None |
| Secrets | None found |
| Third-party code | Three.js r160 vendored, MIT |

## Documentation

| Document | State |
|---|---|
| `README.md` | Current: badges, screenshots, feature table, controls, sponsor |
| `docs/STATUS.md` | Current after this pass |
| `docs/BACKLOG.md` | **Stale** — sections 2 and 3 still list M4–M6 as unbuilt |
| `docs/AUDIO.md` | Current |
| `docs/ASSET_MANIFEST.md` | Current for the asset library, not for the game's own copies |
| `docs/Veldra_Design_Plan.pdf` | v1.1, current |

## What holds up

| Area | Evidence |
|---|---|
| Save round trip | Every field compared before and after a reload: zones, buildings, population, research, day, seed, hero class all matched |
| Balance curve | Measured over ten nights; food now holds to night six at 85 people |
| Objective logic | All eight objective types verified against real state |
| Age 2 path | Centre tier 2, Charter, resources, `canAdvanceAge`, `age: 2` |
| Villager collision | 0 of 34 inside a blocked cell |
| Audio | 34 buffers decode, 0 failures |
| Console | No errors on any tested path |

## Unblock conditions

| Priority | Condition |
|---|---|
| 1 | Touch movement for the hero, or a statement that the game is desktop-only |
| 2 | `sim.kills` in `serialize()` and `restore()` |
| 3 | Drop the two Ranger models from `MODEL_NAMES` |
| 4 | Refresh `docs/BACKLOG.md` |
| 5 | Log the swallowed errors, or narrow the catches |
