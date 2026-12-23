# Duelist, helper E (2026-12-22): parts_du5.js
- Places, used once each: hedgeGarden, palaceCourt (+ orangeTree, basinFountain), millHill (+ postMill), fenceCellar (returns shaft), forestBrook (returns ferns), hayGap (returns left / right wagons), danceFloor (returns the E3 cam), moonCloister.
- Things: foliage (clipped leaves in an outline, cheap), mist, dag + shell (left-hand dagger, scallop guard), beadBack (a drop run back along steel), poke (a point gone into cloth), slashOn (slanting cut on black), cutBlade (blade without a point, for one that goes through), scrape + stones (gravel), wink (one eye shut, head at scale 2+),
  eyesDown (foe drawn with eyes 'none'), spearTip, clods, felledLog + axeBite, barkFly, fern, soleMark + stepLine (chalk), bentSword, grind (few sparks).
- Stances: point resting, both still; full stride low, arm up through an arm; fist before the face, sighting; whole-figure guard, both blades level; standing on one leg, knee drawn up; leaning back upright from a spear coming straight down; boots only; dagger low, rapier high behind the head; cross-step, blade up.
- A blade THROUGH a limb: U.rapier part 'blade' (whole) first, then the limb, then cutBlade up to the entry, hilt, hand_n on top.
- Straight up arm in a deep lean hides his face: keep the torso near 33 and the fist below the chin.
- Facing left, the near hand is his LEFT: near = dagger, far = rapier.
- A miss needs air: turn the attack to another axis (straight down) so the gap between weapon and breast is seen.
- Wrong reads met: gravel groove with an outline = a log or boat (no outline, loose stones); round chalk soles = chain links (waist, small heel, thin line); triangle guard with holes = cheese; torn wood in even peaks = a grinning mouth; stooks with two ears = cats; vertical slits in a hem = fangs; clods over a spear head = holes.
- Fist centre and hilt: read the "arms" shortfall; over 8 px, draw the rapier from the fist's real place, not from the target.
- cloak far: { hand: 'none' } still draws a fist: put the M.grip over it.
