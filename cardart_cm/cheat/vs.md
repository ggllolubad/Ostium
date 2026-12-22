# Vessel (batch "vs") cheat sheet
- Rig: the stock Vessel rig has open palms only; parts_ey makes closed hands (require it, never edit it).
  parts_ey.vessel has no mirror option: write a wrapper in parts_vs if you need her facing left.
- A near arm held level draws as a long horizontal wool block that hides the far shoulder.
- parts_ey.band knows only toxin, water and lightning bands; pass t by hand for frost; fire and void have none.
- rig.pts() flattens polygons: to clip to a figure's real outline use parts_vs figMask.
- hy.foe(..., {measure:true}) needs the real card C (crashes on a blank Kit.Card).
- Avoid E.cling('lightning') and E.cling('water'). Communion/Ewer arm silhouette is used up.
- Hearth cards must not repeat the exhaust set's Vessel hearth cards (CM/out/ey/_full/ve_*.png).
- Stances: CM/sheets/stance_vs.txt.
- Passed references: CM/out/vs/_full/ve_weigh.png, ve_take_into_me.png, ve_draw_breath.png, CM/out/ey/_full/ve_feretory.png.

## Repairs ve-1 (2026-12-22): use parts_vs2.js
- `monk(C, { torso, head }, { at (hips), scale, mirror, legs }, { n, f })` replaces the rig's body below the neck: robe that follows his legs, two arms solved exactly, bare forearm out of an open sleeve, real fist or palm.
  legs omitted = standing straight; { n: { a }, f: { a } } = striding (ankles); give one leg a knee k at floor height with its ankle behind it = kneeling. Arms: { to, grip | open, bend, len 1-1.5, wrist, curl, spread, flip }.
  bend 1 = elbow low for a hand in front of him; a far hand crossing back over his breast takes bend -1. Far arm behind the robe: hands low in front of a kneeling knee are hidden by it.
  Order: R.draw() ; prop ; R.top('f', ['hand']) ; R.top('n'). R.farArm() first + draw({ far: false }) = his far arm goes under something (a head he cradles). R.mouth/brow/throat/breast(), R.H / R.B points.
- Held courses: `R.veins(s, course, op, from)` (from 0.3-0.86 when a sleeve or robe hides the forearm), `R.heart(course, R)`. Keep halos small: a coloured glow round the wrist reads as a cuff.
- Every piece needs its own seed (SD counter): two figures with the same seed share ids and one turns black.
- hy tilts are clamped: to lay another hero down, draw him upright at [560, 300] inside a rotated group (ve_draw_breath).
- Things: ewer, stoneBowl, reliquary, thurible (censer), curfew, sticks, log, mouthOrgan, bolt, arrowBreak, crack. Places used once: baptistery, templeSteps, siegeCloister, aisle, guestHearth, lampWard, threshFloor,
  winterWood, snowHut, hilltop, altar; dark cell (stoneRoom).
- Wrong reads caught: blanket with three slashes = loaf; coals with a pale dot = eyes; long softGas with few lobes = green beads (n 80); blazeAlong on a long thin path = thorn branch (use PV.flames laid over by the wind); even blue stripes = bars.
- 2026-12-21, last five (parts_du2): `lightFall` / `lightPool` / `lightSplash` (his grace running like water), `fireFall` (poured fire: torn tongues, no outline), `censer` (foot, bowl, peaked pierced lid; slots as leaves: arched ones read as letters D and B),
  `breath` (a thin breath). A palm laid on a head from the front always hides the face: use the shoulder.
- Overflow: one arc from his body to the floor at waist height reads as a man relieving himself; equal spills under a round rim read as a stool. Use a held bowl with a visible DARK stone body, thin runs on it, and one broad torn fall behind it (ve_overfill).
- The duelist lying down: head 15 gives a true profile with the nose straight up (ve_draw_breath).

## Last five (2026-12-22, parts_ve3.js)
- Places used once each: bakehouse, shrineChapel (altar() after him), woodCamp, scriptWindow + slantDesk, cloisterGarth. Things: ash (soft heap, grain, no crack lines), sift, ashShovel, feretory ('lid', 'box', 'front'), longBone, tapers, hearthCake, griddle, split, needle, waxSeal, sealingThings, burstOut.
- Stances used: long shovel level, both fists; both palms up under a bone; behind a griddle, handing over; near forearm laid on a desk, far fist with a needle; lunge, open palm, far fist trailing.
- Light side: `lit: { dx: 7, rim }` puts the bright rim on HIS LEFT whether he is mirrored or not (default -7 = right).
- Wrong reads caught: ash with crack lines = boulder; lattice scoring = waffle (three slashes = bread); a split with short branches on both sides = lizard (let cracks fork forward only); an almond-shaped split = an eye; cup with a drop over it on a seal = a smile; thigh bone with knobs at both ends = dog bone (give it a ball on a neck).
- Companions behind a wide foreground prop (griddle, table) need no legs and leave the prop large.
