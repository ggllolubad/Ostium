# Animation revamp: where it stands and what comes next (2026-12-31; rooms: Room animation 6, 2027-01-01)

Branch `motion-revamp`. Nothing of it is on `living-ink`; ask Cole before that. Hub item `nmy6ijmyb`. Read first: `docs/MOVEMENT_RULES.md`, then `docs/ANIMATION.md` (effects: "five rules for a new effect").

> **CHANGED 2026-12-31, 03:40, after the second chat was started: NO WARPING.** Cole does not want any drawing bent or stretched ("you can see the textures get stretched"). `BoneRig.BENDS = false` turns off
> the flowing hair and cloth, the loose things and the squeezed fist. Do not turn it on, do not tune it, do not extend it to more figures or to the rooms' drawings. Whole pieces on their own bones may swing.
> The lists in `tools/anim/loose.py` stay as the order to the 3D team. Simulated water, fire and smoke are not drawings and are not touched by this.

**The goal (Cole, 2026-12-31): new and fresh animation for everything in the game, the backgrounds included** ("areas that have a water stream going through them show moving water instead of still water").
The six fighters were only the test of the look. He asked whether that is understood because six took long: work in batches, one film for each batch.

## Start (a chat that knows nothing of the earlier ones)
1. Clone `ggllolubad/Ostium` with push access, branch `motion-revamp`; `bash tools/anim/setup.sh`.
2. Read `docs/ANIMATION_LESSONS.md` (the loop: follow it, add to it), `docs/MOVEMENT_RULES.md`, `docs/ANIMATION.md`, this file.
3. Films: `tools/anim/film/film.sh` (close, fight, elements, walk) and `grid.py`; one job at a time, never beside the gate: the machine runs out of memory. A film of a fight takes about 9 minutes, close-ups 1 to 3, the gate about 15.
4. The gate: `GODOT=godot bash tools/run_tests.sh`. After changing a two-handed figure: `tests/bake_holds.gd`. The heroes are written by `tools/anim/hero_a.py`, no longer by `hero_motions.py`.
5. The Ostium Hub item is `work/nmy6ijmyb` (https://claude.ai/artifact/4Uq5dUjrC88EabMfdYG7bN); a new `entries` document for each batch.
6. **Never push to `living-ink` without asking Cole.** Cole reads on a phone: short, plain, no em dashes, no pleasantries, facts, what is unchecked said openly. A film for each batch.

> **Spell and hit effects** have a handover of their own since 2027-01-01: `docs/EFFECTS_HANDOFF.md` (grades, toolkit, what is next).

## Done, and working for everyone
- Elements and the fifteen Conjunctions: simulated sheets (`tools/fx/gas_sim.py`, `water_sim.py` -> `assets/fx/`), lit by the room, marks on bodies and floor. Wards and gifts made of the element (`Elements.wall`, `SpellFx.gift`).
- Every cast leaves from the hand, thing or mouth it is cast with (`MotionPlayer.cast_from`; the Elementalist: out of the course he holds, `UiUnit._palm`).
- Tempers for all 290 enemies and the heroes, weight, real steps with feet that roll (`gait_foot`), a change of rank is walked (`shift`), blows that land on the body, grips.
- Whole pieces on bones of their own swing by physics ("dyn"). Bending of drawings (`flow`, `loose`, `curl`) is written but OFF, see above.
- The learning loop: `docs/ANIMATION_LESSONS.md`, `tests/anim_check.gd`, `tests/close_film.gd`, `tools/anim/whole.py`. Read it first, follow it, add to it.
- Own new idles and attacks: Bulwark, Duelist, Elementalist, Drowned Thrall, Barnacle Knight, Brine Siren, Clock Sentry.

## The rooms (second chat, 2026-12-31): how they move
All 70 are built from models, so everything is asked of the model. For a room that is drawn again: `room_weather.py`, `room_plate.py`, `room_move.py`, in that order (tools/art; MOVE_KEEP=<folder> keeps the slow part).
| What | Tool | In the game |
|---|---|---|
| Water that lies, runs, falls; drops, rings, boiling, wind, rain on water, light thrown up on walls. 22 rooms, listed in `ROOMS` in the tool | `room_move.py` (`data/rooms/<room>_move.json`, `<room>_move.webp`) | `room_alive.gd`, `shaders/room_move.gdshaderinc` |
| Rain, snow, dust, sparks. 40 rooms. They were painted in from a list; the tool takes them off exactly | `room_weather.py`; `rooms_fast.py` no longer paints them | `room_weather.gd` behind and before the fighters, hidden by what stands nearer |
| Fires. 11 rooms: the painted flames are taken out and what stands behind them drawn in (10 s a room) | `room_plate.py`, `room_fires.json` | `fire_bed.gd`; the camp fire is one too |
| **The sea**, four coast rooms. Rebuilt in the third chat: wave behind wave, each a line of crests of its own; a breaker at the slip and on the beach, and the wash it sends up the shore. The painted sea is covered, not bent | `room_sea.py` (`SEAS` holds every number, explained above it; after changing one only: `room_sea.py settings`, a second). `room_seas.json`, `<room>_sea.webp` the room without it, `<room>_seaz.webp` how far off all else is: must stay lossless | `room_sea.gd` (spray), `room_sea.gdshader` (`wave`, `look`, `wash`) |
| **What hangs**, 212 things (`tests/room_alive_test.gd` counts them): taken off the wall whole, turned about their peg by gravity, wind and the fight's blows (`RoomHang.jolt`, from `Vfx.shake`). A chain is `links` lengths; `kin`: a row that goes together | `room_hang.py` (`HANGS`: a box in the room's space, a peg; `room_hangs.json`). What something else stood before: `room_hang.py alone <room> <names> [id that hid it] [wall]` draws it again by itself. What hangs before the fighters: `room_hang.py near` | `room_hang.gd` (`front`), `room_hang.gdshader`; `CampScene` hangs them still |
| **What glows**: coals, molten rock, the Burning Lung (it breathes), the vents | `HOT` and `hot=` in `room_move.py` | `room_move.gdshaderinc` |
| **Lamps in still water**: the painter's picture of them is taken out by the model, broken light put there | `lamps=[ids]` in `room_move.py` (map b) | `lying()` in `room_move.gdshaderinc` |
| **Clouds**, 20 skies. The painting stays; its light is changed by the difference between the clouds where they were painted and where the wind has carried them. Fast on the coast, slow elsewhere | `room_sky.py` (`CLOUDS`: the noise out of each room's .cpp, `wind`); a minute a room with MOVE_KEEP. It says how much of the painted light and dark its clouds explain | `room_sky.gdshaderinc`, `_clouds` in `room_alive.gd` |
| **The treadwheel** on the foundry roof rocks; its hook swings | `room_wheel.py` (the model draws it for each half degree: WHEEL_A), `room_hang.py` | `wheel_turned` in `room_fx.gdshader`, `_rock_wheel` in `room_alive.gd` |
| **The cloths** over the king's dais: seven, rippling; the model draws them in 16 places (`CLOTH_T`), ink in the valleys, light on the ridges | `room_cloth.py` | `cloth_moved` in `room_fx.gdshader`, `_hang_cloth` in `room_alive.gd`; the camp shows the first |
| **Smoke** over the stakes: painted columns out of the model (`WITH_SMOKE`), three columns drawn anew | `SMOKE` in `room_move.py` | `room_smoke.gd`, `room_smoke.gdshader` |
| **Candles** in both crypts, the chapel, the grotto and the shrine in the shaft, each flame by itself | `room_plate.py --candles` (`--more`: in a room done already) | `candle_flame.gd`, `candle.gdshader` |
| **The breaker's white water**: tens of thousands of handfuls that leave the crest, fall and ride | `along`, `handfuls` in `room_sea.py` | `room_foam.gd`, `room_foam.gdshader`; `foam_on()` in `room_sea.gdshader` lights it |
| **Steam, haze, shafts of light, a thin fall of water, petals**: a veil over what is painted | `room_mist.py` (`MISTS`, `FALLS`) | `room_mist.gd`, `room_mist.gdshader` |
| **Violet burns**: a dull glow and a charge that runs along them | `BURNT` in `room_alive.gd` | `scarred()` in `room_fx.gdshader` |
| **The lighthouse's beam**, before the clouds and with mist going through it | `beam=` in `room_sky.py` | `room_sky.gdshaderinc` |
| **Posts in still water** (the Mere): their mirror is reckoned, not painted | `mirror=`, `stand=` in `room_move.py` | `mirrored()`, `footed()` in `room_move.gdshaderinc` |
| Lead on the foundry roof, toned down once; single pale pieces: `room_tone.py shards` | `room_tone.py` | |
| Rain knows what it strikes (`struck()` in `room_move.py`): none under a roof, splashes on what stands there | | `room_weather.gdshader` |
Order for a room that is drawn again: take it out of `room_hangs.json`, `room_fires.json`, then `room_weather.py`, `room_plate.py`, `room_sea.py` (coast), `room_hang.py`, `room_wheel.py` (roof), `room_sky.py`, `room_move.py`, an import, `tests/room_alive_test.gd`. Last of all `room_mist.py <room>` (veils and petals). After `room_sea.py` on the beach: `room_sea.py mend`, then `room_sea.py spars`; after `room_hang.py` in the chapel: `room_hang.py longer`.
Vulkan works here: `VK_ICD_FILENAMES=/opt/lavapipe/lvp_icd.json film.sh room <name> 1 <rooms> "" "--rendering-driver vulkan"`.
Film: `film.sh room <name> <seconds> <room,room>`. OSTIUM_STILL=1 shows a room as painted. **If the art branch draws a room again, its painted rain and flames come back: run the three tools for it.**

## Toolkit: rooms (Cole, 2026-12-31: nothing lives in only one chat)
A tool that is not in this table does not exist for the next chat: add it the day it proves useful. Everything runs from the repository's root. Used so far: Claude Opus 5.6 for the chat and for the grader (high effort); a new grader for each round.
**Set up:** `bash tools/anim/setup.sh`, then one full import (`godot --headless --import`, up to 50 minutes the first time). Python: numpy, opencv-python-headless, pillow; g++ with OpenMP, ffmpeg, xvfb. Vulkan without a card: lavapipe, `VK_ICD=<its lvp_icd.json>` (here `/opt/lavapipe/lvp_icd.json`).
| Tool | For | Command | What comes out |
|---|---|---|---|
| `tools/anim/rig/rig.sh` | one room's water, sea or sky without the game, under a second a frame | `bash tools/anim/rig/rig.sh room\|sea <room> <from, s> <step, s> <frames>` | `/tmp/ostium_rig/<room>/000.jpg` ... the whole painting; a fight shows x 280 to 1200 |
| `tools/anim/rig/look.py` | a sheet of those pictures, a part enlarged | `python3 tools/anim/rig/look.py /tmp/ostium_rig/<room> x0 y0 x1 y1 <scale> <cols> out.png 0 1 2` | one picture |
| `tools/anim/rig/band.sh` | the ring of a ward by itself | `bash tools/anim/rig/band.sh 0,1,2,3,4 10 out.png 0.02 0.98` | courses down, moments across |
| `tools/anim/film/rooms.sh` | the films a round is graded by | `setsid nohup bash tools/anim/film/rooms.sh <name> "<room,room>" wards card vk vkw > /tmp/rooms.log 2>&1 &` | `/tmp/ostium_films/<name>.mp4`, `_wards`, `_card`, `_vk` |
| `tools/anim/film/film.sh`, `grid.py` | any single film; frames of it side by side | `bash tools/anim/film/film.sh room <name> <s> <rooms>`; `python3 tools/anim/film/grid.py film.mp4 out.png <cols> x0 y0 x1 y1 <scale> <frames>` | film, sheet |
| `tests/card_film.gd` | a played card, close | `OUT=<folder> CARD=<id> godot --path . --rendering-driver opengl3 --fixed-fps 30 --script res://tests/card_film.gd` | every frame |
| `room_weather.py`, `room_plate.py`, `room_sea.py`, `room_hang.py`, `room_wheel.py`, `room_sky.py`, `room_move.py`, `room_tone.py` (tools/art) | what moves in a room, out of its model (table above; each file explains its settings at the top, the settings are in it) | `MOVE_KEEP=<folder> python3 tools/art/<tool> <room>` ; `room_sky.py <room> --look <folder>` ; `room_hang.py tidy <room> <name>` | `assets/art/rooms/<room>_*.webp`, `data/rooms/<room>_move.json`; then an import |
| `tools/anim/rig/rig.sh smoke` | the smoke over the stakes, without the game | `bash tools/anim/rig/rig.sh smoke pyre_stake <from, s> <step, s> <frames>` | as above |
| `tools/art/room_redraw.py` | a small change to a room's model laid into its finished painting; rain, flames and what hangs are left alone | change `room3/<room>.cpp`, do not commit it, `python3 tools/art/room_redraw.py <room> x0 y0 x1 y1 [git ref] [--all x0,y0,x1,y1] [--look <folder>]` | `<room>_far.webp` (coast: `_sea`, `_seaz` too) |
| `tools/art/room_cloth.py` | cloth that ripples: the model draws it in 16 places of its way (Cole, 2027-01-01: allowed) | the cloth hangs by `hanging()` in `stone.h`; its room in `CLOTHS`; `MOVE_KEEP=/tmp/keep python3 tools/art/room_cloth.py throne`, 8 minutes | `<room>_cloth.webp`, `cloth` in `_move.json` |
| `tools/art/room_wheel.py` | the treadwheel in 27 places | `MOVE_KEEP=/tmp/keep python3 tools/art/room_wheel.py foundry_roof`, 15 minutes; delete the kept pictures after a change to the model | `foundry_roof_wheel.webp` |
| `tools/art/room_hang.py` and its words | `add <room>`: things newly written in `HANGS`; `near <room>`: what hangs before the fighters (`NEAR`); `tune <room>`: wind, reach, wire, lamp, a second; `drop <room>`: taken away (`DROP`); `alone`: drawn whole by itself; `rope <room> <name> a b end`: one clean rope; `iron <room> <name>`: ink, light and shade; `dark <room>`: chains before a dark wall; `longer`, `tidy` | `python3 tools/art/room_hang.py add pits_chapel` | `<room>_hang.webp`, `room_hangs.json`, `_move.json`. **Never two at a time:** they all write `room_hangs.json` |
| `tools/art/room_hung.py` | a room with all that hangs, at rest: quickest look at a new thing | `python3 tools/art/room_hung.py <room> out.png x0 y0 x1 y1 [scale] [names]` | one picture |
| `tools/art/room_piece.py` | one hanging thing out of its sheet, large, on grey | `python3 tools/art/room_piece.py foundry_roof hook out.jpg` | one picture |
| `tools/art/room_plate.py --candles` | small flames, each by itself, taken out of the painting and burnt in the game | `python3 tools/art/room_plate.py --candles <room>`, then `room_move.py <room>` | `room_fires.json`, `_far.webp` |
| `tools/anim/film/rooms_all.sh` | many rooms, 90 pictures each at 15 a second | `bash tools/anim/film/rooms_all.sh <name> <room,room,...>` in the background, a minute and a half a room | `<name>_1.mp4` ...; the log says where each room begins |
| `tools/anim/film/moves_map.py` | what moves in a film of a room and what stands still; run it BEFORE the grader does | `python3 tools/anim/film/moves_map.py film.mp4 /tmp/sheet` | a map a room |
| `tools/anim/film/GRADER_ROOMS.md` | what the grader of rooms is given besides `GRADER_BRIEF.md`, word for word | | |
| `tests/room_alive_test.gd` | does everything in all rooms move, and never stick | `godot --headless --path . --script res://tests/room_alive_test.gd` | PASS |
| `tools/run_tests.sh` | the gate, before every push | `GODOT=godot bash tools/run_tests.sh` | 15 minutes; nothing else at the same time |
| `tools/anim/film/strip.sh` | the moments of something short (a ward), 24 frames a piece | `bash tools/anim/film/strip.sh film.mp4 out.png 50:620:930 169:130:440` | one sheet |
| `shaders/room_foam.gdshader`, `scripts/room_foam.gd` | the breaker's white water (slip and beach): some 26000 to 46000 handfuls that leave the crest, fall, strike and ride, drawn into a picture of their own that `foam_on` in `room_sea.gdshader` lights as one body. `along`, `handfuls` in `SEAS` | `bash tools/anim/rig/rig.sh sea coast_boss 21 0.33 12` | as above |
| `tools/art/room_redraw.py` | (see above; it was named here but had never been committed: written again 2027-01-01) what hangs is left out of both drawings; `--dry --look <folder>` first | `python3 tools/art/room_redraw.py pyre_stake 290 90 400 200 --look /tmp/look --dry`, 15 s | `<room>_far.webp` |
| `tools/art/room_near.py` | what stands in the near picture, piece by piece with boxes: where to read off the boxes for `NEAR` | `python3 tools/art/room_near.py out.jpg garden_hedge garden_boss [--box x0,y0,x1,y1]` | one sheet |
| `tools/art/room_hang.py near` | now also `keep` (rows at the root that stay in the picture, so that no slit opens) and `at` (a point of a loose piece: all of it is taken) | `python3 tools/art/room_hang.py near stair` ; after `room_hang.py <room>` for a room that had nothing: `tune <room>` | as above |
| `tools/art/room_mist.py` | steam, smoke in a beam, haze, light through water, a cloud deck: a veil that drifts over the painted one, as much lighter here as darker there. `MISTS` | `python3 tools/art/room_mist.py <room>`, a second; then the rig | `mist` in `_move.json`; `shaders/room_mist.gdshader`, `scripts/room_mist.gd` |
| `tools/anim/film/spots_zoom.py` | places of a film enlarged, a row each | `python3 tools/anim/film/spots_zoom.py film.mp4 out.jpg 560,575:200:410:340:580:2.4 ...` (pictures:x0:y0:x1:y1:times) | one sheet |
| `tools/anim/rig/rig.sh fx` | a fire's look alone, over a picture of a fight | the black fire: `fx_fire` with `hue` 1, `crisp` .9, `tex` `assets/fx/fire_bed.png`, `grid` [12, 8], `frames` 96, `root_v` .965 | as above |
**Reference piece (passed, A-): the clouds over the bog.** `bash tools/anim/rig/rig.sh room mire_bog 1 13 6; python3 tools/anim/rig/look.py /tmp/ostium_rig/mire_bog 280 60 1152 420 0.8 3 /tmp/ref.jpg 0 1 2 3 4 5`, then hold `/tmp/ref.jpg` against `art/process/refs/rooms/mire_bog_sky.jpg`: made twice it was the same to the last point (average difference 0.0; over 1.0 something is wrong; the picture was taken anew on 2027-01-01, 14:40, after the sky's shader had changed). The second A- to hold new work against: fleet_deck (clouds behind ships, and the lantern).
**What the makers' prompts are:** none; the chat makes the rooms itself. **The grader** gets `art/process/GRADER_BRIEF.md` word for word, and `tools/anim/film/GRADER_ROOMS.md`, with the films and a line of frames for each piece. His answers lie in `docs/grades/rooms_*.md`.
**Never commit** the 400 or so `*.import` files a first import writes anew: `git diff --name-only | grep import$ | xargs git update-index --assume-unchanged`; only the new ones beside new pictures in `assets/art/rooms/`.

## Open
1. The Siren's hair is one stiff piece again. She needs locks as separate pieces (cut in the 3D figure, or cut by hand from the drawing with what lies behind them painted in): ask Cole which.
2. What is painted on a bigger part of a figure does not move: it waits for 3D. The Siren's jaw must be able to shut; near hands of pole-arm figures need a closed fist.
3. Rooms: see "NEXT for the rooms".
4. Not measured: frame rate on a graphics card (the sea is the heaviest shader, up to 15 waves asked at a point, five times where a crest crosses it; if it is slow, ask fewer there first), a real Mac, a real Windows machine.

## NEXT for the rooms (Room animation 6 handed over to Room animation 7, 2027-01-01)
**The fight shows only the middle of a room:** a point x, y of the painting stands at 1.74 x - 488, 1.704 y - 40 of the 1600 x 1000 screen, so x 280 to 1200.
Every fight room has now been graded against A-, each round by someone new. Every fault has its place, its pictures and its cure in `docs/grades/`: **`rooms_r10_*`** (the eight mended rooms), **`rooms_r11_*`** (16 rooms by cause), **`rooms_r12_*`** (38 rooms never graded before), **`rooms_r13_*`** (what was mended after r10 and r11, the newest). A later round counts over an earlier one. Six rooms have only their grade of round 8 and were not touched since: mire_bog B+ (its sky passed), pits_vent B+, baths_cistern, baths_furnace, foundry_boss and garden_heart B (`rooms_r8_*`).
**At A- (leave alone).** Whole rooms: garden_hedge, baths_boss (r11); barrow_hall, mire_hut, pyre_crypt, rime_breach, rime_hall, silence_tundra, spire_orrery (r12). Single things (r10): the chain and sky of coast_boss, the sky of coast_cliffs, sky, treadwheel and hook of foundry_roof, sky, beam and bell of coast_light, hangings and candles of pits_chapel, sky of mire_boss, cloths of throne, smoke of pyre_stake; from before: the clouds of mire_bog, clouds and lantern of fleet_deck.
**Round 13 passed none of 22 mended pieces** (9 at B+, 13 at B), though what round 10 and 11 had named was mended: it named other faults, and was harder (six single things: sea at the slip B, at the cliffs B, water and hangings of mire_boss B+, black fires and sky of pyre_stake B+). So: before a grader, list ALL that stands still or is cut in a room with `moves_map.py` and mend the whole room at once.
Not touched since round 11, B+: ossuary, hive_boss.
**What round 13 wants, by cause** (places in the file): things that hang or grow frozen beside others that swing (nave, garden_walk, garden_grove, pits_shaft's scale, crypt_stair's lantern, hive_spires' webs); violet burns that lie as flat patches (hive_comb, hive_road: thin them, or leave only the thread); a hanging thing's cut shown in mid-stone (stair, hive_brood's root, the outline left beside the great post of mire_boss); foam and falling water with no movement inside (coast_boss "cotton wool", coast_cliffs "popcorn", baths_pool's spring, coast_cove's sea); the washing of brine_grotto swings as stiff boards (let the model draw it in many places, as the throne's cloths).
**Foam, for the next method:** the handfuls move rightly (r10 to r13 name no wrong movement) but are lit as one soft body. Try: smaller and more of them, each with a dark side and holes that open, the sheet torn into threads where it falls; look at it against a photograph-like anchor before a grader does.
### Order of work
1. **The seven causes at the head of `rooms_r12_*`**, by cause and not by room: each is a tool that is there already.
   | Cause | Rooms | Tool |
   |---|---|---|
   | Hanging things and cloth painted still beside things that move | barrow_boss, barrow_mound, belfry (a chain cut in half), fleet_boss, fleet_ice, nave, rime_boss, rime_crevasse, sky_throne; the two near weeds of ossuary stand in the fore picture with stone behind them | `room_hang.py`, `HANGS` and `add`; sails as `room_cloth.py` does the throne's (the model draws them in many places of their way) |
   | Smoke, ash, steam, cloud that stand | rime_boss, rime_crevasse, rime_glacier, sky_gate, sky_ruins | `room_sky.py` where the sky is painted from noise, else a veil, `room_mist.py` |
   | Violet lightning frozen | sky_boss, sky_choir, sky_ruins, sky_throne, silence_rift | add the room to `BURNT` in `room_alive.gd`; film it: what else is violet there must not glow (`scar_not`) |
   | Great eyes that never stir | sky_boss, sky_gate, sky_throne, silence_shrine | new: iris and pupil one piece that shifts, whole |
   | Floating stones nailed to the air | sky_boss, sky_gate, sky_ruins, sky_throne | new: each stone cut out whole as `room_hang.py` does, rising and sinking |
   | Painted tongues of fire under moving ones; a black fire over nothing | pits_boss, barrow_tomb (lamp), foundry_floor, pyre_boss, pyre_nave | `room_plate.py`; for small flames in a room done already `--more --candles` |
   | Drops as sticks, almond candles | belfry, nave, crypt_stair, crypt_vault | mended after that film was begun; seen again in r13 |
2. The pieces below A- in `rooms_r13_*`.
3. The six rooms of round 8 named above: the see-through fall in baths_cistern, the heart that does not live in garden_heart, brown scraps of flame in baths_furnace, red-brown blots over the anvil in foundry_boss, square patches in the pool of pits_vent, the near sedge in mire_bog.
4. The single ones in `rooms_r12_*`: rain on the sides of the block in foundry_mould, the cord of spire_boss, the plate left on the wall in spire_stair, the mask of silence_camp, water in fleet_hold, curls in spire_dome.
**To ask Cole:** the northern lights of spire_top stand still on purpose (the stopped aurora of the Stilled Spire); the grader took it for a fault. Until he says otherwise they stay.
Seen on Vulkan (lavapipe) this time, no shader error and the same picture by eye: coast_boss, mire_boss, garden_walk, hive_road, pyre_stake, brine_grotto, baths_pool; all 77 shaders compile there (`VK_ICD_FILENAMES=/opt/lavapipe/lvp_icd.json xvfb-run -a godot --path . --rendering-driver vulkan --script tests/shaders_check.gd`). The whole gate passes (2027-01-01, 18:15). **Not measured: frame rate on a graphics card** (26000 to 46000 handfuls of foam in the two coast rooms are new).
Still, and why:
| What | Why, and the way in |
|---|---|
| The mirror in the water of the wheel, the cloths, the clouds | the painter's mirror stands still under the ripples |
| The skies of the Silence (silence_*) | the world is meant to be still; of them only the violet edges of silence_rift were named a fault |
| The aurora on the spire | on purpose, see above |

## The figures: rulers and the other enemies (chats "Enemy animation 4" to "6"; 6 handed over to "Enemy animation 7", 2027-01-01)
Hub: work item "Animations and VFX: full revamp" (`nmy6ijmyb`). Heroes, the Abbey's people, spell and hit effects, and the rooms are other chats' now.

**Every one of the 290 enemies has a blow of its own for every move it names.** They are written by `tools/anim/revamp_*.py`, a function a figure: rulers in `revamp_rulers.py`, the others by temper (`common`, `flying`, `steady`, `stately`, `rooted`, `drifting`, `frail`, `skittering`, `slithering`).

**The bar** (2026-12-31, 23:26): A- for everything, effects too, by `art/process/GRADING.md` section 0; and section 0a, "A- for now", where only the 3D figure can cure it, after two ways round were tried.
Grades, fault by fault, with second and the one change: `docs/grades/figures_rulers.json`, `figures_rulers_shared_causes.json`, `figures_foes.json`.

| What | By the new bar |
|---|---|
| Other enemies (245) | figure: **108 pass** (one, the Frozen Saint, "A- for now"), 137 do not. Those with `graded` have full lists (19 still open); the older ones name only the worst fault |
| Rulers (45) | 23 looked at: figure A- for the Crucible (no fault left), effects A- for none. All the others are at B- to B+. All 23 have full lists from a strict eye (`figures_rulers.json`; 18 were graded by this chat, see `graded`). 22 were never graded |

**Done by Enemy animation 6**
- Eleven foes to A-, each taken round after round until it passed (crypt_rats, bath_mistress, automaton_tender, lead_dog, familiar, charred_destrier, rime_shade, patroness, speculum_bearer, tub_hurrier, fen_hag): every foe begun was finished.
- Ten rulers mended from their full lists and filmed: crucible, bell_below, last_hour, drowned_king, leviathan_ice, anvil_titan, riven_jarl, sleeper_under_the_hold, iron_bull, the_broadside. The Crucible and the Bell Below twice: figure B to A-, and B to B+ with two faults.
- New words and effects (all in `docs/ANIMATION.md`, last table): `strands`, `lands`, `lift` for one leg, tether to a `heap`, `clang`, `breaker`, `deluge`, `fissure`, `jet`, a pour that `stands`.
- Lessons 180 to 189.

**What I would do otherwise.** A ruler has 15 to 25 faults on its list, and mending ten of them once each moved none to A-. The foes and the Crucible passed because they went back to the grader again and again with everything named mended. So: **two rulers at a time, until they pass, then the next two.**
Of each ruler's list a third is the shared hit (fire balls one picture for all, second splash, blood at belt height, Drown!, Thermal Shock): that is the effects chat's (Hub `effects-a-minus`). No ruler's effects can reach A- before it is done; the figure can.

**Next, in this order**
1. bell_below (two faults in the figure: the hand that holds nothing in Reaching Dead wants two ways round, then "A- for now"; his head at the edge in The Clapper Wakes was mended after the grade) and last_hour (B+, five faults; mend first: Midnight ends with everything standing still).
2. The effects of crucible and bell_below, all in code of this chat: the flood as a tongue with a round front (`molten_fx.gd`, `fx_molten.gdshader`), the thrown metal as a lump that tears, arcs that begin behind the parchment, water ring at the bell's foot, water from under the rim. The sound front was made again after the last grade (dust only, no strokes).
3. The other mended rulers, two at a time: anvil_titan and riven_jarl, drowned_king and leviathan_ice, sleeper_under_the_hold and iron_bull, the_broadside (open: Reload's rammer should go along the bore) and stilled_college.
   What to mend first in each: anvil_titan the far forearm apart from its upper arm (Plasma Furnace); riven_jarl the axe that whirls round his hand (Temper the Edge); drowned_king the man who stands before the throne before he is in the hand; leviathan_ice jaws that never shut (Swallow Whole) and the ice bank lifted like a tray (Breach); sleeper_under_the_hold the falling arm across her own face; iron_bull no weight in Ram and Iron Weight; the_broadside the bow rope off the mast (Swivel Gun), flashes away from the barrels.
   Then great_refractor, mother_of_brine, great_copper, best_families; owner, powder_mill, saint_unending, confessor (full lists since this chat; the longest: in most moves the outline at the hit is the waiting one); storm_catcher, simmering_matron, firstbreaker, burning_lung.
4. Foes with full lists still open (19): beekeeper, fen_lurker, root_horror, starless_eye, fissure_worm, blight_snails, timberman, jotun_thane, powder_ogre, rime_colossus, galvanic_beetle, mounted_overseer, talos_sentinel, sin_eater, sea_lice, gravedigger, rot_witch, warden, stilt_fowler. Then the older lists.
   Largest causes: the hit looks like the waiting pose, or two moves end alike; something over the face in a wind-up or hold; cut ends, holes and stray marks in the drawing; planted things that leave or pierce the ground.
5. First films and grades of the 22 rulers (they have `calm()` already), in these pairs: barrow_king,rat_king; cold_star,hearth_grandmother; the_shrouds,dead_cart; unspoken_bear,thunder_whale; last_prize,wind_seller; hive_queen,procession; cicada_under_the_road,shattered_god; wheel_of_thrones,fourfold_beast; mire_mother,stilt_hall; old_heron,antlered_mother; lady_of_the_bower,green_lion. 11 to 14 minutes a pair.
6. What waits for the drawing gets two ways round, then "A- for now" from a grader, then a line on the Hub item `waits-for-3d` (`for_now.needs` has the words). None was given in this chat.
7. Never looked at for any ruler: waiting, being struck, dying, and in its own room.

**How a round goes (what worked).** All its moves looked at with `desk/clips.py` and its whole ledger mended; a close film; its worst moments looked at with `desk/at.py`; grade; again. Three to four rounds a foe, about ten minutes each, four to seven foes side by side. When a key does not do what it says: `desk/stages.py` before the second try.
Graders are kept for the whole chat and get only this for a new round: "Next round, the same brief, the same words; grade each whole piece again, every move. Film ..., column 0 ..., 1 .... Ledger in the same form: ..., with every fault. Keep the cost down: about two sheets a foe (three a ruler). Answer with one line a foe and nothing else." Never what was mended.

**Checks last run:** (2027-01-01, 17:20) the whole gate passes (exit 0); the reference piece is the same. Not compared on Vulkan: the new effects (clang, breaker, deluge, fissure, jet), which were filmed on OpenGL only. Not seen: a real Mac or Windows machine, 21:9.
void can do some bending and warping (Cole, 2027-01-01)

### Toolkit (figures)
Set up a fresh machine: `bash tools/anim/setup.sh` (up to an hour, the first import; let it finish). Model of the chat, its makers and its graders: claude-opus-5-6; the graders at high effort. All output goes to `$DESK` (default `/tmp/ostium_desk`), never into the repository.

| Tool | For what | Command | Comes out |
|---|---|---|---|
| `desk/info.py` | its moves, bones, settings | `python3 tools/anim/desk/info.py fuse_imp` | text |
| `desk/grid.py` | places to key by | `python3 tools/anim/desk/grid.py fuse_imp salamander` | `$DESK/p/g.png` |
| `whole.py`, `loose.py` | the figure large with its grid; what hangs loose | `python3 tools/anim/whole.py out.png iron_bull` | a picture |
| `desk/mv.py` | read a figure's code, or some of its moves | `python3 tools/anim/desk/mv.py fuse_imp:throw,boom` | text |
| `desk/edit.py` | change moves by exact text; says "!!" where it finds nothing | a script with `from edit import *` ... `save()` | the generators |
| `desk/gen.sh` | write sets again, hands on hafts, blow check | `bash tools/anim/desk/gen.sh fuse_imp iron_bull` | `data/motions/foe_*.json`, findings |
| `desk/clips.py` | chosen clips of several foes on one sheet, a row each, any part of a clip | `N=8 H=170 python3 tools/anim/desk/clips.py bath_mistress:scrub:.45-.9 crypt_rats:nip` | `$DESK/p/c.png` |
| `desk/show.py` | quickest look: stills of every clip | `python3 tools/anim/desk/show.py 8 fuse_imp` | `$DESK/p/h.png` |
| `desk/trace.py` | what the game's player really does with a bone | `python3 tools/anim/desk/trace.py fen_lurker ambush 10 tail_1 body` | text |
| `desk/stages.py` | which step of the game's player turns or moves a bone away from its key | `python3 tools/anim/desk/stages.py familiar stamp_ leg_fn_1 0.56` | text, a line a step |
| `desk/low.py` | how far the lowest point of some bones is over or under the floor | `python3 tools/anim/desk/low.py tub_hurrier drag 6 foot_n,foot_f` | text |
| `desk/v.sh` | one clip large, any part of the picture | `COLS=4 bash tools/anim/desk/v.sh bell_below clapper 16 300,100,700,700 0.5 z` | `$DESK/p/z.png` |
| `desk/ledger.py` | the grader's ledger laid over the one in the repository; how many pass | `python3 tools/anim/desk/ledger.py figures_foes.json $DESK/grade/foes_f1.json "Enemy animation 7"` (causes shared by several go into `figures_rulers_shared_causes.json` by themselves) | `docs/grades/` |
| `cut_pieces.py` | pieces cut out of a drawing, longer chains, holes closed, a shadow for each. Changes nothing the second time | `python3 tools/anim/cut_pieces.py`, then an import | `assets/art/rigs_li/` |
| `strand.py`, `court_piece.py` | the middle line of a drawn rope for `strands`; one of the King's court as two pieces in his hand | by the generators; `python3 tools/anim/court_piece.py` | |
| `apart.py` | moves too like the waiting pose or each other (limit 21) | `python3 tools/anim/apart.py iron_bull` | text |
| `desk/close.sh` | close film of every own move, up to five foes | `bash tools/anim/desk/close.sh g_1 antlion ice_eel` | `$DESK/films/g_1.mp4` |
| `film/film.sh foes` | the game: every move with effects | `OUT=$DESK/films SMALL=1 PLAIN=1 OSTIUM_FLAT=1 bash tools/anim/film/film.sh foes r_x iron_bull,owner nave` (a part of a move's name as last word films that one) | film and log |
| `desk/queue.sh` | many films, one after another | lines into `$DESK/queue_game.txt` / `queue_close.txt`, then `bash tools/anim/desk/queue.sh game` in the background (two hours at most, then start it again) | films, `queue_*.log` |
| `desk/at.py` | moments of a close film on one sheet | `python3 tools/anim/desk/at.py g_1:0:2.3,2.7` | `$DESK/p/at.png` |
| `film/moves.py`, `film/grid.py` | rows of pictures per move; real pixels | see `desk/GRADER_LOOK.md` | pictures |
| `soft.py`, `short_way.py`, `feet_up.py` | used by the generators: no joint jumps; a hand turns the short way; legs of one piece keep their foot down | by themselves | |
| graders | `art/process/GRADER_BRIEF.md` plus `tools/anim/desk/GRADER_LOOK.md` | three agents, kept (two for foes, one for rulers; opus, effort high) | ledgers, copied to `docs/grades/` |

**Reference piece.** `bash tools/anim/desk/gen.sh fuse_imp weigher_of_souls` must leave `git diff --stat data/motions/foe_fuse_imp.json data/motions/foe_weigher_of_souls.json` empty, and `python3 tools/anim/desk/show.py 8 fuse_imp weigher_of_souls` must give the same picture as `docs/grades/reference_fuse_imp_weigher_of_souls.png` (`cmp`). Both passed the strict grade. Close films are judged by eye: `bash tools/anim/desk/close.sh ref fuse_imp weigher_of_souls`.

First import on a fresh machine: about 50 minutes for 30,000 files, and it begins again if it is stopped. Let it run (no time limit) before anything else; afterwards an import takes 15 seconds.

## Decided
- **Lightning is one colour everywhere** (Cole, 2026-12-31): white-hot with a blue-violet edge, as on the card art. Done on the icon, the Static badge, the Neurotoxin icon, the aim signs, the word on cards (`Data.ELEMENT_COLOR.lightning`),
  the bead in the hand pictures, the Vessel's cup and mark, and the light on the Elementalist. Never yellow again: in effects use `Vfx.EL.lightning`, on parchment `Data.ELEMENT_COLOR.lightning`. The Elementalist's inked middle
  finger and arm band are still ochre; his 3D version sets those.

## The heroes and the Abbey's people
Their own file since 2027-01-01: `docs/ANIMATION_HEROES.md` (toolkit, reference piece, grades, what comes next). What is said of them above is older.

## How to look and check
- Films: `tests/elements_film.gd`, `tests/revamp_film.gd`, `tests/walk_film.gd`. About half a second a frame here, so film only what changed, and never run a film and the tests together (memory).
- Count: `tests/motion_touch.gd -- out.json`. Gate: `tools/run_tests.sh`. After changing a two-handed figure: `tests/bake_holds.gd`.
- Someone other than the maker grades. A- for everything, effects and rooms too (`art/process/GRADING.md`, section 0).

## Known and left
- The Siren's fog does not reach the party before their stress shows. An anchor or a blade may cut a little into the floor on its way (allowed by Cole). Real frame rate on a graphics card, and a real Mac and Windows machine, are not measured.
