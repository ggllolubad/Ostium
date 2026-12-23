# Vessel group E (parts_ve8.js = H, builder VE, 2026-12-23)
- Places, once each: stonyRavine, moorNight, villageChurch, riverBridge, countingRoom + countTable, snowBridge, burialMound (at(x, v) = a point on its slope), courtHall (courtRail unused), chapterHouse (high cam), wallBreach, beeGarden ('back' | 'wall' | 'front': the bed goes BEFORE a foe that stands in front of it).
- Things: wafer (thin flake, white or a course), winnowBasket, nimbusDisc + blackRain(dry(x, y)) + rainRim, milestone, eagleLectern ('body' | 'wing') + fallingLeaves (turning leaves of a book), motes, blessedBlow ('back' | 'front'), coinStack, diptych + asPaint + crackle, iceSpear, iceBreak, frostRun,
  tableStone, courseStream (soft torn stream over ground or falling), silverDish, courseClimb (a course climbing a foe from its hem), bronzeMirror + asBronze, gash + bloodSpray, fireLine + straightEdge, skinSeal, snappedBlade (stump | 'tip') + steelBits, skep, bee, honeyCoat (several shapes, one body), honeyFall, honeyStrings.
- `hooked(C, p, deg, k)` = four fingertips over an edge from behind (basket rim, panel, mirror frame, dish): draw the far arm first (R.farArm()), the thing, hooked, then R.draw({ far: false }). It cures every "far hand beside the thing".
- `torn(C, fn, { k, blur })` = any drawing with torn edges: use it for light, liquid fire, slime. Never for honey: smooth, drops at the ends.
- Draw every figure in C6.inked. For close contact set the shared lit object to dx 2, dull rim, before R.top.
- Crossed hands on the breast: draw, R.top('f'), R.top('n').
- A foe's burning twice (picture and real): one function in positive card coordinates (E9 flames are cut off at negative ones), moved with C.g translate / scale.
- A blade that goes in: draw it BEFORE the struck foe, then gash along F.at(17..21, 0.98).
- A near target under 130 px makes his elbow fold across his front: move him away until it is 170 to 210 px.
- Stances: basket on rim and side; hands crossed on breast; palm out + hand on breast; blessing + low open palm; behind a panel; striding between two, one arm back; dish poured from both hands; bracing a frame; kneeling, graver and flat hand; two forearms up; reaching over a wall with a crock.
- Wrong reads caught: thick flakes with a lit facet = gems; radial strokes on a rim = thorns; frost as round patches = pom-poms, as an even band = a garland (whole sleeve white, only light across the breast); straight strands of light with needles = barbed wire; discs where honey lands = a bottle's neck;
  joined paths with mixed direction leave black holes; parallel leaves with no curl = boards; a hood bent level with its mantle line = a whale (head -13 at most).
