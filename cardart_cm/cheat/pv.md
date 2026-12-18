# Pursuivant (batch "pv") cheat sheet (written 2026-12-17 from probes; rig key `pursuivant`, paths pursuivant_arbalester / _inquisitor / _pyrewarden)
- Sides: faces screen-right, chest turned 35 deg to us. near = his RIGHT (screen-left side, drawn over everything),
  far = his LEFT; the leading leg is the far leg. Layer order of the rig: slung pavise, coat back, far arm, legs, torso,
  belt kit (pelvis), guige strap, hood back, crossbow (far prod arm, tiller, bolt), far hand, near prod arm, near arm,
  near fist, shoulder cape, face, hat. The far arm is BEHIND the torso; the near arm in front of the face.
- Size: at scale 1 the figure runs hat top -391 .. sole about +304 from the pelvis anchor (695 px); head joint (neck)
  [28,-207], near shoulder [-18,-190], far shoulder [59,-191]. A whole standing figure needs scale <= 0.8.
- Use parts_pv: `hero(C, pose, o)` (probe; R.fist, R.fa, R.put, R.over), `bow(R)` (measured crossbow points on the card:
  butt, wrist, nut, prod, stir, boltTail, boltTip, at(x, y), dir), `aim(C, base, o, { butt, deg, ... })` (solves near arm
  + wrist so the BUTT lands on a point with the tiller at `deg`, then the far arm so its cradling hand sits under the
  fore-end as at rest; cached in out/pv/aim_cache.json, ~30 s a new solve), `reach` (one fist to a point).
- o.bow: 'spanned' (rig default: string on the nut, silvered bolt in the groove), 'empty' (no bolt), 'loosed' (no bolt,
  string straight across from prod tip to prod tip). EVERY shot card must use 'loosed' (the rig always has a bolt
  loaded). o.skip: [A.RUN.pavise, A.RUN.guige] leaves out the slung pavise and its chest strap (hide works by bone, and
  the pavise is on the torso bone). These work by source line of hero_pursuivant.js (parts_pv SRC): recheck if it changes.
- Reach (scale 1, from pelvis; bow hidden): fists can NOT go below the pelvis/hip (lowest y about +7): no hands at the
  knee, the stirrup or the floor (no stirrup spanning with the hands low; no picking things off the floor standing).
  Highest: hat top (-386). Near fist forward max +179 at shoulder height; far fist +257. Far fist behind the body only
  -40..-344 high. The near fist raised to head height in front crosses the face (hy warns).
- Firing from the shoulder: butt on the cheek = target head joint + [22, -40]*scale. Use the ELBOW-LOW solution (aim
  with fa [-160,40,6], bend [-150,5], wrist [-150,150]): the forearm comes up in front of the chest to the stock (the
  fist turns ~130 deg with the bow; it reads). The ELBOW-HIGH solution (fa [60,180]) puts the whole near arm BEHIND
  his face/hood/hat (the rig draws the head over the near arm) and the fist floats at his mouth: never use it.
  aim() now lets the far hand slide back along the fore-end up to 0.6h when it cannot reach (miss then < 7 px).
- Hip shot (rest arms, bow levelled): the far hand cannot reach the fore-end once the muzzle drops below ~ -14 deg
  (miss 36-66 px): plan a one-handed shot or a far hand doing something else.
- Kneel on the near knee: { thigh_f: -63, shin_f: 44, thigh_n: -18, shin_n: 78 }: knee at pelvis +156*s, floor at about
  pelvis +180*s; the coat skirt is rigid (pelvis bone) and opens over the shin: check it at full size.
- Bow hidden (hide: ['crossbow']): hand_n is a plain fist (good for holding a prop), hand_f's cradle reads as a fist.
  To keep the bow in the picture while the near arm does something else, draw a second probe at the base pose and
  R.over(['crossbow']) then R.over(['hand_f']) (the far hand keeps the bow at the hip).
- Cannot hide: the goat's-foot lever, quiver, flasks and aspergill on the belt (all on the pelvis run with the coat).
- The rig's crossbow prod is seen almost edge-on (a grey bar along the tiller); in a close-up or still life the cross
  shape does not read: draw the bow yourself, seen from above.
- Stances: CM/sheets/stance_pv.txt (codes FIRE, FIREUP, KNEEL, HIP, LOW, CROUCH, FLICK, SPAN, STILL, CLOSE; max 2 each).
- Foes: hy.foe(..., { measure: true }) measures without drawing; F.shoulder is the FRONT shoulder at the outline edge
  (a bolt aimed at it grazes the edge: aim a third of the way to F.chest).
- Pitfalls hit: aim's hand_f can come back > 360 (fine, mod 360). A probe card without `land` near the target puts the
  light wrong. Attack cards tilt the figure 2..8 deg (the tilt is read back from R, so figDraw matches the probe).
- Passed references: none yet (new calling).
- Stance counting (director, 2026-12-17): FIRE and FIREUP are ONE family (standing shot, bow at the cheek): AT LIMIT (2:
  quarrel, silvered_quarrel). KNEEL-fire is its own body (1: heavy_quarrel). Object cards (kits/tools the brief says
  float) don't count against STILL, but no two share a layout (lever: 3/4 close object; windlass: horizontal device).
  Future shots need new cameras and bodies: over the shoulder, from behind, from the foe's side, prone, from cover,
  close crop on the bow, wide and distant.
- Object cards: the object is the biggest shape at a 3/4 angle with volume; show only as much of the bow as it needs.
- The rig draws his face, hood and hat OVER the near arm: a near arm raised to or above the head, or crossing in
  front of the face, vanishes behind the head and the fist floats. Raise the FAR arm instead (it clears the face when
  its fist is ahead of the hat brim, e.g. head joint + [150, -110]*s); the near hand keeps the bow at the hip.
- Far hand on another thing: with the bow hidden or held one-handed, hand_f reads as a fist; R.over(['hand_f']) after
  drawing a held prop so the fingers close over it (pv_aspergill handle; pv_snap_shot the foe's forearm).
- hy.foe F override is in the foe's own frame (600 units tall, feet at 0): head ~ -530, top -600. A guard arm that
  reads bent: elbow forward and low, hand above it (pv_heavy_quarrel [[-205,-385],[-196,-492]]).
- Helpers in parts_pv: bolt (tip, dir, L, head iron/heavy/silver, keep for a bolt through a body, halo), trailBack,
  sparks (orange), crossings (line x foe outline: entry/exit), tear (cloth torn out at an exit).
- Batch-1 renders to match (pending review): out/pv/_full/pv_quarrel.png (bolt through a shoulder), pv_snap_shot.png.
- Lessons from batch-1 review (2026-12-17; crops in gallery/INDEX.md bad_*_pv_*):
  - Kneel: measure the near shin's lowest point (max y of R.pts('shin_n')) and lift the figure so it sits ON the floor
    (it was below the frame, so the kneel read as a lunge); take the card's tilt out of thigh_n so the shin lies level.
  - Foe arms: never hy.foe's F arms for a guard or a grab (two even L-shaped arms read as surrender, a club). Use
    parts_pv foeArm (tapered limb with a hand, 'open' or 'fist'), drawn so it passes THROUGH a fist that is then
    redrawn over it (R.over(['forearm_f','hand_f'])); let the two arms cross at an angle, not lie along each other.
  - New objects: shade every face from its normal (a gradient per face, lit edges, grime low), bands as flat proud
    straps with rivets that wrap corners; forged iron as flat bars with a face, a thickness strip and a lit top edge
    (never round rods with ball joints). A ward is a curved see-through shell (bright rim, faint middle), cracks
    irregular and branching, no rings. A shield needs curvature (two boards at a ridge, shaded from their normals as
    one smooth gradient), edge thickness and iron edging.
  - Drops: few, of many sizes, clearBead r >= 3 with glow (small ones read as chips or rice).
- parts_pv bowPiece(C, butt, deg, s) draws the rig's crossbow alone at any angle (not clamped to the card's tilt). Out
  of his hands it reads as a club (prod edge-on): for a nose-down or broadside bow, draw the bow yourself.
- Mirrored figures: reach and aim now handle mirror:true (reach's elbow/shoulder checks flip x; aim turns the wrist the
  other way). Aim a mirrored bow with deg ~ 180 (pointing left). Clear stale cache entries after such a fix.
- Batch 2 notes: parts_pv fbar (flat bar with volume: face gradient, thickness strip, lit edge, dents/grain), rivet,
  parchment (writ: curl, fold, ink strokes, wax seal on a ribbon), bolt head 'broad' (barbed). aim() takes `slides`
  (how far back along the fore-end the far hand may go; Point Blank needed 1.2). The rig draws the bow BEHIND his head:
  a bow raised before the face needs R.over(['crossbow','hand_f']) then R.over(['hand_n']). Rig eye in the head frame
  [357,199], mouth [380,238]. A far figure's head goes at the near figure's head height (eye-level camera).
- Batch 3 notes: parts_pv aspergill(C, R, side, deg, k) (the passed pv_aspergill tool) and paviseFace(C, xL, Wp, rimY,
  floorY) (the passed pv_pavise face). bolt() vane may be [colA, colB] (mismatched vanes). A new foe pose can be added
  in memory for one card (hy.FOE_POSES.<name> = {...}); pv_broadhead's buckle = { lean: 12, head: 14, stagger: true }.
  The Duelist needs newRest: true (FAULTS 9) and does not crouch low (its shin bones give no shapes); his kneel
  { thigh_n: -18, shin_n: 78 } trips the ankle check: use thigh_n -30, shin_n 70. A pavise back face reads as a door or
  barrel unless the top is arched, it tapers, its middle is dark (concave) and the painted canvas shows turned over its
  edge. Rubble walls: varied stone sizes on a dark mortar mass, broken top; no crack glyphs. Pavise cards used: pavise,
  hold_steady, set_the_pavise (3): no more.
- Batch 3 fixes: foe cloth/hem = the foes' own dark silhouette (hy.foe colour mixed 0.45 to black), soft blurred folds,
  ragged irregular edge, lit rim; never stripes or a zig-zag fringe. A palette that makes foes grey: repaint the foe
  outline darker (mix 0.5 black) + foeEyes. reach o.bend [-145,-55] keeps an arm bent (avoids the FWD straight arm).
  Stones: per-stone tone, lit top/left bevels, shadowed bottom/right, recessed dark mortar. Brace on a wall: hide the
  near arm (it is under the stock behind the wall); the stock + forearm lying flat reads as a club.
- aim() bend checks were not mirrored before 2026-12-17 (batch 4): mirrored aims missed by 20-60 px. Fixed in parts_pv;
  cards drawn earlier keep their cached solves (clear a card's aim_cache entries to re-solve). Mirrored cheek offsets now
  solve to ~1 px.
- hy.hero clamps rotation to the card tilt (attack 2..8): a prone or rolled figure needs heroM / figDraw with o.rot.
- New helpers: burntPage (charred curling page with ember edge and ash), foe drawn smaller than hy.foe allows: wrap it
  in a <g> scale about its feet and map its points (pv_long_shot). Duelist far arm + dagger hide: ['dagger',
  'upperarm_f','forearm_f','hand_f'].
