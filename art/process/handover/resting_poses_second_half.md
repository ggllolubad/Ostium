# Heroes at rest by the camp fire, second half (Duelist, Elementalist, Alchemist, Oracle)
State of 2026-12-24, about 09:45. The guide is `art/party/rest/README.md`; this is only what stands and what is missing. Mark to reach: A-, by the reviewer (`/home/claude/team/review/rest.md`, `rest2.md`).

| Figure | State |
|---|---|
| `duelist`, `__executioner`, `elementalist`, `__accumulator`, `__prismatic` | A-, touch-ups made |
| `duelist__bladedancer`, `__bloodletter`, `elementalist__catalyst` | were B+; legs, waist and thigh redrawn, back with the reviewer |
| `alchemist`, `alchemist__plaguewright` | A-, touch-ups made |
| `alchemist__apothecary`, `alchemist__transmuter` | were B+; far sleeve and legs redrawn, back with the reviewer |
| `oracle`, `oracle__augur`, `oracle__fatebinder` | A-, touch-ups made |
| `oracle__chronomancer` | was B+; hand at the dial and staff redrawn, back with the reviewer |

`check.js` passes for all sixteen. Motions are written for all sixteen (`motions.py`) but **not yet looked at in the game**: hands sliding off what they hold, a tip leaving the ground.
Not begun by anybody: `billman` and `pursuivant` with their paths.

## Where a pose differs from the first plan (the README's rows are corrected)
- `alchemist` sits on the ground, not on a pack: from a pack his arms do not reach the tap of a still that stands on the ground. The still has three folding iron legs and its outlet turned to the front.
- `alchemist__transmuter`: the elbow is on the low pack; the brass-bound casket from his belt stands beside it.
- `oracle__fatebinder`: the closed ledger of the standing figure is drawn open; its lines are strokes, not letters.
- `duelist`: the rapier hangs from the hand over the raised knee, point on the ground. `elementalist__catalyst`: knees up, boots flat.
- Wide ones: Duelist, Accumulator and Transmuter are 450 to 480 units. Give them the inner place or set the places 20 to 30 px farther apart.

## Tools made here (take them)
- `kit_hands.js` with `anchor: 'pinch'` and `dry: true` first: put the FINGERS where the thing is and let the wrist follow, then draw the arm to `.wrist`. `back` 100 is a hand from above, 140 to 170 the palm side, 20 the back, -64 an open palm turned up.
- In `alchemist.js`: `gaunt` (leather gauntlet), `bracer`, `pot`, `leaf`, `fur`. In `oracle.js`: `wideArm`, `foreOver` (a forearm folded up in front of its own upper arm), `raven` (wings folded), `glass`.

## Traps
- `H.P()` follows the LAST `H.seat()` or `U.stamp()`. Fix it once: `BP = R.where(body)`.
- A run clipped with a box: another piece of the same run may lie in the box's corner and come out as a scrap without an outline (the Bloodletter's smock was in the belt's run).
- `R.clip` splices what was drawn: never change the bone inside it more than once, and never wrap `leg()` in it. To cut at the ground use `above()` in `duelist.js`.
- A filter that lightens (`shadeBones` with a pale colour) on the clipped far leg made it transparent. Lay a flat of light over it instead.
- A flat shadow (`on:` of a hand, `U.soft`) shows on empty air if the hand hangs over an edge.
- Belts and ropes end as sawn-off rods unless they run on past the outline and are clipped by it, or go under a fold drawn after them.
- A syntax error in any file here stops `check.js` and `draft.js` for every figure: `node --check` first.
