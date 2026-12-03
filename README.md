# Veldra

**A town that builds itself. One hero who has to hold it.**

A town-builder wrapped around a horde-survival defence. By day you place zones and the
settlement grows on its own — people arrive, houses go up, buildings upgrade themselves as
the stockpile allows. By night the horde comes out of the dark and everything you built has
to hold without you, because you are at the wall with a blade in your hand.

**Status:** playable prototype. The loop runs end to end — zones, build queue, economy,
auto-growth, upgrades, day/night, horde, garrison, walls and towers, plus the dawn research
draft, two ages and tier gating. Full record in
[`docs/STATUS.md`](docs/STATUS.md).

## Running it

```bash
python3 serve.py          # then open http://localhost:8080
```

No build step, no package manager. Three.js and the glTF loader are vendored under `vendor/`;
twenty-five models sit in `assets/models/`, pulled from the asset library.

**Controls.** Click a zone in the left panel, then click the ground to place it. Number keys
select zones, `Shift`-click places several in a row, right-drag pans, the wheel zooms, `Space`
pauses, `1`/`2`/`3` set speed.

**Dawn.** Each dawn stops the game and offers three research cards, one from each branch. Pick
one and the game resumes. Clicking a row in the build queue pins it to the front; three pins
maximum.

---

## What is in this repository

| Path | What it is |
|---|---|
| `docs/Veldra_Design_Plan.pdf` | The design plan — read this one, 15 pages |
| `docs/Veldra_Design_Plan.docx` | Same document, editable, for tuning numbers |
| `docs/STATUS.md` | Every step taken so far, what is open, and the commit that carries each |
| `docs/BACKLOG.md` | What is done, what is left, and every enhancement with priority and effort |
| `src/` | The game: `config.js` holds every tuning number, `world.js` renders, `sim.js` simulates, `main.js` wires the interface |
| `index.html` | Single page, no build step |
| `docs/ASSET_MANIFEST.md` | Every asset the game needs, mapped to a specific kit and file, with its state |
| `docs/AUDIO.md` | The soundtrack question (Flow licensing and looping), the SFX event map, mix targets, Three.js wiring |
| `assets/audio/` | 82 files: 39 generated one-shots, 5 rain ambience beds, 31 hero voice lines, 7 optional retro UI sounds — all CC0 or generated |
| `tools/gen_sfx.py` | Regenerates the whole SFX set in three seconds |

---

## The loop

| Phase | Length at 1× | The player | The town |
|---|---|---|---|
| Dawn | 20 s | Drafts one research card, spends hero points | Reports damage and losses |
| Day | 130 s | Places zones, pins priorities, sends the hero out | Builds, produces, upgrades, houses arrivals |
| Dusk | 15 s | Recalls the hero, sets the garrison | Closes gates, mans walls |
| Night | 90 s | Fights as the hero | Soldiers and towers engage on their own |

One cycle is four minutes fifteen seconds. Five nights is a twenty-one-minute run.

**The player does six things:** place a zone, pin a building, draft a research card, spend a
hero point, answer an event, drive the hero. Everything else — construction, upgrades, worker
allocation, house placement, wall extension, defensive targeting, repairs — resolves itself.

---

## Design pillars

1. **The town is a machine; you are a person.** Every economic action resolves without input.
2. **Placement is the only build verb.** You draw a zone; the town decides what goes inside it.
3. **Decisions at dawn, not during the day.** Nothing interrupts the day or the night.
4. **Growth must be visible or it did not happen.** Every tier change is a model swap you can see.
5. **Night is the only failure state.** Only a breached town ends the run.

---

## Asset basis

Built on two existing repositories, which stay where they are — this repo references them
rather than copying 2.3 GB:

- [`GAMEASSETS`](https://github.com/drsamonline/GAMEASSETS) — characters, props, weapons, medieval town
- [`GAMEASSETS2`](https://github.com/drsamonline/GAMEASSETS2) — environments, nature, architecture, city

20 CC0 kits, 9,183 files, 2.3 GB. Every file named in `docs/ASSET_MANIFEST.md` was verified
against those repositories.

**Licensing.** The 20 third-party kits are CC0-1.0 — commercial use, no attribution. The
original Aethelgard art in `GAMEASSETS/own/` is PolyForm Noncommercial 1.0.0, so it is fine
for a free build and not for a paid one.

**Audio.** The one-shot effects are synthesised rather than sampled, built from noise,
oscillators and filters in `tools/gen_sfx.py`, so there is no licence to track. The ambience,
hero voice and retro UI sets come from three CC0 packs recorded in `GAMEASSETS` as kits. Music
comes from Google Flow; `docs/AUDIO.md` records what its terms do and do not grant, and how a
track is prepared for looping.

---

## Roadmap

| Milestone | Time | Deliverable |
|---|---|---|
| M0 — Foundations | 1 week | Repo, top-down camera, glTF loader, FBX conversion script, one test map |
| M1 — The machine | 2 weeks | Zones, build queue, resource loop, auto-housing, upgrades. No combat. |
| M2 — First night | 2 weeks | Day/night clock, wave spawner, soldiers, walls, towers. A playable five-night run. |
| M3 — The system layer | 2 weeks | Research draft, ages, Tier 3, happiness, pins |
| M4 — The hero | 2 weeks | Hero controller, three classes, abilities, exploration |
| M5 — The world | 3 weeks | Seeded map generation, five biomes, resource guarantees |
| M6 — The campaign | 4+ weeks | Fifteen missions, story, act transitions, UI, save between missions |

M0 to M2 is a complete, replayable endless-mode game in about five weeks. Ship that first.
