# Lightning from licensed recordings (2026-12-30)

Replaces the five sounds in `lightning_redo` that were cut from a video: cast.lightning, hit.lightning, Plasma,
Electrocute, Neurotoxin. Cole: those can't be used any more.

- `build.py` makes five takes of each; `meta.json` beside the output lists every source file.
- Reviewed in the Ostium Listening Room, round 47. Several takes per event can be kept; the game rotates them.
- Once takes are picked: install them, point `data/audio_events.json`, the recipes and `assets/audio/sources.json` at
  them, delete the old files and `lightning_redo`, and check that nothing else in the repo holds the video's audio.

Picks: cast.lightning take B and hit.lightning take E (2026-12-30), installed as `lightning_05.wav` in each folder.
Plasma, Electrocute and Neurotoxin still wait, so their video-cut files are still in place.
