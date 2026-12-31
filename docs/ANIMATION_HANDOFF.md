# Animation revamp: where it stands and what comes next (2026-12-31)

Branch `motion-revamp`. Nothing of it is on `living-ink`; ask Cole before that. Hub item `nmy6ijmyb`. Read first: `docs/MOVEMENT_RULES.md`, then `docs/ANIMATION.md` (effects: "five rules for a new effect").

**The goal (Cole, 2026-12-31): new and fresh animation for everything in the game, the backgrounds included** ("areas that have a water stream going through them show moving water instead of still water").
The six fighters were only the test of the look. He asked whether that is understood because six took long: work in batches, one film for each batch.

## Done, and working for everyone
- Elements and the fifteen Conjunctions: simulated sheets (`tools/fx/gas_sim.py`, `water_sim.py` -> `assets/fx/`), lit by the room, marks on bodies (`fx_touch.gdshaderinc`), stains on the floor (`StageLight.stain`).
- Tempers for all 290 enemies and the heroes (`tools/anim/character.py`), weight, real steps, blows that land on the body, grips.
- Own new idles and attacks: Bulwark, Duelist, Elementalist, Drowned Thrall, Barnacle Knight, Brine Siren.

## To do, in this order (the first three do not wait on the 3D figures)
1. **Rooms.** All in `data/rooms/*_stage.json`. List what in each could move: water (streams, pools, drips, sea), fire and lamps, smoke, cloth, chains, snow, leaves, small life. Paint a mask of the moving thing from the room's own
   model, and move it with the sheets and shaders above. Water first: baths, mire, coast, grotto, fleet, fen. A mockup film of one room goes to Cole before the rest.
2. **Campfire** (`scripts/camp_fire.gd`): his words, "looks like slices of fire moving side to side". Use the simulated fire (`Elements.flame`, `fire_hold`). Leave the resting figures alone for now.
3. **Abbey people**: they do not move at all. An idle of their trade for each, by temper.
4. **Other heroes, then enemies**, in groups by temper, rulers and heroes with the most of their own. 231 of 290 enemies have a set file from before; the rest share one. Final elbow and grip polish waits for each figure's 3D version on
   `art-3d`. Skip the Thorn Knight for now. Do not rename joints, or tie a motion to layer names or picture sizes.

## Decisions waiting on Cole
- Lightning's colour: the effects are white-hot with a blue-violet edge like the card art. The icon, the Static badge, the word on the cards and the bead in the Elementalist's hand picture are still yellow
  (`assets/art/icons/e_lightning.png`, `Data.ELEMENT_COLOR.lightning`, `assets/art/ui/hands/elementalist_*.webp`, `assets/art/ui/signs/aim/lightning_*.png`).

## How to look and check
- Films: `tests/elements_film.gd`, `tests/revamp_film.gd`, `tests/walk_film.gd`. About half a second a frame here, so film only what changed, and never run a film and the tests together (memory).
- Count: `tests/motion_touch.gd -- out.json`. Gate: `tools/run_tests.sh`. After changing a two-handed figure: `tests/bake_holds.gd`.
- Someone other than the maker grades: figures A-, everything else B+.

## Known and left
- The Siren's fog does not reach the party before their stress shows. An anchor or a blade may cut a little into the floor on its way (allowed by Cole). Real frame rate on a graphics card, and a real Mac and Windows machine, are not measured.
