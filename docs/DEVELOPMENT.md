# Developing Ostium

A turn-based roguelike in Godot 4.3 by Grey Lantern Productions. This repository is the single home for the game, its content scripts, both art pipelines and the design docs. For what the game is and how to play it, see the [README](../README.md).

## Branches

- `living-ink`: the current game and the default branch. Every push builds the Windows and Mac playtests, publishes them as the [latest release](https://github.com/ggllolubad/ostium/releases/latest) and uploads them to [itch.io](https://greylanternproductions.itch.io/ostium) (`.github/workflows/playtest-build.yml`).
- `main`: the v0.9.0 game as of 2026-11-23 (phase 1 fixes included), with all assets.
- `rules-v2`: the Combat Rules v2 draft (fixed vigour, Hex, conjunction changes, virtues, afflictions, enemy traits, summons, upgrades, single kits, XP and deck reset) plus the balance simulators and their results. Every rules change is one diff against `main`.

## Layout

| Path | What it is |
|---|---|
| `project.godot`, `scripts/`, `scenes/`, `shaders/`, `tests/` | The Godot project (open this folder in Godot 4.3) |
| `data/` | Game data the engine reads: cards, heroes, enemies, encounters, worlds, story, run layer, abbey, rigs, lighting |
| `assets/` | Game-ready art and fonts (PNG/JPG plus Godot `.import` files) |
| `tools/content/` | `check_data.py`, which checks the content files in `data/`, and a few one-off data passes |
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

Its Hunt is 8 layers (`Demo.LAYERS`; the full game's is 13), and with tips it opens straight on the crypt's first fight, from the title: the yard and the church are met on the way back up. The first Hunt is also gentler (`Demo.ease_at`, 2026-12-30): foe health and damage start at 55% and rise to 80% at the King; once he has fallen (`meta.demo_done`) it plays as the full game does. The Barnacle Gate, a long fight against two armoured foes, is kept out of the first two layers there, and in the full game until a world is won (`Demo.NOT_FIRST`, `r.first_world`). To measure it, run the balance bots with the switch: `balance/descent.gd -- --demo door=1 party=bulwark,duelist,elementalist:lightning planner=casual ruler=drowned_king`. `tests/demo_test.gd` keeps the rules. A lost descent offers the full game too, since most demo players never reach the last sheet.

## Play data

Exported builds record anonymous play data (`scripts/telemetry.gd`, Cole 2026-12-08): one record per descent (cards offered and taken, cards drawn, played, left unplayed, kept and played by Sly in each fight, upgrades, removals, decks and outcome) and one per launch (time per place, active and idle, the path between places, where the session ended, lessons left early). Only the solo player or co-op host records descents; the editor, tests and sims never record; players can turn it off in Settings ("Share anonymous play data").

Finished records wait in `playdata/outbox/` in the save folder and are POSTed to the relay at `Telemetry.RELAY_URL`, a Cloudflare Worker (`tools/playdata/relay/`) that files them in the private repo `ggllolubad/ostium-playdata` (`descents/` and `sessions/`). The GitHub key lives only on the Worker; the game ships no secret. With `RELAY_URL` empty, records stay on players' machines until a build that has it. Tally with `python3 tools/playdata/collect.py` (pulls the data repo; `--since`, `--build`, `--min`, `--dir`). Test: `tests/playdata_test.gd`.

## Editing content

The files in `data/` are the only source of the game's content (Cole, 2026-12-09). Cards, heroes, starting decks, foes, encounters, worlds, story and the run layer are all edited there by hand. The old generators had drifted far behind the live files and could overwrite them, so they were removed; git history keeps them. Those generators were `tools/content/build.py`, `run_content.py`, `bestiary.py`, `starter_decks.py` and the Gate 3 `tools/content/v3/` modules.

After an edit, check the files:

```
python3 tools/content/check_data.py            # effects, keywords, statuses, card text, decks, foes, encounters, paths, unlocks
python3 tools/content/check_data.py --budget   # also lists cards more than 20% off their budget
```

Paths (Cole, 2026-12-09): `data/paths.json` holds each path's rider (its text and the effects run each time a card of the path is played), its mastery and the 42 deck-into-path hybrids; `scripts/paths.gd` holds the rules, called from `scripts/combat.gd` at each hook. A reward card of the calling that belongs to no path takes the rider of whatever path its hero walks (`Paths.flexible`, switch `flex_riders`), so cards that suit any build are never a cost to a path hero. Two Rite triggers answer path moments: `convert` (a course turned into another, on that foe) and `self_hp` (HP paid to your own card). The claim, riders, masteries and hybrids are switches in `Combat.RULES` (`path_claim`, `path_riders`, `path_masteries`, `path_hybrids`) for the simulators; `balance/descent.gd` takes `party=duelist@bladedancer>executioner` (deck, then the path walked) or `duelist@std>executioner`. Tests: `tests/paths_test.gd`.

The locked card pool (Cole, 2026-12-09): `data/card_unlocks.json` lists every card that starts locked, edited by hand like the rest of `data/` (its old generator, `tools/content/card_unlocks.py`, was removed). Each entry has the calling (`cls`), a `tier` (`early`, `progress` shown as Steady, or `hard`), and a task: `kind` `tally` (a lifetime count such as `status_bleed` or `pathruns_thornguard`), `fight` (the best count in one fight, kept as `fight_<key>`), `feat` (done once) or `progress` (levels, worlds, vows), with its `key`, `need` and player-facing `text`. A card not listed is open from the start; every starting-deck card stays open, and each path keeps one legendary open so the midpoint guardian always has one to offer (`check_data.py` checks both). The rules are in `scripts/unlocks.gd`. An older save is checked against the list once when it loads (save version 3) and what it has earned is shown at the end of its next descent; a co-op guest's own save earns from the same counts. The full design and its second pass: the "Ostium: the locked card pool" doc. Tests: `tests/unlocks_test.gd`.

## The endless descent

World after world in shuffled order until the company falls or goes home (Cole, 2026-12-30). Rules in `scripts/endless.gd` (state in `Run.r.endless`), pages in `scripts/endless_ui.gd`, called from `run.gd` and `run_ui.gd`; its shape is `endless` in `data/shapes.json`, left out of `order` because it is entered from the church and not from the Prior's list. Players do not see it until `Endless.LIVE` is true: the rules, the door and the waystone go out together (the playtest switch in Settings shows it before then). It opens once a world is cleared (the homecoming says so once, `meta.endless_told`, and the tip `endless` shows where), never in the demo or co-op. The figures to tune are the constants at the top of `endless.gd`: the worlds' length, the raise on Ostia per room and per world, the rest at a mark, the weight of each vow and the rewards for each weight. The foes begin at the Threat that suits the company's level (`LEVEL_THREAT`, from the simulator's reference companies) and climb by `FIRST_STEP` into the second world and `STEP` into each after it, past the end of the Threat tables if need be (`Run.threat_hp`, `Run.threat_dmg`). It clears no world and opens no door. Test: `tests/endless_test.gd`. Simulator: `balance/descent.gd -- shape=endless worlds=5 vow=mix` (see the comment above `endless()` there).

## Release gate

`tools/run_tests.sh` runs `check_data.py` and the headless tests, and the playtest workflow runs it after the import and before any export: a failing test stops the build, so nothing untested is published (2026-12-10; before this every push published unchecked). Run it yourself before pushing to `living-ink`:

```
godot --headless --path . --import
GODOT=/path/to/godot bash tools/run_tests.sh
```

A test fails the gate if it prints a FAIL line or a script error, prints no passing line, or exits with anything but 0. Add a new test's name to the list in the script.

Static Callables must be cleared when their nodes leave the tree. `Tutor.providers` and `Run.meta_hook` were left pointing into the main scene, the engine freed them after their owners at shutdown, and the game aborted with heap corruption on every exit (found with valgrind, 2026-12-10; fixed in `main._exit_tree`). A new static that holds a Callable, a node or a lambda needs the same care. Left out on purpose: `sim_test` and `ui_play` (minutes long), `coop_test` (two processes), and `dec08_check`, which drives the mouse and so needs a display (`xvfb-run`).

## Saves

Saves are written through `SaveIO` (atomic write, read back before it replaces anything). A save that reads is also copied to `backups/` in the save folder under a dated name at each launch, and when a co-op gate opens; the newest 3 of each kind are kept. If `meta.json` will not read, it is set aside as `meta.json.unreadable`, the newest backup that reads takes its place and the yard tells the player (`Run.save_notice`). Test: `tests/save_backup_test.gd`.

## Combat rules settled 2026-12-10

Rulings from the 2026-12-09 review, each with a test:

- **Tenacity** (`tenacity_test`): a unit that loses its turn to Stun or Freeze cannot be Stunned, Frozen or Delayed again until the end of its next round. One rule for heroes and foes.
- **Delay** (`delay_test`): the Delayed action is owed. Next round the foe holds a place in the queue for it ahead of its own action (`Combat.queue_view` shows it to the interface). The Delayed foe gains Tenacity.
- **Ruler phases** (`phase_enrage_test`): no single blow, Conjunction or tick passes a ruler's next HP threshold (`RULES.phase_cap`).
- **Enrage** (`phase_enrage_test`): every foe gains 1 Might a round from round 10, or round 15 against a guardian or a ruler (`RULES.enrage*`; the fight's setup names the round, `Combat.enrage_from_for`). The crypt never enrages.
- **Threat** (`review_fixes_test`): follows the worlds cleared, on every descent, not the descents won.
- **Turning back** (`abandon_test`): `Run.abandon(keep)`; out of a fight it is a rout. Figures in `data/abbey.json` "abandon".
- **Fight rolls**: `Combat._rand` is a 64-bit step with mixed output. Never take `% n` of a raw linear generator: its low bits cycle.

## The hand row (2026-12-10)

Every hero's hand rests as a small tight fan under its hero (`REST_SCALE` 0.5). The hand the pointer is on opens out, card beside card (`OPEN_SCALE` 0.7, down to 0.62 for a long hand before cards overlap); the other fans draw in and step aside just far enough to stay in view, so one sweep along the row opens each hand in turn. A card in the open hand lifts to full size on hover, as before. There is no list or panel: the cards are the menu (Cole: "your menu is the cards").

- `main.gd`: `_layout_hands` (where each fan is centred), `_hand_pose` (one card's place), `_hand_rect` (a fan's strip of screen), `_hand_hover_tick` (which hand the pointer is on; a hand left behind draws in after 0.16 s), `_open_hand`.
- A resting hand's cards ignore the mouse; they answer 0.14 s after their hand opens, once they have spread.
- The open hand is anchored under the pointer that opened it, so opening it can never slide it out from under the mouse and open a neighbour instead.
- A lesson that points at a card (`card:<id>` in `data/tutorial.json`) holds that card's hand open.
- **After changing a screen, look at its tip.** Every other picture tool turns the tips off, which is how the tips came to
  describe panels that were no longer there. `tests/tips_shot.gd` pictures every tip over the screen it belongs to and says
  FAIL when one points at something that is not there.
- Every step of a tip names a `target`; one without lies over the middle of the screen, on the very thing it speaks of
  (`tips_test` fails). Targets outside a fight are found in `scripts/tutor_spots.gd`. A tip waits while the camera moves.
- **The crypt teaches all of combat, one hero at a time** (Cole, 2026-12-30). `data/crypt.json`: `heroes` (1, 2, 3, 3), `lessons` (round → lesson), `hands` (round → the four cards each hero is dealt, so what the lesson speaks of is there; only with tips on), and `dmg`, so that every fight has a blow worth stopping. The lessons are the `crypt` block of `data/tutorial.json`: like tips, but one a round, holding the screen until each thing is done; `covers` names the ordinary tips a finished one stands for. They play again each time the crypt is entered. Extra targets for them: `foe:<key>`, `hero:<key>`, `course:<name>`, `bar:<word>`. Its foes take a card's full damage (no Swarm). `tests/crypt_walk_test.gd` plays the whole of it by its own instructions; give it a display and a folder for a picture of every step. `balance/crypt_sim.gd` plays the fights with the balance bots.
- A won fight in the crypt goes straight to the cards on the floor (`main._show_result`), like any other.
- Hands are drawn in while the Ordo plays out.
- `main.hand_pointer` is a seam for tests: set it and the row takes that as the pointer. Test: `tests/hand_hover_test.gd` (three heroes, four heroes with six cards, a hand of ten).

## One screen at a time, and notes that go (2026-12-30)

- Everything a fight is drawn with hangs from `main.fight_root`, shown only while `board` is visible. A finished fight is no longer merely covered by the next screen. Ask `main.fight_on_show()` before acting on a fight's key: `main.s` keeps the last fight after it is over.
- A note that opens on hover and lives outside the thing it explains must call `NoteWatch.hold(note, thing)` (`scripts/note_watch.gd`) and set the meta `note`. It is taken away once the pointer is off that thing or the thing is out of view.
- Release tests: `tests/stuck_notes_test.gd` (a fight under a wandering pointer; any note left on the screen fails the gate) and `tests/screens_test.gd` (nothing of a fight under the abbey, church or chart; Esc does one thing).

- The merchant is met like a keeper of the abbey: `MerchantTable.before` is true while one stands before him, `sit_down()` / `step_back()` move the eye, and the ways on (Leave, Back to the camp) are only there before him. Tests that want the table call `ui.stall.sit_down(true)`. His ring of light is made by `tools/art/merchant/ring.py`.

## The Tips book (2026-12-30)

- `scripts/tips_book.gd`, opened in a fight with G or the word Tips (it replaced the Conjunctions sheet). Tabs and their pages are listed in `sections()`; a page is a function that writes on one leaf.
- Its numbers are worked by `scripts/tip_sums.gd`, which plays the steps through `Combat` on a made-up foe. Never type a result into a page: change the rule and the page follows. Only the words in `TipsBook.CONJ` are by hand, and `tests/tips_book_test.gd` checks them against the rules, and that every page stays on its leaves.
- It says how things work and leaves the reader to draw from it (Cole, 2026-12-30): no page tells a player what they did wrong.
- The book is drawn: `art/abbey_mock/ink3/table_tips.py still` (about a minute here) writes `assets/art/ui/tips/book.webp`, `open.webp` (the tongues drawn out) and `nets` writes `laid.json`. The pages are written flat and lie on the leaves through `scripts/laid_ink.gd`, as on the keepers' tables.
- Everything on a page is pen work: marks (`assets/art/ui/tips/marks`, made by `tools/art/ui/page_marks.py`), tally strokes for amounts, ruled lines, rubrics, card pictures as miniatures, heroes in brown ink. No boxes, bars, lit rings or framed icons.

- **Paths** (P) are a part of this book since 2026-12-31: a spread for each calling in the fight, its hybrids across from its paths, those not yet walked in grey (Cole).

## The Chronicle and the decks in a fight (2026-12-31)

- The Chronicle (L) is a book of its own (Cole): `scripts/chronicle_book.gd`, made from the Tips book, on its own picture (`art/abbey_mock/ink3/table_chronicle.py`, to `assets/art/ui/chronicle`). Left: the Ordo as it stands (`main.gd plan_told`). Right: the newest of the fight's log; turn back for the rest.
- A hero's deck (D) lies on that hero's cloth: `scripts/deck_table.gd`, on the starting decks' table (`SettingOut.setup_packs`). Two rows up to 12 kinds of card, three up to 24, then four; a card pointed at comes up to be read.
- `main.gd put_away()` closes whatever is open when the Ordo is played or the fight is left. Pictures: `tests/fight_sheets_shot.gd`; checks: `tests/fight_sheets_test.gd`.

## Settings, keys and controllers (2026-12-10)

The settings sheet (`scripts/settings_panel.gd`) has four pages: Display, Sound, Game and Controls. Everything is saved in `settings.json` through `UiStyle.settings`.

- **Display.** Windowed or fullscreen as before, plus a window size for the windowed mode (`win_size`: `"max"` or `"1600x900"`; only sizes the screen has room for are offered), v-sync (`vsync`) and a frame limit (`fps_cap`). `SettingsPanel.apply_display()` applies all four at launch and on every change. None of this touches the stage: the layout is still the 1600 x 1000 stage fitted to whatever window there is (`scripts/stage.gd`), so a window size is only a window size. There is no render-resolution setting; fullscreen draws at the screen's own resolution.
- **Game.** Fight pacing as before; `read_size` (`"large"`: the lifted card and every tooltip 1.25x, `UiStyle.read_scale()`); `reduced_motion` (`UiStyle.reduced_motion()`: no screen shake, no judder on a struck figure, no sway on cards in hand). A new effect that shakes or sways should ask `UiStyle.reduced_motion()` first.
- **Controls: keys.** The shortcuts a player can change are listed in `scripts/keys.gd` (`Keys.ACTIONS`: id, name, starting key). Code asks `Keys.pressed(ev, "log")` and shows `Keys.name_of("log")`; never compare a key code for one of these. Giving a shortcut a key another one holds swaps the two. Esc, Enter, Ctrl/Cmd+Z, Alt+Enter and Cmd+Ctrl+F are fixed. A lesson names a key as `{key_glossary}` so it follows a change.
- **Controls: controller.** `scripts/pad.gd` (autoload `Pad`) turns a controller into the pointer: left stick or D-pad moves it, A left click, X right click, B and Start Esc, Y the play key, LB/RB step from hand to hand (`main.pad_step_hand`), right stick scrolls. It does nothing until a controller is connected. Not tried on real hardware (the buttons were checked with synthetic events; the stick's movement needs a device).
- Tests: `tests/settings_test.gd`.

## Events (2026-12-10)

68 events in `data/run.json`: 8 for the Drowned Kingdom, 4 for each other world, 4 that turn up anywhere. A 69th, The Empty Sickbed (`empty_sickbed`), is a place and not a page: see below. An event may have its own picture at `assets/art/events/<id>.webp` (or `.png`; the frame is 600 x 540); without one the page shows the room's far painting (`RunUI._event_art`). An option whose outcome includes a relic is shut when the company can carry no more (`Run.option_relic_lost`), instead of taking its price for nothing. An option with two effects on "one hero" names that hero with `highest` or `lowest`, never `random` twice, so both land on the same hero. Test: `tests/events_test.gd` takes every option of every event in a real descent.

**The Empty Sickbed (2026-12-30).** An event with `"place": "sickbed"` opens `scripts/sickbed_view.gd`: the scene fills the screen and its options are things pressed where they lie. `"take": 2` says how many of the options may be had (`Run.take_thing`, `Run.things_left`; what was taken is kept on the room as `taken`, so a reload finds it so). `"odds": {"descent": 2.5, "endless": 6.0}` is how often it comes next to the others' 1.0 (`Run.event_odds`; about one event stop in five, in the endless descent about two in five). At 0.6 the simulator's company met it in 3 of 120 descents; made to come at the first event of every world it won 31 and 39 of 60 (doors 1 and 7) against 27 and 37 without it, which is within chance: endless is `Run.r.endless` not empty; at most once in a world; never while nobody is hurt or shaken. The outcome `heal` (`pct`, `who`) heals a share of max HP; `who: "pick"` is the hero the player named. Pictures, masks and the nets for the words: `python3 art/abbey_mock/ink3/sickbed_set.py` (scene: `sickbed.py`) into `assets/art/events/sickbed`. Tests: `sickbed_test.gd`; pictures out of a real run: `sickbed_shot.gd`.

## Entering a fight (2026-12-10)

A fight needs its room's three paintings and every figure's layers and shading maps (200 to 370 files). They used to be loaded one by one as the fight was built, and the screen stood frozen on the map meanwhile. Now:

- `FightLoad.for_fight(room, foes, hero rows)` (`scripts/fight_load.gd`) lists every picture the fight will load, before anything is built. `tests/fight_load_test.gd` builds a fight and checks that every picture its figures hold was on the list; a new kind of picture a fight loads belongs in that list too.
- `main.enter_fight(paths, build)` asks for them on loader threads, floods the screen with ink (`UiFlair.cover`), waits until they are in and the ink is whole, then calls `build`, whose `load()` calls are all answered from memory. The fight's own wipe drains the ink, after two frames spent under it (`UiFlair.wipe(..., settle)`), so the heavy first frames of a new fight are not seen either.
- It is used from the map (`RunUI._fight`, new fights and fights resumed from the save) and for the crypt's fights.
- On the map, `main.warm_company()` starts loading what every fight of the descent needs (the heroes' figures and their cards' art) and holds it until the descent ends.
- In co-op and without a window (the headless tests) a fight is built at once, exactly as before: `FightLoad.background` is false without a window, and co-op is left alone so that every machine still begins a fight on the same message.
- What is still done on the main thread, under the ink: building the figures, the hand and the Ordo. In the container (software rendering) that was 0.25 to 0.45 s of an original 1.1 to 1.9 s; the pictures were the rest.

## Exhaust as a basic mechanic, and Kept cards (2026-12-11)

Cole, 2026-12-11: Exhaust belongs on ordinary cards in every calling, strong for their cost and gone once played, and some of them can be saved by where they stand in the Ordo.

- **Plain Exhaust** (`"kw": ["Exhaust"]`, text ends "Exhaust."): priced at 1.5 times a card that comes round again (`tools/content/budget.py`; it was 1.25).
- **Kept** (`"keep": "first" | "last" | "handoff"` beside the Exhaust keyword, text ends "Exhaust unless this is first in the Ordo." and the like): priced at 1.25 times. Played in its place the card goes to the discards; played anywhere else it exhausts.
- `Combat.keeps(s, action)` is the one judge, true for the action about to resolve. `resolve_player_action` moves a kept card from the exhausted pile (where `commit_cards` put it with every Exhaust card) to the discards; in the preview it corrects `planned_out` instead. `simulate` returns `kept` (1 kept, -1 exhausts, 0 not a Kept card) for each ordered action, which the chip's tooltip explains (`UiSlot.mark_kept`); the played card burns only when it is not kept (`_card_play_fx`).
- Every card that will exhaust has burnt edges in the Ordo (Cole, 2026-12-11: no words or icon over the art). `Combat.exhausts(s, action)` is the judge (a Rite, a Temporary card, or an Exhaust card its place does not keep; never a flask or an echo) and `simulate` returns `gone` for each ordered action. On the strip the chip gets `UiSlot.mark_gone`, a nine-patch rim (`assets/art/ui/card/burnt_edge.png`, drawn by `burnt_edge()` in `tools/art/card_fx.py`). In the dropped-down Ordo the card gets `UiCard.singe()`, the `singe` uniform of `shaders/card_fx.gdshader`, which eats and chars the rim measured from the card's centre. The shader has been viewed on the Compatibility renderer only.
- A fizzled card still holds its place in the Ordo, so a Kept card that fizzles is judged the same way.
- `tools/content/check_data.py` checks `keep`, the keyword and the wording on the card and its upgrade. `tests/kept_test.gd` is in the gate.
- Layer 2 rules (2026-12-11), all in `scripts/combat.gd` and all covered by `tests/burn_test.gd` (in the gate). A card burns when it is played, not when the Ordo is. `order_plan` sets a ledger: `ordo_burnt` (cards that have gone to an exhausted pile so far in this Ordo, any hero's) and `pending_burn` (each hero's exhausting cards still to resolve; `commit_cards` files every played card at once, so pile reads take these back out). Quantities: `burnt` (cards exhausted before this one in the Ordo), `exhausted` (the hero's own pile when the card is played, not counting itself), `offered` and `offered_cost`.
  - **Wake**: keyword plus `cost_less: {"per": "burnt", "k": 1, "max": 2}`. The fight screen already prices each card in its place.
  - **Kindled**: keyword; `check_action` fizzles it unless `ordo_burnt` is 1 or more.
  - **Offer N**: keyword plus `"offer": N`. The action carries `offer` (card ids) and `offer_idx` (hand indices) and costs 0; the cards given up go to the exhausted pile unplayed, before the card's effect. `OFFER_FLOOR` is 6 cards left in hand, draw and discard (`deck_left`, `can_offer`). The fight screen's choosing is not built yet.
  - Effects: `purge` (every copy of a token card leaves the actor's deck; read with `consumed`), `keep_held` (the Vessel's held stacks do not fade this round). An affliction leaving a deck mid-Ordo (`_affliction_out`: Unbind, `purge`) counts as a card burnt and fires Rites with `"on": "affliction_out"`.
  - Counted as burnt: an Exhaust card, a Rite, a Temporary card, a Kept card out of its place, a card given up to an Offer, an affliction taken out. Not counted: a flask, a Kept card that was kept, an echo.
- Layer 2 cards (2026-12-11): 45 new cards and the Blood Debt token (`blood_debt_token`; `blood_debt` was already Grudge's id). 23 uncommons and rares open to every path, 19 path cards (Pactbound: Offer and self-made debts; Chronomancer: Wake; Catalyst: Kindled; Hearth: the pile count), and three Bulwark cards that take a Weld Burn as their price. `hold_choice` is the Vessel holding a course picked in the course picker. They have no art yet and show their calling's stand-in picture; the file names are in the project doc `exhaust-art-brief.md`. `tests/layer2_cards_test.gd` plays them against their printed numbers (in the gate). The budget tool prices Kindled as a condition (70%), a self-made curse at -2.5, and a token purge at two tokens; it does not price an Offer card's free play or a give of Volatile stacks, so those read low.
- "Pay N HP:" cards (Cole, 2026-12-11: a clause that always happens is never written as an "if"). Tempering, Lifeblood, Tithe of Blood and Iron Rose carry `"pay": N`; their first effect is the `self_dmg` and nothing on them reads the HP lost. `Combat.check_action` fizzles the card ("cannot pay N HP") when the hero has less than N HP above 1, so the price is paid in full or not at all, and the Ordo preview shows the reason. Before this they paid what they could and gave part of their effect. `check_data.py` checks the wording and the first effect; `tests/pay_test.gd` is in the gate.
- The ten Exhaust cards that fell under budget at the 1.5 premium were raised the same day (Ring the Helm, Haemorrhage, Stored Breath, Every Colour, Pressure, Proxy, Midnight Oil, Six Breaths, Quench and Temper, Tempering), each upgrade by the same step. The two that double a stack (Haemorrhage, Stored Breath) were raised least, since the budget tool prices a doubling at a flat 4 points.
- Layer 1 changed 48 commons and uncommons (27 plain, 21 Kept), six or seven in each calling, and moved each upgrade by the same step. Six of the Kept cards sit in starter decks (Shield Rim, Spiked Boss, Waxed Apron, Spark, Coffin Nail, Millstone); Chimney Corner, also a starter card, was left as it was. The list and the builds check are in the project doc `exhaust-card-list.md`.

## The fight screen's corner: belt, draw deck, exhausted cards (2026-12-11)

The bottom-right corner of a fight holds three piles (`scripts/ui_pile.gd`), each named in a line above it:

- **belt**: the company's flasks, on a green card back with a flask in the ring. Pointing at it opens the flasks as cards across the corner, as pointing at a hand opens the hand; a flask card plays the way the old belt button did (`on_card_clicked` with a hand index of -100 less its place on the belt). The rules are as they were: a flask is in no deck, draw or pile, costs no vigour, and the hero in the front rank uses it, one a round. A used flask does not count as an exhausted card.
- **draw**: the draw deck of the hero whose hand is open (`pile_hero()`), with its count in the door of the card back. Its hover text says how many rounds of drawing it lasts.
- **exhausted**: that hero's cards out of the fight, charred the way an exhausted card burns when played.

A pile shows one edge for every card in it, up to ten. No pile says which cards it holds, only how many. The card backs come from `tools/art/ui/marks.py`.

The order summary left this corner: it is the left leaf of the Chronicle.

## Prime (2026-12-11)

Ruled by Cole on 2026-12-11. Before it, Prime went to the first effect of the next card that could use it, on the first hit
and first target only, and at half on course stacks. That put it on a card's small opening number and never on the part
the player had in mind (13 of the 15 Execute cards deal damage first).

- **Every part.** The whole Prime adds to every effect of the next card that has a number to raise: each hit on each
  target, Block, healing, course stacks, a Conjoin and an Execute's mark (`Combat.PRIME_FX`, `Combat._take_prime`).
  Nothing is halved.
- **Once per kind per target, hits apart.** A hit is raised every time it lands. Every other part is raised once for
  each target and kind of number (and course), so "Apply 3 Toxin, and 2 more if ..." takes the Prime once.
- **Not raised.** Statuses (Hex, Doom, Bleed, Thorns, Might and the rest), anything a Rite fires, the second resolution
  from Laid Open, an Echo (unless the hybrid keeps its Prime), and a course a hero's card lays on another hero
  (`Combat._course_prime`). The Vessel's held stacks are raised.
- **The count.** "Per Prime spent this round" (`prime_count`) counts points, once per action: Prime 3 used by a
  three-part card counts 3. "Each primed action" (`primed_actions`, Powder Charge) counts actions.
- **On screen.** `Combat.simulate` returns `primes` (what each queued action will take) and `prime_next` (what the next
  card queued would take). A hand card, kit button or belt flask that would take Prime shows its raised numbers in
  `UiStyle.PRIME_INK` with a "Primed +N" line, and a queued card's chip carries "+N" (`UiCard.prime`,
  `UiSlot.mark_primed`). The numbers are found in the card's own words by `UiStyle.primed_text`: bases are raised,
  "N more" clauses and "N per ..." rates are left alone.
- **Not measured.** No sweep has run with this rule. The content budget tool (`tools/content/check_data.py --budget`)
  now counts eight Fatebinder cards as over budget, because they read the points.
- Test: `tests/prime_test.gd`.

## The card album (2026-12-17)

Brother Lucan's album of every card, opened from the shut album beside the Codex tabs in the Scriptorium (`ShopPanel.open_album`). `scripts/card_book.gd` (`CardBook`) holds its contents and the lifetime record; `scripts/card_album.gd` (`CardAlbum`) is the screen.
- Sections: one leather tongue per calling (`Data.CLASS_ORDER`, then any calling in `heroes.json` not yet in it), then world cards (W), the common stock (N and shared kit) and afflictions and curses (A, Curse, shared tokens). Inside a section: starting deck, kit, flasks, common, uncommon, rare, path cards by path, legendary, tokens; then cost and name. The Vessel's tongue stays sewn shut until `meta.unlocked` has it.
- Cards lie on the vellum between Lucan's ruling marks, nine to a leaf (Cole, 2026-12-17: no sleeves or panes; nothing like plastic in the 1500s). A place is `set` (the card came home in a deck at least once, or is in a roster hero's deck), `missing` (open but never carried home: Lucan's pencil sketch and its name) or `locked` (still to be earned: a sealed note; its task shows when lifted out). Pocket cards are drawn full size into their own SubViewport and shown reduced, so keyword underlines survive the scale.
- The record, in `meta.codex.book[card id]` (upgraded copies count for their card): `d` drawn and `p` played (from `Combat.card_stat` at each fight's end, via `Abbey.record_fight`), `t` taken into a deck (`Telemetry.offer` and `Telemetry.bought` call `CardBook.taken` before their play-data check, so every build keeps it), `c` came home and `w` won with it (`Abbey.return_home`), `dm`, `hit`, `k` and `bl`: the card's own damage, heaviest blow, foes finished and Block. Combat sets `s.cur_card` while a played card (or its Echo) resolves; `_hurt` and `_gain_block` credit it there, so a Burn it laid that ticks later is not counted. Sims (`s.sim`) record nothing.
- Art: `tools/art/card_album.py` draws everything in `assets/art/ui/album/` (2x for the crisp pieces); its layout numbers are the `L_*` constants in `card_album.gd`.
- Test: `tests/album_test.gd` (in the gate). Screenshots for review: `tests/album_shot.gd` (needs a display: `xvfb-run`).

## The Prior's wardens (2026-12-21)

A company that cannot be fielded must never end a save. Before this, a player who wiped with too little Ostia to recruit or mend could start no descent, and since Shattered heroes only recover as descents pass, nobody ever recovered.

- The rule: while fewer than `party_min` (2) of the roster can descend (`Abbey.lent()`), the abbey lends three wardens for one descent: a level 1 hero of each calling in `abbey.json` `roster_start` (Bulwark, Duelist, Elementalist), on the plain starter deck, with no gear. It turns on the heroes alone, never on Ostia: a player who could pay to mend or recruit may still take the wardens, the weaker choice.
- What is kept: everything the descent wins (Ostia, gold, relics, finds, unlock progress, the Codex's seen cards). What is not: the wardens. They are never in `meta.roster` or `meta.party`, take no bed, keep no level, and are gone when the descent ends (`Abbey.return_home` skips any run hero with `lent`). Each descent they make counts as a descent of rest for every guest, so two bring a wholly Shattered company back; they are lent again for as long as the company still cannot go. They cannot be farmed: they exist only while the player's own heroes cannot descend.
- Where they live: `Abbey.wardens()` builds them (ids from `Abbey.WARDEN_ID` down, never a guest's id; names the first in each calling's list that no guest answers to, the same on every machine in co-op) and `Abbey.party_heroes()` returns them, with any of the player's own able heroes that fit in the door's four, so the company panel, the yard's row of faces, the Prepare screen and `Abbey.start_descent` all see them without knowing. `Abbey.member(id)` finds a guest or a warden; `Abbey.hero(id)` stays guests only. The ranks the player drags them into are kept for the session (`_lent_order`), not saved, and are not sent to co-op partners (the host's line is the one that descends).
- The screens: the company panel hangs a "Lent" tag on each warden, lays the Prior's slip under the places and lists the player's own heroes with the rest each needs (`ShopPanel._lent_page`, `_warden_sheet`); the homecoming says when the wardens will be lent next.
- Play data marks a lent hero (`"lent": true` in a descent's `heroes`), so the records show how often companies cannot be fielded.
- Test: `tests/lent_test.gd` (in the gate), ending with the rule itself: twelve lost descents in a row with an empty purse, and a descent can be begun every time. Screenshots: `tests/lent_shot.gd`.

## The unsealed cards after a descent (2026-12-21)

`RunUI.show_unlocks` shows each new card with how it was earned; `RunUI.show_unlock_summary` lays them all out on one sheet, twelve to a sheet, as large as they fit. The homecoming offers both ("See each new card", "Take them all"); a card on the sheet opens with how it was earned and comes back; "Take the rest at once" leaves the one-by-one for the sheet.

Card to card there is no ink wipe: `RunUI._calm` makes `_writ` lay the sheet as it already lies (no wipe, no settling, the title not written out again), and `_deal_in` moves only the new card and its lines, a third of a second, eased. The ink still drains once, on arriving from the homecoming.

## Figures lit by the room they stand in (2026-12-23)

Cole: the figures looked "pasted in, not like they're really within that scene". The fight rooms are built in space with real lamps, so the light is measured there instead of guessed from the finished picture.

- `tools/art/stage_light.py` (with `art/party/scenes/room3/stage_light.h`) writes `data/rooms/<room>_stage.json`: small half-float tiles over the plane the figures stand on. Right, left, above, below, front and behind: how much of its own colour a surface facing that way shows, in the pen's own tones, bounced wall colour and glowing things included. Then where the light behind leans to, the lit air, the floor with each main light taken away, its wetness, and the ground that stands before the shoes. A room whose scene or `look` changes must be measured again (`rooms_fast.py` does it).
- `scripts/stage_light.gd` (`StageLight`) loads it when the room is set and hands it to the shaders. Nothing of it runs per frame.
- `shaders/rig_lit`: each pixel takes the light of the side its form is turned to. `shaders/unit_lit`: the roundness of the whole body, rims from the light behind and beside, floor light on the hems, the room's black point, the air, the ground over the shoes. `shaders/stage_floor`: one strip under all figures with contact, up to three cast shadows, and reflection on wet floors.
- The floor strip reads the figures' shape from a small second view of the fight (`StageLight.make_view`, 800 x 284) that sees only what is marked with `StageLight.mark` (visibility layer 2). A new node that should cast a shadow must be marked, and so must everything it hangs from.
- The effects' lights (`RoomLight.fx_*`) are laid on top as before. A room without a measurement keeps the older lights read off the painting.
- Figures stand on `FLOOR_Y` 632 and plates hang `UiUnit.PLATE_DROP` below the feet, so that the floor shows between.
- Outside the fights the same light falls on the keepers in their rooms and on the people of the yard, by the same shader text (`shaders/stage_light.gdshaderinc`, used by `rig_lit`, `unit_lit` and `figure_ink`). The rooms: `data/stage/abbey_<room>.json` from `art/abbey_mock/ink3/stage.py <room>`, handed over by `LiveKeeper.make(..., place)`. The yard: `data/stage/yard.json` from `art/abbey_mock/yard3d/stage.py <scene.bin>`, a metre's grid read by `StageLight.Ground`; `YardLife` turns it to the way the player looks and lays each figure's shadow on the ground. Both bakes run their measurement by themselves.
- A new scene with a live figure: give its room module a `KEEPER` (place, px a metre) and run `stage.py`, or write the same tiles from its own tracer; then `StageLight.light_keeper(...)` with the rig's material and the material it is shown with. Pictures: `tests/abbey_people_shot.gd`.
- For comparisons: `OSTIUM_STAGE=0` turns only this off, `OSTIUM_FLAT=1` all fight lighting. Pictures: `tests/scene_shot.gd` (`PARTS=1` lays the parts on one after another), motion and hover: `tests/scene_motion.gd`.

## Version

`PatchNotes.version_line()` gives "Ostium 0.10.0 · Playtest · 10 Dec 2026 · 858b1c6": the project's version (`project.godot` `config/version`, to be raised by hand), then the build date and commit from the notes the workflow packs into each build ("local build" without them). It is shown on the title screen and at the foot of the settings sheet.

## Tests (headless)

```
godot --headless --path . --import
godot --headless --path . --script res://tests/abbey_test.gd
```

Also: `road_test`, `map_back_test`, `phase1_test`, `flow_test`, `card_test`, `run_test`, `sim_test`, `ui_play`, and the rest of `tests/` (the release gate above runs most of them). `phase1_test` prints two engine errors on purpose: it feeds broken saves to the loader to check recovery.

Store and README screenshots come from `tests/shot.gd` (`NOLESSONS=1` hides lesson boxes):

```
NOLESSONS=1 godot --path . --rendering-driver opengl3 --resolution 1600x1000 --script res://tests/shot.gd -- combat out.png
```

## Art pipelines

Both pipelines are Node scripts rendered with Playwright (Chromium), plus Python post-processing (Pillow, numpy). Rendered outputs are not committed under `art/`. They regenerate from the scripts, and only the game-ready results live in `assets/`.

## Interaction feedback (UiFeel, 2026-12-23)

What a player's act on a screen feels like is in one file, `scripts/ui_feel.gd`: one small gesture for an act, tied to what happens in this world, and nothing for most acts (a plain button already squashes and clicks; tabs, pages, the map and the fight have their own). Everything is drawn on UiFeel's own layer over the screens, takes no mouse, and goes away by itself.

| Call, before the screen redraws itself | What is seen |
|---|---|
| `UiFeel.paid({"icon": id})` or `({"card": id})` | coins from the purse to the price, the thing into the satchel at the window's foot |
| `UiFeel.refused()` / `UiFeel.holds()` | the price shakes, red / the thing pressed holds, one low knock |
| `UiFeel.taken({...}, to)` | a card slides to its hero, a relic or gear into the satchel |
| `UiFeel.seal()` | the order's seal pressed on what was pressed (`hold` 0.06 when the page is about to go: its words stay under the seal a moment) |
| `UiFeel.burn(card)`, `honed(card, rect)`, `struck(rune)`, `blot()`, `set_down()` | a struck card burns, an upgraded one takes its seal, a rune is struck in, ink soaks in at a choice, dust |
| `UiFeel.unseal(at)` | large: a seal cracks and falls off something new; any press ends it |
| `UiFeel.shop_act(...)` | the Abbey's shops: wafers, then the keeper's own touch (sparks, seal, chalk) |

- **Money anywhere:** `UiFeel.send(from, to, amount, {ostia, on, keep, sound, count, landed, ...})` sends coins or wafers between any two points on any node, by amount, with the landing, its sound and the figure rolling; `keep` leaves them lying there (a purse emptied on a table). `paid` and the shops are built on the same pieces.
- **What money sounds like:** `UiFeel.money_sound(amount, ostia, delay)`: a sum is so many single coins (`UiFeel.pieces`: 1 for 10 gold, 4 for 45, 12 for 220; Ostia by their own prices), landing in a rhythm of its own (`UiFeel.rhythm`), up to about a second and never louder; within 3 s of the last sum, softer and shorter. It returns when each lands. `UiFeel.send` called for the same sum right after keeps that beat, or hears it itself with `heard: true`. Never play `shop.gold` yourself. Takes: `tools/audio/coins.py`.
- **The satchel** is modelled leather, twelve frames (`art/party/ink3d/panels/satchel.py`): swung in, opened, given to, shut, carried off; it stays open while more is bought.
- **Figures** that change go through `UiFeel.count(label, key, value, "%d")` (or `count_in` for several in one rich text): they roll from what was last shown under that key, tint for a moment, and end on the true number, also when the screen is drawn again in the middle. `UiFeel.price(label)` marks a price so a refusal finds it.
- A clicked button that is disabled shakes a little by itself; give it the meta `feel_quiet` if it should not.
- An act with its own sound calls `UiFeel.hush()` (most of the calls above do), and the button's click stays silent.
- One medium gesture at a time; repeats inside a second are smaller. Keep it so: no shaking screens, no bouncing figures, gold only for coins.
- Settings, Game, **Interface effects** (`ui_effects`: `"full"`, `"subtle"`); Reduced motion counts as subtle. Then figures roll and prices redden, and nothing else moves.
- Co-op: `Coop.run_click` and `_s_press` tell UiFeel whose press is being played, so each player sees only their own gestures.
- Pictures: `tools/art/ui/feel.py`. Test: `tests/feel_test.gd` (leaks, clicks passing through, true sums, the settings, co-op). Film: `tests/feel_film.gd`.

## Controls (Ink)

Buttons are not plain boxes. `scripts/ink.gd` (class `Ink`) dresses them and `UiFlair` calls `Ink.auto` on every Button
that enters the tree. A screen that styles its own button (a `normal` stylebox override, a flat button, or meta `ink`)
is left alone.

- `Ink.scroll(b)`: vellum ribbon with level ends, for ordinary actions. Ribbons can stack.
- `Ink.banner(b)` / `UiStyle.red_button(b)`: crimson ribbon with hanging swallow-tails, only for actions that move the
  descent on (Press on, Pass, Onward, Leave the Camp).
- `Ink.link(b, hand)`: italic words in the margin, with a pointing hand for going back or declining (Back, Leave,
  Take nothing).
- `Ink.entry(b)`: a tall choice that holds its own lines (event options): no box, a rule under it, a hand on hover.
- `Ink.row(b, on)`: a line of a list the screen fills itself (commissions, shapes of descent).
- `Ink.tongue(b, on)`: leather index tongues beside a book (ShopPanel `_tongues`).
- `Ink.choice_row(...)`: inline option words, the chosen one in red with a pen stroke (settings, filters).

`auto` decides by the words: `is_back`, `is_decline` and `is_onward` list them.

### What controls are drawn with (2026-12-23)

Nothing in the interface is one small picture stretched to its size any more; that streaked the paper and went soft at 4K.

- `InkBox` (`scripts/ink_box.gd`) is a StyleBox. `InkBox.make(kind)` is paper of any size: a seamless leaf with corners and
  torn edges laid over it (`paper` picks a torn sheet or a cut slip by its size; also `slip_sel`, ruled in red for the picked
  one, and `field`, a place to write in). `InkBox.strip(kind, state)` is a button: a piece of a long strip and its two ends
  (`scroll_s`, `banner`, `plate`, `tag`, `slate`, `tongue`, `wash`, `groove`). `UiStyle.tex_box("btn_parch")` still works and
  gives paper.
- `InkFace.dress(button, kind)` (`scripts/ink_face.gd`) puts a strip on a button and fades hover, press and disabled into one
  another. A screen never swaps a button's picture itself.
- A panel or screen drawn again in place calls `UiFlair.pass_over(self)` first: what did not change stays still, what did
  passes over in a fifth of a second. What throbs or flickers runs by the clock, not from its creation.
- Art: `tools/art/ui/` (`kit.py` materials and pens, `boxes.py` paper, `strips.py` buttons, `marks.py` card backs and small
  marks, `blackletter.py` the title face's own k and x), 2.5 px per stage px and more. Needs cv2, scipy and cairocffi. The
  pointing hands and portrait rings: `tools/art/ui_controls.py`.
- To look at all of it: `tests/ui_tour.gd` (groups title settings buttons cards abbey chapter prepare run rewards end dialogs
  fight; `SHOT_SIZE` for the window).

### What stands under the fighters (2026-12-23)

Cole found the parchment plates bulky: now every fighter has a vial of blood at their feet and the stage is 7.5% larger.

- `UnitVial` (`scripts/unit_vial.gd`) is a child of `UiUnit`: the vial with the health left in it, Block on its shoulder, Armor on its neck, stress as a line,
  Death's Door in words, and one row of what a foe is weak to, resists and is immune to. The name shows for the first seconds of a fight and all through a
  player's first one (`Run.meta.fought`); everything else is on the slip that opens under the pointer.
- The row comes from the rules themselves (`Combat.res_of`), always in the order fire, frost, lightning, water, toxin, void, iron. While a card is held or
  aimed, the marks its courses touch swell and the rest step back (`main._tell_held`).
- Its signs are `assets/art/ui/signs/aim/` (`tools/art/ui/foe_signs.py`; `courses.py` for the courses' own signs): a broken ring for weak, a shield for resists, a lock for immune.
- The stage: `main.STAGE_K` about `STAGE_PIN`, set by `_fit_stage()` at the start of a fight. `<room>_low.webp` and `<room>_lowfore.webp` carry a room's floor on below
  its frame, down behind the hands (rows 468 to 624 of the painting).
- The numbers in the vials are set in `OstiumFigures.ttf` (`tools/art/ui/figures.py`): the Fell figures at one height, so that they stand wholly inside the glass.
- `tests/plates_test.gd` looks at every fighter of every fight (15 minutes, or `-- 10` for every tenth); `tests/vials_shot.gd` takes the pictures.

### What lies under the hands (2026-12-23)

Cole picked it over portraits and parchment: before each hand lies the thing that calling carries, and the thing IS their innate skill.

- `HandThing` (`scripts/hand_thing.gd`), laid out by `main._rebuild_hand`: the thing (a Button with meta `kit`), the name, and Swap (two soles). Prices stand on the line of their word.
  Used: no coin and the word "used". Too dear: dark coin, no light. Another player's: a pennon by the thing, dark coins. Frozen: in words.
- `main.light_hero(id, on, by)`: pointing at cards, thing or name lights the hero's floor (`UiUnit.shine`) and turns the draw deck to them; pointing at the hero lights the thing.
- The note on pointing is its own dark slip, not a tooltip: rule left, keywords right, it widens rather than climb over the vials (`NOTE_TOP`).
- Pictures: `python3 tools/art/items3d/hands.py [calling ...]` (solids; the Elementalist has six, one a course), `python3 tools/art/ui/foot.py` (coins, soles) -> `assets/art/ui/hands/`.
- Resting hands lie open; `OSTIUM_HAND=tight` closes them. Tests: `tests/hand_things_test.gd`; pictures: `tests/hands_shot.gd`.

### A keeper's own table (2026-12-23)

Cole: the shops are "physicalized and ingrained within the world". The Smithy is the first; the others keep their panel until he has seen it. Clicking the keeper sends the camera
over their table in a second (any press or key ends it), and the trade is done with the things that lie there: a thing is what you click, its tag only names it and its price.

- **What the eye rests on goes in the middle** (Cole): the thing in hand and what can be done with it lie in the centre and the lower middle; the further out, the less it matters.
- `TableView` (`scripts/table_view.gd`) is a `ShopPanel`, so `hub.panel`, `.sel`, `.refresh()` and `.act()` work as before. Each shop says what lies where (`goods`, `_write`): `scripts/table_smithy.gd`.
  A refresh keeps what did not change, sends what moved to its new place, and leaves a chalk line where a thing in hand was.
- `TableSet` holds one table's layout, cameras and pictures while the player is in that room (asked for at the door, let go on leaving). `TableMove` is the camera's way: 24 pictures, each carried on to the very
  moment by where its parts go, so it runs at the player's own frame rate. `TablePiece` is one thing: picture, shadow, lift.
- Nothing travels with "Interface effects: Subtle", Reduced motion or without a window; the old panel comes back with `-- --old-panels` or `"shop_tables": false` in `settings.json`.
- **Pictures** (`assets/art/hub/tables/<shop>/`): `art/abbey_mock/ink3/table_smithy.py` builds the bench into the room's own scene and draws `still`, `room`, `move`, `flow`, `things`; `tools/art/items3d/` draws every piece
  of gear and rune as a solid in this table's light. `table.json` is shared by the drawing scripts and the game: move a place there, draw again, and the game follows. After a change of the camera or
  the bench run all of them; `keeper` and `tests/keeper_still.gd` renew the keeper's own picture and light.
- **The next shop:** `art/abbey_mock/ink3/table_shop.py` holds every command and the light, `table_folk.py` the hands, sleeves and feet as they look from above; the shop's own script (`table_cellarium.py`, `table_almonry.py`) says only what stands there. In the game: a `table_<shop>.gd` with `goods`, `goods_now` and `_write`, and its line in `TableSet.SHOPS`. `SHOP=<shop>` with `tests/table_look.gd` shows it; `tests/table_shops_test.gd` presses everything on it.
- To look at it: `tests/table_film.gd` (stills of every state, or a film). Test: `tests/table_view_test.gd` (in the gate).

## Co-op by name (2026-12-26)
Two ways to meet, one game after that (`scripts/coop.gd`): by name tag (Nell#0412) through Epic Online Services (`scripts/epic_link.gd`), or by address over ENet.
- **The plugin is not in the repository.** `tools/eos/install.py` puts EOSG 3.1.0 and the client secret (`EOS_CLIENT_SECRET`, a repository secret) into the checkout, adds its autoloads to `project.godot` and checks the libraries against `tools/eos/pins.json`; `--remove` undoes it. Without it `EpicLink.available()` is false and the sheet offers the address only. Nothing in `scripts/` may name the plugin's classes.
- **The Windows build is a folder**: Epic's two libraries and `xaudio2_9redist.dll` stand beside `Ostium.exe`.
- **A tag's four figures** come from Epic's id of the computer, so they stay the same whatever name is typed. No Epic account is needed. Traffic always goes through Epic's relay, so no player learns another's address.
- **At the gate:** a newcomer waits in Godot's authentication step and hears no RPC until let in. The host's machine checks the build (`Coop.build()`, the commit in `patch_notes.json`), then: private gate, the host is asked; open gate, they walk in between descents. A returning player is known by Epic's id (by address: a random id in the settings) and gets their heroes back.
- **House rules** (`Coop.RULES`, `scripts/host_rules.gd`): private or open, how many players, who spends Ostia, who dismisses and sells, who buys at the merchant, whether companions walk straight in, whether newcomers join mid-descent. Kept apart for private and open gates, sent to every machine (`_s_rules`), and enforced on the host (`_against_the_rules`, `RunUi.buyer`). `Coop.send_home` puts a player out for the session.
- **Tests:** `tools/gate_test.sh address` is in the release gate. `tools/gate_test.sh name` goes through Epic's servers; `.github/workflows/link-check.yml` runs it on pushes to `coop-names`.
