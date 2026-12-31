# Physical hits (2026-12-30)

A blow is two sounds: `hit.<weapon>` and, quieter over it, `struck.<body>`. Before this, 178 of 340 fighters shared one
blunt thud and a hit sounded the same on plate, bone or slime.

- `an.py` lists every separate hit in the source recordings (`onsets.json`); `sel.json` maps keys to files in the library.
- `build.py` makes the takes: ten weapons, eleven bodies, blocked and no-damage hits.
- `round.py` puts them in round 50 of the Listening Room beside what the game plays now.

Once Cole has picked: install the takes; split the blunt fighters in `data/audio_events.json` "weapons" into fist, hammer,
staff and crush, and the swarms out of bite into nip; give every fighter a body (a new "bodies" table); play
`struck.<body>` beside the hit in `main.gd` `_event_sound`. The Billman's bill and the Pursuivant's bolt keep their own
hits, which Cole has already approved.
