# Foe voices (2026-12-31)

Before this, every foe spoke with one of fourteen family voices with one file each: 21 beasts shared one growl. Cole wants foes with personality, and
no recording shared between them.

`foes.json` gives each foe a short brief and its takes for `attack`, `hurt` and `death` (what it is, recording, second, length,
speed, fade). `build.py SRC OUT` builds them and stops if two foes use the same recording. Each take is one cry from one recording,
played slower or faster only. `swells()` counts cries at 70 ms, so the flutter inside a growl is not taken for a second sound.
`sel.json` maps keys to recordings in the library.

`round.py ROUND` puts a batch in the Listening Room. `picks.json` holds what Cole kept and `install.py` puts it in the game: a foe with picks is
named in `creatures` as itself, with its old family (`families.json`) as the fallback; the others keep the family voice.

Batches: **57** hounds and bears (picked, in the game). **58** the other eighteen beasts (waiting for his picks). Then vermin, birds, insects and
sea creatures; the dead, giants, machines and spirits; human foes last (the library is thin on men's voices).

Read the drawing notes at the top of `art/party/worlds/<foe>.js` before casting a foe. Names mislead: the Familiar is a burnt goat, the Powder
Monkey is a drowned ship's boy (he goes with the human foes), the Silence Stag makes no sound at all, the Iron Bull is a machine with people in it.
