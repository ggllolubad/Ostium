# Bulwark, helper B, 2026-12-22: parts_bw6.js
- Places, once each: towerYard({ tx }), gateFront (returns arch path), innHall, shadeHall + daisSteps + throneBack, snowChurch (returns door path, snowLine), seaCavern, nightAlley (cam in metres), cliffPath.
- Tools: ashlar (lit block wall in any box, skip), ground (floor with faded far edge), clip, lin, rad, FR.
- Things: flyRook, ringHandle, clang (sound as thin broken arcs), spikedDoor (his door square on as a portcullis, spikes fan out toward us; .spikes(filter)), lanceHalf (broken end; keep the wood pale), oakSettle (linenfold), stuckIn (bolt in a board that faces us),
  rulerShade (crowned shadow on a wall), beckonHand (palm up, fingers crooked), crackIn, snowfall, wadeLine + foamTrail + bowWave (shallows), caltrop3 (3D), limpBoot, blastOn (snow plastered on a board).
- Fist on a door's edge: parts_grip overEdge, with the forearm seen coming to it; if the near arm hides the far one, turn the near elbow back (bend 1 when he is mirrored). maceOver(C, R, k) = flanged head over the rig's black one.
- beckonHand: draw the far arm with R.top('f', ['upper', 'fore'], true) before R.draw({ far: false }), then beckonHand at R.wr_f.
- Open hands on jambs read as "stop" or surrender: jambHand (fingers bent round the moulding).
- Rows of company behind furniture: hips about 100 px under the rail, clip them at the rail, or their hems show under the seat.
- Upright duelist (BM.duel): put the ankles about 267 * scale under the hips; less and the knees bend.
- Wrong reads caught: foam as round balls = cauliflower; a wave with outlined stripes = a cushion; a sheet off the door's end = a hose; snow patches on a door = popcorn; rock as big even polygons = leaded glass or a giraffe; snow caps with notched feet = arrows (tyr);
  a caltrop on two front legs only = an inverted Y (death stave): turn it so that all four points show; blood cut with a cross stroke = a sticker; arcs of sound drawn thick = blades; a lance stump from belt height is crude, couch it under the arm.
- wadeLine: fade: true for a figure further off, or the band shows a ruled end.
- Stances used: mace level at the chest on a door beside him; only helm and fists over a door; behind a settle, mace upright; stepping down, mace back, far hand beckoning; arms to both jambs; wading, mace on the shoulder; back to the wind, both hands behind on the door's edge.
## Second batch
- Places: watchHill (sunset to night), forgeCourt, fieldCamp, cartShed (seen from above), turfBank (y(x)).
- Things: nightShape(C, fn) (anything as one dark shape with a moon rim), hornLantern, sharpStake({ blunt }), ropeRun + lashing (square lashing round a board) + splitAlong, comingSpike (square spike out of a wall that faces us; all tips from one eye), lookBack (body going one way, hood turned the other), heelCut + tuftLine.
- A split with the grain needs splitAlong; crackIn is for upright cracks only. Heel lines with clods along both sides = railway track: taper them, grass over the lips. A shadow king's tall thin crown points = hair.
- Foe shoved back, facing left: foeLeg toe about 200; put the door and its spikes before the foe's body, so the points sink in.
- Stances: standing on a hill, both hands on the door; one knee, door level; two-handed drive down on a stake; bent low over the door, hands hauling apart; downhill shoulder shove.
## Third round
- gateGrille (portcullis; hang it above him: behind bars he reads as a prisoner), armedFoeShade ({ arm, sy, shear }: on a wall, or thrown along a floor; keep 40 px between them or they melt into one), oak, brokenHammer, boltAtUs (bolt driven in, seen from behind it), peek (top of a head over a rail, facing us: helm, kettle, duelist, oracle) + eyesFront + railFingers, packedDrift, cloakWrap, cutWater (one water level for everyone, drawn after them all).
- Mace overhead: near bend -1 when mirrored, torso 2, head -2, plain R.draw(): the head drawn again last slides the mail collar onto his chest. taperSpike = one long point; stagger the rows, or one spike ends in the next one's root and reads as a telescope. A spike hits the breast only if the door leans forward and its lower boards are bare.
- Scratchpad is shared between helpers: keep scripts in a folder of your own (another helper's r.sh replaced mine and sent renders to out/du).
