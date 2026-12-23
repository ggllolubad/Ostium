# The Vessel, builder VB (parts_ve5.js, group B, 2026-12-23)
- Places, used once each: canalLock (drained, frozen), paintedParlour + longTable, fallStreet (down to a harbour), brokenAqueduct, orchardEve + clothTable, lampRoom, feastHall, churchSteps, sacristy (close), hillChapel (door: [x0, x1] m), iceShip.
- Foe: `B.foe` = V.foe with the shoulders under the mantle; with V.foe / F.at(25.5) a raised arm leaves a rimless ball on the hood.
- Things: crosier (part 'back' behind the haft, 'front' over it, 'staff' = pole alone), bigSpoon ('back' | 'lip') + coals, goblet (gilt, silver, clay, wood, pewter) on `turned` (true silhouette: A.lathe fills in a thin stem), dreg (last drop of a course), cruet, candle, flameTip, dish, fruit, hunk, tableSpoon,
  bigBowl, choirBoard + noteLight, flyArrow, longBow, driftDoor, appleTree, rainSlant, block.
- Courses: fireRun / waterRun (poured, jit 0.35 to 0.55 or it reads as a hose), stainRun (wet stain over cloth and up a wall: one path from start to end, no pieces), tallFlame, floodBack (a flood running away from us; streaks only: level foam arcs read as eyebrows or nets), burn (the same ragged stain on cloth and, mirrored, on a sheet).
- Not good: slimeBurst (a daisy; use EL.cast 'toxin' over 200 px), palmJet (fern leaves; use EL.cast 'water').
- Fire, water hits on a foe: the fire BEFORE the foe, a few PV.flames after, or its halo turns the foe brown.
- Lighthouse, candles: flameTip(..., g) under 0.4 when many burn together: their halos wash out the brass.
- Drinking: the cup's tilt under 90 (82 to 88), its low lip at R.mouth(), the FAR arm lifts it, so his face stays free. A lying cup rests on foot and bowl: tilt 85 to 87, not 100.
- A long pole: near fist 0.3, far fist 0.5 along it, butt under the armpit; forearms then come up from below and the wrists stay under 65.
- Close shots: never legs: null when his waist is above the frame's foot: he ends in the air. Leave legs out, the gown runs on.
- His back (monkBack): n needs flip: true for palms forward.
- Wrong reads caught: stain with a leaf's veins = maple leaf; coals of one size = honeycomb; dark rings round eyes = goggles; drops with dark rings = bubbles; two arms on one side of a mast yard = crosses (furl the sails).
- Stances: leaning back, hauling; long pole held up from under the arm; from behind, palms out; palms to both sides, elbows low; blessing over a bowl; both fists on a sheet's edge; far arm high, tipping; cup at the lips; cup at arm's length, hand on breast; singing, hands lifted; bent forward, breathing out.
- `B.noWash(C, () => EL.hit(...))` keeps a black foe black under a kit hit (its wide light greys him).
- After m66: `soak` (a course lying in cloth, no outline; stainRun read as a cable), `breathCone` + a bright plume drawn after him, `burn` is now a round-edged hole (runners made it a man, a lizard; spots = eyes; angular = a bolt), `thumbOn` (he holds a sheet: him first, the sheet over his fingers, then the thumb), cruet: tilt 50, fist through the loop (`handle`), view 'palm', bend -1.
- A jet's end just under a hood = the foe vomits: end it 50 px lower, on the breast. W.ang gives radians.
