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

## In the game (2026-12-30)

Cole's picks, put in by `install.py`: fire keeps its two casts, travel B, hits A and D; frost C, C, C; lightning cast B and
hit E (from `lightning_clean`), travel A; water cast A, travel C, hit New 3; toxin B, B, B; void cast New 2, travel New 3,
hit Deep 1 (New 1 with a deeper pull, his later note: "a deep pull rather than a bright suck"). Each course now has a `travel.<course>` sound (`_travel_sound` in `scripts/main.gd`); flasks, sand and light keep
the shared `projectile` whoosh. Fire's travel and hits, frost's cast and hit and lightning's travel use the JC Sounds pack
(CC BY 4.0), so the game must credit JC Sounds before these go live.

## Second pass: Conjunctions (2026-12-30)

`conj2.py` makes two new takes for ten Conjunctions, told in the steps of the new effects (`Elements.conj`, branch
`motion-revamp`) and built from the course picks. `conj_round.py` puts them first in round 49. Lockdown and Cryo-rot keep
their first takes; Plasma, Electrocute and Neurotoxin keep round 47's.

Round 49 shows each Conjunction's effect beside its sounds: clips filmed on branch `motion-revamp` with
`tools/audio/listen/conj_film.gd.txt` (its `tests/elements_film.gd`, always the same foe), cut from the first frame of the
effect so the clip and the sound start together, as in the game. Film again if the effects change.

The fifteen Conjunctions went in with `install_conj.py` (Cole's picks, round 49): Thermal Shock New 2, Plasma A, Scald New 1,
Combust A, Hollow Flame Deep 2, Lockdown D, Freeze A, Cryo-rot C, Absolute Zero Deep 1, Electrocute C, Neurotoxin B,
Discharge Deep 1, Toxic Pool New 2, Drown Deep 2, Blight Deep 2. Thermal Shock, Scald, Combust and Absolute Zero use JC Sounds too.
