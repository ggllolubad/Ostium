# Animation revamp: where it stands and what comes next (2026-12-31, third chat)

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
| **The sea**, four coast rooms: real waves worked out in the room's space, a breaker at the slip and at the wreckers' beach. The painted sea is covered, not bent | `room_sea.py` (`SEAS`, `room_seas.json`, `<room>_sea.webp` the room without it, `<room>_seaz.webp` how far off all else is: must stay lossless) | `room_sea.gd`, `room_sea.gdshader` |
| **What hangs**, 97 things in 20 rooms: taken off the wall whole, turned about their peg by gravity, wind and the fight's blows (`RoomHang.jolt`, from `Vfx.shake`). A chain is `links` lengths | `room_hang.py` (`HANGS`: a box in the room's space, a peg; `room_hangs.json`) | `room_hang.gd`, `room_hang.gdshader`; `CampScene` hangs them still |
| **What glows**: coals, molten rock, the Burning Lung (it breathes), the vents | `HOT` and `hot=` in `room_move.py` | `room_move.gdshaderinc` |
| Rain knows what it strikes (`struck()` in `room_move.py`): none under a roof, splashes on what stands there | | `room_weather.gdshader` |
Order for a room that is drawn again: take it out of `room_hangs.json`, `room_fires.json`, then `room_weather.py`, `room_plate.py`, `room_sea.py` (coast), `room_hang.py`, `room_move.py`, an import, `tests/room_alive_test.gd`.
Vulkan works here: `VK_ICD_FILENAMES=/opt/lavapipe/lvp_icd.json film.sh room <name> 1 <rooms> "" "--rendering-driver vulkan"`.
Film: `film.sh room <name> <seconds> <room,room>`. OSTIUM_STILL=1 shows a room as painted. **If the art branch draws a room again, its painted rain and flames come back: run the three tools for it.**

## Open
1. The Siren's hair is one stiff piece again. She needs locks as separate pieces (cut in the 3D figure, or cut by hand from the drawing with what lies behind them painted in): ask Cole which.
2. What is painted on a bigger part of a figure does not move: it waits for 3D. The Siren's jaw must be able to shut; near hands of pole-arm figures need a closed fist.
3. Rooms, still: aurora in spire_top, clouds, reeds, throne banners (painted into the wall's own cloth), the wheel in the foundry (a treadwheel, it would have to turn).
4. Not measured: frame rate on a graphics card (the sea is the heaviest shader, up to 38 steps a point; if it is slow, shorten the march in `room_sea.gdshader` first), a real Mac, a real Windows machine.

## NEXT for the rooms (grades from someone other than the maker, after three rounds, 2026-12-31; the bar is B+)
Passed at B+: chains, lanterns, bells, washing, chandelier, grotto pool, foundry rain shaft, foundry hearths, furnace, camp fire, the gift in fire, frost, lightning.
| What | Grade | What the grader still saw | Way in (not tried) |
|---|---|---|---|
| Sea at the lighthouse | C- | no movement he could find behind the railing | it is dark and the rain is before it: larger, slower crests with a pale top, or light from the lamp sweeping over them |
| Sea in the cove | C+ | a ruler-straight seam between open sea and the cove's own water | one surface for both: let the shader's sea come in to the shore and drop the painted mirror there |
| Sea at the slip, at the cliffs | B-, B- | crest a hard white block; left shoulder combed like a net; foam over the feet of the piles | spray that breaks the outline; foam laid by metres along the wave, not by x |
| Glowing cone in pits_vent | C+ | one blown-out yellow mass | the painting itself is that bright: dark crust has to be painted in the room (art chat) |
| Mere, foundry roof | B- | the lantern's mirror a rigid grid; pale square blocks | mirrors are in the painting: take them out with the model (`-DSKIP_ID` of the lanterns' glass) and let the shader mirror the light |
| Rain on the foundry roof | B- | long strokes cross the beam and bellows | those fall before the shed, not in it: fewer near ones there |
| Fall in the cistern | B | the arch behind the lip is dry flat grey | a dark channel with a glint of water running to the lip |
| Masks, coast rain, played card | B | timid; a few strokes against the wind; two frames of grey glass | |
| Mended after the last grade, not graded again | | pot (it was cut in two), cages (scraps, a slit), violet fire (now black with a violet edge, as the painter had it), vent flame, water and venom bands | grade them first |
The figures are another chat's: see below.

## The figures (chat of 2026-12-31, from 09:00): done, and what comes next

| Batch | What | State |
|---|---|---|
| 1 | Clock Sentry's Tock; all the Abbey's people (`tools/anim/abbey_motions.py`), in their rooms and walking in the yard | Tock **A-**. In the rooms: Aldric, Godric, Lucan, the hosteller, Fenn at his table A-; Hild, Wenna, Ide, Fenn with the quill B+. Yard folk close: pilgrim, beggar, crone, kneeler A-, novice, porter, sweeper B+; walking B+; turning round novice and porter B+, pilgrim B. Smaller dip and the pilgrim's staff lifted after that, not graded |
| 2 | Hexweaver, Oracle, Alchemist, Vessel, Pursuivant, Billman: own idle, small acts, stances, new blows (`tools/anim/revamp_more.py`; `hero_motions.py` lays it over by itself) | Waiting / blows: Billman B+ / **A-**, Hexweaver B+ / B+, Oracle B+ / B, Pursuivant B+ / B, Alchemist B / B, Vessel B / B-. New effects: threads of light B+, sand B+, crossbow bolt B+ |
| 3 | Every enemy: an idle, small acts and a breath of its own (`tools/anim/foe_waits.py`), and a stance that shows the blow it means to strike (`ready_for`) | Five graded of 284, all seen on sheets. Waiting B, crab B-. Readiness: Abbess and Draugr **A-**, crab B, wolf B-, harpy C+ |

**Below the bar and why.** Two rounds are done, so a third with other numbers is not the way (rule of the house). What is left is mostly in the drawing: the Vessel's sleeve hangs as its own panel and shows a dark stump with the arms wide; the Oracle's pale
lining is one stiff board; the Pursuivant's head cannot come down to the stock (hat, hood and collar are one piece); beasts and birds have one body piece, so they cannot crouch or stretch (wolf, harpy). These wait for the 3D figures; they belong in the Project's list `loose-things-for-3d.md`.

**Open, and mendable now:**
- Hexweaver: the wound shows at the first prick's time, three frames before the pin lands (heroC 346 to 353); the doll covers her face while she confers.
- Alchemist: a new flask is in his hand before the thrown one has landed; blasting powder has no burst; in `heave` the arm still goes behind him; no idle act that is only his.
- Oracle: the sweep still crosses her other hand; in the turn the glass covers her eyes.
- Pursuivant: whoever the bolt hits recoils five frames after it sticks. The bolt first shows below the bow.
- Threads of light and the Alchemist's head: raise the bow of the way a little (`light_threads.gd` `_point`).
- Grave-digger, the wounded man and the Abbot at his rail have sets now (`abbey_digger`, `abbey_wounded`, `abbey_abbot`), seen on a sheet only; no screen shows them yet.
- Vessel: after the last film his far hand was set level in every blow (what he carries must not spill) and his fall got the sleeve rule; seen on a sheet, not in a film.
- Billman: `ground`, the butt now meets the floor on my sheet, not graded; his idle in the second rank not seen in a fight.
- Harpy and wolf: a stance that changes the outline (`READY` in `foe_waits.py`).
- Sweeper never seen in a yard film; the porter turning at the guesthouse end neither.

**Next, in this order**
1. The list above.
2. **The enemies' own blows.** They still use the blow of their grip (one-handed, polearm, caster ...). Rulers first, each move its own; then by temper: lumbering, swift, shambling, the rest. Pattern: `revamp_foes.py` (`thrall`, `clock_sentry`). For each: whole.py, a brief of five lines, blows, `anim_check.gd`, bake_holds if two-handed.
3. **Ten pole arms still swung with one hand** (check HAND): Warden, Road-Warden, Rodwarden, Hollow Wanderer, Skywreck Knight, Stopped Pilgrim, Puppet Host, Fen Hag and Ash Pardoner (their other hand holds something), Frozen Whaler (throws: leave him). Way in, not tried: `"grips": [{"prop", "side", "at", "slide": true, "in": ["strike", "heavy", "sweep"]}]`;
   places on the haft their arm can reach, in rig px: Warden n [168, 300], Rodwarden f [113, 440], Road-Warden f [122, 610], Hollow Wanderer f [72, 235], Skywreck Knight f [170, 350], Stopped Pilgrim f [113, 270], Puppet Host f [80, 250].
4. A joint that still turns too fast, 20 clips (check JUMP), chiefly crabs' and the Familiar's legs as they step back; a weapon against its own arm, 6 (check ARM).
5. The 27 path figures were seen only through their heroes' new idles, not one by one.
6. Final elbow and grip polish waits for each figure's 3D version on `art-3d`. Skip the Thorn Knight. Do not rename joints, or tie a motion to layer names or picture sizes.

First import on a fresh machine: about 50 minutes for 30,000 files, and it begins again if it is stopped. Let it run (no time limit) before anything else; afterwards an import takes 15 seconds.

## Decided
- **Lightning is one colour everywhere** (Cole, 2026-12-31): white-hot with a blue-violet edge, as on the card art. Done on the icon, the Static badge, the Neurotoxin icon, the aim signs, the word on cards (`Data.ELEMENT_COLOR.lightning`),
  the bead in the hand pictures, the Vessel's cup and mark, and the light on the Elementalist. Never yellow again: in effects use `Vfx.EL.lightning`, on parchment `Data.ELEMENT_COLOR.lightning`. The Elementalist's inked middle
  finger and arm band are still ochre; his 3D version sets those.

## How to look and check
- Films: `tests/elements_film.gd`, `tests/revamp_film.gd`, `tests/walk_film.gd`. About half a second a frame here, so film only what changed, and never run a film and the tests together (memory).
- Count: `tests/motion_touch.gd -- out.json`. Gate: `tools/run_tests.sh`. After changing a two-handed figure: `tests/bake_holds.gd`.
- Someone other than the maker grades: figures A-, everything else B+.

## Known and left
- The Siren's fog does not reach the party before their stress shows. An anchor or a blade may cut a little into the floor on its way (allowed by Cole). Real frame rate on a graphics card, and a real Mac and Windows machine, are not measured.
