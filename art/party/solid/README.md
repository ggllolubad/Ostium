# Heroes as solids (started 2026-12-30)
Cole, 2026-12-30: the heroes' materials read flatter and with less depth than the newest foes'; they are what players see most and must be A+; no part of the designs is sacred; equipment must make sense (the Last Bastion's helm is a houndskull bascinet of about 1390; knees sit on the knee and look where it bends).

Why they looked flat: drawn on a 600 x 820 sheet where elite foes had 900 x 1100 or more, with the same pen, and one colour a part where foes have four tones.

Every part is modelled, lit by one light with real shadows, then inked by `pen.c` (five tones a stuff). Grown from `art/process/trial3d`.
`gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC pen.c -o pen.so -lm`; needs numba-free python: numpy scipy scikit-image opencv trimesh embreex.
`OUT=<dir> python3 bulwark.py base|last_bastion 2.2` draws one (about 30 s). `zoom.py` close-ups, `two.sh` both side by side.
`parts.py`: plates on limbs, knees and elbows, sabaton, gauntlet on a haft, sheets, straps. `bulwark.py`, `last_bastion.py`: the figures.

Not in the game yet. Still to do: cut into the rig's layers (one render a bone, plus flat/l/r/u/d light passes), check the motions, a stance of his own for each path.

## Learnt so far (keep these for every hero)
- Snout of a houndskull: a blunt muzzle that swells out of the whole visor. A drawn point reads as a spike (Cole, 2026-12-30).
- Fingers: a plate each, narrower than their spacing, or the fist is one ribbed slab. Turn the hand about the haft until the fingers close toward us.
- Strokes on plate go round the limb; along it they read as bark. Less than half as many as on cloth.
- The knee's wing sits on the joint, not behind it. Both sides of a leg we can see need plate.
- When a thing under them is cut away (planks, a sleeve), look for marks left hanging in the air.
