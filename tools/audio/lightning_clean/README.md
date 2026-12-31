# Lightning from licensed recordings (2026-12-30)

Replaces the five sounds that were cut from a video (their old scripts, `lightning_redo`, are deleted): cast.lightning, hit.lightning, Plasma,
Electrocute, Neurotoxin. Cole: those can't be used any more.

- `build.py` makes five takes of each; `meta.json` beside the output lists every source file.
- Reviewed in the Ostium Listening Room, round 47. Several takes per event can be kept; the game rotates them.
- Plasma and Neurotoxin are built on the fire and toxin hits of that time, and Electrocute B and D on the water hit; to run
  `build.py` again, take `hit/fire/fire_04.wav`, `hit/toxin/toxin_03.wav` and `hit/water/water_01.wav` from commit 6bf9226c2.

Picks: cast.lightning take B and hit.lightning take E (2026-12-30), installed as `lightning_05.wav` in each folder.
Plasma take A, Electrocute take C and Neurotoxin take B (2026-12-30, round 49), installed by `courses/install_conj.py`.
Nothing in the game or its tools comes from the video any more.
