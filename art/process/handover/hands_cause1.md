# Hands, cause 1 (the fists of kit_rime2.js): where it stands, 2026-12-24, 11:15
The check itself: `hands.md`. Causes 2 to 4: `hands_cause2to4.md` (another helper).

## State: all 41 figures of the list are drawn anew, A and B
Reviewer (his answers: /home/claude/team/review/hands1.md, on that machine only): barrow_thane A-. Batch 1 (27 figures): 22 passed at A-, 5 came back at B+ (fleet_marine f, deck_hand n f, frozen_whaler f, obsidian_maiden n, ephemeris_clerk n) and are mended.
Batch 2: those five again, and wind_seller, icewed_captain, stopped_pilgrim, horologist, drowned_drummer, strand_wife, steam_wraith, berserker, barrow_king, gravedigger, the_swollen, capstan_gang, the_shrouds, the_broadside, last_prize.
See the end of this page for what still waits.

## The functions: `art/party/worlds/kit_fist.js` (the old `fist()` is untouched; good figures go on using it)
- `regrasp(f, [W, c, a, s, opts], W, c, ha, s, C, o)`: the new hand in place of an old `fist()`; the first list is the old call, so that the figure's chance numbers stay as they were. `grasp` draws only the hand. `ha` points toward the THUMB's end of the haft.
- `o.side` 'l' | 'r' as the player sees it (a foe faces left: near = l, far = r), `o.view` 'back' | 'palm'. **Near hands show the back, far hands the palm side**: that is right for nearly every grip. `o.auto: true` turns `ha` round by itself when it disagrees with side and view.
- `o.el` the elbow, always give it. `o.lo` / `o.near` (0.28 / 0.66): lower both (0.2 / 0.5) when the haft runs nearly in line with the arm (sabre, club, cane held low), else the wrist runs away up the arm. `o.out` a direction for the fingers.
- **How the wrist ends (what the reviewer sees first).** Sleeve: `o.mouth: [[x, y], [x, y]]` the cuff's edge, the hand shows only in front of it, with a shadow; for kit_fleet2's rolled cuffs put the mouth at the cuff's middle (`bow: 0`) and draw the cuff once more with `recuff(f, bone, e, d, r, h, tones)`.
  Bare arm: nothing to do, it runs over into the arm (`o.fade` 0.3; `o.arm` how broad, `o.back` how far it stays whole). Hand drawn before the sleeve: `fade: 0`.
- `bar(c, a, s, o)`: the same as a `hand_n:` of a sailor (kit_fleet_men, kit_coast2); `o.old: [c, a, s]` when you moved it.
- `openPalm`, `openBack`: `hand()` of kit_rime2 with a thumb that grows out of the wrist. `aside(f, draw, was)`: draw anything new with its own chance numbers.
- Check: `node rc.js <file>` (in my scratch; ten lines: build the old and the new script, compare the next three `f.r()`) says whether anything else in the figure can have moved.

## Drafts
- On GitHub: `render 'cmd x1 NODE_PATH=$(npm root -g) node art/process/team/hand_crops.js /tmp/shots/x1 600 wrecker cragsman'`: every hand of a figure, large, 3 minutes. Finals: `figures --px 1.5 <key>`; look with `hands_sheet.py <out> --single <key>`.
- `render_rig.js`: pages were 18000 wide for the coast's figures (a half-plane inside a clip), an hour each; now at most 400 beyond the canvas, 3 minutes.

## Traps
- A turned rest grip changes every blow: look at the pose strip (done for jotun_thane, mead_bearer, barrow_thane, icewed_captain, the_swollen: all hold).
- Creases, veins and dirt drawn for the OLD wrist lie across the new one: look for strokes on the forearm's bone near W.
- Folded arms in kit_* `man()`: the upper sleeve covers the forearm; draw cuff and forearm once more in front (the_broadside, gunner 1).
