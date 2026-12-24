# Heroes at rest by the camp fire: state at the change of chat

## First half: Bulwark, Hexweaver, Vessel, Billman, Pursuivant (state 2026-12-23, 23:45)

Guide: `art/party/rest/README.md` (rules, commands, one line per figure). Sheets: `pics/rest_billman_pursuivant.jpg` (the eight new ones, 2026-12-24) and, older, `pics/rest_first_half.jpg` (each beside its standing figure, companies of four by the fire; below them the pilot three).

| Figure | State (2026-12-24) | Grade |
|---|---|---|
| `bulwark`, `hexweaver`, `vessel` and their nine paths | the reviewer's lists of 08:35 and 09:27 are mended, finals on the branch | A- for eleven; `bulwark__last_bastion` B+ at 09:27, its hand on the mace drawn anew since, handed in again |
| `billman`, `__breaker`, `__hookman`, `__shieldmate`, `pursuivant`, `__arbalester`, `__inquisitor`, `__pyrewarden` | drawn new, finals and rig data on the branch, clips in `motions_soldier.py`; the reviewer's touch-ups made | A- for all eight |

Nothing in the game loads `rest_*` yet. The camp (`spoils`) falls back to the standing figure while one is missing. The motions have been seen playing in the game (2026-12-24, `tests/rest_strip.gd`: still, breath, five moments of the gesture; on GitHub with `render 'look script tests/rest_strip.gd rest_<id> ...'`): no seam opens, no hand leaves what it holds; the Thornguard's chain and the Hearth's mantle were calmed.

**Weak points that stay**
1. `vessel__mouth`: mirrored on the right of the fire, the two gilt initials on the breast (E, V) stand reversed; best kept on the left.
2. `bulwark__last_bastion`, `pursuivant__arbalester`, `billman__breaker`: 440 to 475 units wide, a little over rule 11's 430: not two of them side by side.
3. All four Billmen, the Prismatic and the Doomsayer carry a pole as high as when standing: it may meet the camp's upper edge or its words.
4. `pursuivant` and paths: the crossbow lies spanned with its bolt, as the standing figure carries it (it is that figure's own piece).

**How it was done quickest** (a quarter of an hour a calling)
- Everything rigid is the standing figure's own layer, set down with `from().limb(bone, run, a0, b0, a1, b1)` of `kit_restA.js`: shins, feet, sleeves, mail, trunk, helm. Only laps, cloth on the ground, forearms and open hands are drawn new.
- Look at the runs first: a picture of every numbered run of the standing figure by itself saves reading its module (`kit_draft.js --sheet`).
- Cut what hangs below the belt off the trunk's run with `R.clip` and draw it lying (tabard, cords, badge).
- Count the gear against the standing figure at the end: both maces and one poppet had been forgotten.

**Traps beyond the README's**
- `H.seat(...)` stays set. Before `H.P(...)` or `H.put(...)` for the trunk call `H.seat(body)` again, or the piece lands somewhere else (a breastplate hung in the air).
- `soft()` spreads past the thing it lies on: put it inside `R.clip`.
- `fetch.py` without `--wait` says "NO FINAL" in `take.py` until the run is through (3 to 6 minutes). Compare the "@number".

**Billman and Pursuivant: how they are built** (`billman.js`, `pursuivant.js`, `kit_soldier.js`)
- `RUN` names the run numbers of each path's standing figure, `ST` its joints. If the card chat redraws `worlds/hero_billman.js` or `hero_pursuivant.js`, look at the run sheet again (`kit_draft.js --sheet`).
- `cut()` takes one piece out of a run along an outline (belt, dagger, quiver, seals) and lays it where it falls; `belt()` does so for the Pursuivant.
- Two rows of a `sheet()` must run the same way (left to right); `right:` goes from the top's end DOWN to the hem's end. Reversed, a loose leaf of cloth floats above the knee.
- `T2.setSleeve` puts a white patch on the elbow; `softElbow` turns it down.
