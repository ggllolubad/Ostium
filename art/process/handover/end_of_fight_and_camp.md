# The end of a fight on the floor of its room, the rulers' things, the camp (state 2026-12-23, change of chat)
Short names: **floor** = the ground of a fight room seen from above after the fight. All paths are in this repo; branch `sharp-4k`. Pictures: `handover/pics/eof_*`. Sources of mockups and helper scripts: `handover/end_of_fight_and_camp_src/`.

## What Cole decided (his words where quoted)
- Fights: idea A, the floor. Camps: idea B, the blanket by the fire. What is not given to a hero goes into the pack. One hero at a time. No fallen foe, only a little blood. The most important thing in the middle or lower middle, less important outward, Press on at the bottom right. No parchment under the heroes, glass ampoules for health and stress. Cards look like physical cards. Coins go into the purse.
- 21:59: "do resting poses for all at the fire please. rest at once on press. healing one by one. yes give all rooms their floor and all rulers their 3d item"
- Everything is graded by someone who did not make it before it counts as done. 3D figures are held off: "for now let's keep the revised 2d models".
- Cole on camps in general: a stone does not make sense at every campsite; "change it to like a pack or something". (Also wished for: somewhere to look at the rulers' things later, a trophy hall. The `rx_` things are the pieces for it. Not started here.)

## 1. The pilot: BUILT, shipped, coordinator says good; NOT yet graded independently
- `scripts/spoils_view.gd` (the scene, its steps), `spoils_fall.gd` (camera down, 0.8 s), `spoils_thing.gd`, `card_lie.gd`, `shaders/card_lie*.gdshader`, `foot_fade.gdshader`; hooks in `scripts/run_ui.gd` (`var spoils`, `_fight`, `after_fight`, `show_reward`).
- Switches: setting `spoils_floor` false or `--old-spoils` gives the old sheets. **`SEEN` at the top of spoils_view.gd lists the floors that are live**; all other drawn floors wait and show only with `--all-floors`. To release a room: look at it with cards on it, add its name to `SEEN`.
- Coins: `_gather` uses `UiFeel.send` with `froms` and `each`. Keep that call.
- Tests: `tests/spoils_test.gd` (45, in tools/run_tests.sh). Pictures: `tests/spoils_shot.gd -- <dir> <room>:<plain|loot|elite|talent|four|ruler>` (`SHOT_FEW=1`: only _a and _c). Film: `tests/spoils_film.gd`; job `spoils_film3` was ordered on GitHub at 23:15: `python3 art/process/render/fetch.py spoils_film3` (into art/process/shots/film/spoils3).

## 2. The 70 floors: ALL DRAWN once, files in `assets/art/spoils/<room>/` (floor.webp, light.png, floor.json)
Settings, one line a room: `art/party/scenes/floors/rooms.json`; scene `floor.h`; drawing `tools/art/spoils_floors.py`. Seen as bare pictures by the maker (eof_floors_1..3, eof_floors_rulers_1..2; those sheets are cropped a little too near). The live ones were seen in the game with cards on them, by the maker (eof_in_game_1, _2); no independent grade yet. Small faults seen there: on the brightest floors (coast_cliffs, stair) the two lines at the upper left are weak; the red wound line is weak on the red floor of baths_pool. crypt_stair and crypt_vault belong to the crypt, which does not use this view yet, so they cannot be shot this way.
- **Live:** (17) belfry, barrow_mound, brine_grotto, throne__drowned_king, nave, stair, ossuary, barrow_hall, barrow_tomb, baths_furnace, baths_pool, coast_cliffs, coast_cove, fleet_deck, fleet_hold, foundry_floor, foundry_mould
- **Good as a bare picture, to be looked at with cards, then released:** (31) barrow_boss, coast_boss, crypt_stair, crypt_vault, fleet_boss, fleet_ice, foundry_boss, garden_grove, garden_hedge, garden_walk, hive_boss, hive_brood, hive_road, mire_boss, mire_hut, pits_chapel, pits_shaft, pits_vent, pyre_boss, pyre_crypt, pyre_stake, rime_glacier, sky_boss, sky_gate, sky_ruins, sky_throne, spire_boss, spire_dome, spire_orrery, spire_stair, throne
- **To be mended and drawn again:**
  - foundry_roof: no floor there, two pipes over a hole. Needs another spot (grating or gutter plate) or a `cut`/`add`. mire_drown: loose reeds over black water, things would float: other spot, or a mat laid by `add`.
  - silence_boss (the picture in the repo is the bad, blown-out one): settings already mended in rooms.json (blood on ice, finer frost), draft in eof_draft_silence_and_garden_ruler.jpg: order it again; the snow is still too white, see next line.
  - Snow too white and full of small grey dashes: rime_crevasse, silence_camp, silence_tundra, spire_top, a little silence_rift. The dashes are the snow's own small pattern, seen too near: weaken it for the floor camera (snowSurf in room3), take the light down; barrow_mound shows how snow should look.
  - Too dark: rime_hall, garden_heart, sky_choir, rime_boss, garden_boss. The last two have `lamp` 7 and 8 in rooms.json now, not drawn again. `lamp` works only together with `top` (rulers' rooms); let the others use it too.
  - Flat shapes with hard edges: rime_breach (dark blobs), silence_shrine (one big grey blob), hive_comb (flat hexagons, green slick), mire_bog (shards), pits_boss (discs). Pick another spot or cut them.
  - Glare: baths_cistern, coast_light (`wet` down). hive_spires: a purple scribble of lightning lies on the floor: `cut` it. pyre_nave: red petals that read as blood or wax, look close.
  - baths_boss: two patterns of joints cross each other; look close.
- One room again: ship first, then `render 'cmd fl_x OMP_NUM_THREADS=4 python3 tools/art/spoils_floors.py <room> [<room>]'`, 3 to 8 minutes, then `fetch.py fl_x`. Rough at home: `--draft --rays .22 --out <dir>` (1.5 to 4 minutes). Best flat dry places of every room: `end_of_fight_and_camp_src/scratch_tools/spots.log` (three a room) or `--spots <room>`.
- rooms.json words: at (x, z), top 425 (a ruler's floor reaches higher), blood 0..4, turn, size, wet, sink, soaks, close (grain), pits, chips, slivers, lamp, cut, add (`add` switches the extra lamp off), thing, room.

## 3. A thing of every ruler
- List of all 45 with reasons, ids `rx_<ruler key>`: `handover/end_of_fight_rulers_things.md`. The Drowned King's crown is done, drawn into his own floor `throne__drowned_king` (`crown_drowned_king.h`).
- The others are modelled by the maker of the 3D things in `tools/art/items3d/rulers.py`; there when this was written: 12: rx_bell_below, rx_best_families, rx_burning_lung, rx_firstbreaker, rx_great_copper, rx_mire_mother, rx_mother_of_brine, rx_old_heron, rx_riven_jarl, rx_simmering_matron, rx_sleeper_under_the_hold, rx_stilt_hall. See `handover/things_3d_notes`.
- To build here: add a size for `rx_*` (about .5 m) to the table `WIDE` in `tools/art/spoils_things.py`, draw (`python3 tools/art/spoils_things.py rx_...`), then in spoils_view.gd lay `rx_<key>` as a SpoilsThing at `THING` (806,170) when the fight's boss has one, and use the ruler layout (`ruler` = floor.json "ruler", today only true for the crown) for it. The view already rises 185 px and nears 1.4 times at the end, so the thing must be whole in view and the brightest thing there.
- Still to be done: no code for this exists yet. Until then a ruler's room, once released, would show the ordinary layout.

## 4. The camp: MOCKUPS ONLY, nothing in the game
- Pictures `eof_camp_1..6`: arrival field camp, arrival waypoint, tending one hero, arms and runes, honing, the way back. Table of every part with prices: `end_of_fight_and_camp_src/notes_spoils_long.md` ("The camp: every part").
- Plan: new `scripts/camp_view.gd` beside spoils_view.gd, behind its own setting (old screens stay: `show_field_camp`, `show_waypoint` in run_ui.gd). The company sits at the fire; things on the blanket are pressed: bedroll = rest AT ONCE, kettle = talk AT ONCE, whetstone = hone, tool roll = mend the kit; waypoint: linen, salts, splint, anvil, sickle, merchant's table. View leans in 0.6 s, "Back to the fire" leans out 0.5 s. Healing: one hero at a time, the picked one near, prices written. Use the same Run calls as the old screens so co-op, save and telemetry stay.
- Exists: clean backgrounds (`src/backgrounds/`: N_nave field camp, N_crypt_vault waypoint, O_crypt_vault leaned in; 1600x1000, made by `mk.py` + `scene.h`), the mockup composer (`camp.gd`, `camp_bg.py`, c1..c6.json; paths inside point to the old machine), models of bedroll and anvil (`camp_things.py`, not yet in items3d). Missing: final backgrounds at 4K, the fire that moves, all code, tests.
- Resting figures: `handover/resting_poses.md`. Agreed places (feet or seat on the ground, stage px): left 530,528 and 262,548 facing right; right 1080,540 and 1335,548 mirrored; fire's middle 800,545; blanket from y 600 down. Rig `assets/art/rigs_li/rest_<id>`, motions `rest_<id>`; a missing one falls back to the standing figure.

## Next steps, in this order
1. `python3 art/process/render/fetch.py spoils_film3`; pilot pictures and film to the independent reviewer.
2. Shoot the "good" rooms with `--all-floors`, look at each at real size (does the text read, do light and material fit), add to `SEEN`, ship. Then a review.
3. Mend the list in 2, draw again, the same check.
4. Rulers' things as they come. 5. The camp. 6. The crypt and the Gauntlet still have the old sheets (own copy in main.gd).

## Traps
- Headless tests do not see a wrong picture: read the shot's log for ERROR and look. New floors must be imported by Godot before `ResourceLoader.exists` finds them.
- Always render on GitHub what is on the branch: ship scripts first. A room that is redrawn needs its floor drawn again.
- Names in floor.h start with `fl_`: rooms use the same plain words. Settings are defined after the room's code on purpose. The lit air is switched off there (slow, and washes out blood).
- A white card is never tinted below half brightness, or its text sinks. Label heights are fixed for one-line captions.
- Both renderers, Windows and macOS. Co-op: Press on waits for the other player's cards; two-player test: `scratch_tools/coop_floor_test.gd.txt`.

## Open faults and what was never checked
- Gamepad by hand, a real player's machine, independent grade of anything here. Some loot is still flat until its new model is in (see things_3d_notes); draw again with `spoils_things.py` afterwards.
