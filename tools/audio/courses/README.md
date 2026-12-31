# Course sounds (2026-12-30)

`build.py` makes every take for the six courses (cast, travel, hit) and the 15 Conjunctions from licensed recordings.
`sel.json` maps its short source names to files in `C:\Ostium Audio Files`. `pack_rounds.py` packs Listening Room rounds
48 (courses) and 49 (Conjunctions), each as one FLAC the page cuts takes from.

Once picked, the game needs: `travel.<course>` events in `data/audio_events.json` (falling back to `projectile`), and the
two `Sfx.play("projectile", ...)` calls in `scripts/main.gd` changed to ask for the spell's own course. Thrown flasks keep
`projectile`.
