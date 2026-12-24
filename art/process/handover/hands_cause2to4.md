# Hands, causes 2, 3 and 4: where it stands (2026-12-23, 23:35)

The task: `hands.md` (the check of every hand, with the table of faults). This half: `fist()` and `hand()` of kit_flesh3.js / kit_flesh_dA.js, `wrapFist()` of kit_motionB.js, the Garden's `grip()`, mirrored open hands, and every figure whose fault is not cause 1. Cole's words: hands logical in place and grip, anatomically right, complete (thumb joined, palm there); small touch-ups, no redesign. Not graded by anyone but the maker yet.

## Mended (nine hands on five figures of the Baths; picture: pics/hands_fixed_2.jpg)
| figure | hands |
|---|---|
| bath_mistress | n (A), f |
| strigil_master | n (A), f (was a second left hand) |
| votive_pilgrim | n (A): now over the crutch's cross bar, knuckles up, thumb forward |
| boiled_brute | n (A), f (thumb was on the wrong side) |
| hypocaust_stoker | n, f |
In each of them only the layers hand_n / hand_f changed; bones, pivots and every other layer's drawing are the same to the letter (checked on the SVG). The finished 4K pictures are home and shipped, with rig data, light maps (`_s`) and joint rims drawn anew; old and new were compared layer by layer. **Not done: seen moving (no motion strip) and not graded.**

## Waiting, A first
- **A:** highwayman (n, f), best_families (hand on the floor e, then c d f g), simmering_matron (f), confessor (the great hand), mead_bearer (n), firstbreaker (n, f).
- **Cause 2 (`close`):** lustral_priest n, physic_of_the_waters f, cauldron_bearer n f, great_copper stokers, invalid_countess, tinker f, unburnt_inquisitor f, mole_catcher f, the_gardener n, ladys_fool f, hookline n (its f shows no thumb either).
- **Cause 3 (`hand`):** ladys_fool n, stilt_hall a b, mother_of_brine n, ky_hosteller and ky_hosteller_room n (keeper_hosteller.js; px 2, `--ss 2` for the room), steam_wraith n (kit_rime2's own `hand`).
- **Cause 4, one word each (thumb side):** siren n f, mother_of_brine f, bloated f, steam_nymph f: turn `fl`; leech_barber n: add `fl: -1`; pearl_diver f: `thumb: 1` in openHand; steam_wraith n: `flip`. Each also moves to `H5.hand`, for the thumb's root.
- **Single ones:** choirboy f, anchor_brute f, gas_miner n, gas_burner n f, timberman n, bronze_automaton n, cyclops_smith f, crucible (first glove), cragsman n, wrecker n, gravedigger n f, the_swollen f, clock_jack f, snow_house_builder n, folk_crone n, folk_novice n, folk_digger f; low: turf_wife, stilt_fowler, frog_catcher f (palm side of a far hand).
- Shared with cause 1 (kit_rime2's `fist()`, the other helper): cragsman, clock_jack, and the mirrored f hands of frozen_whaler, deck_hand, ships_surgeon. One of the two takes the whole figure.
- duelist__bloodletter n stays with the card chat.

## The new functions: art/party/worlds/kit_hand5.js
The old functions are untouched; good figures keep them. `const H5 = require('./kit_hand5');` (H is the head's height in most files.)
- **`H5.re(f, () => oldCall, () => newCall)`** puts the new hand in the old one's place. The old call still runs, unseen, so all random numbers after it stay the same and nothing else in the figure moves. Always use it; never delete the old call.
- **`H5.close(f, C, ax, W, s, p, { side: 'n'|'f', E: elbow, view: 'back'|'palm', part })`**: a hand shut on a bar. C, ax, W, s, p as in `fist()`.
  - `side` decides where the thumb lies, so it cannot be mirrored. Near hand: view 'back'. Far hand: 'palm', twice: `part: 'behind'` before the bar is drawn, `part: 'over'` after it, both with the same options.
  - `E` (nearly every old call has its wrist far too near the bar, 0.2 to 0.6 of the fist's breadth): the root of the hand then goes back up the forearm to 0.85 (`reach`) and fades into it.
  - Under a cuff, cup or sleeve the fade would lie on it: `root: 0, fade: 0.1`, `reach` 0.7 or so (boiled_brute, strigil_master, bath_mistress f).
  - When the forearm runs along the bar the fist turns with the arm by up to 40 degrees (`tilt`). If the fingers then go round the wrong side, say which way they point: `v: [0, 1]` (hypocaust_stoker n).
  - Also `ts` (+1/-1 along ax, overrules `side`), `fat`, `wrist` (half width), `nail`, `thumb: false`, `len` (longer fingers for a thick bar).
- **`H5.hand(...)`**: same arguments as kit_flesh3's `hand()`; the thumb grows out of the ball of the hand. Right `fl` (figure drawn facing right, before the flip): near back 1, near palm -1, far back -1, far palm 1. When `fl` turns, `cdir` often has to turn too.

## Notes for the ones waiting (not tried yet)
- highwayman: his far hand is right to show four fingertips and no thumb (palm under the stock, thumb on the far side): only its square planks must go (`close`, palm, `thumb: false`). The near one: back of the hand to us, pointing forward along the stock, thumb over its top, fingers curling down to the lever; try `H5.hand` with strong curls. The rings are drawn after the hands at fixed places on the stock and must move with the fingers.
- best_families calls `hand()` in one helper (line 72), so one change mends most; it draws rings from the returned `J` and `F`, which `H5.hand` returns too.
- mole_catcher, the_gardener, ladys_fool f: `GB.grip` gets `ts`; drop it and give `side` and `E`.
- cauldron_bearer: arms come from below, fingers must go over the top and away: view 'back' for both, thumb below.

## How to work
1. Before / after straight from the scripts, about 2 s a hand: `art/process/team/hand_draft.js` (its first lines say how; the 'before' needs `git archive` of de66242c01).
2. Ship the scripts, then `figures --px 1.5 <keys>` on GitHub, fetch, look at the pictures (`hands_sheet.py --single key:hand_n`), ship `assets/art/rigs_li/<key>` and `data/rigs_li/<key>.json`.
3. Then the reviewer.
Traps: something may be drawn over the hand later (boiled_brute has a second piece of skin over the wrist, line 69; strigil_master has streaks at fixed places). `r --quick` stops at 60 s when the machine is full.
