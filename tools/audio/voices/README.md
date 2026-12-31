# Hero voices (2026-12-30)

Before this, seven men shared one voice and two women another. Cole: voices are wordless and each character is distinct,
"every hero with their own voice instead of garbled noise"; and any sound is one sound from start to finish.

`build.py` gives each hero a performer of their own and a short brief (who they sound like). Nothing is reversed or
pitch-shifted: a voice is only played a little slower or faster. `steps.py` (in `../hits`) counts one breath in every take.
Four sounds each: `attack`, `cast`, `hurt`, `death`. `sel.json` maps keys to recordings in the library, `round.py` puts them in the
Listening Room (round 53, waiting for his picks).

To install after the picks: events `voice.<calling>.<sound>` with the shared `voice.hero_male` / `voice.hero_female` as fallback, and
`Audio.hero_voice` / `main.gd` `_act_sound` asking for the calling's own (today they ask for hero_male or hero_female, and the
women's `attack` plays on spells too).
