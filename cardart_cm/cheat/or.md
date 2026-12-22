# Oracle (batch "or") cheat sheet
- Rigs: oracle (and oracle_chronomancer: chest clock, staff, small hourglass; oracle_fatebinder). The Oracle rigs
  show no legs: kneeling uses the skirt technique in parts_or (skirt bone swung forward, cut at the floor).
- Cut-out holes: patched copies in CM/trace/or_fix/. Run t_or_entrails.py AFTER t_or_fix.py, never t_or_fix.py alone.
- O.foeShadow makes hy.foe log a false "head outside the window" warning: ignore it. hy.foeAt with feet but no fit
  matches only x: check y yourself. Single-pass lit filter: O.drawLit (nesting K.lit after a rig clips prop halos).
- surf `wind` measures half-width from the whole bone (too wide on bell sleeves): use parts_or windCol.
- or_borrowed_time is the existing card Midnight Oil (exhaust batch owns it): never draw it here.
- Stances: CM/sheets/stance_or.txt. Standing-left-upright with a forward arm is used up.
- Passed references: CM/out/or/_full/or_forewarn.png, or_red_letter.png, or_hollow_gaze.png, or_unmaking.png.
- Crouched and kneeling are each used twice (limit reached). Seated reads as a plank; avoid. Grip: the rig's fist
  always grips square to the forearm (no pushing along a rod). Redraw arms with R.over(..., halo=true).
- New helpers: wall, wallShadow (cast a foe's shadow on a wall), coil, gutHeap.
- More passed references: or_stopped_sand.png, or_starlit_ward.png, or_skipped_tooth.png.
- hy.foe's cleaver edge faces away from a downward stroke in chop/hack: draw the foe with weapon:'none' and your own
  cleaver, edge leading. A rig drawn after a foe washes out overlapping foe eyes: draw the foe on top with a hole.
- "Thing hanging from the fist" is used up (second_hand, starlit_ward). Head close-up used twice (limit).
- More passed references: or_tapestry.png, or_unheeded_warning.png, or_trade_on_tomorrow.png.
- Far arm raised (any form) is over its limit: second_hand, starlit_ward, cut_the_cord, dread_vision, gathering_thread.
  Far fist forward at chest/waist: quiet_hour, stolen_hour (limit).
- The plain oracle rig's robe_front stretches into a board when the far hand moves: hide it.
- O.reach: score goes INSIDE the options object { ua, fa, score }.
- hy.foeAt(..., {fit:true}) can pick a foe over 560 px tall: check the height.
- More passed references: or_quiet_hour.png, or_stolen_hour.png, or_cut_the_cord.png.
- Stances also used: arms hanging mirrored (eclipse), near arm hanging wide (written_ahead), pure still life (2: trade_on_tomorrow, rubric_capital: limit).
- Helpers: foeMap (warp a foe from its own frame), crow, tube, steel cleavers via parts_hx steelCleaver.
- More passed references: or_collapse.png, or_forestalled.png, or_augury_of_birds.png, or_rewind.png.
- Used up: crook/staff stance (augury_of_birds, clock_face). Lying allies read as a grey heap at 117 px.
- O.hero(...).put() on an unmirrored rig draws a rotated figure upright (hy.hero clamps rot) while the probe's joints
  are rotated: draw rotated figures through R.over(all bones, true).
- More passed references: or_painted_eye.png, or_accelerate.png, or_read_the_signs.png.
- upperarm_f has no polygon in oracle/augur/fatebinder (a visible far arm floats from the elbow). Oracle/Elementalist
  foot bboxes sit ~300 px below the hem at scale 1: place by foot/shin only. S.knot reads as a bead: use cordKnot.
- Used: crouch x2 (limit), face-to-face two-shot x2 (limit).
- More passed references: or_red_knot.png, or_scarlet_line.png, or_spill_the_ink.png.
## Repair batch, 2026-12-21: use parts_or2.js
- `O.orac(C, 'oracle' | 'oracle_augur' | 'oracle_chronomancer' | 'oracle_fatebinder', { torso, head }, { at, scale, mirror, hide }, { n, f, open: 'n'|'f'|'nf', wn, wf, off })`: both arms real and exact (the rig has no far upper arm: the far one is the near
  arm's drawing on the far shoulder, darker). It hides robe_front, hourglass and staff itself. At scale 1: hips at `at`, head top -300, near shoulder (-34, -138), a fist reaches about 178, sole +300. R.draw(), R.topN() / R.topF(), R.F.top(['hand_n']) = the far hand alone.
- `palm(C, wrist, deg, k, { skin, spread, curl, flip })` = an open bare hand for anybody (used for the Hexweaver too: hide hand_n / hand_f and draw it at R.J('hand_n')).
- Birds: `bird(C, middle, deg, length, 'shrike' | 'magpie', { near, far wings, tail, feet, head, gape, inBeak })`, real layered feathers. `wing` and `feather` alone for others.
- Things: thorn, thornLimbs, prey, waterBasin (inside(fn) draws a reflection), redThread, wound, snarl, cutLetter + redLetter, desk, quillPen, gear, pendulum, lever, handBell, ring, fieldDrum, knuckle, pouch, stoneJar, muckBurst.
- Places used once each: heath, wellHouse, crossroads, loomRoom, scriptorium, clockTower, plagueStreet, tent, demijohns (cellar).
- Wrong reads caught: muck in tapering streaked jets from one point = lettuce or celery; five lobes = a glove; one long lobe = a dinosaur's neck. Use a lumpy mass with bubbles, sticky strings and loose gobs. A torn jar rim in even zigzags = an egg hatching or teeth.
  Slicing a figure sideways for a stutter = a broken screen: use whole solid copies, each with its own rim colour. Clock numerals get muddled: plain bars, double at 12, 3, 6, 9. A brass bob with a boss in its middle = a cymbal.

## Urgent batch, 2026-12-22 (dread_vision, cut_the_cord): parts_x1.js
- Places: hillGrave, spinRoom (cam). Things: openCoffin (who lies in it drawn by fn), shears (rings under the fists: put `up` / `dn` rings where the arms reach, then R.topF / R.topN), ashAway (a figure going to ash from the feet up).
- NOT for foes: puppetLoft, wristRope (foes strung up or bound are out, FAULTS 12).
- A picture inside cloth: clip to the cloth, draw it bright, then long soft folds over it. Foe seen from behind close up (rear: true, both sleeves drawn after) is a good way to look with it.
- Shears must end short of the hood: over the face they read as stabbing. Stances used: cloak flung wide, far arm out; two fists in shear rings.

## Urgent batch 2, 2026-12-22 (stall, accelerate): parts_x2.js
- Places: cattlePen (cow), postRoad. Things: whipLash (tapered braid), rope through a cleaver's hanging hole (steelCleaver returns q: hole = q(94, 4)).
- Stances used: upright, both hands on a level rope; whip arm up and forward (chronomancer). Rope and lash end on steel only, 60 px or more from any hood.
- A second hero's blade must not end at the hip of the one in front: carry it upright.
- Second half: loomField + overKnot (s 21: at 34 the knot opened into a ring), hands = parts_al3 gloveHand with bare skin and PINCH, sleeves drawn AFTER the hands. Second try: horseBack (a harnessed horse from the box, behind and above; light coat or the volume is lost), sliding stall door = plankLeaf with its free edge toward her. Open palms on a door: orac open 'nf', wn / wf about -55.
- Fix round 2: the oracle skirt's front panel stands up as a pale tongue when she leans: cover it with a straight robe fall (or_stall). Hands on a thing: hide hand_n, then parts_al3 gloveHand (skin sk, k 0.4 to 0.46) from R.J('hand_n') / R.F.J('hand_n'), back of the hand to us. Horses = `teamHorse` (head in profile, round haunches, full tail, little harness); horseBack reads as a chair.

## B+ redraws, first half, 2026-12-22 (13 cards): parts_or3.js
- Places, once each: coatPassage, dawnStudy + deskTop, observatory, cornNoon + corn, haruspexTemple, cloisterWalk, orreryRoom, countRoom, judgmentHall, shingleBeach + pebbles, clockYard, sandLibrary + dune, steepleView + parapet + spire.
- Things: decoy, levelCandle, wickFlame, sheet, telescope, blackHole, gathered (a robe dragged into a point), blackSun, stoneSlab, fallenCloth, offalDish, fireBowl, speakHorn, orrery, sandGlass (any lean, sand always level; broken: a hole; top: false = lid off), emptyRobe, omenStone (fn draws what the hole shows), longHammer, copperCock, vaneArm.
- fingersRound(C, g, R, { a, k }) = her bare fingers and thumb closed over a bar or an edge: a 0 for a level bar held from below, a -90 for a stone's right edge. Draw: palm (X.body), arm, thing, fingers. Better than the rig's fist whenever the thing does not lie square to the forearm.
- robeFall(C, o.at, o.scale, { m: -1 if mirrored, dx }) hides the pale skirt tongue: dx 0 when she leans 15 deg or more, -30 when she is upright.
- orac with hide: ['hand_n'] loses BOTH hands (the far arm is the near arm's drawing): draw a gloveHand at R.F.J('hand_n') too.
- A crank or lever goes low and out to the side: with the grip at chin height her fists and mouth line up (crude at 117 px).
- A robe torn into strips toward a hole = tentacles; one sheet with folds running into the point = cloth. Even streaks round a black disc = an eye: keep them few, thin and tilted.
- Ripe corn painted blue-violet for shadow = lavender: keep it dull straw. Corona in sharp points = a cartoon sun: broad soft streamers.
- A dune or bank laid over a scene needs its ends below the frame, or its cut sides show as boxes.
- The duelist bent past 50 deg has a square red seat: put the cape over it (cape: -34, sash: -10) or something in front of it.
- A lit red wound with several equal runs = a red table on legs: two or three runs, unequal, dark mouth.
- Stances used: two fists on a low crank; two fists on a long haft; two fists on a glass's frame, swung down; finger under the blindfold (close); one hand on a level bar; palms crushing a bead; palms drawn down over a field; bent over a dish.

## B+ redraws, second half, 2026-12-22 (13 cards and 4 fixes): parts_or3.js
- Places, once each: netLoft, vigilNave, mapRoom + mapTable, alpineHut, clockHall, clockLedge, castleHall, oratory, autumnWood, tailorShop, archiveVault, rainGate, chancery (its .top() draws the desk after whoever stands behind it).
- cuffHand(C, elbow, wrist, w, draw) = the rule for every drawn hand: a sleeve with a dark mouth over the wrist, so no square-cut wrist shows. Draw the rig's own upper arm again first if a table hides it.
- script(C, words, P, { nib, col }) = real words in a book hand on any surface: P(s, t) maps x-heights to the card; onPath(pts, h) makes P for a curve; scriptW(words) for fitting a line. a-v and x only (no j, k, w, y, z).
- Things: candleStand + slimCandle, gutTube + offalBowl, reefKnot + bladeTurns, stub, waft (smoke), kneelRobe, inkFoe / inkKnight (figures drawn on paper), inkSplash, inkBottle, starLantern + starFall, longClock, jack, clothMap + wovenHunter + clothSpear, hoursBook, warnBoard, rippedPlate, bigLedger + scraped + scrapeKnife, crumble, castMantle.
- To look back over a shoulder: hide 'head' and 'hair_queue', draw them alone in a group mirrored about the neck joint (or_blind_spot).
- Wrong reads caught: thin even gut = pasta; ink in long arms = a crawling hand; a spiked helmet with a moustache = a real army's; a skull with four bones round it = a nailed-up skeleton; a painted figure without a hood point or arms = crude; two companions in profile face to face = a kiss (turn them the same way or back to back); a mantle hung level behind heads with an arched front = a puppet stage (one corner blowing, front edge dipping at each throat).
- Light meant to fall on someone goes mostly BEHIND him, with a thin veil in front, or he turns into a ghost.
- Stances used: writing at a desk; pinch at the temple; two hands tying; kneeling, one hand out to a stub; bottle just let go; lantern pole in two fists; one finger out; lever low; tugging a cloth corner; book on an open hand; shrug; drawing a thread; paring knife on a page; throwing a cloak edge; both hands on a roller.
- Last fixes: a pole with a level arm and brace over a figure = a gallows: bend it over in one round crook (or_starlit_ward). A wire from a foe's body straight to her hand = a leash at 117 px, coils = a chain: let it hang slack to a heap on the floor and rise from there (or_unmaking). Smoke goes behind and round figures, never over them (curl). One line of words is enough.
- A book or page faces whoever reads or writes it, not us (Cole, 2026-12-22): P = deskPage({ hy, vx, h, F }, origin, turn) lays it on the desk in metres, then readersBook / flatSheet, writeOn, paredAway, inkFlakes. h from the figure: (y - hy) / h = her px per metre there. Set the pen or knife from the projected end of the writing, then solve the hand from it.
