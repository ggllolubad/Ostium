# Foe voices (2026-12-31)

Before this, every foe spoke with one of fourteen family voices with one file each: 21 beasts shared one growl. Cole wants foes with personality, and
no recording shared between them.

`foes.json` gives each foe a short brief and its takes for `attack`, `hurt` and `death` (what it is, recording, second, length,
speed, fade). `build.py SRC OUT` builds them and stops if two foes use the same recording. Each take is one cry from one recording,
played slower or faster only. `swells()` counts cries at 70 ms, so the flutter inside a growl is not taken for a second sound.
`sel.json` maps keys to recordings in the library.

`round.py ROUND` puts a batch in the Listening Room. `picks.json` holds what Cole kept and `install.py` puts it in the game: a foe with picks is
named in `creatures` as itself, with its old family (`families.json`) as the fallback; the others keep the family voice.

**How it is reviewed (Cole, 2026-12-31).** Picking takes for all 290 foes was too much. Claude chooses every foe's sounds and he gets **two versions**
of each, played through (two strikes, hurt, death) on one compact row (`quick` rounds on the page). A row he leaves alone takes version 1. Similar human
foes share a set of voices. `versions.json` says which takes make each version where it is not the default (A B / A / A and C D / B / B).

**Casting a batch.** Name two recordings and speeds for each foe in `cast.json`; `auto.py SRC` finds the calls in them and cuts both versions into
`foes.json`; `build.py` renders; add the round to `rounds.json` and run `OPEN=<round> python3 round.py <round> ...`.

Each row shows the foe's picture (Cole, 2026-12-31): `round.py` shrinks `assets/art/rigs_li/<foe>/full.webp` into one sheet a round. Look at the
sheet before sending a round: it shows at once when a voice was cast for the wrong thing (the Kraken Arm is a giant human hand).

Batches: **57** hounds and bears, **58** the other beasts: in the game, but for the Charred Destrier ("too high pitched like a child scream") and the
Green Lion ("not animal sounding": use real animals for animals), redone in **59** with vermin, birds, insects and sea creatures (waiting for him). Then the
dead, giants, machines, spirits and plants; human foes last (the library is thin on men's voices), with the Moth Witch, Frost Selkie, Rat-Catcher, Eel-Catcher,
Frog-Catcher, Leech-Barber, Coven Mother, Hearth Grandmother and the Powder Monkey among them.

Read the drawing notes at the top of `art/party/worlds/<foe>.js` before casting a foe. Names mislead: the Familiar is a burnt goat, the Powder
Monkey is a drowned ship's boy (he goes with the human foes), the Silence Stag makes no sound at all, the Iron Bull is a machine with people in it.
