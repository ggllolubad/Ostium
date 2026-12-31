# Hero voices (2026-12-30)

Before this, seven men shared one voice and two women another. Cole: voices are wordless and each character is distinct,
"every hero with their own voice instead of garbled noise"; and any sound is one sound from start to finish.

`build.py` gives each hero a performer of their own and a short brief (who they sound like). Nothing is reversed or
pitch-shifted: a voice is only played a little slower or faster. `steps.py` (in `../hits`) counts one breath in every take.
Three sounds each: `attack`, `hurt`, `death`. `sel.json` maps keys to recordings in the library, `round.py` puts them in the
Listening Room (round 53, waiting for his picks).

**Round 53.** Everything he kept is in the game (`install.py`, `PICKS`). Sent back: every spell voice ("casting should be mumbles or
something, not a scream and not a breath"), Bulwark D ("a little longer and less cut off"), and the Duelist's and Elementalist's deaths.

**Spell voices, dropped (rounds 53 to 56).** Tried: breaths and low shouts ("not a scream and not a breath"); speakers through a
vocoder (words still clear, and an "electric, old computer" buzz); real syllables shuffled; the same from each hero's own
performer. All turned down: "it just doesn't sound like human speech or like mumbling". A mumble has to be performed, and the library
has almost nobody speaking quietly. Cole, 2026-12-31: "casting is dropped as an audio." The course's own cast sound carries a spell.
Do not build voices out of cut-up grunts again.

**Round 56.** Bulwark D as it was, Duelist's death D, Elementalist's death G. Every hero now strikes, is hurt and dies in a voice of
their own.

In the game `Audio.hero_voice` gives each calling its own voice (`voice.bulwark.attack`). It plays on a physical blow, on being hurt and
on dying, never on a spell.
