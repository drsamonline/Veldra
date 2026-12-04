# Audit

Review of `drsamonline/Veldra`, 4 December 2026. Scale: release candidate.
Method: read the source, ran the checks below, cited file and line for every finding.

## Verdict

**Ship as a prototype.** The two high findings and three of the medium ones from the
original pass are now fixed. What remains is hygiene and one open design decision.

## Findings

| # | Severity | Finding | State |
|---|---|---|---|
| 1 | High | The hero could not be moved on a touchscreen — `keydown` was the only input | **Fixed.** Tap the ground with no zone armed and the hero walks there. Verified: 15.1 m travelled to a tapped point |
| 2 | High | Kill progress was not saved, making missions 10 and 13 unwinnable after a reload | **Fixed.** `sim.kills` is written and restored; 17 → 17 across a reload |
| 3 | Medium | Circular import between `sim.js` and `people.js` | **Fixed.** `cellCentre` and `worldToCell` moved to `world.js`; `people.js` no longer imports the simulation |
| 4 | Medium | Ranger models loaded at boot and never used, 3.7 MB | **Fixed.** Soldiers now use `Male_Ranger`, archers `Female_Ranger`, in place of a creature model |
| 5 | Medium | Nine empty `catch` blocks | Partly fixed: audio load failures are logged; storage catches remain silent by intent |
| 6 | Low | The seed does not control the research draft or villager layout | Open |
| 7 | Low | Dead code: `resetPeople`, `resetHero`, `clearFx` | Open |
| 8 | Low | Unused assets: `play/assets/audio/retro/`, 7 files | Open |
| 9 | Low | Effect bursts allocate geometry per death | Open |

## Non-goals

| Item | Decision |
|---|---|
| Cloud saves | **Blocked.** Saves live in browser storage and export to a file |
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
| Repo size | 29 MB working tree, 19 MB history |
| Largest file | `UAL1_Standard.glb` 7.6 MB — required for animation |
| Tests | None |
| CI | None |
| Secrets | None found |
| Third-party code | Three.js r160 vendored, MIT |

## Documentation

| Document | State |
|---|---|
| `README.md` | Current |
| `docs/STATUS.md` | Current |
| `docs/BACKLOG.md` | **Stale** — sections 2 and 3 still list M4–M6 as unbuilt |
| `docs/AUDIO.md` | Current |
| `docs/ASSET_MANIFEST.md` | Current for the asset library, not the game's own copies |

## What holds up

| Area | Evidence |
|---|---|
| Save round trip | Every field compared before and after a reload |
| Export and import | Exported file re-imported into a clean profile, all fields matched |
| Balance curve | Measured over ten nights; food holds to night six at 85 people |
| Objective logic | All eight objective types verified against real state |
| Age 2 path | Centre tier 2, Charter, resources, `age: 2` |
| Villager collision | 0 of 34 inside a blocked cell |
| Soldiers | Spawn with the ranger model, mesh and animator both present |
| Audio | 34 buffers decode, 0 failures |

## Remaining unblock conditions

| Priority | Condition |
|---|---|
| 1 | Refresh `docs/BACKLOG.md` |
| 2 | Remove the three dead functions |
| 3 | Delete or wire the unused retro audio |
| 4 | Decide whether the research draft should be seeded |
