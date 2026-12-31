# Foe voices (2026-12-31)

Before this, every foe spoke with one of fourteen family voices with one file each: 21 beasts shared one growl. Cole wants foes with personality, and
no recording shared between them.

`foes.json` gives each foe a short brief and its takes for `attack`, `hurt` and `death` (what it is, recording, second, length,
speed, fade). `build.py SRC OUT` builds them and stops if two foes use the same recording. Each take is one cry from one recording,
played slower or faster only. `swells()` counts cries at 70 ms, so the flutter inside a growl is not taken for a second sound.
`sel.json` maps keys to recordings in the library.

Batches: **round 57** hounds and bears (waiting for his picks). Then cats, lions, horses, cattle, pigs, deer; vermin, birds,
insects, sea creatures; the dead, giants, machines, spirits; human foes last (the library is thin on men's voices).

Still to do when picks come in: `creatures` in `data/audio_events.json` has to name a foe's own voice, with the family voice as its fallback.
