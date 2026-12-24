# Heroes at rest by the camp fire, second half (Duelist, Elementalist, Oracle, Alchemist)
State of 2026-12-24, when Cole changed chats. The guide is `art/party/rest/README.md`; this is only what stands and what is missing. Picture: `pics/rest_second_half.jpg`.
Cole has seen and passed the first three ("you can build the other positions"). **He has not seen these eight, and no reviewer has graded them.** Mark to reach: A-.

| Figure | State |
|---|---|
| `duelist`, `__bladedancer`, `__executioner`, `__bloodletter` | drawn, final pictures, rig data and motions on the branch. Ungraded |
| `elementalist`, `__accumulator`, `__catalyst`, `__prismatic` | drawn, final pictures, rig data and motions on the branch. Ungraded |
| `alchemist`, `__apothecary`, `__plaguewright`, `__transmuter` | **not begun** |
| `oracle`, `__augur`, `__chronomancer`, `__fatebinder` | **not begun** |

`check.js` passes for all eight (legs and arms). The motions have been written but **never played**: look at each once in the game (hands sliding off what they hold, a tip leaving the ground).

## Where a pose differs from its README row
- `duelist`: the rapier is not laid along the leg but hangs from the right hand over the raised knee, point on the ground, held; the dagger lies beside him.
- `duelist__bladedancer`: the second sword lies sheathed behind, without its hilt showing.
- `elementalist__accumulator`: the right palm lies on the brass; the left hand is on the tap of the hose, not on the vessel's own valve (out of reach).
- `elementalist__catalyst`: knees up and boots flat, not soles together.
- `elementalist__prismatic`: the light in the rings is darkened to an ember by a flat laid over it.

## Weakest first
1. `__bladedancer`: the crossed legs. Boot and thigh are one dark mass; it reads as sitting, not at once as cross-legged. The knee hangs a little above the ground.
2. `__accumulator`: 480 units wide with the vessel, over the 430 allowed: check its neighbour's place. The coat over the lap is plain beside the rest.
3. `__bloodletter`: the strop from the belt is thin at camp size; smock and apron meet untidily under the belt.
4. `elementalist`: from the front the robe falls almost straight from the knees; the squat reads through arms and back more than through legs.
5. `duelist`: a wide figure (about 480), and his grown shoulder covers the chin.

6. In the company pictures wide figures touch their neighbours: the Duelist's cape lies over the Bulwark's boots, the Prismatic's cloak reaches the Hexweaver's toe, the Elementalist's satchel the Executioner's sword.
   Give wide ones the inner place or set the places 20 to 30 px farther apart. The Accumulator's loose cord hangs a few units below the ground line.

## The two new kits (use them for the eight that are missing)
- `kit_hands.js`: `hand(f, at, {...})`, the hand built in space, so thumb, side and finger count cannot go wrong. All options stand in its head. `side: 'R'` is the near arm, `'L'` the far one. Start with
  `held(f, wrist, {...}, (middle, axis) => ...)`: it says where a held bar must run. Keep `dir` within about 35 degrees of the forearm's own direction, or the wrist looks broken. Look at every hand at 4 to 5 times.
- `kit_puppet.js`: `limbTo` lays the standing figure's own thigh, shin and boot into the new pose; `stamp` sets any piece down turned; `soft` a soft shadow of any shape; `band` a sash or strap.

## Traps
- `H.P()` follows the LAST `H.seat()` or `U.stamp()`. Fix it once: `BP = R.where(body)`, and use `BP` for shoulders, belt and neck.
- Runs of the duelists' far leg: run 8 (7 in the Bloodletter) also carries loose fold lines of the thigh; leave it out and use the boot run only.
- A syntax error in any file here stops `check.js` and `draft.js` for every figure: `node --check` first.
- A clip cut across cloth in the open shows as a straight edge: end it under another piece.
- `lid()` needs the head's own frame (middle, angle, height). It differs per path: Elementalist [338,232] 0.4; Accumulator [401.4,267.8] 0.62; Catalyst [312.3,226.1] 0.04; Prismatic [338,232] 0.14; Duelists [296,210] -0.1 (height 96, the others 94).

## Next
Alchemist, then Oracle, by the README's rows (a still, a birdcage and a wicker frame rest on the ground on their own bottom; nothing sticks in it). Then companies of four in the camp picture, then the reviewer.
