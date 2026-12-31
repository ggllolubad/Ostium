# Hero voices (2026-12-30)

Before this, seven men shared one voice and two women another. Cole: voices are wordless and each character is distinct,
"every hero with their own voice instead of garbled noise"; and any sound is one sound from start to finish.

`build.py` gives each hero a performer of their own and a short brief (who they sound like). Nothing is reversed or
pitch-shifted: a voice is only played a little slower or faster. `steps.py` (in `../hits`) counts one breath in every take.
Four sounds each: `attack`, `cast`, `hurt`, `death`. `sel.json` maps keys to recordings in the library, `round.py` puts them in the
Listening Room (round 53, waiting for his picks).

**Round 53.** Everything he kept is in the game (`install.py`, `PICKS`). Sent back: every spell voice ("casting should be mumbles or
something, not a scream and not a breath"), Bulwark D ("a little longer and less cut off"), and the Duelist's and Elementalist's deaths.

**Round 54.** `mumble.py` takes a real speaker for each hero and half closes the mouth: consonants become voice, vowels move less,
the top rolls off, and the voice never stops between syllables. The Vessel is several people at once. Waiting for his picks.

In the game `Audio.hero_voice` gives each calling its own voice (`voice.bulwark.attack`), with the shared `voice.hero_male` or
`voice.hero_female` under anything not picked yet. `attack` plays on a physical blow, `cast` under a spell.
