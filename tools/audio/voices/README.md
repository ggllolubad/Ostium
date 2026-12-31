# Hero voices (2026-12-30)

Before this, seven men shared one voice and two women another. Cole: voices are wordless and each character is distinct,
"every hero with their own voice instead of garbled noise"; and any sound is one sound from start to finish.

`build.py` gives each hero a performer of their own and a short brief (who they sound like). Nothing is reversed or
pitch-shifted: a voice is only played a little slower or faster. `steps.py` (in `../hits`) counts one breath in every take.
Four sounds each: `attack`, `cast`, `hurt`, `death`. `sel.json` maps keys to recordings in the library, `round.py` puts them in the
Listening Room (round 53, waiting for his picks).

**Round 53.** Everything he kept is in the game (`install.py`, `PICKS`). Sent back: every spell voice ("casting should be mumbles or
something, not a scream and not a breath"), Bulwark D ("a little longer and less cut off"), and the Duelist's and Elementalist's deaths.

**Round 54, turned down.** Real speakers put through a vocoder with the mouth half closed. Cole: "it's still too clear what they're
saying [...] not like jarbled stuff", and "this sort of electric, like old computer voice [...] buzziness". The buzz was the
vocoder, plus sources that were robot, "AI", radio or loudspeaker voices. Never use either again.

**Round 55.** `jumble.py`: only clean recordings of people and nothing synthesised. A voice is cut into single syllables and joined in
another order (never the order of life, some backwards), each join laid on the voice's own pulse and matched by tone; or a real
line runs backwards with its gaps taken out. A speech recogniser (pocketsphinx) finds none of the speakers' real words. Kept and in
the game: Bulwark A B C, Billman F H, Pursuivant D F. The Duelist's were "too fast".

**Round 56.** "Think of the voices that I chose for the rest of the hero sound effects and try to have the cast be a similar tone
of voice [...] so they all sound similar within a hero." `own.py`: the syllables come from the performer he already picked for that
hero (Alchemist from his laugh, Oracle from her cries), or from a speaker run backwards; tuned to the picks' pitch and equalised to
their average colour; about four syllables a second, as in slow speech. Waiting for his picks.

In the game `Audio.hero_voice` gives each calling its own voice (`voice.bulwark.attack`), with the shared `voice.hero_male` or
`voice.hero_female` under anything not picked yet. `attack` plays on a physical blow, `cast` under a spell.
