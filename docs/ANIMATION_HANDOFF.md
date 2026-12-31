# Animation revamp: where it stands and what comes next (2026-12-31)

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
Film: `film.sh room <name> <seconds> <room,room>`. OSTIUM_STILL=1 shows a room as painted. **If the art branch draws a room again, its painted rain and flames come back: run the three tools for it.**

## Open
1. **The sea** (coast_boss, coast_cliffs, coast_cove, coast_light) stands still. It may not be bent. Way in: `sea()` in room3/coast.h already takes a place; give it a time and either draw a loop of the sea alone with the room's own pen, or work the same waves out in a shader.
2. **Things that hang** (Cole: "whole pieces may swing"): `room_plate.py` can leave out any material (-DSKIP_ID), so the same way gives a clean wall and the thing alone as a picture of its own, turned whole about its peg: the washing in the grotto, the lanterns
   of the Mere, bells, chains, the wheel, throne banners. Next batch.
3. Rime rooms: molten rock and the lung in pits_boss should glow and creep; aurora in spire_top; clouds; reeds.
4. The Elementalist's fire ward to a friend reads as an attack (see the lessons). The played card leaves a dark rectangle as it fades (seen in films on this machine).
5. The Siren's hair is one stiff piece again. She needs locks as separate pieces (cut in the 3D figure, or cut by hand from the drawing with what lies behind them painted in): ask Cole which.
6. What is painted on a bigger part of a figure does not move: it waits for 3D. The Siren's jaw must be able to shut; near hands of pole-arm figures need a closed fist.
7. Below the B+ bar still (second grade): still water C+ (tuned after, not graded), rain B (no crown seen where it strikes the foundry floor; it crosses the sheltered bellows on the roof), fires B (the sulphur vent's inked cone stands still under its flame), camp fire B (three jets keep their places, a level haze behind them), the top of the cistern's fall is cut straight.
8. Not checked: Vulkan (this machine had no driver; lavapipe has to be installed first), a real Mac or Windows machine, frame rate on a graphics card. The new shaders are plain canvas shaders and a MultiMesh.

## NEXT: raise the grades and mend what is still wrong (Cole, 2026-12-31: "improve the quality of some of these effects [...] because of the somewhat low grades", "also apply fixes to the things that you identified as still wrong")
All of this before the Abbey people. Every line needs B+ from someone other than the maker (figures A-). What is written as a way in is a guess, not tried, unless it says so.
| What | Grade | What the grader saw | Way in |
|---|---|---|---|
| Still water: Mere, grotto, roof | C+, tuned after, not graded | pool looked almost frozen beside moving light on the rock; Mere barely readable as water that moves | film it first as it is now. `lying()` in `room_move.gdshaderinc`: strength of the strokes for still water, `gust`, mirrored lanterns broken by the ripples (worked out, never by bending the picture) |
| Gift to a friend | C+ | fire strikes his back, slides down, bursts at his foot; smoke over the giver's head | `SpellFx.gift` plays `Elements.fireball` for fire, then the ward effect puts fire on the floor. Let it arrive slowly and close round him; look at all six courses |
| Rain | B | foundry curtain ends without a visible splash; rain crosses the sheltered bellows on the roof | kind 2 in `room_weather.gdshader` was made larger after that grade; a drop under a roof needs to know it: ask the room's model for what lies above |
| Fires in rooms | B | sulphur vent: the inked, glowing cone stands still under its flame, whose lower edge hangs beside it; left foundry hearth a soft smear against inked brick; the Pyre's purple reads as haze | glow that creeps over the cone's rock; crisper flames (the sheets are 128 px a frame: a denser simulation from `gas_sim.py`); light from the fire flickering on what is near |
| Camp fire | B | a level orange haze behind the flames; three jets keep their places; blurred against inked logs | the level edge may be the floor slab behind, lit by the glow: switch layers off to find out. Let tongues die and spring up elsewhere on the bed |
| Fall in the cistern | B+ | its top is a ruler-straight cut under the arch | bend the water over the lip in light and foam |
| Clock Sentry's Tock | B+ (bar A-) | spike lies across the target's waist after the blow; grey trail veils the face; blood comes out away from the blade | `LOWEST` in `revamp_foes.py`, `BlowFx.land`, the trail's strength |
| The sea, 4 coast rooms | none | it stands still | waves of its own: see Open 1 |
| Hanging things: lanterns, bells, washing, banners, chains, wheel | none | they hang still | whole pieces, turned about their peg: see Open 2 |
| Fading card | none | leaves a dark rectangle as it fades | not looked into; may be this machine only |
| Vulkan | not checked | no driver on this machine (`VK_KHR_surface not found`) | `apt-get install mesa-vulkan-drivers`; every new shader must be looked at there |
The full tests ran before the last tuning of still water and rain splashes: run them again.

## To do, in this order
0. The table above: a film to Cole.
1. **Abbey people**: they do not move at all. An idle of their trade for each, by temper.
2. **Other heroes, then enemies**, in groups by temper, rulers and heroes with the most of their own. For each: whole.py, loose.py (as a list for 3D only), a brief, its own idle, its blows, anim_check. Final elbow and grip polish waits for each figure's 3D version on
   `art-3d`. Skip the Thorn Knight for now. Do not rename joints, or tie a motion to layer names or picture sizes. `anim_check.gd -- everyone` on 2026-12-31: mostly still 113, jaw that does not move 46, a joint that snaps 42, long weapon in one hand 10, weapon against its own arm 6.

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
