# The end of a fight on the floor of its room, the rulers' things, the camp (state 2026-12-23, change of chat)
Short names: **floor** = the ground of a fight room seen from above after the fight. All paths are in this repo; branch `sharp-4k`. Pictures: `handover/pics/eof_*`. Sources of mockups and helper scripts: `handover/end_of_fight_and_camp_src/`.

## What Cole decided (his words where quoted)
- Fights: idea A, the floor. Camps: idea B, the blanket by the fire. What is not given to a hero goes into the pack. One hero at a time. No fallen foe, only a little blood. The most important thing in the middle or lower middle, less important outward, Press on at the bottom right. No parchment under the heroes, glass ampoules for health and stress. Cards look like physical cards. Coins go into the purse.
- 21:59: "do resting poses for all at the fire please. rest at once on press. healing one by one. yes give all rooms their floor and all rulers their 3d item"
- Everything is graded by someone who did not make it before it counts as done. 3D figures are held off: "for now let's keep the revised 2d models".
- Cole on camps in general: a stone does not make sense at every campsite; "change it to like a pack or something". (Also wished for: somewhere to look at the rulers' things later, a trophy hall. The `rx_` things are the pieces for it. Not started here.)

## 1. The view: `scripts/spoils_view.gd` (state 2026-12-24)
- `spoils_view.gd` (scene and steps), `spoils_fall.gd` (camera down, 0.8 s), `spoils_thing.gd`, `card_lie.gd`, `shaders/card_lie*.gdshader`, `foot_fade.gdshader`; hooks in `run_ui.gd` (`var spoils`, `_fight`, `after_fight`, `show_reward`). The reviewer: **the screen itself B+, passes** (`/home/claude/team/review/floors.md`, 24 Dec).
- **`scripts/spoils_hall.gd`** (SpoilsHall, a SpoilsView): the crypt and the Gauntlet: three cards for each hero, one after another, no purse, no loot. main.gd `_spoils_steps` opens it when the room's floor is on; else the old sheets.
- Switches: setting `spoils_floor` false or `--old-spoils` gives the old sheets. **`SEEN` at the top of spoils_view.gd lists the floors that are live**; the others show only with `--all-floors`. A room gets into `SEEN` only when the reviewer has passed it.
- Small words lie on a soft dark breath (`_gloom`), which is a child of `marks`: under cards and things, never on them; it goes with the page it was made for (`_page()`).
- Coins: `_gather` uses `UiFeel.send` with `froms` and `each`. Keep that call.
- Tests: `tests/spoils_test.gd` (in tools/run_tests.sh). Pictures: `tests/spoils_shot.gd -- <dir> [--all-floors] <room>[:plain|loot|elite|talent|four|ruler|crypt[:party[:ruler key]]]`, `SHOT_FEW=1` only _a and _c. On GitHub: `cmd fl_shot SHOT_FEW=1 bash art/process/render/look.sh script tests/spoils_shot.gd --all-floors nave:plain ...`, home in art/process/shots/script/.
- Changed code can be tested on GitHub before it is shipped: put the diff into the `cmd` line (`echo <base64 of xz of the diff> | base64 -d | xz -d | patch -p1 && ...`).

## 2. The 70 floors, drawn anew on 2026-12-24: files in `assets/art/spoils/<room>/` (floor.webp, light.png, floor.json)
Settings, one line a room: `art/party/scenes/floors/rooms.json`; scene `floor.h`; drawing `tools/art/spoils_floors.py`.
- How they differ from the first ones: every room its own cracks, stains and chips (`SEED` from its name); no more worm pattern where light grazes the ground (tool marks gone, `GLOSS` .45, finer shadow steps); flags flat with chipped edges (`NEAR` in spoils_floors.py changes the rooms' own headers for this camera only; the fight rooms are not touched); blood that is thin at the rim, runs dry when dragged, stops at holes; boot prints in snow.
- Words in rooms.json: at (x, z), top 425 (a ruler's floor reaches higher), blood 0..4, turn, size, wet (blood thinned), sink, soaks, close (grain), pits, chips, slivers, lamp (an extra lamp over the ruler's thing, any room may have it), **expo** (the whole room's light, 1 = as in the fight), **gloss** (how much of the room's shine is left), **bump** (0 for iron and ice), **tread** (boot prints, metres deep), **crack** (0: no hair cracks, for snow, wood, iron, moss), **clothid** (a carpet), **leaves, grass, roots, heaps** (molehills), **pebs** (wet stones), **pond, silt_** (loam trodden over the ground), **flags_** (field stones), **husks** (a grub's case with threads), **puddle** (water in the joints), **mould**, **bones**, **barn** (barnacles), **sat**, cut, add (after an `add`, a ruler's room needs `lamp` said), room. Small things strewn about live in `ITM` (floor.h), a grid of 10 cm: new kinds go into `fl_item`, `fl_strew`, `fl_itemsurf`.
- One room again: ship first, then `render 'cmd fl_x OMP_NUM_THREADS=4 python3 tools/art/spoils_floors.py <room> [<room>]'`, 3 to 8 minutes a room, then `fetch.py fl_x`. Rough at home: `--draft --rays .22 --out <dir>` (1 to 4 minutes). Does it compile: `--spots <room>`.

## 3. A thing of every ruler
- List of all 45 with reasons, ids `rx_<ruler key>`: `handover/end_of_fight_rulers_things.md`. All 45 are models in `tools/art/items3d/rulers*.py`, all passed, all drawn on 2026-12-24 at 11:00 and live. The Drowned King's crown is one of them now (front setting empty: the Tooth sat there); his own floor with the crown drawn into it is gone.
- **Code: done.** `SpoilsView.thing_of(n)`: when the fight's boss has a picture `assets/art/spoils/things/rx_<key>.webp` and a line in things.json, it is laid at `THING` (806,170), the ruler's layout is used, and at the end the view rises 185 px and nears 1.4 times with it. Without a picture: the ordinary layout. So a thing goes live by shipping its two pictures and things.json (and its room being in `SEEN`).
- A model that changes must be drawn again: `python3 tools/art/spoils_things.py rx_<key>` (1 minute on GitHub, `JOBS=4` for many), ship `rx_<key>.webp`, `rx_<key>_s.webp`, `things.json`.
- All loot was drawn again from the present models on 2026-12-24.

## 4. The camp: MOCKUPS ONLY, nothing in the game
- Pictures `eof_camp_1..6`: arrival field camp, arrival waypoint, tending one hero, arms and runes, honing, the way back. Table of every part with prices: `end_of_fight_and_camp_src/notes_spoils_long.md` ("The camp: every part").
- Plan: new `scripts/camp_view.gd` beside spoils_view.gd, behind its own setting (old screens stay: `show_field_camp`, `show_waypoint` in run_ui.gd). The company sits at the fire; things on the blanket are pressed: bedroll = rest AT ONCE, kettle = talk AT ONCE, whetstone = hone, tool roll = mend the kit; waypoint: linen, salts, splint, anvil, sickle, merchant's table. View leans in 0.6 s, "Back to the fire" leans out 0.5 s. Healing: one hero at a time, the picked one near, prices written. Use the same Run calls as the old screens so co-op, save and telemetry stay.
- Exists: clean backgrounds (`src/backgrounds/`: N_nave field camp, N_crypt_vault waypoint, O_crypt_vault leaned in; 1600x1000, made by `mk.py` + `scene.h`), the mockup composer (`camp.gd`, `camp_bg.py`, c1..c6.json; paths inside point to the old machine), models of bedroll and anvil (`camp_things.py`, not yet in items3d). Missing: final backgrounds at 4K, the fire that moves, all code, tests.
- Resting figures: `handover/resting_poses.md`. Agreed places (feet or seat on the ground, stage px): left 530,528 and 262,548 facing right; right 1080,540 and 1335,548 mirrored; fire's middle 800,545; blanket from y 600 down. Rig `assets/art/rigs_li/rest_<id>`, motions `rest_<id>`; a missing one falls back to the standing figure.

## State of the rooms
- **68 of 70 floors are live, all graded B+ by the reviewer** (09:37 to 12:50 on 2026-12-24, notes in `/home/claude/team/review/floors.md` of that day). The other two, `hive_road` and `rime_breach`, are drawn, but no encounter in data/encounters.json uses those rooms, so nobody has seen them with cards on: look before adding them to `SEEN` if a fight ever goes there.
- All 45 rulers' things lie on their floors, seen in the game, passed.
- The crypt and the Gauntlet use the floor too. Seen in Vulkan (2560 x 1080) and OpenGL (1920 x 1200, 1280 x 960).
- Small things the reviewer would still touch: rims of prints saw-toothed in small steps (snow); tufts of grass all one star; the hive's loam looks like brains from near: smaller crumbs between; field stones of garden_grove lie like torn paper: thickness at the lit side; drops of blood run through joints; rust in the foundry soft at every edge; the Bell Below's shard hangs a little above its shadow (model).

## Traps
- Headless tests do not see a wrong picture: read the shot's log for ERROR and look. New floors must be imported by Godot before `ResourceLoader.exists` finds them.
- Always render on GitHub what is on the branch: ship scripts first. A room that is redrawn needs its floor drawn again.
- Names in floor.h start with `fl_`: rooms use the same plain words. Settings are defined after the room's code on purpose. The pen's strokes in the half-dark (look `hatch`) read as printed lines on snow: off wherever `tread` is set. Ground that lies in ground without a line between: `ground` (ids). The lit air is switched off there (slow, and washes out blood).
- A white card is never tinted below half brightness, or its text sinks. Label heights are fixed for one-line captions.
- Both renderers, Windows and macOS. Co-op: Press on waits for the other player's cards; two-player test: `scratch_tools/coop_floor_test.gd.txt`.

## Never checked
- Gamepad by hand, a real player's machine, macOS, the two-player floor test after the changes of 2026-12-24 (the view's co-op code itself was not changed).
