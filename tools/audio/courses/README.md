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
