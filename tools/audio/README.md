# Ostium audio pipeline

Every sound in the game is an **event id** (`hit.physical`, `conj.fire+frost`, `card.queue`), never a file path.
The game plays events through the `Audio` autoload (`scripts/audio.gd`); this folder makes the files behind them.

## Pieces

| File | What it does |
|---|---|
| `build_events.py` | Builds `data/audio_events.json`: every event the game can fire (about 1,050), its bus, tier and fallback, the per-world acoustic spaces and each creature's voice family. Hand corrections go in `events_overrides.json`. |
| `catalog.py` | Searchable catalog of the source libraries on Cole's PC (`C:\Ostium Audios`), built from a directory listing. Files are staged into the workspace only when a recipe needs them. |
| `recipes/<event>.json` | How one event is built: library layers, Surge XT synth layers, noise, cuts, pitch spread, effects, number of variants. |
| `render.py` | Renders recipes to game-ready variants in `assets/audio/`, normalised per bus (SFX -16 LUFS, UI -20, ambience -26, music -18, true peak -1 dB), registers them in `data/audio_events.json`, and logs every source file used in `assets/audio/sources.json` (the licence log). |
| `measure.py` | Objective checks: loudness, true peak, attack, ring-out, brightness, band balance, stereo width; `--compare ref cand` lists the gaps to a reference clip; `--png` draws spectrograms. |
| `surge.py` | Drives Surge XT (free, open-source synth) through Spotify's pedalboard: load any of its ~3,000 patches, tweak parameters, render MIDI to audio. For magic, Conjunctions, drones and UI shimmer layers. |
| `sampler.py` | SFZ sampler for the VS Chamber Orchestra Community Edition (CC0, at `$OSTIUM_ORCH`, default `/home/claude/sgossner/vsco-2-ce`): key/velocity/round-robin region choice, repitching, envelopes, and crossfaded holds for notes longer than the recording. |
| `compose.py` + `scores/<event>.py` | Music: a score (tempo, loop length in beats, parts with notes, gain and pan, variants) is performed by the sampler, mixed through a hall reverb, wrapped into a seamless loop (ring-out added onto the start) and registered like a recipe. `python3 tools/audio/compose.py scores/mus.abbey.py` |
| `composer.py` + `scores/music_catalog.py` | All other music: a spec (key, mode, tempo, meter, form, roman-numeral chords, motif, parts by role) is written into notes (voice-led chords, bass lines, ostinatos, arpeggios, a melody grown from the motif, drums, colour hits), performed by the sampler, levelled by role, mixed through the world's room and looped. The catalog builds every world's eight pieces, the 45 rulers, the abbey rooms and the cues from `MUSIC_VIBES.md`. `python3 tools/audio/composer.py --all --jobs 2` |
| `music_variety.py` | Checks the music doesn't all sound alike: closest pairs across places by key, timbre, brightness and pulse. |
| `audition.py` | Packs rendered variants into a listening round for the review page. |
| `check_toolchain.py` | Confirms Surge, pedalboard and the analysis libraries work. |

## The loop

1. Pick sources: `python3 tools/audio/catalog.py search metal impact heavy`, stage the files from the PC.
2. Write or adjust the recipe; `python3 tools/audio/render.py recipes/<event>.json`.
3. Check the numbers with `measure.py` (and against Cole's reference clips once they exist); fix what the numbers show before anyone listens.
4. `python3 tools/audio/audition.py --round NN --title "..." <events>`, republish the Ostium Listening Room artifact.
5. Cole rates, tags, chooses and gives verdicts; reviews land in the artifact's `reviews` collection.
6. Read the reviews, fold the verdicts and tags into the recipes (and into the style rules below), render the next round.

## Style rules learned so far

- Dry and close for combat; the World bus adds the room per world, so renders carry only a short tail.
- No pitched "game-y" UI blips: UI is paper, wax, wood, metal latches, quills.
- Watch sub energy on impacts (high-pass around 70 Hz); many library thuds are mostly sub and vanish on laptop speakers.
- Check stereo width on library sources; some latch/mechanism recordings are partly out of phase (width above 1.0) and need narrowing.
- Layers are peak-normalised before mixing (render.py), so a layer's gain_db is its level against the others.
- From Cole's round 1 notes (2026-12-03): card sounds must not be sharp or rip-like (keep the top end soft, felt over flick);
  the card draw must stay short and made of distinct card ticks, never a windy swish; a blocked hit is a small bright
  metal tink, not an iron door; physical hits must not be boomy (no sub thud carrying them). The Ordo commit latch
  thunk was liked as it is (4 stars on every take).
- From round 2 ratings (2026-12-03): physical hits should be a solid, clean weapon impact, not a fleshy or gory one
  (every flesh-and-gore take got 1 star); weight with a fast attack is what scored. Card queue: low and soft (about
  2 kHz centroid) with the slide before the tap scored 5 stars. Card draw: bright and wide (stereo) short riffles score;
  dark narrow ones do not. Blocked hit: the brightest, fastest-attack tinks score.
- From round 3 (2026-12-03): physical damage sounds by the striker's weapon class, never one generic hit ("a mace
  shouldn't sound like a rapier"). Classes come from rig bone and layer names (weapons.py), beasts default by voice
  family; corrections in events_overrides.json "weapons". Final takes are locked with keep.py.
- From round 4 (2026-12-03): blunt thuds at -16 LUFS read as too loud (render them at about -19.5, recipe "lufs");
  any thud under a blade must stay out of the low end (it reads as a boom); whip cracks need the hiss above about
  6 kHz rolled off (otherwise "staticy"). Best-rated: pierce with some body behind the point, claw as a mid-range
  nail scrape (about 2 kHz).
- From round 5 (2026-12-03): saturation and heavy compression on a blunt thud read as "compressed and static";
  blunt wants a plain, dull, natural thud. A bite is a sharp chomp with no thud under it. Steel weapons need an
  audible metallic ring to read as metal. A lash is mostly the whoosh through the air; the raw whip crack reads as
  tearing a sheet.
- From round 6 (2026-12-03): rolling a thud off at about 2 kHz reads as heard from another room (keep about 6 kHz);
  a 0.14 s bite reads as insignificant (about 0.25 s, with a follow-through); lash about 0.4 s, not 0.6.
- From round 7 (2026-12-03): creature bites must sound like big monster jaws (pitched well down, with weight), not a
  human bite; the pierce benefits from a short whoosh of the thrust before the point lands.
- From round 8 (2026-12-03): processing one chewing recording could not make a convincing monster bite; bites are
  now designed from parts (snarl or breath, jaw clamp, bone crack, crunch, optional tear), as film creature bites are.
  The metallic whoosh leading a pierce should be short (about 0.07 s).
- Ambience (2026-12-03): lore applies to sound too: the abbey has no bell (its bell fell into the Drowned Kingdom,
  where the drowned bells ring). Ambient events should be sparse (a glacier cracking constantly reads wrong);
  distant events want mostly echo; forge roars sit deep.
- Music (2026-12-03): the abbey theme is the solo violin chant over organ and low strings (round 14). For combat,
  the brass-heavy arrangement (horns doubled by trombones and tuba) was preferred but read "a little bright"; Cole
  wants combat music more menacing (round 15), so prefer darker harmony (avoid hopeful major lifts) and a rolled-off
  top end.
- Music plan (Cole, 2026-12-03): every hub room, every stop on the road (event, merchant, shrine, camp), every
  world's elites and every ruler gets its own piece. Ids and fallbacks (build_events.py): `mus.abbey.<room>` ->
  `mus.abbey`; `mus.<stop>.<world>` -> `mus.<stop>` -> `mus.map`; `mus.elite.<world>` -> `mus.elite` -> `mus.combat`;
  `mus.ruler.<enemy key>` -> `mus.boss.<world>` -> `mus.boss` -> `mus.combat`. Order of work: the generic piece of each
  kind first (so every situation has its own music), then the hub rooms, then act 1 worlds, then the rulers.
  Chosen so far: abbey (violin chant), combat (round 16 take 3, darkest), map (round 17 take 3, muted horn and bassoon).
- Start a slow-rising layer at its body with {"fx": "trim", "db": -14, "tail": false} to get a fast attack without
  shortening its decay.

## Game side

- `scripts/audio.gd` (autoload `Audio`) does the work; game code calls it through `scripts/sfx.gd`: `Sfx.play(id, {pos, vol_db, pitch, delay})`, `Sfx.music`, `Sfx.ambience`, `Sfx.world` (static, so scripts compile in `--script` tests, and silent if the autoload is absent).
- Buses: Master <- Music, Ambience, UI, World <- SFX, Voice. World carries the world's reverb and tilt EQ.
- Every Button gets `ui.press` automatically; override with node metadata `sfx_press`, or `sfx_off`. Nothing plays on hover (Cole, 2026-12-30).
- Combat model events carry an `sfx` id where the sound is specific; `main.gd` `_event_sound` and `_act_sound` map the rest.
- An event with no files is silent and falls back (its `fallback`, then its parent id), so the game runs with any subset of sounds.

## The listening page

`listen/index.html` is the source of the "Ostium Listening Room" artifact. `audition.py` writes `rounds.json` and
`audio/` beside a copy of it in the work dir; publish that folder with the page (the artifact keeps the same URL).
Reviews are stored in the artifact's database, collection `reviews`, one document per round and event:
`{round, event, verdict: keep|revise|redo, note, variants: {take: {stars, tags, pick}}}`.
