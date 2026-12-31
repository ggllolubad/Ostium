# Physical hits (2026-12-30)

Before this, 178 of 340 fighters shared one blunt thud.

**First pass (round 50), turned down.** Ten weapons, plus a quieter layer for what each one landed on. Cole: "a lot of
reused sounds across all of these hits [...] it's better to not have consistent undertones like cloth sounds or flesh
sounds [...] focus on making every individual kind of attack sound unique from the other one so they're always
distinguishable." He had noted Fist C, A, B; Hammer D ("give the others some more oomph"); Staff A, C, D; Giant A, C, E.

**Second pass (round 51).** Fourteen kinds of attack, blocked and no damage.
- No layer for the target and no shared thud. A recording belongs to one kind only; `raw()` in `build.py` stops the build
  if another kind asks for it.
- Each kind has its own shape in time as well as its own material (see the descriptions in `build.py`).
- Eight takes in most kinds, close relatives of each other: he would rather hear more options than miss a good one.
- `distinct.py` measures how far apart the kinds are. The nearest neighbour of a take is another take of the same kind
  87% of the time (first pass: 36%).

**What came back from round 51.** Kept: Fist A B G, Hammer C G H, Staff B C D, Giant A C D, Sword B-F, Axe A B C E, Swarm B C D;
these are in the game. The rest stopped him: "one sound followed by a very brief pause and then another sound [...] it can be
layered, can have depth, but it needs to just be one instance of sound that happens from start to finish rather than doing
like a 1 and 2." Daggers "sound like a switch or something, not a dagger being sliced or stabbed"; spears lose "the fleshy part".

**Third pass (round 52).** Dagger, spear, jaws, claws, pincers, whip, tentacle, blocked and no damage.
- `one()` in `build.py` lands every layer at the same moment and holds the whole to one fall, so nothing strikes twice.
- `steps.py` counts the separate blows in a take. Every take in round 52 counts one. This holds for all new sounds, not only hits.
- With no rhythm to tell the kinds apart, material, brightness and length do it: nearest neighbour of the same kind 88%.

**What came back from round 52.** Kept and in the game: Dagger B C D E, Great jaws B D G, Claws C D E, Whip A F G, Tentacle A C E, Blocked
A D F, No damage C E. Pincers were "too light, not enough force to the attack" and spears "a little too bassy and dull" (he kept E):
both are redone in round 53 and wait for his picks; until then they fall back to claws and to the old stab.

Files: `sel.json` maps keys to recordings in the library, `an.py` finds each hit in them (`onsets.json`), `build.py` makes the
takes, `steps.py` and `distinct.py` check them, `round.py` puts them in the Listening Room, `kinds.py` says which kind each
fighter lands, `install.py` puts the picked ones in the game (kinds without a pick fall back to the old sound of their family).
The Billman's bill and the Pursuivant's bolt keep their own hits.
