# Hands, cause 1 (the fists of kit_rime2.js): where it stands, 2026-12-23, 23:35
The check itself, with every fault and the order of work: `hands.md` beside this file. Causes 2 to 4: `hands_cause2to4.md` (another helper).

## Mended: 1 figure
**barrow_thane, both hands** (picture: `pics/hands_fixed_1.jpg`). Flail hand: neutral grip, palm side to us, haft upright and leaning back 27 degrees, one of the three weights hangs behind the arm.
Belt hand: a whole left hand, back to us, four fingers over the belt, thumb toward the buckle. Old and new compared at draft size: outside the hands, flail and chains nothing changed.
Bones, parents and pivots are the same, only `chain_1..3` hang at the haft's new end. 4K pictures, light maps and joint rims are new.
Motions (`data/motions/foe_barrow_thane.json`, same numbers in `tools/anim/hand/barrow.py`): the third number of each aim follows the new grip, and `"wrist": 40` keeps the hand from bending further.
Seen in the game's own poses (foe_strip): the grip holds in all of them. **Weakest point:** in the heavy hit the three weights swing behind his helm for a moment.
**Not yet graded by anyone but its maker: the reviewer must see him blind.**

## Waiting: everything else of cause 1, not begun
- **A first:** wind_seller n f, icewed_captain f n, stopped_pilgrim n, horologist n f, drum_seer f, jotun_thane n, galley_cook n f, frost_selkie f, herald_of_heaven n. Own drawing by hand: firstbreaker n f, mead_bearer n.
- **Then B:** cragsman, drowned_drummer, strand_wife, wrecker, last_prize, frozen_whaler, deck_hand, fleet_marine, sailmaker, ships_surgeon, capstan_gang, the_shrouds, the_broadside, obsidian_maiden, rime_thrall,
  steam_wraith, berserker, fire_setter, barrow_king, barrow_draugr, gravedigger, the_swollen, rime_colossus, clock_jack, speculum_bearer, ephemeris_clerk, great_refractor, hearth_grandmother, sledge_hauler, snow_house_builder.
  What each should become stands in the table of `hands.md`.

## The new function: `art/party/worlds/kit_fist.js`
`fist()` in kit_rime2.js is untouched; good figures go on using it. Move the faulty callers one by one:
```js
const { regrasp } = require('./kit_fist');
// was: fist(f, W, c, a, s, C, opts)
regrasp(f, [W, c, a, s, opts], W, c, a + Math.PI, s, C, { side: 'l', el: ELBOW, name: 'wind_seller n' });
```
- `grasp(f, W, c, ha, s, C, o)` draws the hand. **ha points toward the THUMB's end of the haft** (the old `a` pointed the other way, hence + PI; where the old thumb was on the wrong side, leave `a` as it is).
- `o.view: 'palm'` for a hand seen from the fingertips' side (most far hands), else the back. `o.side: 'l'|'r'` is the hand as the PLAYER sees it (a foe faces left: near = l, far = r); a wrong thumb prints a warning when the script is run.
  `o.flip: false` for a script that draws the figure already facing left.
- `o.el` the elbow: with it a wrist that lies too near the haft is moved back along the forearm. `o.out` a direction for the fingers if they still come out the wrong way.
- `o.thumb: 'over' | 'up' | false`, `o.tuck` (over 1: tighter or longer fingers), `o.nails: null` for gloves, `o.wr` wrist, `o.over(d, P)` marks, `o.lk` line weight as before.
- `regrasp` = grasp in place of an old fist. `aside(f, draw, was)` = the same for any new piece: it gives the piece its own chance numbers and uses up the figure's as before, so rust, fur and folds elsewhere stay as they were.
  `was` is the old drawing as a function, or how many numbers it took.

## How to do one figure (about 10 minutes, several at once on GitHub)
1. `NODE_PATH=$(npm root -g) node art/process/team/hand_draft.js out.png <module> <key> 0.6` (whole), then `... 2 x y w h` on the hand. One or two seconds each.
2. Ship the script, `render 'figures --px 1.5 <key> ...'` (never below `px` in data/rigs_li), `fetch.py --wait <key>`; look at 1:1 with `hands_sheet.py <out> --single <key>`.
3. Compare old and new; run the pose strip if a weapon was turned; ship `assets/art/rigs_li/<key> data/rigs_li/<key>.json`.

## Traps
- The haft must cross the forearm at 40 degrees or more, or no hand can hold it so. Turning a haft moves the pivots of what hangs from its end.
- A turned rest grip changes every blow: `motion_player.gd` aims the haft, so the hand bends by the difference from the new rest. Keep haft and forearm within about 20 degrees at the moment of the blow and 50 behind the head; set `"wrist"`.
- The old fists were often drawn too large (the Thane's belt hand 118, now 92). Four fingers are about 0.4 of the head's height.
- Before-pictures of all cause 1 figures: in the branch's history before this commit.
