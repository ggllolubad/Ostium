# Heroes at rest by the camp fire: state at the change of chat

## First half: Bulwark, Hexweaver, Vessel, Billman, Pursuivant (state 2026-12-23, 23:45)

Guide: `art/party/rest/README.md` (rules, commands, one line per figure). Sheet: `pics/rest_first_half.jpg` (each beside its standing figure, companies of four by the fire; below them the pilot three).

| Figure | State | Grade |
|---|---|---|
| `bulwark`, `hexweaver`, `vessel` | final in `assets/art/rigs_li/rest_<id>`, motions written; mended after the reviewer's second look (Vessel's palm shadows and foot, Bulwark's haft and far thumb, Hexweaver's cord through the fist) | A-, A-, B+ BEFORE the mending; not graded again |
| `bulwark__ironwarden`, `__last_bastion`, `__thornguard` | final, motions written | **not graded** |
| `hexweaver__doomsayer`, `__mirrorhex`, `__pactbound` | final, motions written | **not graded** |
| `vessel__hearth`, `__mouth`, `__whole` | final, motions written; only two rounds of correction | **not graded** |
| `billman`, `billman__breaker`, `__hookman`, `__shieldmate` | **missing** | |
| `pursuivant`, `pursuivant__arbalester`, `__inquisitor`, `__pyrewarden` | **missing** | |

Nothing in the game loads `rest_*` yet. The camp (`spoils`) falls back to the standing figure while one is missing. The motions were written but have **not been seen playing**.

**Weak points, worst first**
1. `vessel__mouth`: mirrored on the right of the fire, the two gilt initials on the breast (E, V) stand reversed; the initials on the ground are only strokes and may stay. It sits as a bell: no knee, no foot shows. Best kept on the left, or the breast letters covered.
2. `bulwark__last_bastion`: the door behind is hardly seen (dark, covered by pack and legs); arrows and foot make it about 475 units wide, over rule 11's 430.
3. `bulwark__thornguard`: the thighs are hidden by mail and forearm, the knees come straight out of the trunk; its upright door makes the outline near to the plain Bulwark's (thorns, sack and stone tell them apart).
4. `vessel__whole`: the thighs under the mantle are a plain column (little body in it); the mantle's end down the back is left out. `vessel__hearth`: no foot shows, the cord's tails are left out.
5. `hexweaver__pactbound`: the outstretched foot repeats the plain Hexweaver's leg; the row asked for crossed legs.
6. `hexweaver__doomsayer`: the far wrist is lost between bell and sleeve; belt and poppets are hidden by the veil; the staff is as high as when standing and may meet the camp's upper edge or its words.
7. `hexweaver__mirrorhex`: the orange light on the face is painted in; the fire adds its own in the game. Too much: take it out (`mirrorhex()`, "the fire, thrown by the glass").

**How it was done quickest** (a quarter of an hour a calling)
- Everything rigid is the standing figure's own layer, set down with `from().limb(bone, run, a0, b0, a1, b1)` of `kit_restA.js`: shins, feet, sleeves, mail, trunk, helm. Only laps, cloth on the ground, forearms and open hands are drawn new.
- Look at the runs first: a picture of every numbered run of the standing figure by itself saves reading its module (`kit_draft.js --sheet`).
- Cut what hangs below the belt off the trunk's run with `R.clip` and draw it lying (tabard, cords, badge).
- Count the gear against the standing figure at the end: both maces and one poppet had been forgotten.

**Traps beyond the README's**
- `H.seat(...)` stays set. Before `H.P(...)` or `H.put(...)` for the trunk call `H.seat(body)` again, or the piece lands somewhere else (a breastplate hung in the air).
- `soft()` spreads past the thing it lies on: put it inside `R.clip`.
- `fetch.py` without `--wait` says "NO FINAL" in `take.py` until the run is through (3 to 6 minutes). Compare the "@number".

**The missing ones: what is known already**
- Billman: `worlds/hero_billman.js`, Pursuivant: `worlds/hero_pursuivant.js`; not opened. By rule 15 the bill lies in the arm or on the shoulder, the pack-board stays strapped on and stands on the ground behind the seat.

