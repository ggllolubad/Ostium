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

## Open on those seven (grader, 2026-12-31): mend these before or with the next batch
1. Elementalist's gift to a friend passes through his own head (release while the hand is behind him).
2. Sentry's Tock: the axe blade should bite, not the spike; one step closer.
3. Bulwark's front foot shows past his door in a step.
4. The Siren's hair is one stiff piece again. She needs locks as separate pieces (cut in the 3D figure, or cut by hand from the drawing with what lies behind them painted in): ask Cole which.
5. The Thrall, the Knight, the Bulwark, the Duelist and the Elementalist have painted-on things that do not move: they wait for 3D.
6. For the 3D team: the Siren's jaw must be able to shut; one lock of her hair stands up like an aerial; near hands of pole-arm figures need a closed fist; loose things as pieces of their own if they can.

## To do, in this order (the first three do not wait on the 3D figures)
0. **Bring `motion-revamp` up to `living-ink`** (merge living-ink INTO this branch, never the other way): all 70 fight rooms were drawn again there, the Tips book and more. Run the gate after it.
1. **Rooms.** All in `data/rooms/*_stage.json`. List what in each could move: water (streams, pools, drips, sea), fire and lamps, smoke, cloth, chains, snow, leaves, small life. Paint a mask of the moving thing from the room's own
   model, and move it with the sheets and shaders above. Water first: baths, mire, coast, grotto, fleet, fen. A mockup film of one room goes to Cole before the rest.
2. **Campfire** (`scripts/camp_fire.gd`): his words, "looks like slices of fire moving side to side". Use the simulated fire (`Elements.flame`, `fire_hold`). Leave the resting figures alone for now.
3. **Abbey people**: they do not move at all. An idle of their trade for each, by temper.
4. **Other heroes, then enemies**, in groups by temper, rulers and heroes with the most of their own. 231 of 290 enemies have a set file from before; the rest share one. For each: whole.py, loose.py (as a list for 3D only), a brief, its own idle, its blows, anim_check. `anim_check.gd -- everyone` on
   2026-12-31: not looked at whole 292, mostly still 113, jaw that does not move 46, a joint that snaps 42, long weapon in one hand 10, weapon against its own arm 6. Final elbow and grip polish waits for each figure's 3D version on
   `art-3d`. Skip the Thorn Knight for now. Do not rename joints, or tie a motion to layer names or picture sizes.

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
