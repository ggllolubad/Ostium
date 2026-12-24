# Elementalist repairs (batch "el", parts_el2.js, 2026-12-21)
## Him
- `mage(C, { torso, head }, { at (hips), scale, mirror, rot, course, legs, bag, hide }, { n, f })`: rig head, coif, mantle and torso; robe following his legs; two arms solved exactly. Scale 1: head top y -310, near shoulder
  (11, -193), fist reaches about 230 (len 1.2: 260), ankles y +268, soles +296. legs omitted = standing in his own skirt; { n: { a }, f: { a } } = stride (ankles on the card); k on one leg = that knee down; null = cropped.
- Arms: { to, grip deg | open (spread, curl, flip, wrist), bend 1 | -1, len 1-1.4, roll, tips: [5 courses, index..little, thumb] }. `course` sets eye, veins, finger ends, hem sign.
- Order: R.draw() ; prop ; R.top('f', ['hand']) ; R.top('n'). R.farArm() + draw({ far: false }) = something between. Light: R.eye(), R.veins('n'), R.veins('f') AFTER draw: veins are laid on top of everything, so leave out
  veins('f') when the far forearm is behind the robe. Shortfalls in /tmp/el.log.
- Close work (hand over 120 px): `handBack(C, wrist, deg, k, { side, course, spread, curl: [5], tips: [thumb..little] })`, whole hand 200 k. side -1 = thumb up when it points left. H.paths / tips / dir before H.draw() for prints and
  finger effects. Draw him with n open, then R.top('n', ['mouth', 'fore', 'sleeve']), then H.draw(). Back of the hand, open.
- `print(C, course, H, foe)` = the hand bitten into cloth. `chainLibrary` = place 1 (used in el_open_palm).
## The course kit
- `cast(C, c, from, to, { w 74, sag, k, seed })`, `hit(C, c, p, R, { dir, avoid: foe.eyesAt })`, `take(C, c, foe, { c, r }, { k, seed })` (foe = PV.cloak's return), `sweep(C, c, path, { h 70, w 46 })` source to front,
  `grain(C, c, p, r, { dir })`, `light(C, c, p, r, k)`. Colours CC[c] = [body, hot, deep, light]. NEXT[c] = the next course.
- Order: foe, take, him, cast, hit. Put the take's centre 100+ px below the hit or the hit hides it. cast needs 200 px or more. from = the finger ends (R.wr + 36 * scale).
- Parts: warp (turbulence on edges: what makes fire lick and water tear), bed + root (a fire's foot), sheet, strands, arc, splinter, frond, rime, rip, scrap, tearD, melt, slime, fume, jag, taper.
- take: arms are not in the foe's outline, so nothing lies on sleeves. sweep: used in el_wash_of_colour (path from cam.P floor points); `meet: [[x, y]]` = where lightning jumps up.
- Kit trial file: cards_el/zz_kit__hy.js (not a card; `rb.sh el zz_kit@frost`). Delete before shipping by folder.
## Wrong reads caught
- Fire of many equal small tongues = braid or straw; tongues from one point = lily; bright roots in a row = teeth. Water jets with inked edges = feathers, claws; thick white runs = tusks; even radial splash = starfish.
- Toxin: drops on a string = vine with buds; splat with knobbed arms = frog, crab; pointed splat = maple leaf; hole high in a blob = eye; row of bubbles on a rim = garland; long body with an open front = crocodile.
- Void: alternating long and short points = star; fringe all round a small hole = gem or flower; thin cracks fill with their own glow (30 px at the root). Frost hit with even spikes = dahlia. Lightning in three parallel lines = thorn branch.
- The 'fig' filter's pale halo washes out anything dark right behind a hand: handBack is drawn without it.

## parts_el3.js (batch el-1): places built in metres, then projected
- `cam(C, { v: vanishing point, H: eye height m, F: px of 1 m at 1 m, L: light [x, y, z], R: reach })` -> P(x, y, z), s(z), tone, face, tiled (courses of stone, brick, board, tile), box, rod, ring. A foe 1.8 m tall at depth z: k = c.s(z) * 1.8 / 490;
  the mage: scale c.s(z) * 1.8 / 606, hips 296 * scale above his soles. Place feet with P(x, 0, z), never by eye.
- `stand(C, foot, k, { bend: [5 shifts], dy, near, far, face, head })` = PV.cloak from its foot. `eyes(C, Q, k, { slit })` lays the eyes over whatever covers the face.
- Hands, large: `handFist` (thumb 'up' = just flicked), `handCup` (flat, palm up; draw('far'), what lies in it, draw('near')).
- Places used: chainLibrary, wineCellar, bedChamber + bedAt, greatHearth, libraryStair + stair, bathHouse, mineGallery, hayLoft + hay, riverLanding + jetty, printShop, towerTop, chancery.
- Things: curtain, coal, warmingPan, sootCloud, scroll, letter, copperBowl, flint, steel, rowBoat (back, foe, front), oxHorn, proof, printPress (back, foe, front), squeeze (a course pressed out along an edge), note, waxPan, greatChair, handSeal.
- parts_el2 `lick(C, course, p, z)` = a small living piece of a course on a mouth, wick or page edge.
- Stances used: arm down to a breast; flick, arm low; pan swung two-handed; blowing off a palm; scroll held out from a landing; bowl overhead; flints together close; firesteel on hay; two horns; hauling a bar; sheaf aloft; both fists down on a seal.
- Wrong reads caught: coals with white cracks = footballs; a thumb straight up = thumbs-up (lean it forward); a wax lip in front of a seal = a mouth; toxin with bubbles on top = frog, heaped with drips under = mushroom; two water jets and a base = a vase with a face;
  even torn points hanging = fangs; ribbons of water = towels; soot as few big lobes = a lump of coal; rows of one zigzag as script = NNNN.
- The raised near arm hides his face: keep fists below the chin or use the far arm (sheaf). NEXT = fire, water, frost, lightning, toxin, void.

## The kit after review, 2026-12-22 (rules; do not go back)
- Call `take` BEFORE `hit`: take registers the foe's outline, and toxin, void and the frost crust of a hit then lie clipped ON that cloth. No take = the hit is drawn free in the air (no creases).
- Frost: `chunk` = blocky prism with a chisel end; several roots, mixed lean and length, crust (`rime` with fr: 0) over the feet. Never pointed splinters from one point (cannabis leaf), no fern fringe round it. `splinter` only in flight (cast).
- Toxin: `splat` = thin torn film, one or two thick places, `rivulet` runs from different heights. No dome (jellyfish, mushroom), no two bright lumps side by side (frog), no hole in a blob (mask).
- Void: `voidHole` = black hole, soft torn edge, thin broken light, soft creases running in. Thin dark spikes round it = spider; straight points = amethyst; chips = falling rocks. `light` for void is dimmed inside the kit so foes stay solid.
- Water on cloth: `wet` = darkened patch, three or four runs, one forked, one broken into drops. Even parallel strands = fringe.
- `lick`: water `well` (full bulge, never hollow underneath: crescents read as claws or birds), toxin `ooze` (flat, one long run), void `wisps` (soft, one way; hard edges = cat, bat), frost chunks.
- Toxin sweep = `puddle`, flat, `part: [[x, y, half width]]` = where foes stand in it: call it BEFORE drawing those foes. Without feet in them the gaps read as eyes.
- parts_el3: `handFlick` (coin flick, thumb's side: forefinger a hook, thumb over it; thumb drawn without an outline at its root), `faceClip(C, Q, fn)` (matter going INTO a hood), `stamp` (flat disc, short dark handle; the old handSeal = toilet plunger), `decay` (pages: ink running, bites; two round bites = eyes),
  `squeeze` (uneven spurts, small in the middle), printPress `px` (platen's width).
- A horn held level at his face = a trumpet: arm out, its point curling DOWN away from him. Glow under wax = soft patches, no lines (teeth).

## parts_el4.js (batch el-2, 2026-12-22)
- Void, crisp: `torn(C, q, { rim, jit })` any closed shape with a broken violet rim; `spurt` along a path; `shred`; `pressedVoid`. Thin and jagged = lightning: keep it wide, jit under 3. `grain` void is now a ragged blot.
- Places (used once each): cooperage + cask, buildingSite (planks, front, boom), stoneDoor (leaf, glyph, lp), mosaicHall, mapRoom (chart, globe), millRace, transept + roseWindow, observatory, wetStreet, dressingChamber, readingRoom, glazier.
- Things: glassJar (matter, glass) + jarLid, plumbBob, pulley, cord, lashing, cutGlyph, reedPen, inkStroke (a wet stroke of a course on cloth or iron), dividers, sluiceWheel, flood, shutter, beam, prism, pane, handMirror, oakDesk, arrow, openBook, steelC, leaded + glassPane.
- Light on a figure: `lightMail(C, () => R.draw(), colours, from)` = scales of light; `onFig(C, () => R.draw(), paint)` = any paint, only on the figure. Draw the head again after lightMail.
- Stances used: jar hugged, fist on lid; on a scaffold, hand just opened; shoulder to a door; pen fist raised; kneeling on a table, both fists down; at a wheel; hauling a shutter; prism held up by the far arm; looking on from up the street; mirror held out; one knee, book on it; pressing a pane in.
- Wrong reads caught: a cut line with an even bright core = a glass rod (use inkStroke); chevrons on a lintel = teeth; wheel with pegs = ship's helm; square-paned wide window = shoji (use round panes); a prism held as a long bar = a book (show the three-cornered end);
  a curved course between two shoulders = a necklace; beams that cross = rainbow smear (give each foe the petals on its own side); an ally's hand near a bent back (section 11): stand them apart, upright.
- cam() returns `pt(q)`: never give a place a method of that name.

## Kit after the el-2 review, and batch el-3 (2026-12-22)
- `cast`: water fades in from a bright thread (no outline at its root); frost = splinters, lumps and dust of mixed size with gaps; void = black body, violet only at the edge. Frost is whiter and water deeper everywhere in the kit. Passed cards were NOT re-rendered with this: render them again only on purpose.
- Marks: only the signs in parts_el RUNES (own designs). `cutGlyph` thin (0.06 m); jets leave below the sign.
- parts_el4: `living(C, q, W, course)` = a line of a course biting along a path (claw lines, a sign in the air); `floes`, `floodTorn` for `flood`; `onFig({ edge: [dx, dy] })` = light only on the near rim (washing a face with colour makes a ghost); `tinderBox`, `stoneBottle`, `hotPlate` / `platePiece`, `sulphurMatch`, `hideFrame`.
- Places used once each: darkDoor, frozenSquare, barredPassage, castleKitchen, rockShelter, iceCave, nightSurf, tannery, saltPans, foundryYard, backStair.
- Stances used: raking hand, close; finger to a brow; low lunge, hand at the floor; high kick; kneeling over a box; follow-through on a ledge; leaning back, both fists full of water; bottle upended over a rail; bent, hands on knees, blowing; duck in, palm on a breast; long match held up.
- Wrong reads caught: three holes in a plate = a skull; two rivets on a broken plate = a horse's head; a sign with straight outlined strokes over a table = a market stall (wavy strokes, panes of light, nothing under it); one fire over a hood = a ponytail; a near sleeve with its fist hidden = a breast; long rain drips = strings; a course on a finger end drawn with `grain` = a brooch (use lick).
- `mix()` needs six-digit colours ('#000000'); '#000' gives a broken colour.

## Last fix round (2026-12-22)
- parts_el4: `handPoint` (one finger out; use it instead of handBack with curled fingers), `chain`, `wornPlate` (cracked breastplate still on the foe), `brineRun` (water turning to ice), `springOver`, `inkStroke({ rim })` over 3.4 = a full bright void rim.
- Poses that read crude or idle: hips low behind bent knees (seated), a raised thigh. For effort: hips high (270-290 * scale over the soles), feet wide, torso 30-40 toward the thing or -24 away from it.
- F.outline leaves out the hood: never clip something on a brow to it. A plank or rod in the background that lines up with a mouth or forearm = a tube: keep that space empty.
- Hexweaver: a forearm near her face reads as a tube; put her behind cover (E4.cask drawn after her). Broken glass: pale, smooth outer curve, one or two long straight breaks; toothed edges = holly.

## parts_el5.js (batch el-p1, 2026-12-22)
- `matter(C, course, d, box)` = a course FILLING a closed shape (gauge glass, font, gourd). `flow(C, course, [{ q, W }], { up, k, lively })` = a course RUNNING along lines (rings, a side-blown flame, a spatter: several short pieces, not one long tube).
  `veil(C, course, edgeA, edgeB, { W, k, land })` = a course coming DOWN in a sheet from one edge to another (over a rim, ledge to ledge). `wisp` = the little that gets out of a stopped mouth.
- Places used once each: guardHouse, starRoof, boilerCellar, columnCrypt, gardenFall, fogQuay, customsHouse, paintersLoft, bridgeArch, writingRoom, garretNight.
- Things: burntShape (foe burnt into a wall), coalPan, astrolabe, bigGauge, stoneFont, seeGlobe, abacus, bigBrush, gourd, plume, slopeDesk, thickCandle; the ewer is A2.ewer drawn in a mirrored group.
- Wrong reads caught: long straw-coloured fanned bristles = a broom (short belly, wet point); an S-shaped wisp = a snake or horn; a round highlight on a full cheek = a clown's nose; a thumb looped over a bottle = a jug handle; `lick` water on coals = eggs in a nest (use springOver);
  a ring of slime round a foot = a rail. Water `lick` at a foe's feet = blue balls (use foamEdge).
- The near arm out at chin height hides his face or his work: give the far work to the far arm. All cards come out with him at the left: turn half of a batch over with PV.flipCard (not those with writing to be read).
- Stances used: kneeling, hands spread; hauling a ring; rapping with knuckles; bearing down on a rim; upending overhead; heaving up from below; palm slam; full-stretch fling; hugging a gourd; handing across a desk; cupping a flame, back to the wind.

## parts_el6.js (batch el-p2 and the el-p1 fixes, 2026-12-22)
- Use from now on: `hit6` / `take6` (toxin splat without cat's ears), `falls` (a course over an edge in SEPARATE falls [[u, width, length]], stone between; not lightning: E5.veil), `iceLine` (frost along a line; E4.living's frost = garland),
  `seamLine` (a course out of a long seam), `risen` (a course standing up from a page or pot), `tornStream` (water or slime flame in wind), `wardPane` (shield of light with the ward sign), `wardBubble`, `glassPipe` (course inside a clear tube; sides only, so lengths join without caps), `coat6` (on a blade), `poolIn`.
- Hands: `hand6` = handBack with every finger posed: fg: { index: { d, seg, b: [turns], w } }. A pinch: thumb d -42 b [50], index d 34 b [-22, -44], the rest short. handCup with side -1, a -112 = a hand cupped upright round a flame.
- Places used once each: glassWorks, dyeWorks, refectory, farmNight, stoa, organLoft, ruinChoir, coachNight, chapelBridge, grinderYard. Things: gourd6, stubCandle, blownCurtain, pressPot + seamJets, ironPot, potLid, brothBowl, boardTop, waxTablet, stylus, stoneBlock, wedgeBellows, grimoire + leafUp + script, signet, talismanStone, broadBlade, plainHilt.
- Stances used: fist on a tap key; weight on a screw bar; ladling across a pot; bent over a tablet, stylus; hanging on two poles; far arm lifting a leaf, near hand on the page; turning a ring; hands open after a throw; palm under a blade.
- Wrong reads caught: the ward sign with burning strokes and nothing round it = a garden chair (put it on a door, or small on a shield); a single curved arc of light before a hero = an archer's bow (close the shell); rounded leather folds = sausages (flat ribs, sharp ridges); even drips along a line = bamboo, arrows;
  water jets as three clean arches = a garden fountain; fans of outlined water ribs = leaves; a fire fall with holes = letters (one outline, `eat: 0`, darker streaks inside); a pole end near his face = a flute; a slack loop of cord behind a neck = a noose; a hand on a bottle's neck = crude (carry it from below).
- The ward sign alone still looks a little like a capital A: keep it wide (sx 1.15 or more).
- Last round (parts_el6): `sleeve6` = close under-sleeve and cuff over the heel of any big hand (back(), hand, front(), then m.top(s, ['sleeve'])): use it always, the hands end in a square cut. `hand6({ palm: true })` = the open palm. `windFlame` (water, slime flame on a wick; not tornStream),
  `pageWave` (water across a page: low, wide, curling), `tornHem` (inside of a thrown foe's hem, rags, boot; before PV.cloak, wind 0 or its back corner is a fish tail), `pipeSlime` (inside glassPipe). A blade behind the fingers and out below the palm = a stabbed hand: lay it across the palm, over the hand. E4.living on short closed shapes = a wreath: leave the cut line alone.
- NEVER water as an upright column or single shaft with a foaming head: it reads as sexual (do not ship). Low and wide, running to one side.

## parts_ve3.js (last seven, 2026-12-22)
- `iceShell(C, rows, { cols, crown, op, lx })` = one crust of ice grown round something: rows [xl, xr, y] or [[pt], [pt]] from its foot to its top, so it also follows an arm, a blade or an arching path. `hang` = solid icicles. This is the frost to use for a body, a limb or a room.
- `writing` (thin letters burnt through cloth: lit edge, black, thin course) + `writingAlive`; `bareArm` (large bare forearm that runs into hand6 as one piece) + `skinScript`, `scriptAlive`; `slag` + `biteTongs` + `comesOut` (`clinkerLump` / `smelterTongs` are the rejected ones: a brain in a hoop); `roomGoes` ('back' behind the foes, 'front'); `passFlame` (candle to paper).
- Places used once each: wellYard + frozenWell, orchard, slagHeap, schoolCorridor (recess(), pier()), tapestryRoom, landingNight (post()), alleyWall. Things: smelterTongs, handLantern, torchStaff, tapestry, paperSpill.
- Stances used: bent over a well, palm on the ice; on one knee under a blade; two-handed tongs held up; back to a corner, forearm before the face; round a jamb with a torch; leaning in with a spill; one finger on a wall, foe armed at the right.
- Wrong reads caught: a frozen arm bent down = an elephant's trunk (fist high, elbow clear); a level frozen sword over a small far foe = a gallows (slant the blade, nobody under it); a paper's loose end by his mouth = a face mask; a curved tongue of ice = a bird (stand blocks on the wick, the longest leaning to the paper);
  water leaving a lump in splayed thin runs = a jellyfish (one broad broken fall, uneven pool); water bulging from round holes = mushrooms; a torch head bound in even bands = a honey dipper; zigzag scribble for script = WWWW (use the letters in GLY).
- Fire as one clean flame: a dozen thin layers from deep orange to white, not four flat bands.
- Second round (2026-12-22): writing, burning or marking a sign ON a foe is branding: write on a wall, let the letters fly (`scriptStream`, `strikes`) and break up before they land.
- Liquids: `drip` (no top edge: it grows out of what it hangs on), `mass` (bodies + their drips as ONE outline), `slimeFlow` (no holes: two holes = a face), `slimePatch` (lopsided; flat with legs = a table), `soaked` / `takeV` instead of the kit's take for water and toxin. The kit's `rivulet` has a flared flat top = golf tees: do not use it.
- Liquid or void candle flame = `upFlame`, upright, ONE tip (bent = a bird's beak; two tips = a whale's tail). A round window with a cross bar = a cross in a circle: use a square lattice.
- A sign must stay clear: draw it again over its own flames.
- Loose or tilted letters: no s, t, v (S-jag, crossed stave with a hook, Z) and broken strokes never touching each other (`scriptStream` does this). Zoom to 3x on any flying script before reporting.

## parts_el21.js (builder EM, 2026-12-23): third repairs, eighteen cards
- Cut at the belt: only cards with `legs: null`. Take it out: the rig's own skirt runs on past the frame.
- `sleeveOver21(C, m, s)` after `m.top(s, ['fore', 'hand'])`: the forearm comes OUT of the sleeve (else a plank over the elbow). Rig open hands under big drawn hands peep out: `m.draw({ near: false, far: false })`.
- Fingers from behind a big thing: tips14 clipped by a bumped line just outside the thing's outline, that line inked (el_hold_the_breath); a separate "back of the hand" there reads as a lid. Round horn or handle: fist where it is thinnest (`hornSpine21`), or give the pot a handle (`potHandle21`).
- Turning a ring: the other hand from above, thumb on one end of the seal, forefinger on the other, the rest short (el_turn_the_ring); `ring21` big signet with its band.
- Liquid: `spray21` (torn strands, water | toxin, for a throw or a fall), `inkFall21` (a pour). `letters21` = whole letters that grow. Warp over 10 on them = lightning.
- `swap21` drops or changes strings of a shared place; `sail21`, `snow21` (tree feet), `tree21`, `noKneeShade21` (kneeling robe without the square of shade), `edgeFire21`, `yard21`, `meadow21`.
- M.take toxin under a hit = maple leaf: leave it out on small foes. The stoa, tannery, salt pans (windmill behind his head) had stray things: look behind every head.

## parts_el22.js (builder EN, 2026-12-23): fourth repairs, thirty-four cards
- THE SIGNS: loading parts_el22 replaces frost, lightning, water, toxin, void in parts_el RUNES by the round ones of el_crib_notes (no rune look). Any card that shows a sign: `require('../parts_el22')`. Not with `softWater15` on a tall narrow face (zigzag).
- Liquid: `spill22` (wells out of a crack or over a shoulder, one outline, uneven runs), `drenched22` (foe under a fall), `rope22` (twisting strands: only big, small it is a vine), `fling22` (water or slime in the air, separate clots), `pour22` (ink), `wetRuns22`, `pageBlot22`. Long runs with a round end = sausage: several short ones, never one or two long.
- Lightning: `overFoe22`, `fallBolts22`, `groundBolts22`, `runBolt22` start as a hair (the kit's start blunt). Void in flight: `voidTrail22`. Light: `shaft22` (soft beam).
- Cracks: several from the rim inward; from one middle point = stick man. `slag22`, `heap22`.
- Things: `reed22`, `horn22`, `phial22` (clear), `iceBed22`, `inkJar22`, `plate22` + `eaten22`, `curtain22`, `gourd22`, `spout22` (gargoyle on its buttress), `kneelRobe22` (one knee; R.draw({ robe: false }) first, then hands on top).
- Hands: `bentArm22` (round elbow), `notes22` (words along the arm), `knuckles22` (takes the seam off hand6), `foreArm22` (foe's forearm with wrist and cuff).
- him leaning back: `rot` 11 with a small torso angle, else the skirt's corner stands out. Three triangles in a gourd's neck = a face; strands rising out of a page = tentacles.

## parts_el23.js (builder EP, 2026-12-23): fifth repairs, thirteen cards
- `foldArm23` (a foe's arm bent sharply as ONE outline; PV.sleeve lays two capsules: ball at the shoulder, pale triangle in the crook): call it before the hits; `raw: true` = card points, `wide: true` = rim also on the upper arm's inner side. F.rim is a gradient url: never put it in a stop-color, fade it with a mask.
- `noWheel23(fn)` round M.mage / him7: without the colour wheel on its cord (swings out like a flail when he kneels). `kneelRobe23` = woven, folds from the belt; draw it BEFORE R.draw({ robe: false }).
- `phial23` (round flask, full of pale blue), `hatch23` + c.kerb() (opening in a loft floor), `bitten23` (plate eaten from its upper edge, no lip), `ropeCoil23`, `recess23` (school recess with rope for the handbag), `jugJar23` (pot whose handle runs through the fist; pale stoneware, dark with a bright loop = kettlebell), `curlWave23` (low breaking wave, water | toxin), `looseSpiral23` (lightning sign for sigilCoin, which else shows the ward sign).
- PV.curve gives every knot the same share: adding a point moves q[i]. Streams from a sign: start at the sign's lowest point (el_twin_sigil `low`), lightning by bolt17 with w0 0, water by fling22; str15 starts blunt.
- wetRuns22 have a flat top: draw them behind what they hang from.
- Follow-up (EP): `herbs23` (dried herbs on a peg; `recess23` uses it: NO coil of rope near a foe, turns round its top = noose), `shadowBank23` + `overEdge23` (low rolling bank of void, spilling over a page; hard lines inside = rock or cloth; upright wisps = trees, little people), `thumbOver23` (thumb of a hand6 in front of a held sheet; draw the hand before the sheet, the thumb after). Icicles under a hood = fangs. foldArm23: its shoulder end under the collar (el_conjoin sh [24, -247]).

## parts_el25.js (builder EV2, 2026-12-23): effects of single versions, m142
- Slime: `slime25(C, 'toxin', pts, w, { root, split, n, hang, cling, early, broken, extra })` = stream (thread at its source, ONE rope with thin ones beside it, open gaps); `slimeHit25(C, course, p, R, { a, up, runs: [[x, length, width]], F })` = splash, one outline, its edge drawn out into runs; `pour25` (over a wide lip into one foot); `slimeSheet25` (on running water); `panSlime25`; `runsEdge25` (any edge with runs); `spray25` (loose drops).
- Wrong reads caught: four strings of one width = a green hand; closed gaps in a stream = eyes, whale; two shapes in ONE path turning opposite ways cut black holes (goo25 paints each on its own); film plus separate drips = a slab on legs; a round dot at the source = a tap or club; a fan of outlined water jets = coral, crab.
- Lightning: `bolt25(C, pts, w, { forks, roots, w0, w1 })`, roots = where hairs gather at its source. Shadow: `smoke25(C, pts, w0, w1)` = a bank heavy at one end; `burst25` = round ragged cloud. Never the kit's flux between two foes: it loops like a chain.
- Ward shell: `slimeShell25`, `waveShell25`, `rimeShell25` (with noLive21 round dome15). Fire line that hides another: written12 with tall 0.34 and a few single licks of unlike height.

## parts_el24.js (builder EV1, 2026-12-23): effects of single element versions, seventeen cards
- Lightning, always: `bolt24(C, pts, w, { forks: [[t, side, length]] })` (hair at the root, tapers to nothing, forks leave forward, none at the foot). Over it: `fallBolts24`, `overFoe24`, `groundBolts24`, `ring24`, `skitter24` (low sparks along ink), `cup24` (zigzag in a glass), `liveScript24` (letters that glow).
  A burst of five to nine lines from one core = a man with arms up, whatever their lengths: let a bolt run THROUGH a cloud. M.lick lightning = twigs, stick men: do not use it.
- Slime or water that has struck: `slime24` (runs RUNS, small ones RUNS_S: one long run, the rest stumps). Side tongues on small ones = horns, snout, tail. Floating in the air it is a whale: there ropes16 along the flight.
- Falls: `fall24` (ropes with gaps, `fade` = it grows out of what is above), `frontSlime24` (instead of front16 for slime), `run24` (out of cracks), `overEdge24` (over a table's edge: streaks start back on the table, no line along the edge), `boxSpill24` (runs close together over a box's front = a mouth with teeth).
- `hole24` round ragged hole; `blaze24` one fire on a chest; `fringe24` ice crust with icicles; `ice24(C, fn)` blue instead of black icicle outlines; `soot24` loose soot; `shavings24` C curls.
- A `//` comment put into the middle of one of these long lines cuts off the rest of the line (an arm, the eyes): own line only.
- Last look (EP): `spark23` (a spark in flight: uneven burst, bright core, broken trail; one long body = caterpillar, tadpole; even ring of drops = virus, flower). W.him in a lit window: no mace before his face, `lit: { dx: 3.4, dy: 2.6, solid: 1 }` puts the rim on the visor's side.
- Third follow-up (EP): `gob23` (one thick gob of slime in flight; dark inner folds = leaf, two long drips = pistol), `levelSchool23` (villageSchool on one floor, no platform), `block23` (stone bench), `brow23` (folded wet linen on a brow; striped, stiff = helmet; notched front = teeth). Hands at rest on a lap: hand6 + sleeve6 (aff_baths), far hand side -1 with negative b to hang over the knee; for the far arm leave 'fore' out (its wraps peep out).

## parts_el27.js (builder VB, 2026-12-23): effects of single versions, eleven cards (includes all of el23, el24, el25)
- Frost: `shards27(C, pts, w0, w1, { dense, big, fade })` = stream; `rimeHit27(C, p, R, { a, up, tall, fan })` = crust with crystals on a body, several overlapping along a path = an iced hedge; `rimeEdge27(C, e, th, { list, sd, bed })` = crust along a line; `crystal27`.
- Lightning: `strikeIn27` instead of the star on a body (it runs on down the robe; side: null when little room), `hug27` = low arcs along an edge. Fire: `hearthFire27` = logs, coals, three depths; fire over a wide surface = many small blaze24 of unlike size at different depths.
- Water: `fall27` = a fall in a hearth, `wet27` = foe under a fall, hood whole; `fingers27` = front end on the ground, drawn BEFORE the body. Void: `billow27` = cloud from lumps you place, `voidHit27`, `strawHole27`.
- Wrong reads caught: crystals in one row on a straight crust = a crocodile's jaw; a thin crust line with spikes = barbed wire; two crystals standing in the middle of a crust = eyes or legs; pale straws all round a hole = an eye with lashes; lumps heaped to a point = a fir tree (let the top drift to one side); two arcs from one point that meet = a loop of cord; blaze24 on a small chest = a crown (use the old hit, a low blaze24 under it).

## parts_el28.js (builder VC, 2026-12-23): effects of single versions, eleven cards (hands on el23, el24, el25)
- Frost: `shards28(C, pts, w0, w1, { z, n, fan })` = stream or fall; `frostFoot28` (where it lands, round a hem), `rimeHit28` (on cloth; g = back to its source; several roots: one point = leaf, flower), `rimed28` (cap on hood, shoulders; `tall` 0.55, else a feather headdress), `frostPool28`, `pointed28(C, fn)` (a shared place's ice blocks as pointed crystals).
- Fire: `fireFall28(C, a, b, { ropes, fade })`; `tuft28` (small, on cloth; many on a floor = lotus flowers: use blaze24 along a line there, end tongues low, else a crown).
- Void: `nightFall28` (big, billows), `nightDrift28` (thin stream, long smears; round puffs in a row = caterpillar; `lights: 0` when wide), `cracks28` (out of a hole, light only inside).
- Closed signs: `fireRim28`, `iceRim28`, `boltLoop28`, `liquidRim28`, `smokeRim28` (corner points, one unbroken edge; cross lines in ice = birch bark).
- Liquid: `jet28` (out of a slit), `drop28` (one drop with a tail), `pool28` (see-through water), `slimePool28`; over a table's edge: fall24 with the bend in its edge lines (el_bottomless_inkwell). Lightning strike: `zap28` + a bolt that arrives; four or more limbs without it = a man.

## parts_el29.js (builder VD, 2026-12-23): effects of single versions, eleven cards (versions_D)
- By course on a body: `strike29(C, cs, F, h, R, { soft, runs, ways })` (not fire, not water; soft = dies away beside a sleeve); lightning is `zap29` (bolts THROUGH a glow), frost `iceHit29`. Along a line: `streak29` (finger, match), `slimeLine29` (one outline, runs [[at, length, half width]]), `crust29` (rime; side 1 = up for a line drawn to the right, `out` = middle it points away from), `dusk29` (smoke; `fade`), `flameLine29`.
- In flight: `rush29` (thin ice). Falls over a ledge: `tier29`, lightning over a whole stair `stair29`. Ward rims: `rim29`, `pane29`. Written sheets: `page29`. Bellows: `bellows29` + `seams29`. Candle and spill: `spill29`.
- Caught: one thick smooth crust = a loaf (stack thin ones with many crystals); dark spots in rime = a crab's face; two holes one above the other = an eight (offset them); bank before falls for smoke, else a seam; F.solid swallows the stars of dusk29 (use A.clipTo).

## parts_el26.js (builder VA, 2026-12-23): effects of single versions, eleven cards (loads el24 and el25 too)
- `flames26(C, base, [[u, length, degrees, half width, curl]], { band, warp })`: fire along any line, up (-90) or hanging torn from a lip (90). `line26` = fire, rime or a bolt along an ink line on the ground. `arcs26(C, pts, heights, widths)`: low leaps from point to point.
- `film26(C, course, P, { x0, x1, base, runs, hide })`: water or slime over a rim, ONE outline; hide = `poolMask26` melts its upper edge into the pool. A sheet with a flat lower edge and a run at each end = a table; one wide notch = a tent; fall24 on a low fall = letters. `sheath26`: water down outside a hood, the hood's line stays whole. `wash26`: wet stroke.
- Shadow: `smokeFall26` (over a rim), `smokeUp26` (flame), `whirl26` (in a vessel; three uneven arms, never four alike).
- Ice: `cryst26`, `crust26` (rime + pointed crystals), `ices26` (icicles), `rush26` (stream; ang under 1.5 = a feather), `iceIn26` (glass). Long crystals at a crust's four corners = a lizard; a fan at each end = leaves.
- To quiet a shared helper: set M.lick / M.chunk / E5.matter to nothing during the call, put it back in `finally`.
- Second round (VB): `flow27` / `land27(C, course, ...)` = stream and hit of any course in one call; `voidFlow27(C, pts, w0, w1)` = shadow in flight, a wisp at the source, wide with rents at the foe, never a cord. Wrong reads caught: a liquid blown off a palm as ONE body that parts = a green forearm with fingers (separate torn strings, many drops); slime hit under a dripping collar = a mouth; drip25 in black with an outline = funnels.
- Second list (.r2): `tornFall28(C, course, pts, w, { top, body, strands, shape, fade })` = slime or water as one body that tears into unlike strands (keep x of pts running one way, else the foot curls; cover the ends with a pool; widening from a point = a green hand). `soak28` = slime or water that takes over a blot from its upper edge inside the blot's own outline.
- `strike28` (lightning on a body: comes in, heart, runs down; no star), `land28` (any course on a foe), `arc28` (an open wave that breaks on somebody; never a ring round him), `flash28` (steel striking light, rays outward), `panFrost28`, `panZap28` (bolts THROUGH the heart; all out of one point = spider). A.clipTo wants points, V3.clip a path.
- Second round: `jet29` (shadow thrown at somebody: hair at its source, wide and torn at him, gaps), `flight29` / `gobs29` (one throw to ONE foe, broken up on the way), `spew29` (slime from a wide mouth, torn front), `voidFlame29`, `siphonEnd29`. tier29 fire now stands on the step (M.lick, unequal); a continuous fire bed = a vine with leaves.
- Second list (VA): `rimeHit26(C, p, R, { flip })` = frost that has struck cloth, `hit26(C, cs, p, R, old)` = X.hit10 with frost and slime cured, `wet26` = one wet splash (runs of one length side by side = letters), `voidFlame26`, `iceFlame26` = candle flames. Wrong reads: a crust with crystals out at both sides and rime under it = a bird, a boat, a crown; a liquid flame with a hook on top = a bird's head. What leaves a press at both ends: never joined by a bright line (a strap). Writing: draw needles or bolts BEHIND it (take writing14's output out of C.body, draw, put it back).
- Third list (VA): `strokeHit26` = slime stroke AND splash as one body (no seam); `gouts26` = liquid flung in separate gouts (no rope between two men); `quiet26(fn)` = a shared place without its ice blocks. Fire over a rim: thin glowing runs with small flames standing UP on them, never flames hanging (fangs). A crust sagging in the middle with points at its ends = a grin: lay it flat, one side higher. Small bent highlights on a blot = closed eyes.
- Third round (VB): `tornHole27` (wide hole in a stack; strawHole27 with its smoke below = a crowned bust: do not use), el_wet_the_nib `film` = thin clear coat that keeps to a blade (coat6 = a plank), el_shared_pot `inPot` = contents cut off by the inner rim, a run over it in ONE body with the surface.
- Third round: `slimeLine29` takes `holes`, `extra` (outlines of the same body: no seam), `only` (returns its outlines); let its line run ON over the foe and there is no separate splash. `chimeSlime29` (wave that breaks on him). `gobs29({ land })`. A hit on a shoulder: clip to robe AND sleeve, F.outline has no sleeves.

## parts_el30.js (builder VF, 2026-12-23): the old frost stamp gone from every card (includes all of el26, el28)
- `frost30(fn, { keep, out })` round a card's whole body: M.hit frost, M.chunk, M.rime, M.splinter, M.lick, M.cast and iceRing12 give pointed crystals and soft rime while fn runs, other courses untouched. `out` = a middle no crystal may point at (a man in a ward). New cards that call hit6 / hit10 / hit11 / hit16 with frost: wrap them in it.
- `cluster30(C, p, R, { g })` hit (g = back to its source), `crys30`, `bank30` (rime, no outline), `ring30` (along brass, a page border), `coat30` (on a stone's upper edge, runs), `throw30` / `rush30` (dense stream), `loose30` (loose spray, gaps; long thin falls of shards28 = beams of light).
- Caught: broad crystals in a row along a flight = a string of links (use needles, unlike sizes); crystals all round a stone = a sunburst, a jaw with the icicles; five plumes of smoke = a man; F.front drawn after a throw hides its end.
- frost30 also silences M.take in frost (a second icy patch under a hit = a grin with teeth) and serves other heroes' cards (ve_*, codex_page). Shards in the air: `M.splinter` inside it (pointed at both ends), not `M.chunk` (flat foot).

## parts_el33.js (builder WC, 2026-12-23): effects of single versions, fourth look (includes all of el30)
- Streams, each ONE unbroken body: `goo33` (slime: smooth above, heavy below; `extra: patch33(...)` = stream and patch one outline), `void33` (shadow, a wisp at its source, wide at the foe; draw it NOT inside F.solid, else it stops at the robe), `torrent33` (dense water in winding ropes with foam: instead of tornFall28 water, which reads as film).
- `pour33` = slime welling up in a tilted bowl and over its lip. `seep33` = shadow along a whole seam, sinking in veils. `runs33` = water running down out of a splash. `spark33` = lightning on a wick.
- Frost: `rime33` (a coat on a face, `thin` = bare streaks), `rimeStroke33` (brush stroke). Caught: a coat that follows the rim as an arc = jaw or bird's head (fill the top, let it run down one flank); crystals out of an oval bank = a boat; loose torn strands on slime = thorns.

## parts_el31.js (builder WA, 2026-12-23): effects of single versions, fourth look, list A (includes el26 to el30)
- `throwWet31(C, cs, pts, w, { prof, side, ropes, drips, R, runs, fan, hit, fade, keep })` = water or slime thrown or poured at one foe, stream AND splash one body, never slugs; `ropes` for a broad fall (el_pour_out, el_grand_conjunction). `throw31` = the same in any course (el_double_flick). `night31` = shadow in flight, one ragged body; `voidLand31` its hit; `nightRing31` a closed ring.
- `breakWet31` = a wave that breaks on somebody; `soaked31` = one lopsided coat on breast and hood; `iceBulb31`, `fireBulb31` = glass vessels; `cluster31` / `crys31` = ice for a PALE background (dark blue side and outline).
- Caught: splash level with an upright stream = a cross (throw it on past the hit, slanting); strands that all end at one height = a hand; shreds at the top of a black plume = horns; drip25 hung in the open = a cocktail glass (start it on the sleeve); a fire's glow drawn over shadow turns it brown: fire first.

## parts_el32.js (builder WB, 2026-12-23): slime and fire of single versions, nine cards (loads el24 to el30)
- `gush32(C, course, pts, W, { drips, side, land: { p, R, clip, runs, tongues } })` = slime stream AND splash as one body; W very unlike along the way (else a cord). `splash32` = the splash alone (flat, torn; instead of hit10 / hit6 slime = slab on legs). `live32` = the lower part of an ink blot turned to water or slime, in the blot's OWN outline up to a wavy level (glow = ball, even rim = shield, rings = rose, lumps = frog, strands = hair). `ceil32` = water under a ceiling; short wavy ripple dashes in rows + foam = water at once. `sag32` = slime hanging from a wet patch, two strands with a sliver of air. `gloom32` = shadow thrown at one man; `rope32` = twisting water; `fan32` = frost that spreads. parts_el9 `soaked9` + `splash`: the runs on a robe now start in the splash that follows on that foe (one with no splash low at the hem = wet cloth only). `clot32` = slime dying in sand. `ink32` = flat wet line on a floor.
- `blazes32` = crisp fires of unlike height; standing alone give `heap` (a bright bent foot with points = a grin).
- Caught: tongues up on the left of a splash = a snail's horns; even lobes = a flower; dark strokes inside slime = letters; two bolts that cross twice = links.
- Fifth look: `slits` ([[where, side, length px, half width px]]) in `throwWet31` / `night31` = long thin open slits (short ones read as eyes); `frostThrow31` = ice in flight, swelling and necking, splinters of very unlike size (even needles = tinsel cord). Never clip a glow to F.outline: it ends in a square patch. el_pour_out: the fall goes between hood and hand.
- Fifth look: `slimeFlood33` (slime over a floor: flat unlike lobes along both edges, `isles` beside it; one smooth outline = a leaf, a tongue), `frostLine33` + `cluster30` at its end (a stroke of frost; even crystals along an upcurved crust = a crown). A void stroke on a black robe needs a wide violet band under void33. el_conjoin: own element 2/3 of the stroke (J). A flood's far lobe drawn higher than a hem reads as a hill.
- Sixth look: `robeFire33` (fire caught on cloth: feet of unlike depth, melting into its glow; draw it AFTER the stream that feeds it), `voidSlash33` (one pen slash of shadow, hair to broad). Caught: parallel black streaks = a claw; spurs on a stroke = a twig; a thin black stroke with fire at its end = a burning stick (make the shadow broader than the fire).
- Sixth look: `ink31(C, 'toxin' | 'water', outlines, box points, { d, H })` = drawn liquid (edge, light side, dark side, gloss; no feMorphology: it makes square drops). `splat31` = outlines of a flat splash (`core` 0.74 + unlike round lobes), `sheet31` = sheet over a lip that tears into strands, `ringSlime31`, `wash31` (a puddle thrown up against a hem).
- Caught: side tongues on a splash = horns, an octopus; one smooth oval = a flask, a jellyfish; a patch hanging on two runs = a mushroom; a lone lobe at one end = a snout; two short slits side by side = eyes.
