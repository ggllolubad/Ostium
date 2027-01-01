# Animation revamp: where it stands and what comes next (2026-12-31; rooms: third chat, evening)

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
4. The gate: `GODOT=godot bash tools/run_tests.sh`. After changing a two-handed figure: `tests/bake_holds.gd`. After running `hero_motions.py`: `git checkout data/motions/hero_pursuivant.json` (it holds hand work the generator would undo).
5. The Ostium Hub item is `work/nmy6ijmyb` (https://claude.ai/artifact/4Uq5dUjrC88EabMfdYG7bN); a new `entries` document for each batch.
6. **Never push to `living-ink` without asking Cole.** Cole reads on a phone: short, plain, no em dashes, no pleasantries, facts, what is unchecked said openly. A film for each batch.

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
| **What hangs**, 101 things in 21 rooms: taken off the wall whole, turned about their peg by gravity, wind and the fight's blows (`RoomHang.jolt`, from `Vfx.shake`). A chain is `links` lengths; `kin`: a row that goes together | `room_hang.py` (`HANGS`: a box in the room's space, a peg; `room_hangs.json`). What something else stood before: `room_hang.py alone <room> <names> [id that hid it] [wall]` draws it again by itself. What hangs before the fighters: `room_hang.py near` | `room_hang.gd` (`front`), `room_hang.gdshader`; `CampScene` hangs them still |
| **What glows**: coals, molten rock, the Burning Lung (it breathes), the vents | `HOT` and `hot=` in `room_move.py` | `room_move.gdshaderinc` |
| **Lamps in still water**: the painter's picture of them is taken out by the model, broken light put there | `lamps=[ids]` in `room_move.py` (map b) | `lying()` in `room_move.gdshaderinc` |
| Lead on the foundry roof, toned down once | `room_tone.py` | |
| Rain knows what it strikes (`struck()` in `room_move.py`): none under a roof, splashes on what stands there | | `room_weather.gdshader` |
Order for a room that is drawn again: take it out of `room_hangs.json`, `room_fires.json`, then `room_weather.py`, `room_plate.py`, `room_sea.py` (coast), `room_hang.py`, `room_move.py`, an import, `tests/room_alive_test.gd`.
Vulkan works here: `VK_ICD_FILENAMES=/opt/lavapipe/lvp_icd.json film.sh room <name> 1 <rooms> "" "--rendering-driver vulkan"`.
Film: `film.sh room <name> <seconds> <room,room>`. OSTIUM_STILL=1 shows a room as painted. **If the art branch draws a room again, its painted rain and flames come back: run the three tools for it.**

## Open
1. The Siren's hair is one stiff piece again. She needs locks as separate pieces (cut in the 3D figure, or cut by hand from the drawing with what lies behind them painted in): ask Cole which.
2. What is painted on a bigger part of a figure does not move: it waits for 3D. The Siren's jaw must be able to shut; near hands of pole-arm figures need a closed fist.
3. Rooms: see "NEXT for the rooms".
4. Not measured: frame rate on a graphics card (the sea is the heaviest shader, up to 15 waves asked at a point, five times where a crest crosses it; if it is slow, ask fewer there first), a real Mac, a real Windows machine.

## NEXT for the rooms (after the third chat, 2026-12-31; grades from someone other than the maker, the bar was B+ then; **since 2026-12-31 it is A-**, so all of these are open again)
At B+ now: the beach, the slip (open sea, breaker and wash), the cove, the Mere and its lamps, the foundry roof (water, rain), the cistern fall and stream, vent cone, flame and sparks, black fire, cages, chandelier, pot, masks, fish, censer, the wards in water and venom.
**The fight shows only the middle of a room:** a point x, y of the painting stands at 1.74 x - 488, 1.704 y - 40 of the 1600 x 1000 screen, so x 280 to 1200. The sea at the lighthouse lies outside that; it moves, but nobody sees it in a fight.
| What | Grade | What the grader still saw | Way in |
|---|---|---|---|
| Surf on the beach | B+, just | short pale level dashes on the wave's face, in one place, where stumps stand hidden in it; a broken rib near 870, 510 of the screen is a scatter of specks | the line of foam round what stands in the water (`foot` in `look()`) asked also through a wave; the rib is so in the picture of distances |
| Roof | B+ | one pale shard at the right of the Bulwark's health bar | `room_tone.py` leaves pieces narrower than a hand |
| Wards | B+ | an empty frame between the handful and the first piece of the ring | start `embrace` two frames before `gift` ends |
| Chapel | B+ | the leftmost chain begins partway up the rock | its vault is there in the model; the chain has to go on up |
| Coast | | the rain falls to the left, the Siren's hair streams right | the figures' chat |
Still on purpose: **the aurora on the spire** (in the lore it is the stopped aurora of the Stilled Spire). Still, and not begun: clouds, reeds (would have to bend), the throne's banners (painted into the wall's cloth), the treadwheel on the foundry roof (it would have to turn).
Not looked at: the played card that is grey glass for two frames (from the second chat's list).
**Quick looks without the game:** `bash tools/anim/rig/rig.sh sea|room <room> <from> <step> <frames>` draws a frame in under a second, also while the first import is still going.
The figures are another chat's: see below.

## The figures: rulers and the other enemies (chat "Enemy animation 4", 2026-12-31 to 2027-01-01)
Hub: work item "Animations and VFX: full revamp" (`nmy6ijmyb`). Heroes, the Abbey's people, spell and hit effects, and the rooms are other chats' now.

**Every one of the 290 enemies has a blow of its own for every move it names.** They are written by `tools/anim/revamp_*.py`, a function a figure: rulers in `revamp_rulers.py`, the others by temper (`common`, `flying`, `steady`, `stately`, `rooted`, `drifting`, `frail`, `skittering`, `slithering`).

**The bar changed on 2026-12-31 at 23:26:** A- for everything, effects too, by `art/process/GRADING.md` section 0; and section 0a, "A- for now", where only the 3D figure can cure it, after two ways round were tried.
Grades, fault by fault, with second and the one change: `docs/grades/figures_rulers.json`, `figures_rulers_shared_causes.json`, `figures_foes.json`.

| What | By the new bar |
|---|---|
| Rulers (45) | 23 looked at: figure A- for 6 (Bell Below, Mother of Brine, Sleeper, Anvil Titan, Crucible, Simmering Matron), effects A- for none. 22 never graded: their films stand in the queue below |
| Other enemies (245) | figure: **76 pass, 169 do not** (137 need keys, 32 a mended drawing or 3D). Every fault with second and the one change: `figures_foes.json`, field `left`; 49 have `for_now` (what is missing in the drawing, the likeliest way round, whether it catches the eye). None has been granted "A- for now" yet |

**Mended after those grades, not looked at again by a grader:** the shared causes in `scripts/motion_cues.gd` and `main.gd` (breath and smoke that widen on their way instead of a ball before the face; fire and bolts that go over those they are not meant for, and from one to the next;
chains behind the front heroes; broken stone and glowing metal instead of pebbles; one front of fire along the floor; ice in clumps, and behind the one it strikes; no dark puff on itself); the Stilled College's mace, the Refractor's astronomer, the Last Hour's hammer, the Ice Leviathan,
the Broadside, the Firstbreaker's three pulls, the Lung's tongue, the Bull's weight; ten foes that had been given up as "waits for 3D" (Fen Lurker, Familiar, Tub-Hurrier, Root Horror, Rime Shade, Charred Destrier, Starless Eye, Fissure Worm, Blight Snails, Lantern Gnats).

**Next, in this order**
1. Grade those again. Then the rulers' own lists in `figures_rulers.json`, those with the fewest faults first, five at a time.
2. First films and grades of the 22 rulers: the_shrouds, barrow_king, rat_king, dead_cart, cold_star, unspoken_bear, hearth_grandmother, thunder_whale, last_prize, wind_seller, hive_queen, procession, cicada_under_the_road, shattered_god, wheel_of_thrones, fourfold_beast, mire_mother, stilt_hall, old_heron, antlered_mother, lady_of_the_bower, green_lion.
3. The fails in `figures_foes.json`. What lies behind them, largest first: the hit looks like the waiting pose, or two moves end alike (about 65: one new end pose each, seldom a new clip); something over the face in a wind-up or hold (about 25: wind up outside the head, hold at the chest);
   cut ends, holes and stray marks in the drawing (49); planted things that leave or pierce the ground (about 20); a raised sleeve that stays up while the forearm comes out of the chest (deck_hand, ships_surgeon).
   Cheapest first: five stray marks to erase (lead_dog, silence_stag: done, import and look again; bloated, crypt_rats, beekeeper), then one-bone mends (kraken_arm, tide_crab, frozen_saint, guild_warden, gravedigger, sea_lice, bath_mistress).
   What waits for the drawing gets two ways round, then "A- for now" from a grader, then a line on the Hub item `waits-for-3d` (`for_now.needs` has the words). None is on that list by grade yet.
   Ten of them were worked round after the grader's films (named above): film and grade those first.
4. The shared causes that lie in the hit itself (S1 yellow balls and beads, S6 water as a slab, S10 a second burst at the feet, S11 the void that bends what is behind it) belong to the effects chat (Hub `effects-a-minus`): see that they are done before rulers are closed.
5. Never looked at for any ruler: waiting, being struck, dying, and in its own room.

**Checks last run (2027-01-01, 01:00):** the gate passes but for two that were mended and passed alone afterwards: `shaders_check` tripped over its own wording, `room_alive_test` ran before the new room pictures were imported (after a merge with new pictures: `godot --headless --path . --import` first). The Bull's Bellow looks the same on Vulkan and OpenGL; the other new
effects (chain behind the row, bolt from one to the next, hurled stone and coals, floor fire, ice clumps) were not compared on Vulkan. `anim_check.gd -- everyone` on 2026-12-31: a joint that jumps in some clip 29, a weapon against its own arm 6, one hand on a long weapon 7.
**Waiting for Cole:** the void effect bends the picture behind it, heroes and Bulwark's door too. Does his ruling "no drawing is ever bent" cover that? (Asked in the Hub, effects item as well.)

### Toolkit (figures)
Set up a fresh machine: `bash tools/anim/setup.sh` (up to an hour, the first import; let it finish). Model of the chat, its makers and its graders: claude-opus-5-6; the effort was not shown to the chat. All output goes to `$DESK` (default `/tmp/ostium_desk`), never into the repository.

| Tool | For what | Command | Comes out |
|---|---|---|---|
| `desk/info.py` | its moves, bones, settings | `python3 tools/anim/desk/info.py fuse_imp` | text |
| `desk/grid.py` | places to key by | `python3 tools/anim/desk/grid.py fuse_imp salamander` | `$DESK/p/g.png` |
| `whole.py`, `loose.py` | the figure large with its grid; what hangs loose | `python3 tools/anim/whole.py out.png iron_bull` | a picture |
| `desk/mv.py` | read a figure's code, or some of its moves | `python3 tools/anim/desk/mv.py fuse_imp:throw,boom` | text |
| `desk/edit.py` | change moves by exact text; says "!!" where it finds nothing | a script with `from edit import *` ... `save()` | the generators |
| `desk/gen.sh` | write sets again, hands on hafts, blow check | `bash tools/anim/desk/gen.sh fuse_imp iron_bull` | `data/motions/foe_*.json`, findings |
| `desk/show.py` | quickest look: stills of every clip | `python3 tools/anim/desk/show.py 8 fuse_imp` | `$DESK/p/h.png` |
| `desk/trace.py` | what the game's player really does with a bone | `python3 tools/anim/desk/trace.py fen_lurker ambush 10 tail_1 body` | text |
| `apart.py` | moves too like the waiting pose or each other (limit 21) | `python3 tools/anim/apart.py iron_bull` | text |
| `desk/close.sh` | close film of every own move, up to five foes | `bash tools/anim/desk/close.sh g_1 antlion ice_eel` | `$DESK/films/g_1.mp4` |
| `film/film.sh foes` | the game: every move with effects | `OUT=$DESK/films SMALL=1 PLAIN=1 OSTIUM_FLAT=1 bash tools/anim/film/film.sh foes r_x iron_bull,owner nave` (a part of a move's name as last word films that one) | film and log |
| `desk/queue.sh` | many films, one after another | lines into `$DESK/queue_game.txt` / `queue_close.txt`, then `bash tools/anim/desk/queue.sh game` in the background (two hours at most, then start it again) | films, `queue_*.log` |
| `desk/at.py` | moments of a close film on one sheet | `python3 tools/anim/desk/at.py g_1:0:2.3,2.7` | `$DESK/p/at.png` |
| `film/moves.py`, `film/grid.py` | rows of pictures per move; real pixels | see `desk/GRADER_LOOK.md` | pictures |
| `soft.py`, `short_way.py`, `feet_up.py` | used by the generators: no joint jumps; a hand turns the short way; legs of one piece keep their foot down | by themselves | |
| graders | `art/process/GRADER_BRIEF.md` plus `tools/anim/desk/GRADER_LOOK.md` | two agents, kept | ledgers, copied to `docs/grades/` |

**Reference piece.** `bash tools/anim/desk/gen.sh fuse_imp weigher_of_souls` must leave `git diff --stat data/motions/foe_fuse_imp.json data/motions/foe_weigher_of_souls.json` empty, and `python3 tools/anim/desk/show.py 8 fuse_imp weigher_of_souls` must give the same picture as `docs/grades/reference_fuse_imp_weigher_of_souls.png` (`cmp`). Both passed the strict grade. Close films are judged by eye: `bash tools/anim/desk/close.sh ref fuse_imp weigher_of_souls`.

First import on a fresh machine: about 50 minutes for 30,000 files, and it begins again if it is stopped. Let it run (no time limit) before anything else; afterwards an import takes 15 seconds.

## Decided
- **Lightning is one colour everywhere** (Cole, 2026-12-31): white-hot with a blue-violet edge, as on the card art. Done on the icon, the Static badge, the Neurotoxin icon, the aim signs, the word on cards (`Data.ELEMENT_COLOR.lightning`),
  the bead in the hand pictures, the Vessel's cup and mark, and the light on the Elementalist. Never yellow again: in effects use `Vfx.EL.lightning`, on parchment `Data.ELEMENT_COLOR.lightning`. The Elementalist's inked middle
  finger and arm band are still ochre; his 3D version sets those.

## How to look and check
- Films: `tests/elements_film.gd`, `tests/revamp_film.gd`, `tests/walk_film.gd`. About half a second a frame here, so film only what changed, and never run a film and the tests together (memory).
- Count: `tests/motion_touch.gd -- out.json`. Gate: `tools/run_tests.sh`. After changing a two-handed figure: `tests/bake_holds.gd`.
- Someone other than the maker grades. A- for everything, effects and rooms too (`art/process/GRADING.md`, section 0).

## Known and left
- The Siren's fog does not reach the party before their stress shows. An anchor or a blade may cut a little into the floor on its way (allowed by Cole). Real frame rate on a graphics card, and a real Mac and Windows machine, are not measured.
