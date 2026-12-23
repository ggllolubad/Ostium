# Duelist (batch "du") cheat sheet (2026-12-21, repair batch 1)
- Rig `duelist`, faces right (mirror: true = left), at = hips. At scale 1: head top y -308, near shoulder (13, -183), far shoulder (-34, -176), a fist reaches 165, ankle 278, sole 325. All bones exist, both arms and legs real.
- Use parts_du2 `U.fit(C, 'duelist', pose, o, { n, f, feet: { n, f }, knee, heel, aimN, aimF, flip })`: both arms, both legs solved, blade aimed (deg). Shortfalls and wrists over 70 in /tmp/du.log. o.rot past 9 works here (leaps, falls);
  the shared probe clamps it. R.top(['hand_n']) puts the fist back over a hilt; hide rapier and dagger and draw `U.rapier(C, fist, deg, length, { wet: [t0, t1], part })` for any length.
- cape: positive lifts it behind him (62 = flying), sash likewise. Head reads well turned -8..14.
- Wounds: `rent` (a cut laid open along a line, lips and wet inside) + `runs` (thin uneven runs: [x, y, length, width]; root them 5 px inside). Long even slits stacked read as smiles: slope them, keep them narrow, few runs of unequal length.
- Liquids: a gush straight down with a strand each side = octopus or man with arms: throw it in one arc, gobs ahead of it, splash where it lands. `slopSheet` narrow at the lip does it.
- Glass cup: flesh mound with paired marks = a face; blood level drawn as an ellipse. Creases fanned round its foot = insect legs (left out). Field furrows as waves = the sea: run them to a vanishing point. Cliffs in even courses = brick.
- Fleam: brass case in the fist, stout shank, one side cutter; blood only on the point or the steel vanishes.
- Things: cupGlass, basin, board (oblique plank, snap), ropeLine, frayed, trough, fleam, carcass, meatHook, slate, breath, frostGrass, persWall (receding wall), cobbles, plaster, lattice.
- Places used once each: alley in rain, barber's shop, gorge with rope bridge, stable yard, slaughterhouse, rooftops, frosted field.
- Stances used: follow-through on back foot, arm level (Lacerate); bent behind a bench; landing on one knee, blade up; boot on trough, arm down to a collar; close crop, arm low forward; body flat out in the air; up from one knee, rising thrust.

## Urgent batch, 2026-12-22 (drag_to_the_block, second staging): parts_x1.js
- Place: scaffold (town roofs, rail, boards). Thing: chopBlock, big in the near foreground, the axe's edge down in its top (battleAxe with the haft low, W 88). The foe is driven back by a level sword and looks round at the block: nobody touches, nobody kneels. Stance used: walking forward behind a level blade.

## Urgent batch 2, 2026-12-22 (hanging_day, condemned, drag_them_up): parts_x2.js
- Places: quay (+ treadwheel), woodEdge (+ trodden path, grass, oakTrunk), dungeonStair. Things: netLoad, cask, wireSnare, peg, mallet, greatSword (lugs), manacle (back / front round a blade), chalkX.
- Stances used: low cut, blade level, back arm out; down on one knee, both hands on a raised mallet; leaning back up a stair, both hands on a chain.
- A fist closed on top of an upright peg, or a tool held level at the lap, reads crude: lift the tool overhead. A chain's loose tail goes nowhere near his lap: stop it two links past the fist.
- Second try (no foe near a chain or wire): hedgeBank + rabbitSnare; bigCuff (two jaws, 'back' / 'front') on greatSword k 2.75, chain to a fist at the frame edge (take the fist's real place from R.bbox('hand_n')). A bare-looking hand with red bands at the wrist = a bound wrist: grey glove, stitched cuff.
- Fix round 2: thin wire must be dark and thick (15 px with its ink, on pale mud) to live at 117 px; three drops at most; its tail bends down to a low tie on the peg (straight = a magnifying glass). `hopTrack` = rabbit prints.

## Batch du-b1, 2026-12-22: parts_du3.js
- Places: guardroom, waterStairs, lists (tournament), marketSquare, sickRoom + sill, barberBack, bathHouse, duelGround; feastHall and hall from others. Things: brazier (coals), hotBlade, goblet, bowl, leech, through (point out of a back), pinch (cloth round a hilt), gapArmour + gapBlade, burstSeam, curtain + redPool (a pour), bloodFan (a fling), drip.
- Stances used: full lunge mirrored; leaning back, arm down a blade; cup flung high; forearm along a sill; bowl shoved forward; close face; backing down steps behind a buckler; leap with both hands; low rising thrust; run past, blade swept back.
- Blood: wetMass with tear over 10 reads as raw meat or a sausage, and one thick pour as a red leg. Fling = `bloodFan` (smooth tongues to a point); pour = `curtain` (joined at the top, ropes of unequal length). A lens-shaped wound under a hood = a grinning mouth: slope it.
- Folds drawn as lit rays all round a hilt = a spider: only below and behind it. bareArm's `at(t)` is NaN for t < 0, so a cuff there vanishes without a warning.
- After fit, read the "arms" shortfall in /tmp/du.log before drawing the rapier: 65 px short left it hanging in the air. Blade swept back with the far arm out is now used in three cards here (full_letting, drain_the_bowl, fall_back_in_guard): rest it.
- Second round: a wide wound with a pour under it = a body cut in half; use `slit` + `thinRun`s and let the water (`redWater`) carry the amount. Two solid tongues of thrown blood = a claw: `tornSheet` (thin, holed, threads, drops, mist; pass M.eyesAt so nothing covers the eyes). Leeches lie flat, both ends down (`flatLeech`); standing up = snakes, ribs crossed by stripes = grenades. A bared arm needs its whole sleeve from the shoulder (`sleeveTo`).
- Leeches, third round: `ringLeech` (head pad, fat finely ringed middle, thin trailing tail, broken highlight) replaces `flatLeech` (mussels, straps). Gentle S bends: a C bend with heavy rings = a shrimp. Leave a leech's width of bare skin between them or they merge into a band at 117 px.

## Batch du-b2, 2026-12-22: parts_du4.js
- Places: innRoom table, hillFort + drystone, noonCourt, courtRoom + judgeBench, granary, stormTower, shipDeck, vigil (chapel), highBridge, surgery, sunsetRoad. Things: whiteFlag (cut), gauntlet, dustTrail, lightRiver (bolt), sawBlade, widePair (big blade close), brassBalance (rigid, no cord), sheathing + scabbardAt + hanger, redCloth, emptyCloak (a fallen foe without a body).
- Stances used: tucked leap; lunge stopped at a cut; arms wide, palms open; leaning over a bench; past and turned; body flat behind the blade; saw pushed level; two blades crossed under the eyes; bent back between blades; balance held up; hilt high, scabbard at the side.
- Crossed blades: put the crossing under the chin so both eyes stay clear. An axe head or a foe's raised arm lands on a face easily: check every face after placing weapons. A sword from behind goes at his shins, never at hip height.
- Fixes: a fallen foe = `emptyCloak`: hood sunk flat, two limp flat sleeves (no round cuff holes: pipes), wide flat hem (a tapering ribbed body = a worm, all straight facets = rocks). A rag is stained in streaks where steel was wiped, not dots. A blade that misses needs clear sky between it and him: hide the cape if it hangs across the gap. A sword stuck in the floor needs broken stone and a shadow at its foot.

## Live repairs 12, 2026-12-22: parts_fix7.js
- Places, once each: longCell (prison cell by moonlight, tallies on the walls), grindShop (blade grinder's, hatch open on a red sky), salleHall (fencing hall, morning), towerLeads (prison tower at daybreak, ravens), vineyard (harvest, low sun), gorge + burntBridge (timber bridge fallen in, alight). `slabs` = a floor to a vanishing point, chequered or not.
- Hands: wrapGlove (fingers over the front of a stem), flatGlove (palm down on a top), brimGlove ('under' before the thing, 'over' after). hilt (guard at G, pommel at P from the fist) + broadBlade: draw both, then R.top(['hand_n']), so grip and pommel show either side of the fist. wristArm = bareArm and hand6 as one skin.
- Things: sandGlass, razorShield + pierced (a forearm driven on a blade), plumedHat, stoneCup, strap, cypress, vigil (tapers all on the shelf), neckCut + neckRuns (cut right through: blade first, the foe over it in two clipped halves, the upper one turned a few degrees).
- Wrong reads caught: a far house half behind his head = an upward arrow; five-pointed leaves = stars; a pommel in front of his mouth; blades that cross above the chin.
