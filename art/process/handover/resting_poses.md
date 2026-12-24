# Heroes at rest by the camp fire: state at the change of chat

## First half: Bulwark, Hexweaver, Vessel, Billman, Pursuivant (state 2026-12-23, 23:45)

Guide: `art/party/rest/README.md` (rules, commands, one line per figure). Sheet: `pics/rest_first_half.jpg` (each beside its standing figure, companies of four by the fire; below them the pilot three).

| Figure | State | Grade |
|---|---|---|
| `bulwark`, `hexweaver`, `vessel` | final in `assets/art/rigs_li/rest_<id>`, motions written; mended after the reviewer's second look (Vessel's palm shadows and foot, Bulwark's haft and far thumb, Hexweaver's cord through the fist) | A-, A-, B+ BEFORE the mending; not graded again |
| `bulwark__ironwarden`, `__last_bastion`, `__thornguard` | final, motions written | **not graded** |
| `hexweaver__doomsayer`, `__mirrorhex`, `__pactbound` | final, motions written | **not graded** |
| `vessel__hearth`, `__mouth`, `__whole` | **missing** (layers looked at, nothing drawn) | |
| `billman`, `billman__breaker`, `__hookman`, `__shieldmate` | **missing** | |
| `pursuivant`, `pursuivant__arbalester`, `__inquisitor`, `__pyrewarden` | **missing** | |

Nothing in the game loads `rest_*` yet. The camp (`spoils`) falls back to the standing figure while one is missing. The motions were written but have **not been seen playing**.

**Weak points, worst first**
1. `bulwark__last_bastion`: the door behind him is hardly seen (dark, covered by pack and legs); arrows and foot make it about 475 units wide, over rule 11's 430.
2. `bulwark__thornguard`: the thighs are hidden by mail and forearm, the knees come straight out of the trunk; its door makes the outline near to the plain Bulwark's (thorns, sack and stone tell them apart).
3. `hexweaver__pactbound`: the outstretched foot repeats the plain Hexweaver's leg; the row asked for crossed legs.
4. `hexweaver__doomsayer`: the far wrist is lost between bell and sleeve; belt and poppets are hidden by the veil; the staff (110 % of standing) may meet the picture's edge or the names in the camp.
5. `hexweaver__mirrorhex`: the orange light on the face is painted in; in the game the fire adds its own. If it is too much, take it out (`mirrorhex()`, "the fire, thrown by the glass").

**How it was done quickest** (a quarter of an hour a calling)
- Everything rigid is the standing figure's own layer, set down with `from().limb(bone, run, a0, b0, a1, b1)` of `kit_restA.js`: shins, feet, sleeves, mail, trunk, helm. Only laps, cloth on the ground, forearms and open hands are drawn new.
- Look at the runs first: a picture of every numbered run of the standing figure by itself saves reading its module (`draft.js --runs` gives numbers and joints).
- Cut what hangs below the belt off the trunk's run with `R.clip` and draw it lying (tabard, cords, badge).
- Count the gear against the standing figure at the end: both maces and one poppet had been forgotten.

**Traps beyond the README's**
- `H.seat(...)` stays set. Before `H.P(...)` or `H.put(...)` for the trunk call `H.seat(body)` again, or the piece lands somewhere else (a breastplate hung in the air).
- `soft()` spreads past the thing it lies on: put it inside `R.clip`.
- `fetch.py` without `--wait` says "NO FINAL" in `take.py` until the run is through (3 to 6 minutes). Compare the "@number".

**The missing ones: what is known already**
- Vessel paths: `require('../worlds/hero_paths_B').heroes`, keys `vessel_hearth|mouth|whole`, built by `hero_vessel_X.js concept()`; colours in its `C`. Same joints as the base Vessel, so its rest (`vessel.js`: trunk down by 216, haunch on the heels, hands with `hand6`) can carry them. Useful runs: hearth 0 nimbus, 12 breast, 13 girdle, 19/20 head, 34 hood, 33 morse, 27/29 mantle fronts (draw new, spread on the ground); mouth 1 roll on the back, 16 dalmatic breast, 18 strap, 19 head, 22 collar, 31 the scroll (lettered: lay it aslant, mirrored on the right of the fire); whole 1 beam with both pans AND the mantle's hanging end in one run (cut apart with `R.clip`), 18/19 mantle, 21 head, 25 crown.
- Billman: `worlds/hero_billman.js`, Pursuivant: `worlds/hero_pursuivant.js`; not opened. By rule 15 the bill lies in the arm or on the shoulder, the pack-board stays strapped on and stands on the ground behind the seat.

