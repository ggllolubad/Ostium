# Course sounds (2026-12-30)

`build.py` makes every take for the six courses (cast, travel, hit) and the 15 Conjunctions from licensed recordings.
`sel.json` maps its short source names to files in `C:\Ostium Audio Files`. `pack_rounds.py` packs Listening Room rounds
48 (courses) and 49 (Conjunctions), each as one FLAC the page cuts takes from.

Once picked, the game needs: `travel.<course>` events in `data/audio_events.json` (falling back to `projectile`), and the
two `Sfx.play("projectile", ...)` calls in `scripts/main.gd` changed to ask for the spell's own course. Thrown flasks keep
`projectile`.

## Second pass: water hits (2026-12-30)

Cole: less of a strong punch, more splash, as if the target is coated in water. `water_hit.py` builds six new takes from
longer splash recordings (`sel_water_hit.json` maps the keys to files); `water_round.py` puts them first in round 48's
water hit row as "New 1" to "New 6".

## Second pass: void (2026-12-30)

Cole: it looks like a black hole made on somebody, so the sound is an explosion that comes in on itself: expansion, then a
quick contraction. `void_hole.py` builds six hits, three casts and three travels (`sel_void.json` maps the keys to files),
timed to `Elements.hit` "void" on branch `motion-revamp`: open by 0.12 s, shutting from 0.56 s, gone at 0.72 s (hit 6 shuts
at 0.50 s). If that effect's timing changes, change `SHUT`. `void_round.py` puts them first in round 48's void rows.
