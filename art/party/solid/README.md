**Start at `art/process/START_3D.md`.** What follows is the first day's notes on the look and the numbers behind it.

# Heroes as solids (started 2026-12-30)
Cole, 2026-12-30: the heroes' materials read flatter and with less depth than the newest foes'; they are what players see most and must be A+; no part of the designs is sacred; equipment must make sense (the Last Bastion's helm is a houndskull bascinet of about 1390; knees sit on the knee and look where it bends).

Why they looked flat: drawn on a 600 x 820 sheet where elite foes had 900 x 1100 or more, with the same pen, and one colour a part where foes have four tones.

Every part is modelled, lit by one light with real shadows, then inked by `pen.c` (five tones a stuff). Grown from `art/process/trial3d`.
`gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC pen.c -o pen.so -lm`; needs numba-free python: numpy scipy scikit-image opencv trimesh embreex.
`OUT=<dir> python3 bulwark.py base|last_bastion 2.2` draws one (about 30 s). `zoom.py` close-ups, `two.sh` both side by side.
Quicker: `art/process/solid/make.sh`.
`parts.py`: plates on limbs, knees and elbows, sabaton, gauntlet on a haft, sheets, straps. `bulwark.py`, `last_bastion.py`: the figures.

`OUT=<dir> python3 rig_out.py base|last_bastion .9` cuts one into the game's layers without any light (about 60 s); `room_sim.py` shows it in a room's light without the game; `tests/solid_shot.gd` walks it through a room in the game, `SIDE=hero tests/foe_strip.gd` shows every motion.
How the light works: `shaders/rig_solid.gdshader`, and PLAN_3D.md, Rules.

## Learnt so far (keep these for every hero)
- Snout of a houndskull: a blunt muzzle that swells out of the whole visor. A drawn point reads as a spike (Cole, 2026-12-30).
- Fingers: a plate each, narrower than their spacing, or the fist is one ribbed slab. Turn the hand about the haft until the fingers close toward us.
- Strokes on plate go round the limb; along it they read as bark. Less than half as many as on cloth.
- The knee's wing sits on the joint, not behind it. Both sides of a leg we can see need plate.
- When a thing under them is cut away (planks, a sleeve), look for marks left hanging in the air.
- The snout again (Cole, 2026-12-30): shorter still; `sn=41`.

## Contrast (Cole, 2026-12-30: the middle one, no bold border)
He likes the heroes' high contrast, wonders about a middle ground (foes up a little, heroes down a little) and about a bold dark border as in Borderlands; it must sit with the backgrounds.
Measured, light between the 10th and 90th percentile on 0-255: heroes 111-125, foes 97-148, the 70 rooms 94 in the middle (half of them 80-134).
`FIG_PUNCH=0.5|1 node render_rig.js ...` redraws any old figure with more (engine.js, 0 by default): it moves plain foes (Thorn Knight 97 to 112), hardly the detailed ones. The border changes the look most.
`scene_trial.py` makes the four versions in two rooms (lit by hand, not by the game).
