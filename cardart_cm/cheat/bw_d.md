## Helper D, frost cards, 2026-12-22: parts_bw8.js
- Places, once each: birchRiver, coldDark (close-ups), heath (hailstorm), stableYard + halfDoor (horse in it), siegeSnow, millRace (wheel at the left; PV.flipCard right after it puts it at the right), winterField, glacierMouth.
- Things: doorBox (his door solid from any side: O, width u, length v, thickness t; returns Q(x, y, z)), icedDoor (ice on the edge x = 1, burst away over `gap`), flangedMace (large), furredMace, frozenPlate + plateFlake,
  pavise, iceBarb, tornGlove, horseTrough (draw .front() last), icedShield, frostDish (over B3.buckler), hailBall ({ iron } shows the mace inside), stoneIce, hail, hailBounce, hailGround, rimedCane, robin, swordStump, brokenBlade, birch.
- Ice at work: iceRift (open water), iceSplit (one crack), shatterNet (glass cracks with facets; lost cells give the outline of the piece that falls), hailBits (thick flying lumps), iceFall (frozen fall of water), touchBurst, hoar (rime inside any closed path), snowHeap, arcSweep.
- Wrong reads caught: frostCreep along a plate's edge = cartoon teeth (use hoar); hoar at freq 0.035 = camouflage (0.085); cracks as forked strokes = twigs (shatterNet); seracs with flat tops = a city skyline (lean them, pointed);
  hailstones on drawn arcs = daisies; curved shell pieces = leaves; two short planks of stone with snow = baskets of popcorn; door with a thick t = a crate (t about 1/7 of the width); splinters all round a hole = a star (keep it long, with the grain);
  ice slabs of one height round a blow = a picket fence; a flange with stepped edges = an umbrella (one point, hollow sides).
- PV.halo goes in before a black foe, never after: it washes the face out.
- A foe's raised sword: put its head 180 px or more from the hilt, or the arms cross its face.
- Stances used: pressing the door down, far elbow high; door flat overhead with mace swung; low punch, mace trailing; portrait; from a ledge, door out level in both hands.
- Second round. Places: dawnField, workTable (top looked down on), willowPath, sideAltar, wallEvening. Things: brokenShield (round / heater / kite, bite), woodSplit, barbStrap + barbWind (hammered barbed strap; wound rods with four-point knots = modern barbed wire),
  waxCandle, thornCrown (3D), foldedCloth, lightShaft (draw behind the subject; in front it fogs it), greatHelm3 (his helm in the round), snappedBarb, stumpsOn, clothArm (a foe's bent sleeve), ironHead(C, R, 'n' | 'f', L) = parts_bw5 flangeHead over the rig's mace head.
- A great helm that narrows top and bottom = a barrel: near-straight sides, front drawn to a point below, slit framed by two strips. Weld beads with dark outlines = a spring or feather. Smoke curls on stone = worms.
- His far elbow raised above the shoulder shows behind his helm as a loose lump: bend it down. His near arm across at chin height hides the helm: bend 1, fist high and far.
- B4.thickCandle has a blue pool (made for snow): use waxCandle indoors.
- Third round: openIce (plain wide lake), iceThorn (faceted ice spike; smooth ones with a lumpy root are crude), iceChunk / chunksOut (varied lumps, use instead of hailBits), snagCloth (cloak dragged out on points), brokenBarb (one slanted break), forkCracks (solid cracks in ice).
- The scratchpad is shared by all helpers: keep scripts in your own subfolder, another helper's r.sh can replace yours.
- `zoomed(C, fn, { c, to, a, k })` = a tilted, closer camera on figures drawn upright (tilt 13 deg clockwise: he leans into the charge, the foe tips back). Hood crushed under something: parts_bw7 `bend` pushing every point inside the thing's circle out to its rim. Two points of dragged cloth beside a hand = a claw.
