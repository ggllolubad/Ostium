# Pursuivant (batch "pv") cheat sheet: everything learned in batches 1-5 (rewritten 2026-12-17)
A fresh helper can work from this file, the files AGENT_TASK.md lists, sheets/stance_pv.txt and sheets/plan_pv.md.
Rig key `pursuivant` (paths pursuivant_arbalester / _inquisitor / _pyrewarden). Helpers are in
party/cards/rd/parts_pv.js (`A`) unless another file is named. The previous long-form notes are kept below section 6.

## 1. The figure
- Sides: faces screen-right, chest turned 35 deg to us. near = his RIGHT (screen-left), far = his LEFT; leading leg =
  far leg. Rig layers: slung pavise, coat back, far arm, legs, torso, belt kit, guige strap, hood back, crossbow (far
  prod arm, tiller, bolt), far hand, near prod arm, near arm, near fist, shoulder cape, face, hat.
- THE HEAD IS DRAWN OVER THE NEAR ARM: a near arm raised to/across the face vanishes behind it and the fist floats.
  Raise the FAR arm instead (fist ahead of the hat brim, e.g. head joint + [150, -110]*s).
- Size at scale 1 from the pelvis anchor: hat top -391, sole ~ +304. Head joint [28,-207], near shoulder [-18,-190],
  far shoulder [59,-191]. Whole standing figure: scale <= 0.8. Head frame: eye [357,199], mouth [380,238].
- Reach (scale 1, bow hidden): no fist below the hip (~ +7); top = hat top; near fist forward max +179 at shoulder
  height, far +257; far fist behind the body only -40..-344 high. o.bend [-145,-55] in reach keeps an arm bent (avoids
  the overused straight FWD arm).
- Mirror (him at the right facing left): { mirror: true }; reach and aim handle it (aim fixed 2026-12-17: clear a card's
  out/pv/aim_cache.json entries to re-solve older cards). Mirrored cheek: head joint + [-22,-40]*s; deg ~ 180.
- Free rotation: A.hero(C, pose, { free: true, rot }) is not clamped to the card's tilt (hy.hero clamps attack cards to
  2..8 deg). Prone that reads: rot 84, head -70, legs straight, aim butt head joint + [10,-8], deg 0, wrist [-180,180].
- Kneel: { thigh_f: -63, shin_f: 44, thigh_n: -18 - tilt, shin_n: 78 } (mirrored: + tilt), then measure max y of
  R.pts('shin_n') and lift the figure so the shin lies ON the floor (else it reads as a lunge).
- Seated: thighs -82, shins 84; the rigid coat hides the seat: crop at the waist. Kick: unmirrored
  { thigh_f: -46, shin_f: 4, torso: -14 } reads; mirrored kicks do not (the coat skirt hides the thigh).
- Hide gear: o.skip: [A.RUN.pavise, A.RUN.guige] (slung pavise + strap; `hide` works by bone). Skip them whenever the
  pavise is planted. Belt lever, quiver, flasks, aspergill cannot be hidden.
- Redraw over props: R.over(['hand_n']), R.over(['crossbow','hand_f']) (fists round handles; a bow raised before the
  face: the rig draws the bow BEHIND the head).

## 2. The crossbow
- A.bow(R): butt, wrist, nut, prod, stir, boltTail, boltTip, at(x, y) (x head-heights along the tiller, y px across), dir.
- o.bow: 'spanned' (bolt loaded), 'empty' (spanned, no bolt), 'loosed' (no bolt, string straight). EVERY shot card is
  'loosed'. (Implemented by source line of hero_pursuivant.js: parts_pv SRC; recheck if that file changes.)
- A.aim(C, base, o, { butt, deg, ... }): near arm + wrist put the butt on `butt` with the tiller at deg, then the far
  hand under the fore-end (sliding back along it up to `slides`, default 0.6h). ~30 s a new solve, cached.
  Cheek shot = ELBOW-LOW: fa [-160,40,6], bend [-150,5], wrist [-150,150]. Never fa [60,180] (arm behind the head).
  Aim at a target with deg = atan2(target - cheek) in one pass.
- The rig's bow out of his hands (A.bowPiece) reads as a CLUB (prod edge-on). For nose-down, broadside, from-above or
  close-up bows, draw the bow yourself with A.fbar: tiller PAL.wood, prod PAL.steel bowed back, string = two lines tip to
  nut, hemp bridle turns (cranequin, overdraw, double_charge, clean_the_lock, volley).
- A.bolt(C, tip, dir, L, { head: 'iron'|'heavy'|'silver'|'broad', w, keep: [from, to], halo, vane: col|[a,b] }). For a
  bolt through a body draw keep [0, outLen] and [inDist, L]. A.trailBack, A.sparks (orange), A.crossings (entry/exit
  on a foe outline), A.tear (cloth torn out at an exit).

## 3. Foes and allies
- hy.foe(..., { measure: true }) measures only. F.shoulder is the FRONT shoulder at the outline edge.
- Size a foe to put a point on a line: h = h0 * (floor - yLine) / (floor - M.chest[1]). Smaller than hy.foe allows:
  wrap it in a <g> scale about its feet and map its points (long_shot). One-card poses: hy.FOE_POSES.<name> = {...}.
- NEVER the stock F arms for a guard, grab or reach (two L arms = surrender; a bar = a club): A.foeArm(C, sh, el, wr, k,
  { hand: 'open'|'fist', back, dark }). Through a fist: draw the foe arm, then R.over(['forearm_f','hand_f']).
- Grey/see-through foes (FAULTS 5): repaint the outline dark (mix 0.5 black, rim pal[3]) + parts_al foeEyes. Dark washes
  go UNDER foes. Foe from behind: eyes painted out. Eyes in the dark: stock foes, dark wash over, foeEyes again.
- Allies: Duelist needs newRest: true (FAULTS 9); crouch thigh_n -30, shin_n 70; hide the dagger arm ['dagger',
  'upperarm_f','forearm_f','hand_f']. Vessel cowers with { torso: 34, head: 22 }. Company rigs read at scale 0.4.
- Two figures (FAULTS 4): background between them; put the second where the first is not (other half of a shield,
  a step deeper), never overlapping his coat.

## 4. Objects and materials (volume from the first draw; never bare primitives)
- A.fbar (flat bar: face gradient, thickness strip, lit edge, dents/grain): forged iron, tillers, prods, planks, straps.
  Forged iron is FLAT, never round rods with ball joints (gallery bad_robot_claw). A.rivet (domed, lit).
  parts_al tube/lathe for round things.
- 3D boxes (windlass, tinder): shade each face from its normal (gradient, grime low, worn lit edges), cull by view
  direction; straps are flat proud bands with rivets wrapping the corners (gallery bad_cad_primitives).
- Leather: slight taper and sag, ONE smooth gradient across the round (vertical bands read as cardboard), creases as
  dark troughs + lit ridges, a stitched seam its whole length, a dented stiffened rim (empty_quiver).
- Helpers from passed cards: A.parchment (writ), A.burntPage (charred page), A.bookOpen (open book; parts_ex openBook
  comes out flat), A.aspergill, A.paviseFace (planted pavise), A.rubbleWall (shaded stones on dark mortar).
- Shields: curvature (two boards at a ridge, one gradient from their normals), edge thickness, iron edging, nails.
  A pavise's back reads as a barrel/door unless: arched top, taper, dark concave middle, painted canvas turned over its
  edge, battens bent to the concave, grip loop and guige strap.
- Wards: never a flat ellipse with spokes/rings/star (dartboard) and never a star polygon (occult). Used: curved
  see-through shell with a bright rim and branching irregular cracks; a pale skin on the foe's cloak peeling like burnt
  paper; a chalk floor circle: double ring, radial ticks, open chords, dashed inner ring, dots.
- Water: few clearBead drops of many sizes (r >= 3, glow); tiny ones read as rice. Steam/breath: soft lit lobes, short.
  Fire: parts_al fireO (orange) with a light pool below. Blood: r2parts blood/bloodDrop, runs downward.
- Foe cloth (hem): the foe's own dark colour, a few broad soft folds, ragged irregular edge, lit rim; never stripes or a
  zig-zag fringe (curtain). Floors fade (S.floorFade); contact shadows wherever something presses or stands.

## 5. Composition
- One idea, the name literal; the key thing among the two largest shapes; check at 117 px.
- Figure-left/foe-right at most ~2 per batch: use mirrored figures, foe-side and reverse cameras, foreground crops,
  close crops on the bow, wide-distant, prone, objects.
- Pavise cards used: pavise, hold_steady, set_the_pavise (3): no more. Stance families full (2/2): FIRE, HIP, KNEEL,
  CROUCH, SPAN, CLOSE, FOE-SIDE, FG-CROP. sheets/stance_pv.txt lists every card and code.
- Hands on things: solve reach onto the measured point, redraw the fist over the prop, contact shadow if pressing.
- Loop: plan + blockout (sheets/plan_pv.md) -> director approves -> draw -> self-review (REVIEW_BRIEF) -> add every
  rejection here.

## 6. Pitfalls
- Put the card's light (land) on the story's light source (candle, burning bolt, impact).
- Caches (out/pv/reach_cache.json, aim_cache.json) are keyed on inputs: after a helper fix, clear the card's entries.
- hy.foe warns when a foe's head is past x 1050: move it in. Foe heights outside 330..560 warn (fine when deliberate).
- Zoomed cards: build at one scale, wrap the layer in translate/scale, convert card points through the same zoom before
  solving reaches onto them (cranequin, windlass_turn).
- The Arbalester rig's bow is bigger than bow()'s measured base layout: prod-tip points from A.bow are off for it.

## 7. Review history (what came back, so it is not paid for twice)
- B1: cheek arm behind the head; drops as rice; surrender arms; kneel as lunge; robot-claw lever; CAD windlass;
  dartboard ward; flat-board pavise; club forearm on a rim.
- B2: kneeling foe's wound at floor level (bolt read as in the ground); merged foe arms (two blocky L's).
- B3: hem as a striped curtain; grey see-through foe; straight FWD arm; flat pale stones; Duelist stabbing; fists
  hovering over a rim.
- B4: heptagram ward circle (occult); quiver as a cardboard tube.
- B6: goat's-foot lever drawn small and hanging read as a key/tongs (needs the forked hooked claw, bright, drawn up and forward); a pad with scalloped bulges read as a loaf (one smooth dome, cords only dimple it); a prod lying flat read as a stick (turn it so its curve and string show); a bolt with its vanes over a board's face read as lying across it (keep it in the gap, hide it behind the far board, show it again into the foe); a nose-up bow read as a spear and a bolt along the tiller got lost (level bow, pale vanes, the bolt above the groove); rig elbow-cop points read as horns/thorns at close crops (mask them out at the measured elbow, soft edge).
- B7: seated figure: the rig's coat back skirt drops in a column to the floor and hides the seat (skip run 1 and drape the coat over the seat's edge yourself; the seat wider than the coat); a small held doll drawn as a bundle with a crossbar read as a sword hilt (round bound head, splayed frayed limbs, cords, bigger); a bound arm drawn along a bent foe's back read as a tail (bound wrists crossed at the small of the back, rope round both); pours too short read as drops (lift the head so the sheet has room). Shared: K.eyes needs [x, y, s, a] per pair or draws nothing.
- B8: a cheek shot aimed steeply down shows the rig's bow as a stick: hide it and lay xbow along the measured stock line (canted, loosed); a writ held in a fist at arm's end reads as reading a scroll (crush it round the fore-end under the fist, seal below); coals drawn as separate spotted lumps on a flat dish read as cookies (a heaped dark bed above the rim, packed crusted lumps with jagged glowing cracks, hottest at the centre, ash at the edges); a closed book with its page block toward us reads as an open chest (dark leather cover from above, pages on the fore-edge only); two hands meeting end to end read as a fist bump (lay the foe's plated hand flat with splayed fingers, press from above on its back); a lifted paper corner drawn as a flat flap reads as a fin (a soft shaded curl). Helper: A.wardShell for breaking wards.
- B8 round 2: a crumpled paper lump with two dark folds reads as a SKULL in the fist (wrap the writ as a thin band with ink rows, a torn end fluttering free, no dark holes); a closed book needs book cues (cream page block with lines on the near and fore-edges under an overhanging board, rounded spine with raised bands, metal corners); a hand on a surface must be drawn IN that surface's plane (build it in the surface's own u,v coordinates), not fanned up.
- B9 (attempt 1): stick-figure poppets with red stripes read as GINGERBREAD MEN (use medals, ex-votos, a straw corn-dolly with texture and twine, rag strips, a bell); a cord dead level at his belt reads as a sash/whip (a heavier garland rising to the rail); mail pulled off drawn as a long straight tube reads as a SOCK (short bunched body at the fists, two sleeves hanging, the head emerging at the neck with its eyes); a cage on a round black head reads as a helmet/grill and fists resting on it grip nothing (close near-profile, pointed hood, mouth band across the mouth, fists ON hasp and strap); round-topped witnesses read as thumbs and pale blocky hands as white gloves (pointed cowls, shoulders, cuffs, thin grey-bone knuckled fingers); faggot ends as neat rosettes read as cookies (side-on bundles, irregular ends). Helpers: darkFoe (posed stock foe, dark), wardSkin, wardGutter, charm, cord, curve.
- B9 (attempt 2): a caster head drawn as a box with a flat front and chunky rectangular bridle bands reads as a ROBOT or welding helmet (soft draped hood lighter than the face hollow, fold lines, rounded crown, drooping peak; bands thin, ~1/8 head height; a small hinged gag-plate in the mouth gap); a rig hand left open reads as a flat paddle (fists closed round the bands, fingers over the metal).
- B10 (attempt 1): water as one outlined ribbon reads as a scarf/tube; drops as angular clusters read as broken glass; a pitch bolt of parallel strokes with no fletching reads as chopsticks; stacked kit fists on a grip read as barrels and a disc-with-cross brand head as a coin; overlapping near foes with a raised arm merge (FAULTS 4); a bolt low at the frame edge reads as dropped; steam of outlined puffs reads as popcorn/rocks. Water standard: A.waterSheet / A.dropsArc (parts_pv, B10): no dark outline, translucent, ragged edges breaking into ropes and round drops with highlights. Steam: A.steamSoft (no outlines, alpha gradients, wisps).
- B11 (attempt 1): a foe fist drawn as one smooth rounded stub out of a pale cuff ring reads as a THUMB or a mug (a fist as wide as the sleeve, four finger rolls and a thumb across, no ring, the sleeve the body's own black with no seam at the shoulder: A.sleeve); four tied sheaves of thatch read as BOW TIES and a repeated asset (one tied, the rest loose clumps each its own shape); a blanket over a raised knee reads as a TENT (crop at the hip instead); a foe from behind as one smooth arch with a level seam and parallel folds reads as a TOMBSTONE or door (soft hood peak, neck dip, sloping shoulders wider than the hood, folds fanning from them, one eye at the hood's edge); a row of like teardrop flames reads as CANDLES (irregular tongues growing out of the main blaze); the foe outline's closed foot shows as a pale ellipse in fire; a crown of flames round a wound reads as a ring (ragged torn hole, flame only the way the bolt went). A row's reaction card needs every foe reacting. Helpers: A.flames, A.fleck, A.halo, A.coalBed, A.smokeMass, A.sleeve.
- B12 (attempt 1): foes on a dark ground drawn only by rim and fire read as see-through OUTLINES; fill them solid black, fire sits on the outline, the hole is a charred tear; water drops as pale boxes with a white dot in the middle read as EYEBALLS or thimbles; round to slightly stretched beads, many sizes, mostly small, translucent, a thin highlight arc; a burst sleeve peeled back in short broad curling flaps reads as a BANANA or flower (earlier: insect legs, paws); two or three long ragged strips streaming back along the shaft; flames with an even band of another colour round them read as STICKERS; the colour belongs in the outer tongues, fading in from yellow, no border; many short even-width green strokes read as WORMS; few, large, tapering quill strokes, dark ink where they leave the page, green light only at the tips. Use 'soft' not 'fig' on glows, char and wear ('fig' inks an outline). C.cel browns silver and cold faces: use a plain path.
- B12 (attempt 2): ink lifting off a page as long joined curls reads as THORN VINES; short separate pen fragments of uneven size close over the paper, with bare patches where they left.
- B13 (attempt 1): a fist closed at the very end of another's arm, no hand showing past it, reads as a STUMP or a handshake; grip the wrist further up and show the held hand beyond the fist; three even vertical arcs down a body read as STRIPED TROUSERS, dashes along a hem as TEETH, hard mirrored shapes as boxes; one thick wandering main arc, thin branches dying out, reflections soft and broken, gone in 60-80 px; a gloved hand built as a slab with even-width tubes reads as SAUSAGES; a tapering back of the hand, a knuckle row, thinner tapering fingers with two bends, overlapping, passing behind what they hold; a loose string end curled into one closed loop reads as a LASSO; a short springy unravelling end with split strands (and vane tears of even teeth read as a SAW BLADE).
- B13 (attempt 2): a HAND DRAWN by hand beside a hero rig always looks foreign; body parts come ONLY from the rigs: change the grip or the staging until the rig's own fist does it; masking a stray rig part after its halo is made (or painting background over it) leaves a hard-edged PATCH; cut it out of the arm group before the halo (A.figDraw o.cut) or do not draw that run; a rope end split into a few long spread strands reads as ROOTS or a bird's foot; one laid rope, one kink, opening only at the very end into a tight brush of 10-14 short fine fibres.
- THE SPIKE behind a raised near forearm (recipe, 2026-12-21): when the near arm is bent up and forward, the rig's sleeve throws two stray points: run 22 (forearm_n) a black spike, run 21 (upperarm_n) a pale sliver. Find a stray piece by rendering the card with one run at a time added to `skip`. Remove it with A.figDraw(C, R, pose, { ..., cut: { 21: polygon, 22: polygon } }) (card points, measured from R.J('forearm_n')): it is cut from that one run before the halo and rim are made, so no patch shows. Use the same call with `only` for the fist drawn over. Example: cards_pv/pv_cleansing_flame__hy.js. Never mask the finished figure or paint background over it.
- TOUCH-UPS after the blind review (2026-12-21): (1) one line per picture: a second long shape (a haft) must not cross the line that tells the story; bring it in above the heads. A blade laid flat on a foe's chest reads as a BIB: turn it edge-on and let one plain hook, with the cloth gathered into it, do the biting. (2) When a missile's fire points forward, join it to what it has hit with a wake along the same line, or cause seems to run backwards. (3) Never let an effect hide the point of contact: show the iron going in, start the water past it, and break a splash into separate ropes of unequal length (a sheet with a scalloped end reads as a FISH TAIL). (4) A liquid on a round shaft is a thin film that follows the round, with the wood showing through; pointed fingers of colour read as SPIKES and cut the head off. Keep the head's socket just under the liquid line and the refraction shift small. (5) Smoke, wide glows or halos laid over a black foe make it see-through again: keep them in the gaps.

## 8. Repairs 2026-12-21: the crossbow, the foe and the places (use these; helpers at the end of parts_pv.js)
- THE BOW: never show the rig's own bow side-on. `const Q = A.aim(...)`, then `A.bowman(C, Q, o, { s, state: 'loosed'|'loaded'|'empty', cant: 40, span: 1.2-1.35 })`
  draws figure, 3D bow, far fist, near limb, near fist in the right order; mirrored figures work. Butt at the cheek = head joint + [14, -20]*s
  ([-14, -20] mirrored): higher and the stock covers his face. Get the shot line from `A.bow3(C, Q.B, b3).muzzle`, not B.boltTip.
  For a bow not aimed (nose-down, being spanned): bow3 with your own { butt, dir }, reach both fists to X.P(a, t, l), then figDraw with
  { hide: ['crossbow'], skip, bow: 'loosed', only: ['hand_n'], filter: null }. Leaving out skip or bow: 'loosed' draws stray strings and straps with the hand.
- THE FOE: `A.cloak(C, { spine, k, face, head, L, lit, eyes, near, far })`: one hood build, folds, mantle, face hollow, rim lit from L. Bend the spine for
  the reaction. Measure with `A.cloakAt` (same options), entry = A.crossings(M.outline, muzzle, u)[0]. glow 0.3 on light or warm grounds (higher goes see-through).
  Put the bolt's line at the BREAST: at the throat its vanes hide the eyes. `A.pierce` = puckered entry + runs; `A.bleed` = one run; `A.streak` = speed.
- PLACES (one each, change light and colour): barn, nave (moonlit ruin), woods, nightSky + turf (moor, field, churchyard) + headstone, stoneRoom + doorLit, slabWall
  (parapet), flagFloor. Brick wall at most 1 card in 4. `A.flipCard(C)` last turns a finished card left for right.
- Reads that came back: creases round a wound evenly spaced = a sunburst (few, uneven); a cloth lip over the stirrup drawn as a round = a black ball (fill it with
  the body's own gradient, F.col); splinters as fat lozenges = leaves, and near a hood = horns; ash laid pale and jagged on a hat = snow; flames in a row on a chest =
  candles (one blaze: tall ones behind, roots staggered, all leaning one way, char under); regular stone lumps = dice; vanes ending on the bow = one object (leave a gap).
- Foes with one hand up and one down became the default here (6 of 12): next batch, vary (clutching, limp, turned away, falling).
- FOE=cloak (env var, off by default, hy.js cloakBody): the stock hy.foe drawn as the draped foe, same poses and points. It changes nothing on foes a card
  draws by hand or repaints from F.outline (blackFoe: only the peaked hood shows), and does not cure a card that lays see-through washes over its foe.
## 9. The shared foe, 2026-12-21 (hy.js cloakBody; every calling)
- Default for hy.foe / foeAt; FOE=plain draws the old pillar. `F.dress(C, { col, rim, lw, op, eyes, behind })` repaints it (never fill F.outline flat).
- A foe holding something the card draws: `hand: 'grip'` (+ `gripDir`) in hy.foe; a cleaver from HX.steelCleaver / P.cleaver gets the fist over its
  handle by itself; anything else: draw it, then `hy.regrip(C, point on the handle, its direction)`. `A.gripFist` is the fist alone.
- A raised arm passes behind the hood by itself (not in 'cower'). `C.ghost = true` lets light show through foes on a card about ghosts.
- Fire: `A.blaze` (one fire on a thing), `A.flames`, never X.fire patches. A row of evenly fanned coloured tongues reads as a lotus flower; tongues
  laid along a curve read as a braid or feathers (let big ones break sideways from the source instead).
- trace/or_fix is not in git: after t_or_fix.py, or_entrails also needs its mirrored basin (t_or_entrails.py), or the cloth-draped one covers her face.
## 10. Repairs, second batch, 2026-12-21 (kill_shot, wind_and_hold, double_charge, clean_the_lock, lantern_quarrel, line_them_up, long_shot, patient_aim, volley, yield_ground, bodkin): all passed
- NEW PLACES (one card each so far; change light and colour): `crypt`, `snowfield` + `footprints` + `snowFall`, `sunHills` + `nearSlope`, `marsh` + `bank` + `grassFront`,
  `stubble` (+ `stook`), `loft` (planked room, cold window), `bench` (table seen straight down) + `candle`, `palisade`, `barnDoor` (after `barn`).
- NEW THINGS: `cloak({ rear: true })` (from behind; give both arms their own sh), `burstBolt` (a bolt coming at us), `needle` (big bodkin head), `mail` (rings in a path),
  `roundShield` ({ back } = its back), `cageLantern`, `windlassOn(C, X)` (after X.back()), `billHook`, `dryStub`, `arcStreak`, `oilFlask`, `fouled`.
- The clearest crossbow there is: bow3 square on, dir [0.02, -1] or level, cant 80-86 (racks, benches, from above).
- A near arm that must pass OVER the bow (laying a bolt in): draw bow and bolt, then armUp ['upperarm_n','forearm_n','hand_n'] with cut { 22: SP } only (cutting 21 too takes
  the upper arm away), then the cape alone again (skip every run but 24). The forearm alone ends in a round stump.
- Arms in from the frame (no body): A.limb with up: true and forearm_* set so the arm is straight, scale 1.6, so the shoulder is outside the card. Without the upper arm: stumps.
- `pierce` near an outline throws its creases out over the background (spider legs): put the wound 30 px inside, s 0.55-0.85.
- `streak` starts at nothing, so between close figures it cannot be seen: use one plain bright line (line_them_up `ln`).
- A row of foes and a cheek shot: standing, his line runs through their heads. Kneel him and set the row further back, so the line meets the breasts.
- Prone: rot 88, thigh_n -16, thigh_f 4, shins 4-8; a drawn-up knee throws a leg into the air. Shadow under him, two rows of grass over the coat.
- Scabs drawn orange read as embers; a rag with many points reads as a jellyfish (one hanging corner); translucent trees overlap in lenses (group opacity).
## 11. Repairs, third batch, 2026-12-21 (cleansing_rain, recant, scald_the_line, searching_gaze, shepherds_shot, siege_engine, silence_the_caster, stripped_bare, tinder, witness_against_it, pavise, silvered_quarrel, name_the_witch)
- THE VESSEL'S ARMS: his long hanging sleeves are bones of their own and read as loose tubes in any bent pose. `A.vesselPose(t, h, { un, fn, uf, ff })` with
  `hide: ['sleeve_n', 'sleeve_f']`: his own forearms and hands read at once. Mirrored works.
- THE WARD, one look for every card: `A.wardEgg(C, c, rx, ry, { open: [from, to] })` (a pale blue shell round the foe, broken on one side), `A.wardPlates` (its flying pieces),
  `A.wardStream` (its light pouring to someone). Cracks stay on the shell, never across the foe; a jagged closing edge drawn over the foe reads as wire.
- THE WRIT: `A.writ(C, fist, w, h)` (scrawl, rolled foot, seal); at: 0.9 or 0.3 keeps the arm clear of the sheet; the fist drawn over it with figDraw (armUp washes it out).
- MORE: `hauberk` (mail shirt off its wearer), `steamCloud` (torn wisps: over 0.85 op it still shows what is behind), `waterFlask`, `wetRuns`, `tinderbox`, `flintStone`, `fireSteel`,
  `cartWheel`, `gabion`; sleeve / cloak hands take hand: 'point'. waterSheet has jag (0.1 = smooth edges; the default scallops a short pour).
- PLACES: `crag`, `village`, `sheepfold`, `siegeField`, `hall`, `shore` (one card each so far).
- Townsfolk = cloak with eyes 'none' and a col0 of their own (brown, grey, russet): they part from each other and from the foe by colour.
- A dark foe in a dark room: put a light halo BEHIND it, do not lighten its cloth (a lighter cloak takes the wall's colour and looks see-through).
- Ironwork on a hood: lay it in the hood's frame (`cloakAt(...).H`), away from the hood's outline (a strap along the outline becomes a hoop).
- A named head (silver, bodkin) must be out in the open, a hand short of the foe or through it, never buried.
- WATER AND STEAM, final standard (after review): a pour = `A.pourSheet(C, lip, landing, w)` (thin at the lip, translucent twisting film, ropes, then drops; needs 150 px of fall);
  waterSheet on a short pour reads as a cocoon or squid (its core is inked by 'fig'). Steam = `A.steamJet(C, pts, w0, w1, { op, licks })`: ONE soft body, brightest at its source,
  thinning, licks peeling off; through a file of foes draw it whole behind them and again thinner over their breasts. steamCloud's wisps read as ribbons or worms: do not use it.

## 12. Urgent batch, 2026-12-22 (asperges, accusing_shot): parts_x1.js
- Places: chapelPorch (cam), court = `hall` with a gallery of fbars. Things: burnSpot (small burning hole, smoke), holyDrop (round clear drop; waterDrop at this size went blue and faceted).
- Burn holes with an even lit ring = brass eyelets: ragged edge, light on its lower lip only. Keep drops 26 px apart: two that touch = beans.
- `bolt` keep: give a real upper bound ([62, 500]); 1e9 is ignored by the renderer and the head shows on top of what it is stuck in.
- A small bowman far off needs a window or bright wall behind him.

## 13. Urgent batch 2, 2026-12-22 (ordeal_by_water, through_and_through, torch_the_rafters): parts_x2.js
- Places: garth + pool, gorgeDay + plankBridge, marketHall (cam). Things: waterFoe (a foe made of water; its own arms), rings, ledger, fireBeam, sparksUp. Quill = plume (parts_or2 quillPen has a red nib: at small size a lit match).
- A file of foes and one bolt: stand him lower than they are, or the line runs through their hoods. Exit wounds as straight fanned strokes = red arrows (use A.gobs). Few flames set one by one on a beam = stickers (many, overlapping, rooted together).
- Splash at a figure's foot: an even crown = a lotus or a cup; draw only its ragged top edge.
- Second half: millFord, brandIron + burnMark, courtSteps, steepLane + tippedCart, ownBow (his own view down a spanned bow; V is where it points, put it at the first foe's breast, never lower). The iron at breast height, not the belt.

## 14. Batch pv-b, first 15, 2026-12-22: parts_pv3.js (Z)
- `Z.him(C, pose, { at, scale, mirror }, { n, f, feet: { n, f } }, { lit })`: arms and legs solved exactly at once (U.fit), no reach cache, no pavise, strap or bow. put(), over([bones]), fistAt(s). Read the log: 'arms 0 0' or he is
  too far off. The fist's centre is lower than its grip: for a rope or an edge ask for a point 4 to 11 px higher. A stray sleeve point: { cut: { 21: poly, 22: poly } }.
- An arm in from the frame (limb): pose { forearm_n: 66 } makes a mirrored one straight, so the shoulder is outside the card.
- PLACES (one card each): confessional, farrierForge, processionWay (+ saint), recordRoom, brickCellar, vestry, wallTop + parapetTop, bridgehead, gateRoom, rainCross + rainOver, ordealGround, butts, townSquare.
- THINGS: book3 (open book, any view, M(side, u, v) to write on), script and nameRow (running hand on any mapped sheet), strikeRed, taperLit, dishCandle, strap, buckle, bitRing, snaffle, tongs, wardLoom, sprinkler, dropSweep,
  chalkRing, chalkSmear, hexBurn, quiverTorn, shotIn (bolt standing in a body), fireLance, fireJet, burning, hotBar, goatsFoot (on a bow3), overBow, shrine, townFace (a real face in a hood), fingerHook, drawnCurtain, flipped.
- FIRE ON A FOE: PV.blaze and T.brazier lay their glow over what is already there and wash a black figure brown. Put the halo down BEFORE the figures (brazier { glow: false }), then `Z.burning` (no glow).
- A jet of flames laid along a path = a braid. One torn body (fireJet), licks only off its edges.
- Two iron rings joined by a bar = handcuffs, whatever the straps say. The whole bridle hung in its natural shape reads as a horse's at once.
- Broken wood: long splits lying nearly along the limb, roots staggered. Evenly fanned = a flower or a burst.
- Chalk marks: ticks, dots, a dashed inner ring. A small ring with a tail reads as a sign or worse.
- A held lever or handle must end well below his chin, and its grip be wrapped, not a smooth shaft. Rope tails end short at the fist, never down his front.
- A far file of hooded foes carries spears, not torches (torchlit pointed hoods).
- Drops: skip a circle of 84 k round each foe's eyes, or they read as more eyes.

## 15. Batch pv-b, second half, 2026-12-22 (Z = parts_pv3.js)
- A BOOK FACES ITS READER. On a desk with him in profile: book3(C, foot of the spine, ex = toward us, ey = from him to the head, ez), script rows with u from far to near, v from the head to the foot. From his own eyes: his arm from the bottom edge.
- A QUILL IS ONE STRAIGHT THING: `Z.quillPen(C, nib, fist, length, width)`, then the fist over it. Never plume + a separate line.
- His forearm over a table: clip R.over(['upperarm_f', 'forearm_f']) to below the table's far edge; without the clip the sleeve's end shows.
- A foe seated behind a table: neck 150 px above its edge, and start the near arm at the shoulder's front corner, or the mantle's tip reads as a nose.
- Water: tongues longer than half the sheet = a squid (thrownSheet web 0.8); fanned strokes where it lands = skeleton hands; crowns = ice. Drops leaping and wetRuns instead. A level sheet must start as streaks, solid only later, or it is a hose.
- Waders: clip the foe at its waterline, never cover it with a patch of water.
- Horse: horseHead (profile, left), snort. PLACES: forgeYard, openHeath, siegeTrench, falseChapel, riverFord, atticRoom, towerArmoury, examRoom, oathRoom, candleAltar, guestRoom, duskSquare, nightDoor.
- THINGS: thornTree, wardPeel, deadSpell, paviseBack, altarTable, waterSweep, bowStand, flungCloth, bareForearm, pricker, witchMark, flatHand, silverBolt, pyreStack, pailAt, thrownSheet, hoodShade.
- windlassOn: set `turn` so no crank handle stands before his lap. No two iron rings on a bar, no lock or bridle on a foe.
- FIX ROUND: a foe's bare limb is its own solid black with a rim, one piece from shoulder to fist (`Z.bareArm`, roll: the sleeve in folds): grey flesh in a hollow cuff = a severed arm. A flat hand = `Z.palmDown` (broad palm, four close fingers, thumb).
  Holy water on a row = `Z.dropRain` (separate drops from above, faces kept clear), never a jet. A thrown bucketful = `Z.curlSheet` (bends down, slow uneven edges, fades into ropes and drops): a serrated edge = teeth, round rents = eyes.
  A sheet someone else must read = `Z.turnedSheet`, turned toward them. Eyes behind shutters are drawn BEFORE the boards (guestRoom eyes, gw). burnSpot smoke short (22 k) or it veils the hoods. Skip run 1 of the rig when he sits, and draw the seat.
- Shutters and grilles: never three dark uprights crossed by level bars (Iron Guard): five or more narrow gaps, one diagonal brace, latch at the side.

## 16. His arms and bow at the source, 2026-12-22: parts_pv4.js (G). Use these instead of figDraw + bow3 + single fists
- `G.bowman(C, pose, { at, scale, mirror, rot, lit }, { deg (0 level, + down, mirrored too), hold: 'shoulder' (default, THE shooting pose: butt in the shoulder under arm and cape, trigger elbow out below it) | 'hip' | [x, y] butt | 'cheek' (old), state, cant, span, gn, gf }).put()`: figure, both arms, bow, one glow behind all of it. R.X = the bow (muzzle, u, P). About 1 s, no solver cache.
- `G.man(C, pose, o, { n, f, mid(H), top(H) })`: his arms on anything (card points: to, hand, grip, turn, elbow: -1, front; or stock: X.hold(a) with hand 'trigger' | 'cradle'). mid/top set the layers. o.only 'arms' + from: = two arms in from the frame. Feet: pose from U.fit. Deep crouch: skip [1] (the rigid back skirt stands like a pedestal).
- Over a table: man().put() behind it, then table and things, then the same arms again with only: 'arms', glow: 0 inside a clip.
- `G.bow` (draw 0..1, stout by itself below scale 0.55, `frame: G.lean(slope, turn, face)` for a bow sloping to the ground), `G.windlass(C, X, { turn, k, arm, grip })` -> far(), cords(), body(), near(), gN, gF, dN, dF.
- Near crank handle at mouth height = he plays a pipe. A yard from above with level even courses = a wall (rows must grow toward us). `G.bite` for an entry wound (pierce = a spider on a black back). `G.fire` = one blaze, joined.
- PLACES used: belfry (windlass), yardDown + lanternDown (windlass_turn), burntHouse (cranked_tight). The Vessel's whole arms: parts_vs2 monk.
- ONE bolt length: `G.BOLT(s)` = { L: 140 s, w: 13.5 s } for a bow at scale s (times the depth difference if it is nearer to us). Through a body only head and half the shaft show, or it stands between pillar and foe; never longer.
- `G.armedBehind(C, sh, el, wr, k, deg, { kind: 'cleaver' | 'axe' | 'sword', side, L, rim })` before the foe's cloak: a raised weapon coming up from behind the hood. Keep the blade clear of hood and frame.
- `G.cranequin(C, X, { at, turn, k, arm })`: crank with the FAR hand (turn -40), near hand on the stock's wrist: the gear-box stays in the open. Own hands over a table: second pass with only: 'upper'.
- His own eyes looking down (windlass_turn, tinder): only: 'arms', from: points below the bottom edge, fore: [1.1 .. 1.3] so the arms are nearly straight, elbows outward.
- PLACES used in the second dozen: wagonCamp + tailboard (cranequin), breach (hold_steady), coveredBridge (nailing_shot).

## 17. Repairs, 2026-12-22 night: parts_pv5.js (V)
- People: `V.townsBack` (a citizen close in front of us, from behind, head turned away; wool cap, or coif tied at the nape; pointing hand). NEVER small full-length people with round faces and tube arms. `V.splayHand` (a hand pressed on a table in pain), `V.foeReach` (bare arm to it), `V.foeLeg` (leg and boot of a foe off its feet: a hem alone running to a point = a ghost's tail).
- A bow lying flat: G.bow({ frame: V.floorFrame(heading, camera angle) }), a soft shadow under stock and each limb. A boot THROUGH the stirrup: stirrup: 0, V.stirrupRing 'far' before the man, 'near' in mid.
- A foe's hand on his bow: `V.grabLimb`. Axe haft as thick as two fingers: `V.armed`, `V.axe`. Swords: `V.longBlade` (short guard). Blades: the bright edge towards him; look at every one after a flip.
- The bow resting on a thing (stone, pavise): man().put(), then the stone, then the same bowman again with only: 'upper', glow: 0.
- `V.spoilt` (a used quarrel: blunt, split, bloody, snapped, rust), `V.run` (thin blood), `V.oneFire`, `V.brokenWard`, `V.fadeEdge` / G.soft for a far edge, `V.withRaw` (change or leave out one stroke of a place without copying it), `V.bail` for Z.pailAt.
- mix() needs six-digit colours: '#fff' comes out black. body() on small shapes: k 0.3, or it goes black. A nested filter="url(#fig)" on a thing inside his group gives it a second thick outline.
- PLACES used: innYard (quick_quarrel), gableWindow (steady_hands), camp2 (cranequin), wetLane (spent_quarrels).

## 18. Repairs after m49 and the next fourteen, 2026-12-22 night: parts_pv6.js (Q6)
- `Q6.stuck(C, hole, u, { L, out, w, k, runs })`: a bolt standing in a body, the torn wound OVER the shaft's end; put the hole 25-50 px inside the outline or the blood hangs in the air. `Q6.planted` / `heap` / `tuft`: bolts in the ground with earth and grass over the foot. Check every hit after the last move: at the foe's mouth it is a pipe.
- `Q6.silver` (Z.silverBolt at any size), `char` (scorched page at a fire's foot), `wisp` (thin broken smoke), `fling` (one fan of stretched drops off a sprinkler), `saint` (hooded statue), `barrel`, `bright(C, fn)` (a glove lighter before a dark wall), `breach` (walls broken course by course, clear: no fire behind him).
- Fire on a hand or sleeve: `G.fire` BEFORE the arm, its foot hidden behind it. oneFire laid over the fist = a paper crown; two licks on the knuckles = eyes.
- A second pass over a stone, shield or table: rim it dark (`lit.rim` '#5a4c38', or dx 0, dy 0) and clip it to where it is needed: the pale rim breaks into beads and scraps. A scrap of sky between stock and arm: a dark patch BEFORE man().put().
- Windlass before his body: turn 285-292 shows the near crank; the far one then stands at his mouth: clip W.far below the chin. Box, cords and drums once more over the cape (top).
- A bow on a floor: leave out '#4c5258' (its trigger lever lies beside it like a loose stick). Loose rim ends under a foe's hood: a black patch before the table.
- A book: Z.book3 turned to him on a palm (hand 'under'), quill in 'pinch', the feather's top below his chin.
- Bow drawn far past the nut (deep_draw): G.bow { nutAt: 1.62, draw: 1.36 } and your own nut and rack in front. A lashed red pad = a roast: green.
- PLACES used: jettyDown (deep_draw), tiltyard (cranequin_drill), oakHide (patient_hunter), quarry (siege_quarrel), joinerShop (steady_the_stock).

## 19. Repairs after m87, 2026-12-23: parts_pvt.js (T9)
- FIRE: `T9.fire(C, edge, H, { n, seed, lean, prof, w, char, ember, loose, clip })`: grows out of a line (hem, roof, log, straw) given left to right; its foot IS the line, nothing hangs under it. On a steep page edge: clip: false, drawn BEFORE the page so that its roots are hidden. Tall fires: w about H / 4, or it stands in spikes; loose: 0 for tall ones (big licks read as drops). S.onFire has the hanging fringe: use this instead.
- `T9.stack` (burning pyre of crossed logs), `wetHem`, `flake` (burnt paper), `ashSheet` / `ashPile` (ash on the wind; the sheet over a foe at op 0.4, bodyOp 0.12, or he turns see-through), `runs` (water starting as a hair), `burst` (water out of a blow; clusters, never evenly round: a flower), `brim` (water in a tipped pail's mouth: pail, brim, throw, then the fist),
  `splash` (rain on the ground), `cord` (a cord that crosses itself, uncut), `neckHand` (hand round a glass neck, wrist first), `pointHand` (G.man has no 'point': hand 'none', then this in `after`), `ring` (chalk), `mane`.
- Requiring parts_pvt cures PV.bolt's loose white line beside a broad head (parts_pv.js: light at -hw * 0.82, outside the blade).
- Patched places without background scraps: rain() (moor road), gate() (bridgehead), heath(), hedged() (riverFord), ruin() (burntHouse), openWater() (marsh). PLACE used: postRoad (called_shot).

## 20. Repairs, second night round, 2026-12-23: parts_pvu.js (N)
- Every man through `S.G` (parts_pvs), never PV.bowman / PV.hero + aim (washed face, dark scraps for hands). Aim: deg = atan2(target - shoulder), shoulder = `G.man(C, pose, o, {}).J('upperarm_n')`. Prone works: rot 88, hold [head + (4, 26) * s].
- `S.shot`: L - out must be longer than the head's socket (about 66 to 92 px), or a grey end shows at the wound. `N.exitWound` = where a bolt comes out. `N.strike` = flint on steel. `N.bootSide` = a foe's boot close up. `N.bedroll`, `N.pine`, `N.mistTree`.
- Patched places: `ruinA` (cranked_tight), `softYard`, `camp`, `townBreach`, `gateRoom2`, `mistMarsh`.
- His near forearm lying level on a board reads as a kneeling leg: stand him higher, so that the arm comes down straight to the stock.

## 21. Repairs after m99, 2026-12-23: parts_fxe.js (E)
- FIRE ON OPEN GROUND: `E.groundFire(C, edge, H, { n, depth, k })` (light on the grass, burnt patch, sticks, fire in islands at unlike depth: no line). `E.mass(C, [{ p, w, h, l, s, ph }])` = one joined fire of any height; s 0.8 to 1 for tall ones (under 0.5 they stand like spikes). T9.fire's straight foot is only for a hem, roof, log or straw.
- `E.stickTorch(C, foot, head, w, { fire, dark, sconce })`: a pale stick with a sawn end; dark: 0.85 puts a dark patch behind it; sconce: plate and ring on a wall.
- `E.ashHeap` (grains, crumbling crest, no ridge), `E.farBank(C, y)` (reeds, mud, broken reflection where a river meets trees), `E.lane` (staggered cobbles), `E.nut` (a crossbow's lock from his own eyes), `E.gash` (rounded wound), `E.strawRoll`, `E.brand` (burnt stick).
- Patched: `horse()` (straps cut by the head's outline, so they go round), `postRoad()` ({ v } clear of the figures, no ruts), `courtSteps(x, y)` (torch place), `steep()` (steepLane + ownBow), `dryPyre()`.
- A foe's mantle tip with a gap under it reads as a nose or beak: start the near arm at the shoulder's front corner (x - 52 k, not x - 12 k).
- The Hexweaver's far hand: a second U.fit of the same rig, moved so that its NEAR arm lies where the far one should be, only forearm_n + hand_n drawn (bear_the_burden).
- (second round, m106 and m110) `E.foldedArm` (bent cloth arm, one outline) + `E.gauntlet` + `E.cupGlove` (hand over an ear), `E.coldBreath` (short cloud; needs a darker reach behind it on pale ice), `E.rimeOn`, `E.bathFloor`, `E.marbleSeat`. Seated Elementalist: `seatedRobe` of parts_sh2, his coat's skirt spread behind it. The Bulwark holding his door: W.him with both fists' `to` on the door's near edge, W.doorAt, then R.top (pv_yield_ground).

## 22. Repairs after m117, m129, m130, 2026-12-23: parts_pvz.js (P9)
- HIS FIST OVER A PROP: `P9.bare(C, () => R.over(['forearm_n', 'hand_n']))`: over() without the pale halo, always with the forearm; cut the part that lies behind his body away with `P9.clip`. A fist round an edge: `PR.gloveFist(C, edge point, way of the edge, k, { ...P9.GD, fa })` over it (GD = the rig's dark glove). `P9.akimbo` = an arm down from the frame to the belt.
- FIRE taller than a man: `P9.bigFire(C, [{ p, w, h, l, seed, sw }], { bright })` (bent, forked tips, hot core); small ones on a page too. `P9.spray` = fine clear water off a sprinkler; `P9.wetMark` = where a drop has struck cloth.
- `P9.slatGrip` (a foe's fingers out of a hole, one outline), `limpMail` (mail shirt trailing from two fists), `charBeam` / `ruinBarn` (burnt boards, bricks), `hooded` + `kneeler` (a congregation from behind with peaked hoods and arms), `vestry2`, `candleFoot`, `saintIn` (shrine), `guestRoom3` (sliding bolt, bed end), `shaftBack`.
- Flying drops never cross a foe's face or breast: only wetMarks there (a row of drops = a necklace). Ward shells: draw them behind the foes, their broken edge in the open; the leftover arcs between figures cannot be named: shards alone do.
