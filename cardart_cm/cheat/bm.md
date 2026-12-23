# Billman (batch "bm") cheat sheet (2026-12-22). BM = parts_bm.js
## The figure
- Rig `billman` (paths billman_hookman, _shieldmate, _breaker), faces right (mirror: true = left). Near = his right arm and rear leg; far = his left arm and lead leg. `at` = hips.
  At scale 1 from the hips: head top y -338, near shoulder (-9,-176), far shoulder (75,-180), ankles y +235, soles +262. A fist reaches 217 (arms 112 + 105). Whole figure: scale 0.8 to 0.88, hips y 350 to 400, ankles y 540 to 580. Close: 1.25, hips y 600.
- NEVER draw him with rigFig: the rig's far forearm is cut short for one pose and its hands turn only a little. `BM.man(C, o)` poses torso, head and legs with U.fit, draws both arms afresh (the rig's own sleeve and elbow plate) and builds both fists for the bill's real angle.
  o: { at, scale, mirror, pose: { torso, head }, feet: { n, f } ankles, knee, bill: b, n, f: where each fist holds (0 butt .. 1 socket, or a card point), el: { n: -1 } elbow the other way, len: { f: 0.8 } foreshortened, thumb: { n: -1 }, behind: bill behind him, noBill, key, lit, dx, bright, skip }.
  dx: 5 light from the right, -5 from the left. Returns put(), over(['fist_n','fist_f','arm_n','arm_f','head','torso','bill']), S / El / Ha joints, headBox. "HYBM arm stretched" in the render log = too far: move him or slide the fist.
- Elbows: mirrored with a high butt, el: { n: -1 } keeps the rear elbow down. Both arms overhead: el n and f -1. Keep fists off the belt and lap: f at 0.6 to 0.75 for a low guard.
- Two of him in one card: the rig's ids are the same but so is their content for the same path; two different paths would share ids (not tried).
## The bill
- `b = BM.bill(C, butt, tip, { side, k, hk, blade: 'base' | 'hookman' | 'nicked', beak, shine, clean, ash, deco })`: the rig's weapon point for point. k = card px per rig px (thickness; use his scale + 0.05), hk = head size on top (1.35 to 1.5 reads at 117 px; 1.0 is the rig's).
  side 1: edge clockwise of butt -> tip (pointing right: edge down; pointing left: edge up). beak: lengthens the back spike (2.3 in beak_spike; over 1.5 it is pointed).
  Points: spike, beak, edge, hook (inside the crook), horn, heel (the notch behind the horn: this is what holds in a pull toward him), sock, at(x, y) head units, haft(t).
- Going into a body: man({ noBill: true }), b.upTo(188) (spike cut at 188 of 214), BM.wound(C, b.at(188, 0), b.u, 1.1, { runs }), then P.put() so his fists lie over the haft.
- Round a thing: b.put(), the thing, b.over(b.CROOK) = the horn again in front. Into iron: draw helm, bill, then the helm again clipped below a line just above the edge, dark line and pale lip (overhead).
## Foes and things
- Y.foe (parts_x2) with M.sword / axe / cleaver. BM.foeLeg(C, M, hip, knee, ankle, toe deg, k): a leg in a boot out of the cloak (toe about 90 deg off the shin). Keep the bill's head well away from the hip: at the knee, thigh 200 px long.
- wound, cut (slash: uneven, slanted), bleedDown, flecks (never U.drops: beads on a string), shards wood / iron, tatter, knock (small), flyBlade, halfSword, hurdle, sheep, bucklerBack, ironHelm (fold), beltPulled (belt drawn out to the hook), splash (low, leaning tongues), barley, strip, worn. PV.pierce draws rays round the hole = a spider: not used.
- steelCleaver's edge lies on (u.y, -u.x) * side: for a blade level to the right with its edge down use side -1.
- BM.duel(C, pose, o, a) = the Duelist lit like him, .fist('n' | 'f') for U.rapier. BM.litUp(C, fn, { k }) = K.lit brighter.
## Companions
- bulwark: W.him (parts_bw), door W.doorAt (k 0.68 leaves his shoulder free) ; duelist: BM.duel / U.fit ; hexweaver, oracle, vessel, alchemist, elementalist: U.fit(C, cls, pose, { at, scale, mirror, hide }, { n, f, feet }), newRest is set by fit ;
  hexweaver hide ['pin','poppet'] ; oracle also O.orac (parts_or*) ; vessel hide ['sleeve_n','sleeve_f'] with hy.heroProbe and A.vesselPose (parts_al) ; alchemist hide ['flask'], A.fig ; pursuivant: Z.him (parts_pv3). Only bulwark and duelist tried here so far.
## Places
- Used (batch A): hedgeGap, autumnField + barley, millDoor, sheepfold, smithyYard, gatePassage, trestle, weir (over millFord), burntStreet, bellLanding. `PL=<name> CM/rb.sh pr pr_places` shows any of 30 places of the other parts files empty.
## Stances used
- low lunge, both fists level (thrust) ; hips turned, bill slanting down to the left (hewing) ; both arms overhead, haft level (hold) ; one knee down, haft low (hook_the_knee) ; close, bill slung back up-left (beak) ; upright, bill level at the shoulder (over_the_shoulder) ; leaning back on a bank (drag_under) ; walking guard (close_up) ; chop from over the head (overhead).

## Lessons from batch A (blind review, 2026-12-22): these decided 5 of 10 rejections
- BOTH FISTS AT THE RIBS OR ABOVE, unless the haft runs steeply down to the ground from a standing man. A level or rising shaft from a fist at belt, hip or lap height reads crude (FAULTS 11): do not ship. Never a butt at a companion's waist.
- The haft crosses IN FRONT of his chest between the fists: both hands visibly closed on one unbroken haft. A fist hanging with no haft in it = one-handed = rejected.
- THE HOOK MUST HOOK: its curve visibly round or in the thing it pulls (a shield rim, a fistful of cloak at the shoulder, a belt, the back of a knee seen from the side), the cloth or strap stretched tight toward him,
  the foe off balance that way. A blade lying on the body reads as a push. He leans back on a pull.
- Never the spike between a foe's legs; no foe from behind as a round column with a cap; close the cloak over the thighs.
- The foe's splayed raised hand: at most two cards in a batch. Use a fist, a shielding forearm, a hand on the haft, a hand on the ground, a dropped weapon.
- A shaft "over the shoulder" rests ON the pauldron with its contact shadow.

## Batch B and repairs (2026-12-22, second session)
- `P.putWith(b, to)` = him, then the haft over his chest (cut at `to` for a wound), then both fists, near arm and spaulder over it. Use it instead of put() unless the bill is behind him. A bill partly behind the foe: b.put() first, the foe, then his end again inside a clip, then P.over(['fist_f','arm_n','spaulder','fist_n']).
- Hook on cloth: b.put(), foe, `BM.clothPull(C, M, a, b, h = b.heel, { w, hang })` (a, b = two points in the shoulder), b.over(BM.HORN). On a rim: the shield's top at b.heel, then b.over(horn clip). side: heel on the side away from the hood.
- man({ open: { n: deg } }) = an open hand. `freeArm` = one arm alone; `backHim` = his head and back from behind (long_reach); bill({ tw: 2.3 }) = haft thicker at the butt, for a bill running away.
- Things: kite, roundShield ({ cleft }), curls (one or two, never a pair: antlers), iceRake, rimed (deco), soldierCloak (wide, hanging low: level = a flag), rest (contact shadow). Lying foe: head -78 turns its eyes level.
- Places used: cloisterWalk (flipped), woods in rain, threshBarn, dungeonStair (x0 330, tr 120, ri 19), lists, reedBed, woodYard, seaCliff, birchPond, innYard. `PL=<name> CM/rb.sh pr pr_bmplaces` shows ours.
- Stances added: back view, haft away ; close, haft across the face ; low sweep, butt at the shoulder ; bill reversed, ram ; lean back, hook on a rim ; bill level over another's head ; both fists high, short chop ; leaning on the planted bill ; bill drawn back level.

## Lessons from the fault round (2026-12-22), for batches C to J
- Cloth in the hook: `BM.clothPeak` (one solid black peak, one rim, three short folds, root on the upper arm below the collar), foe set so the hook is level with that arm. Loose fold lines over a light ground let the wood show between them. A foe's sword points up or away, fist at the breast, never at his lap; on a big fist add `BM.hilt` or no guard shows.
- Legs: both together, the spike passes OUTSIDE them, the ankle or knee at b.heel (place the bill from the heel: heel = tip - 108 hk along it, + 50 hk to the edge side). foeLeg { top: 0.24 } = a tall boot. Arms stay clear of the bill head (fingers showing behind it read as teeth), and go BEHIND a shield.
- Ice, blood, wet on a body: draw it inside `BM.onRobe(C, M, fn)` and curve it round the chest. A thing over a helmet or pauldron: haft first, then only the helmet's own outline again (never a box), contact shadow under the haft. An iron hook is `BM.grapnel` (shank, one barbed point): any closed or C-shaped ring on a chain reads as a shackle.
- Keep 40 px between two foes and 3% between the bill head and any hood; the ally in front is at least 0.8 of his size.

## Lessons from batches C and D (2026-12-22). B2 = parts_bm2.js
- Review: name the action shape first and make it the strongest contrast; props and scenery kept winning. Pulls and pushes were weak.
- The hook catches CLOAK CLOTH at the shoulder or upper arm (BM.clothPeak) or a shield's rim, never a strap, belt or cord on a foe. Feet scrape the ground, never lifted. A push lands flat on the chest. No tall frames or racks (gallows).
- Spike beside a pulled foe: b.put() before the foe, then P.put(), the haft again only inside a clip on his side, P.over([...]); putWith would lay the spike over its breast and it reads as a stab.
- Foe on its heels: foeLeg toe 15-30 (facing right) or 150-196 (facing left). Raised weapon arm: h = B2.backArm(C, sh, el, wr, k, rim, deg), weapon, h.fist(), then the foe. B2.tails(C, M, a, b, deg, len) = torn skirts.
- The bill: splitBill(C, butt, K1, K2, tip, o, { t0 }), splice(C, b, t0, t1), bowBill(C, pts, o), lash, rawhide(C, a, b, w, { sag, turns }), tornPole, pole, longSpike; splinters.
- Him: manBack(C, neck, k, b, tl, tr, { elL, elR }), topMan + topFist + topFoe (from above), bareHead(fn) + flyHat; rigged(C, fn) gives hand-built views the rigs' halo and wobble; hatch.
- Swing: trail(C, pts, w, { op, side, pw, fade }); fade tapers both ends; behind the foes, or it reads as a scythe. Blows: dent, dustFans (low; dustRing reads as popcorn), strike.
- Traces: skid(C, a, b, w, { bits: 'stone' | 'straw' }), furrow, rag(C, b, len) on the hook, then b.over(BM.HORN). Ice: frostRim(C, pts, w) in BM.onRobe, a hand wide, robe stays black (iceSpread over a whole robe = a column of water); rings, waterOver.
- Things: lantern, awl, campLog, hull, creel, netHeap, stub, wideSleeve, press, purse, canteen, packDown, greatHelm, wallShield, apple, fallenLeaf, pool, mudOver.
- Places used: chapelPorch, torchDark, bareMoor + moorCart, stormHill, rainBreach, appleOrchard, quarryFloor, cobblesTop, stoa, mudDitch, underCart, sunField, fellRidge, bridgeAway, stable, shingleBeach + pebbles, quay, winterFord, barn + barnFloor, brickCellar.
- Stances used: shoulder charge, bill over the back; lashed bill, lunge; wide swing, bareheaded; back view, bill level; broken overswing; braced under a bent haft; from above; reach and lean back; hands apart over a log; bill on shoulder, walking; butt planted, from behind; standing on a hull, bill down.
- Fire at the feet and trailing skirts, half of what you think, hoods far apart; candle smoke = one soft curl, never a zigzag.

## Lessons from batches E and F (2026-12-22). B3 = parts_bm3.js
- Reads that failed: a loose rag on the hook = severed hand; hose on a line = hanging legs; blood in one mass = an arm; an even winding = a ladder or barbed wire; a hood from above = an onion; a net fixed to nothing; a straight arm with a fist = a punch; a pole from fist to belly. About 1500: no bunting, stripes, T-shirts, bulbs.
- Blood: ripped(C, pts, w, runs, rim) = tear from the cloth's edge inward; goreArc(C, pts wound -> hook, spread). Drops: litDrops(C, [[x, y, size]]) small, blue-white. wrung(C, fist, fist, w) = twisted cloth, returns its lowest point.
- Shafts: farShaft(C, near, far, w0, w1) then b.head(); bentShaft(C, pts, w) with bowBill(...).b.head(); wingSpear(C, butt, point, w, k), hook at its wings; flail(C, a, b, chain pts, R).
- Winding: V = briarVine(C, pts, w0, w1, { leaves }); V.all(0.1), the thing, then V.part(t0, t1) for the turns in front. Fists last.
- Figures: ironRuler(C, J, k) back(), front(), bill, pauldron() over its blade; topStand(C, p, facing, k, { l, r, spin }) = foe standing, from above; rearHorse(C, croup, k); mass(C, shapes, o) = many shapes, one outline.
- castNet(C, four corners, pulls, { n, m, sag }) + B2.lash at beam and posts. burden(C, pts, w) = dark smoke. edgeGlow(C, b). armedShade(C, foot, k, { face, clip }). throneSteps returns { arm }.
- Open palm: parts_or2 palm(C, wrist, deg, 1.4, { skin: '#6a4a30', curl: 0.02 }) over his fist; man's own open hand looks closed. Oracle upright: torso -8, head -6.
- The spike over a pulled foe: P.put() + b.put() in a clip on his side, never putWith.
- Places used: forgeYard (flipped), dawnRiver, stoneRoom + roughDoor, granary + flourFloor(C, null), floodTrench, fairGround, wheatEdge, washAlley, quayTop, hall + feastTable, judgementHall + throneSteps, netLoft, drawbridge, turretStair, woods + hedge (twice), fogField, nave, wellHouse, crossroads, boardsTop.
- Stances used: bill flung up-right, close; wringing at chin height; own eyes; high butt, lean back; steep down from a bank; haft over the shoulder, walking off; one knee, level pull; ram along the shoulder; back view through a mesh; haft as a roof; one hand back, bill upright; hand on a shoulder.

## Lessons from batches G and H (2026-12-22). B4 = parts_bm4.js
- Two allies: both UPRIGHT, 200 px between their hips, side by side (he further back and higher), back to back, or face to face (hold_them_up). Never a lower or bent ally in front of him, no foe right behind either of them.
- Breaking: B4.halves(C, fn, crack, a, b, { th, kind: 'wood' | 'iron' | 'ice' }): fn draws the whole thing, crack = points from rim to rim no wider than the thing, a / b = [dx, dy, turn, pivot] of the left / right piece. Pieces must stay off hoods and faces.
- Ice: B4.icePlate(C, face, [dx, dy], { op }) op 0.2 to 0.4 on a body (robe shows), 0.9 for a loose slab; B4.iceBreak(C, fn, [[polygon, dx, dy, turn]..]) = a frozen figure in blocks; iceBits = lumps. Uneven slabs, no 2 x 2 grid.
- Bolts: B4.stuckBolt(C, p, deg, L, { w, wood: null for plate }): head buried. crackAt: narrow gape, blood from two places only, or it reads as a mouth. PV.xbow cant 0.26 = bow lying flat. beakSpike, tornFlap (few, uneven: an even ring is a flower), shieldInside.
- From above: snowTop, tracks, castShadow, topBulwark, topRush(C, p, a, k, { l, r, tail: 0.42 }) returns fists l, r and fist(): long tails = a man lying down. From behind, near: backBulwark, backDuelist.
- Close: brimFace(C, { mirror: R => .. }) + mirrorFoe, greenLamp, linenShoulder. Object: castBadge (solid metal; an oval with a dark field = a mirror), oldBlood, tabardChair, sideTable, skiff, wetNet (net over objects, never over people).
- Things: menhir (slanted flat tops), fallenCloak, breath (short puffs), tufts, treadleStone, sparkFan, vat. frontMan is toy-like: do not use; hatMan for a company seen from the front.
- Places used: stoneHill, drain, rampart, caskCellar, snowTop, siegeTrench, moorAbove, burningFarm; iceCave, dyerYard, frozenSquare, snowfield + hurdle, armouryBench, frozenSea + serac, castleKitchen, grindShed, stormGable, netLoft.
- Stances used: planted bill, leaning back; from behind two allies; hand on an ally's shoulder (twice); from above; face only; hug and haul; both arms overhead, beak down; level swing; haft rammed out level; rising cut; blade on a wheel; straight down at us.
- A haft from over the head must pass above his brim: lower him or raise the butt until it does.

## Batch I/J (parts_bm6.js, 2026-12-22). B6 = parts_bm6.js
- billAt(C, butt, point, o, key = 'heel') puts the hook (or 'edge') on a card point: use it for every pull. Fist n / f along a short visible haft: f 0.97 when the near shoulder would hide the far fist.
- Things: strapShield + strapEnd (shield from behind, torn straps), burstShield (boards flying), flatShield (seen from low), pinnedCloth (then b.upTo(190)), gritSparks (short; long ones read as straw), stoneAt, stake + foamAt, antlers, skep, bees, beanRow, marram, sack (untried).
- Places: vineyard ({ step } = terrace), dunes, lodge ({ hw, hh } hearth), scree (returns y(x)), stakedFord, kitchenGarden, hillStreet and townBarricade (parts_x2 steepLane, narrowStreet).
- Stances: level bill from a terrace over an ally's head; shield swung up on the hook; steep pull downhill; both arms overhead, chop over the Bulwark's helm; stride with a high butt; bill driven down beside a lying foe.
- Failed reads: a crossbow from our own eyes (stock in front of the lap); sheared shields at the waterline = men in tubs; a boot under a long hem = skis (end the cloak at the knee, two bent legs); a cloth tuft on the hook = a hand (clothPeak hang: 0); props in front of an ally = furniture.
- B4.halves with the crack drawn top to bottom: the first offset moves the RIGHT piece. Let one half drop and turn: two even halves read as a slit.

## Batch J (parts_bm7.js), second half (2026-12-22). B7 = parts_bm7.js
- Company: lineMan(C, x, y, s, key, lift, { reach, back, upright, over(P, at) }) = one man in step; own(C, fn, tag) gives him ids of his own (rigs of different paths in one card work); mailHood, armingCap, broadKettle, woolCap, beard over the rig's head by at(u, v). B2.bareHead leaves hat pieces on billman_shieldmate: cover them with mailHood.
- Things: sewnDoll ({ plain: true } = faceless linen) + keepsakes (the same pins on poppet and foe), hatPin, charm7; sleevePinned + panelHole; haftSplit + wireTwist; boltThin (small, bright trail; boltFlight = huge); wetCloth, vapour, mist, sandMotes, herbBunch, foil; plateHang + doorInside (Bulwark from behind).
- Places: waterMeadow, eyesWood(eyes list), fencingHall, clockRoof (one hour hand), hagHut({ win, herbs }), poplarAvenue, flagsTop; bathHouse (parts_el3) darkened with B3.tint.
- Stances: level bill, walking step; two backs, bill upright; low, bill driven up into a wall; forearms only, bill down from upper right; coiled, bill back over the shoulder; lean back, hook at breast height (twice); object from above.
- Period: smooth round helmets + level slanted bills = First World War: brims, mail, quilting, rear rank upright. No minute hand, no button eyes, no ball-headed pins.
- Foes: robes to the ankle and a hood a quarter of the height, or they read as children; weapon out to the side, never before the lap; no ally close behind a bent foe: upright, further back, clear gap. A bolt flies from the heroes' side.

## Batch I (parts_bm5.js, B5; 2026-12-22)
- Places: fallsLedge, cryptTombs, fishMarket, tarQuay + tarKettle, forgeStep, bullPit, frozenHall, giantGate({ snapped: { bar: [y0, y1, bend, bend] } }) = broken bars. flipBack(C, fn) turns a background only.
- Ice, wet: hailTrail (water near the blade, hail behind), frostCut (solid crust, lit lip, feathers; inside onRobe), wetGleam (no beads), drip. Fire: tarred (bill deco), bladeFire, steamBank (few small lobes). ringTrail = a full swing, thinning.
- Breaking: burst(C, fn, [[polygon, dx, dy, turn]]), discPiece (keeps a shield's rim), openGauntlet ('hand', then .plate()), capPauldron ('in' before the bill, 'out' after), strap, popRivet, fileTool, roundNicks, glints.
- Stances: from behind and above, bill out to one side (manBack: right fist at 0.93 with elR, or no hand shows) ; filing at an anvil, face down over the arm ; aiming along the bill at the frame's edge ; leaning back, hook under a plate.
- Failed reads: notches side by side = a zigzag (sig): small, round, uneven; torn iron with a jagged crack = the same, keep the crack nearly straight. Square ice flakes = pixels. A loose shoulder plate beside a face = beetle, ball: flat, at its shoulder, on a strap. Thin parallel fingers = sticks.
- Cracks from a point: at most 6 uneven rays, short forks, pieces moved 5 to 20 px; keep the figure dark, a pale tint makes a ghost.

## Repairs of 23 Dec (parts_lvm.js, LV = builder LM)
- Front hand: a full forearm beyond the breast (f 0.82 to 0.95 of a short visible haft), elbow below or outside. Then `LV.putWith(C, P, b, to)` or `LV.top(C, P, LV.ALL)`: fists with ink, no pale rim. `LV.solid(C, fn)` for freeArm.
- Figures side by side: his glow first (P.put()), then the others, then `LV.calm(C, () => LV.again(C, () => P.put()), 0.4)`: nobody's halo eats a boot or a hem.
- Files of men: `LV.rank` (bill upright before him, both arms seen) for the rear; leader = `LV.elbows(() => B7.lineMan(...))` with reach 456, hk 1.2, f 0.93.
- Duelist's far hand: low behind him (hips + [110, -45]); folded up at the shoulder its elbow plate reads as a second fist.
- `LV.wound` = BM.wound with a round hole and one wet lower lip (an even red ring reads as a rubber ring): keep it 15 px inside the robe's edge, or the blood runs over the background. `LV.inWater(C, y, fn)` = a wader ends at the water line. `LV.mantle` = cloak over an arm: folds hang DOWN from it (lengthwise = a sleeve).
- Door seen from the front or edge: parts_grip overEdge, never his plain fist. Both arms overhead: far fist at f 0.46, clear of the hat, or it has no arm.
- A file, stone or tool on an edge: its tip ends IN the notch, the handle comes from beyond the edge; lying over the cheek it reads as rubbing the flat. `LV.slitSky(C, x, y0, y1)` = a tower slit with sky, bar and sill (turretStair's own slit reads as a hanging blade). Flying rivets: radius 6 to 7, two or three. Every foe that is hit has two arms.
- `LV.sharedCloak(C, h, c)` = one cloak over two shoulders, in one piece to the frame; his arm lies OVER it (P.over arm_f, clipped so that it comes out from under the cloak at his own shoulder: two red plates side by side read as a bust). `LV.dryMeadow` now = a cart track, no streams.
- A far arm hidden behind head and chest: a second U.fit of the same pose, shifted 90 px forward, of which only the far arm is drawn (du_red_hands).
- A foe's raised axe: battleAxe's head stands 0.45 W above its end point: end y at least 22 + 0.45 W, or the frame cuts it. Haft up: sd 1 = edge right, -1 = edge left. Shorten a sword to 130 to 185 px, then lower the fist.
- `LV.cloakFront(C, c)` after sharedCloak and arm: the cloth falls from his shoulder over the root of the arm (no straight cut). `LV.swollenBack(C, hh)` = stung hand on parts_el6 hand6: pre(), hh.draw(), post(); it must fade into the skin, a round edge reads as a ball in the palm.
- (fifth list) LV: `iceBridge`, `stormRuin` (places, low contrast, for close figures) ; `pressRing` (chalk ring with rings and dots, no strokes: no runes) ; `calmBrook` ; `lipOver(C, p, u)` after wound and blade = the point goes IN ; `fingerSeep`, `clothTear` (BM.cut on a small wound reads as teeth), `soaked` (blood in linen, no edge) ; `handBehind` + cup + `fingersRound` = a hand holding a bowl from behind ; `loosePauldron` (hollow side) ; `neckMail`.
- A pale or olive bar above a near arm is that arm's own halo: draw the arm once more with `LV.solid(C, () => R.top('n'))`. The Bulwark's raised mace: its head stands about 230 px above the fist at scale 0.9, 350 at 1.36.
