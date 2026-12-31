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

Files: `sel.json` maps keys to recordings in the library, `an.py` finds each hit in them (`onsets.json`), `build.py` makes
the takes, `round.py` puts them in the Listening Room.

Once Cole has picked: install the takes and give every fighter one of the fourteen kinds in `data/audio_events.json`
"weapons" (blunt splits into fist, hammer, staff and crush; blade into sword and axe; pierce into dagger and spear; the
swarms come out of bite, the crabs out of claw, the tentacles out of lash). The Billman's bill and the Pursuivant's bolt
keep their own hits.
