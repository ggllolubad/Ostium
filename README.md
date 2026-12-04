# Ostium

A turn-based roguelike in Godot 4.3 by Grey Lantern Productions. This repository is the single home for the game, its content scripts, both art pipelines and the design docs.

## Play the latest build

**Recommended: [play Ostium on itch.io](https://lemoncarton.itch.io/ostium).** Install it through the [itch app](https://itch.io/app) and it updates itself whenever a new build comes out: no re-downloading, no deleting old copies.

Or download it directly:

- **Windows: [Download Ostium.exe](https://github.com/ggllolubad/ostium/releases/latest/download/Ostium.exe)** and run it. If your browser blocks .exe downloads, use **[Ostium_playtest.zip](https://github.com/ggllolubad/ostium/releases/latest/download/Ostium_playtest.zip)** instead.
- **Mac: [Download Ostium_mac.zip](https://github.com/ggllolubad/ostium/releases/latest/download/Ostium_mac.zip)**, unzip it and open Ostium.app (Intel and Apple Silicon). The app is not notarized by Apple, so the first launch is blocked: open **System Settings > Privacy & Security**, scroll down and click **Open Anyway** beside Ostium (on macOS 14 and older, right-click Ostium.app and choose Open). After that it opens normally.

- It is rebuilt automatically from `living-ink` after every change, so this link is always the newest version.
- To try every calling and world, turn on **Debug: unlock all** on the doors screen.
- Saves (progress, the current descent and settings) are in `Saved Games\Ostium` in your Windows user folder, or `~/Library/Application Support/Ostium` on a Mac; **Settings > Open save folder** opens it. Updates never touch them.
- Windows may warn that the app is unrecognised; choose "More info", then "Run anyway". To skip that, right-click the downloaded file, choose Properties, tick Unblock, then OK.
- When a newer build is out, the game says so on the title screen and lists what changed. **Patch notes** on the title screen and the [release page](https://github.com/ggllolubad/ostium/releases/latest) list every build's changes.

## Patch notes

`tools/patch_notes.py` writes them during each playtest build, one line per commit since the last build, sorted into sections (cards and balance, story and tutorial, sound and music, art, gameplay and interface) by the files the commit touched. Commits that change nothing shipped in the game (sims, docs, tools, tests) are left out. The commit subject is used unless the commit carries a player-facing line of its own:

```
Fortify used consistently across heroes and foes

Patch-Note: Foes' Fortify now keeps Block for one action, matching the heroes'.
```

Repeat `Patch-Note:` for several lines; `Patch-Note: none` leaves a commit out of the notes.

## Layout

| Path | What it is |
|---|---|
| `project.godot`, `scripts/`, `scenes/`, `shaders/`, `tests/` | The Godot project (open this folder in Godot 4.3) |
| `data/` | Game data the engine reads: cards, heroes, enemies, encounters, worlds, story, run layer, abbey, rigs, lighting |
| `assets/` | Game-ready art and fonts (PNG/JPG plus Godot `.import` files) |
| `tools/content/` | Python sources that generate `data/*.json` (`build.py`, `run_content.py`) |
| `art/grim/` | Legacy ("grim") art pipeline that produced the current in-game art |
| `art/party/` | Living Ink art pipeline (new heroes, 285 creatures, rooms, hub), design bible and review notes |
| `art/legacy_root/` | Older style studies and the shared `gr.js` core |
| `balance/` | Combat and descent simulators (on the `rules-v2` branch) |
| `docs/` | Status snapshots and design notes |

`art/`, `docs/` and `tools/` carry a `.gdignore`, so Godot does not import them.

## Branches

- `main`: the v0.9.0 game as of 2026-11-23 (phase 1 fixes included), with all assets.
- `rules-v2`: the Combat Rules v2 draft (fixed vigour, Hex, conjunction changes, virtues, afflictions, enemy traits, summons, upgrades, single kits, XP and deck reset) plus the balance simulators and their results. Every rules change is one diff against `main`.

## Regenerating data

```
cd tools/content
python3 build.py        # cards, heroes, enemies, encounters, worlds, story
python3 run_content.py  # run.json (gear, relics, events, talents ...)
```

The outputs are checked in. Running these on `main` reproduces the committed `data/*.json` exactly.

## Tests (headless)

```
godot --headless --path . --import
godot --headless --path . --script res://tests/abbey_test.gd
```

Also: `road_test`, `phase1_test`, `flow_test`, `card_test`, `run_test`, `sim_test`, `ui_play`. `phase1_test` prints two engine errors on purpose: it feeds broken saves to the loader to check recovery.

## Art pipelines

Both pipelines are Node scripts rendered with Playwright (Chromium), plus Python post-processing (Pillow, numpy). Rendered outputs are not committed under `art/`. They regenerate from the scripts, and only the game-ready results live in `assets/`.
