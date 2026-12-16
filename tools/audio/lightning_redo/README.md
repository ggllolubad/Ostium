# Lightning sound redo (2026-12-16)

Cole found the first lightning set's high static harsh and tiring on repeat. These scripts made the rounds he
auditioned; the takes he chose are installed in `assets/audio`:

| Event | Take | File |
|---|---|---|
| cast.lightning | round 4, version 4 | cast/lightning/lightning_02.wav |
| hit.lightning | round 3, version 2 | hit/lightning/lightning_04.wav |
| conj.fire+lightning (Plasma) | round 3, version 1 | conj/fire_lightning/fire_lightning_03.wav |
| conj.lightning+water (Electrocute) | round 5, version 3 | conj/lightning_water/lightning_water_01.wav |
| conj.lightning+toxin (Neurotoxin) | round 5, version 3 | conj/lightning_toxin/lightning_toxin_04.wav |

Lockdown and Discharge kept their original takes.

- `build_v2.py`: round 2 (campfire crackle slowed, thunder built in code). Its helpers are reused by the others.
- `build_v3.py`: round 3, built on a lightning SFX video Cole supplied ("Lightning Magic Spell SFX | Fantasy
  Lightning Sound Effects for Games RPG"). Put its audio at `src3/video.wav` (48 kHz) and its cut list at
  `src3/segs.npy` to re-run; neither is committed.
- `build_v4.py`: round 4 (static and sparks on the cast, sizzle on the Conjunctions).
- `build_v5.py`: round 5 (Electrocute and Neurotoxin as one even sizzle, no pulses).

Loudness matches the other spells: casts -19 LUFS, hits -16, Conjunctions -14.
