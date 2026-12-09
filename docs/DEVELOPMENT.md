# Developing Ostium

A turn-based roguelike in Godot 4.3 by Grey Lantern Productions. This repository is the single home for the game, its content scripts, both art pipelines and the design docs. For what the game is and how to play it, see the [README](../README.md).

## Branches

- `living-ink`: the current game and the default branch. Every push builds the Windows and Mac playtests, publishes them as the [latest release](https://github.com/ggllolubad/ostium/releases/latest) and uploads them to [itch.io](https://lemoncarton.itch.io/ostium) (`.github/workflows/playtest-build.yml`).
- `main`: the v0.9.0 game as of 2026-11-23 (phase 1 fixes included), with all assets.
- `rules-v2`: the Combat Rules v2 draft (fixed vigour, Hex, conjunction changes, virtues, afflictions, enemy traits, summons, upgrades, single kits, XP and deck reset) plus the balance simulators and their results. Every rules change is one diff against `main`.

## Layout

| Path | What it is |
|---|---|
| `project.godot`, `scripts/`, `scenes/`, `shaders/`, `tests/` | The Godot project (open this folder in Godot 4.3) |
| `data/` | Game data the engine reads: cards, heroes, enemies, encounters, worlds, story, run layer, abbey, rigs, lighting |
| `assets/` | Game-ready art and fonts (PNG/JPG plus Godot `.import` files) |
| `tools/content/` | Python sources that generate `data/*.json` (`build.py`, `run_content.py`) |
| `tools/art/`, `tools/audio/` | Art helpers (card art, UI textures, icons) and the sound and music toolchain |
| `art/grim/` | Legacy ("grim") art pipeline that produced the earlier in-game art |
| `art/party/` | Living Ink art pipeline (heroes, 285 creatures, rooms, hub), design bible and review notes |
| `art/legacy_root/` | Older style studies and the shared `gr.js` core |
| `balance/` | Combat and descent simulators and their reports |
| `docs/` | Status snapshots, the roadmap, design notes and the README images (`docs/media/`; the banner and social preview are cut from the yard panorama by `tools/banner.py`) |

`art/`, `docs/` and `tools/` carry a `.gdignore`, so Godot does not import them.

## Patch notes

`tools/patch_notes.py` writes them during each playtest build, one line per commit since the last build, sorted into sections (cards and balance, story and tutorial, sound and music, art, gameplay and interface) by the files the commit touched. Commits that change nothing shipped in the game (sims, docs, tools, tests) are left out. The commit subject is used unless the commit carries a player-facing line of its own:

```
Fortify used consistently across heroes and foes

Patch-Note: Foes' Fortify now keeps Block for one action, matching the heroes'.
```

Repeat `Patch-Note:` for several lines; `Patch-Note: none` leaves a commit out of the notes.

## Browser demo

The itch.io page also carries a demo played in the browser (`scripts/demo.gd`): the church, the crypt tutorial beneath it and one Hunt in the Drowned Kingdom, after the Drowned King. The abbey yard stays turned to the church and its other buildings say they are in the full game; every other door is shut with the same note; co-op, display modes, the save folder button and the update notice are left out; and beating the King the first time shows an end-of-demo sheet with links to the free download and the Discord.

It is the "Web demo" export preset (Web, single-threaded, custom feature `demo`). Its exclude filter, which leaves out everything the demo cannot reach, comes from `tools/web_demo_filter.py`; rerun it after adding worlds, foes or abbey buildings. The playtest workflow builds it last and pushes it to the itch channel `web-demo`: it runs the script with `--web-assets`, which repacks the paintings as smaller lossy WebP and the sound effects as QOA in that throwaway checkout, because itch takes files up to 200 MB in a browser game (the pck comes to about 128 MB). Never commit those `.import` changes.

To try demo mode in the editor or a desktop build, pass `-- --demo`.

## Play data

Exported builds record anonymous play data (`scripts/telemetry.gd`, Cole 2026-12-08): one record per descent (cards offered and taken, cards drawn, played, left unplayed, kept and played by Sly in each fight, upgrades, removals, decks and outcome) and one per launch (time per place, active and idle, the path between places, where the session ended, lessons left early). Only the solo player or co-op host records descents; the editor, tests and sims never record; players can turn it off in Settings ("Share anonymous play data").

Finished records wait in `playdata/outbox/` in the save folder and are POSTed to the relay at `Telemetry.RELAY_URL`, a Cloudflare Worker (`tools/playdata/relay/`) that files them in the private repo `ggllolubad/ostium-playdata` (`descents/` and `sessions/`). The GitHub key lives only on the Worker; the game ships no secret. With `RELAY_URL` empty, records stay on players' machines until a build that has it. Tally with `python3 tools/playdata/collect.py` (pulls the data repo; `--since`, `--build`, `--min`, `--dir`). Test: `tests/playdata_test.gd`.

## Regenerating data

```
cd tools/content
python3 build.py        # cards, heroes, enemies, encounters, worlds, story
python3 run_content.py  # run.json (gear, relics, events, talents ...)
python3 starter_decks.py  # starter_decks.json (a starting deck per path, its task and price)
```

The outputs are checked in. Running these on `main` reproduces the committed `data/*.json` exactly.

## Tests (headless)

```
godot --headless --path . --import
godot --headless --path . --script res://tests/abbey_test.gd
```

Also: `road_test`, `map_back_test`, `phase1_test`, `flow_test`, `card_test`, `run_test`, `sim_test`, `ui_play`. `phase1_test` prints two engine errors on purpose: it feeds broken saves to the loader to check recovery.

Store and README screenshots come from `tests/shot.gd` (`NOLESSONS=1` hides lesson boxes):

```
NOLESSONS=1 godot --path . --rendering-driver opengl3 --resolution 1600x1000 --script res://tests/shot.gd -- combat out.png
```

## Art pipelines

Both pipelines are Node scripts rendered with Playwright (Chromium), plus Python post-processing (Pillow, numpy). Rendered outputs are not committed under `art/`. They regenerate from the scripts, and only the game-ready results live in `assets/`.
