# Bulwark (batch "bw") cheat sheet (2026-12-22)
- Rig `bulwark`, faces right (mirror: true = left). Bones round the hips at scale 1: head top y -340, near shoulder (-13,-211), fists reach 160 + 85, ankles y +270, soles +320. Standing
  whole figure in frame: scale 0.93, hips y 350, ankles y 556. Close: scale 1.4-1.5, hips y 604-640.
- He has NO far forearm or hand (the bones are empty with or without the door; hiding the door leaves a stump). Do not use rigFig / fig for his arms. Use parts_bw
  `him(C, pose, { at, scale, mirror, rot, feet: { n, f } }, { n: {...}, f: {...} })`: both arms real and solved exactly; the far one is the near arm's drawing on the far shoulder, darker, behind him.
  Arm: { to: [x, y] fist, grip: direction of what it holds (deg), or open: true (+ spread, curl, flip), mace: true, bend: 1 | -1 elbow side, len: forearm stretch 1.25-1.55 }.
  feet = ankles on the card, legs solved, soles flat. Shortfalls and over-turned wrists go to /tmp/bw.log: read it after each render.
- Order: R.shadow() ; R.draw() ; prop ; R.top('n', ['fore', 'hand']) / R.top('f', ['hand']). R.farArm() then R.draw({ far: false }) puts something between. A raised near arm hides
  the face: R.only(['head'], true) last. Points on him: R.J(bone), R.P('torso' | 'head', [figure x, y]), R.sh_n, R.el_n, R.wr_n, R.maceHead_n.
- The mace: grip = the way its head points; grip is not flipped, so a wrist over 75 deg is logged. doorAt(C, p, a, k) = his door alone.
- Things (parts_bw): cuirass (heat stops), anvil, taper (side-on candle), briar ({ under: [[t0, t1]] } passes under mail), mailShirt on its stand, clinker, ironSpike (toward = points at us),
  fur + bearPaw, windSnow, driftOver, iceSlab + snowOn, battleAxe, knotCord, ironGate, rivet, sledge, ironMaiden (3D, leaves at any angle), stake (broken, bloody).
- Places used once each: smithy (in blood_for_iron), chapel, armoury (briar_mail), burntVillage, gatePassage, mountainPass, frozenSea, monk's cell (hair_shirt), ironGate, dungeon, ditch.
- Wrong reads caught: fluting on a breastplate = reeds (use a riveted plackart with a peaked top edge); breastplate with fat rolled edges = leather bag or pot; canes both sides of a neck = antlers;
  rings drawn round a hole in mail = roses; evenly packed slag = a stone wall; hair as broad outlined locks = feathers (three-pointed tufts + fine hairs, no outline); thin long rivet = a hot
  sword (short, fat); a round stain on a bandage = heart or cross; red specks in a dark neck hole = a face with eyes; an ice cap over an axe = a mushroom (draw the axe first, slab over its edge).
- Stances used: bent over tongs; leaning, arm out over cup; shoulder to door; chest out, arms wide; trudging bent; braced behind a wall, mace up; close sledge blow; heaving a leaf shut; ditch, mace up, far arm out.

## Batch bw-2 (2026-12-22)
- Rime and snow: `rimeShell(C, fn, { part: 'back', r })` = a crust past an outline (r 3-6; 12 swallows the figure); `whiten(C, fn, { k, grad })` = hoar on whatever fn draws, ink kept;
  `settle(C, fn, d)` = snow on every upward edge, call it bone by bone (best look for snowed-on figures). part 'front' patches read as camouflage or birch bark on dark cloaks: only on him, coarse, cover < 0.45.
  `ferns` = window frost on a surface (always clip to the arm: A.handPaths); `crust` = a thin lip; `icicle`; `iceBurst` = one flying to pieces.
- Things: breastplate (use instead of cuirass; hang it tilted from one strap: upright in a trough it reads as a pot), stem (long winding briar, `under`; no rings drawn over its ends: roses), linkMail (open rings),
  breakingWheel, club, chips, sword, plankBench, leadRoll, oxYoke + blackSack, battleDoor (splits, blades), rubble, hedge, saintBanner, flatSnow (driven) next to windSnow (streaming).
- Arms from outside the frame: a him() per arm, its shoulder at x -40..-70, then R.top('n', ['upper', 'fore', 'hand'], true). A second him() arm set in the picture without its body reads as a severed arm.
- An axe that bites: choose the bite, then eye = bite - normal * W, haft back from there; sd -1 / 1 decides which way the edge faces.
- Places used once each: execHill, iceCellar, plumberShop, willowBank, eaveHall, hillRoad, breach (gatehouse), sunkenLane, churchWall, moorStones, clearing.

## Urgent batch, 2026-12-22 (keep_the_back_rank): parts_x1.js
- Place: causeway (gate-tower at the left, `clip` draws inside its arch). Thing: frontDoor (outer face of his door, three-quarter, grain, bands, dents, splits at `hits`); bolts in it: PV.bolt with keep [40, 400].
- Stance used: walking backward behind his door, both hands on its back edge.

## Urgent batch 2, 2026-12-22 (pine_and_iron): parts_x2.js
- Place: snowGate (logWall). The library cuts are mostly missing from the game's build folder: a copy of objcut.js with NOFX=1 wrote the barrel to rd/x2_obj; draw it with X2.cutObj and read its trace with X2.tracedMap (same placement as K.obj / surf.js).
- windSnow over a black foe makes it see-through: lay it before the near foe, only a low thin one after.

## Batch bw-b1, 2026-12-22: parts_bw3.js
- Places, once each: churchDoor, turretStair, ditchDusk, tavern (cam), mountainLedge, vaultDoor, siegeField, wallWalk, rainBreach, gateHall (gapAt = boards stove in, behind = who stands outside).
- Things: churchLeaf, buckler (part 'spike' first, then the arm, then 'dish' over his fist), bigCane, halfBench + splinter, greatHorn, gust (snow rolling over like a wave), bigLock, gripHand (a foe's hand, large), iceWeld (clear ice over things), iceBlock (3D, give it a frame G), footSnow, longSword, bloodRuns, stone, caked, mudOn, muddied (turns PV.waterSheet to dirty water), rain, barBracket.
- A blade stuck in something: draw the thing, the blade, then the thing again clipped below a line along the edge, pale lips on the cut. steelCleaver's edge lies on (u.y, -u.x) * side: work it out first, half the time it is the wrong way up.
- An arrow stopped in ice: PV.bolt twice, the inner length at 0.5 opacity, the rest solid, small white cracks where it went in.
- Two hands on a mace held low: maxBend 96 on both arms, or the wrist clamp swings the head off its target. A beam: farArm, beam, body, so it lies across his shoulders.
- Wrong reads caught: spiral gusts of thin lines = wire; mud thrown as thick ropes = hands or dung (dirty water + clods); mud as points = stakes; frost fronds on a wall = fir twigs or feathers (W.frostCreep); a row of frost teeth on a hand = a mouth; even zigzag breaks in boards = a mouth; lens-shaped splinters = leaves; blood wedges beside a fist = a bow tie.
- Blue fills must be strong (#4f86b4, not #6c8094): the card's grade turns greyish blue to brown.
- Stances used: planted behind a leaf, mace back; close, buckler punched up; bent double, mace down; leaning back on a horn; carrying a block at the chest; close, fist on a blade; legs only; beam on the shoulder.

## Batch bw-b2 and four sent back, 2026-12-22: parts_bw4.js
- Places, once each: penitentChapel, coldForge, burningField, snowCross, overGate + merlons, wheelYard, wayside + boxShrine, weldShop. (smithyDoorWinter is free.)
- Things: greatBoot (side on, strap, buckle, heel, toe cap: his rig's boots read as stone pillars when this big), mudBurst, blast (wind as a fan of thin broken streaks), scourge, ironRose (3D), anvilTop, siegeCart, ashStorm, torch, fingerPost, watchSkull (its own seated jaw; A.skull with jaw: false), tongs, hotBarb, thickCandle, scaleBit / scaleCrust.
- Foes in blowing snow: haze only in the layer behind them (haze: 0 in front), or they turn see-through.
- Mud or water never straight up: at 66 degrees or less, or a spurt with a clod over it reads crude. Nothing he grips in his near or far hand level with the belt: raise it to the chest.
- Snow on him: W.settle on torso, head, upper arm and shin, each on its own.
- A hammer landing on his own arm hides the arm and the helm: show it lifted, with the crust already bursting.
- Cracks (hard stop): one wandering line, never a three-stroke jag (sig) and never a stem with arms spreading up or down (life / death stave). A.skull draws a jag by the brow: pass detail: false. A bigCane highlight or a wall crack over a joint can make one too: look at the walls enlarged.
- A post under a bare peaked roof is an upward arrow (tyr): use boxShrine (closed gable, saint in a niche). An arm that must read on a dark ground: vambrace (solid plate) over the rig's forearm, not W.lift. Weld scale = forgeScale + weldSeam, grey, not ice; place weldShop.
- Shoulder under a beam: draw all of him, the beam, then torso + head, far fore + hand, near arm again without halo.
