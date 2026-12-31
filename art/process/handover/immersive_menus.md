# The menus that were sheets of parchment

Cole, 2026-12-30: everything that reads as a big rectangle of parchment with buttons becomes a place in the world. First pass: setting out, starting deck, press on, endless mode (setting out and the waystone), path choice, level-up, cards from events, strike and upgrade. Events later, as one job. Settings stays text.

State (2026-12-30, night): the first pass is in the game on `sharp-4k`; see "In the game" below. The mockup table that follows is how it began.

| Screen | How it is drawn | Mockup |
|---|---|---|
| Setting out, press on, endless, starting deck | the church (`room_church.py`) with a table before the open door | `art/abbey_mock/ink3/menus_mock.py <scene>` then `tests/menus_mock.gd` for words and cards |
| Waystone, path choice | the camp's own scene, `CampScene.pitch_lantern(room)` | `tests/menus_mock.gd waystone path` |
| Level-up | the floor after a fight, `SpoilsView`, a thing for each talent | `tests/menus_mock.gd levelup` |
| Strike (knife), upgrade (hammer) | over the camp's Strike and Hone pages | `tests/strike_clip.gd knife hammer`, run with `--fixed-fps 30` |

- The heroes at ease come from `tests/ease_still.gd` (set `EASE` to its folder); the waystone, vows, knife, hammer and talents' things from `menus_things.py`.
- The burning card is `burn` and `wound` in `shaders/card_lie.gdshader` and `burn` in `card_lie_shadow.gdshader`; both do nothing at 0.
- Event cards, event level-ups, the merchant's strike and upgrade and the Purge need no new art: send them to the same scenes (`SpoilsView.PAGES` and `SpoilsView.again()` send them to paper now; the merchant goes through `ui._pick_removal` and `ui._pick_upgrade`).
- For the finals: the five commissions are borrowed relics (horn, boot, drum, cage, badge) and need things of their own; four more talents need a thing (Hard to Kill, Iron Hide, Steady Nerves, Quick Hands); the painted rulers' boards are the game's own portraits laid in.
- Endless mode's code is on this branch now: see "Endless mode: one release" at the end.

## Second round (Cole, 2026-12-30)
- Setting out is 1a, before the door. The key on its cushion in the middle of the table is the "begin" (`begin()`); press on and endless use it too. The rulers' boards stand at the back edge.
- Knife: a real point, sunk 2 cm. Hammer as it was. The timing of both is good as filmed.
- Ostia: one wafer for each that was won, in stacks (`wafers()`); in the game a few sizes drawn ahead will do.
- Endless: the big middle door of the church (Cole, 2026-12-30, afternoon; it was `standing()`, a door in no wall, before that) and the road on linen: world, waystone, world (`road()`).
- Words go on things the game already writes on: cloth, paper, wood. Slates were tried and dropped (Cole: "we haven't done that before"). Path: the hero's own cloth (`spread()`); waystone: sealed writs (`writ()`).
- Things on a table are laid with `lean` 0: the camp's models that tip back sank their front edge into the wood (the drum, the tinctures).
- Path choice needs two short lines for each of 27 paths: what it is, and each step in at most six words.

## In the game (2026-12-30, night)
| Page | Code | Pictures |
|---|---|---|
| Setting out, press on, starting decks, the endless road's table | `scripts/setting_out.gd` (the place), `setting_out_pages.gd` (words and presses) | `assets/art/ui/setting_out`, by `menus_set.py hall / desk / packs / heap` |
| Path choice | `scripts/path_page.gd`, one line for each path in `data/paths.json` (`line`) | `assets/art/ui/page`, by `menus_things.py <dir> <names> --ship` |
| Level-up, event cards | `scripts/spoils_view.gd` (`_talent_things`, `road`) | the same |
| Hone, strike, cull, make room, wherever they are asked for | `scripts/camp_view.gd` (`spread_out` lays the blanket on any floor) | the same, and `assets/art/ui/fate` for the blow (`card_fate.gd`) |
| Waystone | `scripts/waystone_page.gd` | the same (`vow_0..2`: the vow above, what is given for it below) |
| The great door, its unlocking | `scripts/great_door.gd`, `shaders/door_swirl.gdshader` | `church_great*`, `unlock/`, by `menus_set.py church`, then `rim`, and `great_door.py ship` |

- **Words:** `scripts/written_on.gd` lays them on a thing's face (`net`, `leaf`, `lay`). One sheet and one ink for a screen (`WrittenOn.shared`): two inks over one another write every word twice. `tall` stays near 1: above it, letters are pressed flat and small ones cannot be read.
- **Names stand up.** Cole on the paths' names lying on the ground: "very hard to read". So: boards on feet before the three paths, folded cards on the table (`menus_mock.placecard`). Nothing small is written on a thing that lies flat and far off.
- **A laid table is the bare one plus pieces.** `desk.json` `cut` names them. `settle()` brings each piece's ground to the bare table's light; the door's light is drawn on the bare table and laid over everything.
- **Changing `menus_set.py` alone starts no render:** change a line of `queue.txt` too.
- **Look at it:** `tests/setting_out_shot.gd`, `pages_shot.gd`, `endless_shot.gd`, `great_door_shot.gd` (each says how in its head; `SIZE=2560x1080` for a wide window).
- Still to come: things of their own for the five commissions (borrowed relics now), the homecoming, defeat, new-card sheets, then events.

## Endless mode: one release (Cole, 2026-12-30: "when we push, all of endless goes out at once")
The rules are finished and on this branch, folded in from `endless-mode` as one commit. That branch is done with; work here.

- **Hidden until it is whole.** `Endless.LIVE` in `scripts/endless.gd` is false, so players see nothing of it, even if this branch goes live first. The playtest switch in Settings shows it. Tests set `Endless.rehearse`.
- **Unlock (settled by Cole, 16:06):** when the first world is cleared, its ruler beaten. Not the first finished descent. `Endless.open()` answers it. The unlock scene (key, shackles, door, swirl) plays on the first visit to the church after that; keep a flag of its own in `Run.meta`, as `endless_told` does for the homecoming's line.
- **The door:** it replaces the "Endless descent" button in `run_ui.show_hub()` (search `Endless.open()`). What the button does: `hub_endless = true; show_prepare()`. The tip `endless` in `data/tutorial.json` points at whatever `Tutor.provide("endless", ...)` returns there: give it the door's outline. Not shown in co-op.
- **Setting out:** `EndlessUi.prepare()` writes the left column and returns the writ for `show_prepare()`. `_begin_run()` starts it.
- **The waystone:** `EndlessUi.mark(ui)`. Keep its first line, `Endless.reach_mark()`: it banks everything, and is safe to call again. The three vows are `Endless.d().offer`, each `{vow, again, reward}`; words from `Endless.vow()`, `vow_text()`, `reward_name()`, `reward_text()`. Swear with `Endless.go_on(i)`, go home with `ui.show_end`, what home pays is `Endless.worth_now()`.
- **Pictures of all its pages:** `tests/endless_shot.gd` clicks through them.

**All of it is in (2026-12-30, night); only the switch is left.** `LIVE` stays false until Cole has played it and says yes, so that no other release carries it out by accident. Then: set it to true in a commit of its own, with these lines (the commits before it say `Patch-Note: none`):

    Patch-Note: New mode: the Endless Descent. Walk world after world in shuffled order. At every ruler slain you reach a save point: go home with everything, or swear one of three vows, take the reward beside it and go on.
    Patch-Note: Ostia from an Endless Descent grows with every room and every world cleared, and is paid even if the company falls.
    Patch-Note: It opens when you clear your first world, at the great door in the middle of the church.
