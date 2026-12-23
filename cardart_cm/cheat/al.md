# Alchemist (batch "al") cheat sheet
- Rig: `alchemist`. Coat/apron is rigid: kneeling or crouching needs hide:['apron'] and is set from joints (rig
  shapes() gives thigh/foot polygons to the wrong bone: bbox('thigh_*') is Infinity, bbox('foot_f') lands at the thigh).
- Mirroring: hy.hero/heroProbe take mirror:true; parts_al heroM also works.
- A re-drawn fist (R.over / K.lit) keeps a pale rim arc: check it does not read as a loop above the fist.
- Arm solver: parts_al `reach` (cached in out/al/reach_cache.json; the cache is keyed on inputs only, clear stale
  entries after changing a pose). Wide ranges take ~90 s.
- Fire: use parts_al `fireO` (stock fire has red tips).
- Stances: CM/sheets/stance_al.txt has silhouette codes. FWD, FWD2, LOW, DRINK, HIGH, BENCH, FOLL are over the limit:
  use none of them.
- Prop helpers worth knowing (see cheat/API_parts_al.md): pitchSheet, tarSplat, antler, toadstool, rat, fly, buckler,
  retort, tripod, spiritLamp, bellows, sack, wrapLinen, fanSheet, leech, jarGlass, wormwoodBunch, billows.
- Passed references to match: CM/out/al/_full/al_hurled_pitch.png, al_field_dressing.png, al_hartshorn.png,
  al_boiling_flood.png.
- KNEEL, STILL, MIRR are now at the limit (2 each). SIT, THINK, BEHIND used once.
- Library cut-outs with flat half-and-half shading (al_alembic, al_restock basket) or repeated dots break rule 4:
  draw the object yourself with form shading instead of overlaying the cut-out.
- hy.foe returns its polygon, not the smoothed curve it draws: use parts_al frontAt/edgePts to sit things on the
  visible edge.
- More passed references: al_wormwood.png, al_restock.png, al_liquid_courage.png, al_round_of_tonic.png.
- Use parts_al lathe (round forms shaded ring by ring), seam, tube for drawn vessels; leeches are olive-black, not red.
- Thrown slop/liquid must not form a creature-like shape (an eel with a face): break it into ropes and drops.
- The bulwark rig has no bare forearm; skin is drawn over its forearm hull.
- More passed references: al_alembic.png, al_athanor.png, al_stink_pot.png.
- Alchemist reach: the near arm cannot reach behind its own hip; a near fist at head height lands across the face.
  The `still` bone covers only the tank (coil/outlet must be measured off a render).
- Used up (2 each): SWINGUP, HANG, BELT, NOSE, ASPERGE. FOLD and DOSE used once.
- C.glow in saturated course colours is invisible on dark grounds. Dashed lines read as glyphs: don't.
- Foes greyed by a wet film read as ghosts (FAULTS 5): keep foes solid.
- More passed references: al_prima_materia.png, al_magnum_opus.png, al_buboes_burst.png.
- Used up: FLICK, PUMP, TEND, THINK (2 each). FOLD, DIP, RUB used once.
- Alchemist fist cannot go below about hip level or far forward at chest height; the near arm won't hang straight once
  the far arm is raised. Duelist hand can't get below about y 490 (pelvis ~570).
- parts_al lathe can't draw waisted vessels (build from several lathes). billows on long paths read as grapes; liquid
  on long paths reads as a hose.
- More passed references: al_ironbark_rub.png, al_hippocras.png, al_red_work.png, al_black_work.png.
- At limit (2): SIT, DIP, FOLD, RECOIL. New at 1: HAUL, PIPE, STAFF, WINDUP.
- On the fire palette foes nearly match the ground: paint a warm glow behind them. 'recoil' foes at h~560 lose
  their eyes off the hood: use 'stand'.
- Helpers: glassStream, clearBead, splashUp, fireDrop, rainDrop, bubo, brimstone, blueFire, wispFire.
- More passed references: al_spagyric_rain.png, al_rat_swarm.png, al_white_work.png.

- REPAIRS 2026-12-21: arms with parts_al `fig(C, base, {at, scale, mirror, hide}, {n, f})`: exact two-bone solve, instant (no `reach` search); R.dn / R.df = px short, R.top(['hand_n'])
  redraws a fist without the pale arc. Bent figures: hide 'apron' (or give apron a counter-turn). Mirrored works.
- New places (one card each so far): workshop + firebox + shelf, foundry, ossuary, tavern + caskEnd. New stuff: slagOn, meltRopes (give `join`, the body the ropes hang from, or they read
  as golf tees), molten + moltenPour, rotPatch, sulphur, skull, voidBreath, fireAlong (one fire along a line), seaSheet, breakOn (angs: few, short, wide lobes; even spokes read as a star or flower).
- A stair seen flat from the side hides its water behind the foes: draw it obliquely, far edge up and back toward the foot, so tread and riser both show.
- Second round, same day. Liquids: `meltRopes` drips now end in round beads, no points (rim: null where they hang from a sheet, or their roots show as tees); `spurts` = thin tapering water, only for
  water: with thick stuff its tongues read as an aloe plant, use `gobs` / `gobArc` (blobs and broken strings). Foam = `froth`. Gas and thick smoke = `gasRoll` (torn inked edge, fade); `inkBreath` for void only
  (reads as feathers in yellow). Powder, ash, spores = `siftFan`. Lime or snow settled on a foe = `limeOn`. A fire along a line = `blazeAlong` (one body, colours change along it). Mould = `rotPatch`, dull.
- Thick brew = `sludgeMass` (one silhouette, a few staggered folds): separate lobes read as stacked stones, parallel folds as a tent. More: boil, blister, bezoar, capFungus, bracketFungus, clothSplit, sackDown,
  bottleShard, bottleFoot, windfall. `handPaths(C, X => PV.sleeve(X, ...))` gives a foe's arm and hand as clip paths (to lay slag, scorch, wet on them).
- Places used once each: tunnel, yard + well, orchard, quarry, cave, hearth (kitchen), infirmary (workshop pale + tallWindow + cot). Over-the-shoulder shot: `cloak({ rear: true })` at k 1.6 with the hurt arm level,
  so the hand does not cover what lands on it.
- Third round. Gas and smoke = `softGas` (soft body, no outline, a few lit curls; ink + inkN for broken ink on smoke); gasRoll's hard edge read as rock. Thick slop, brew or a flung sheet of water = `slopSheet`
  (one glossy silhouette; no paired holes, they read as eyes; start it narrow at the lip) + `gobs`. Metal or brew lying ON a foe: build its outline from cloakAt's M.at(i, o) (i 28 neck .. 8 thigh, o -1 back .. 1 front),
  shadow under it, and root its drips 3-4 steps inside the edge or their tops show as funnels.
- Fire sideways = `blazeAlong` with lean 60-80 (a thin run, then a wide one); tongues laid along a centre line read as a thorn branch or leaves. Fire turning to ice = `turnBlaze` (one set of tongues, cut at a seam).
  Burnt cloth = `scorch`. Veins = `veinTree`. A crater: no ring of stones or radial bars (camp fire); soft scorch, scattered clods.
- Places used once: stillShed, quay, sewer, garth, townGate, innDoor, dryLoft, shipDeck; snowfield; the broken bridge in fl_blast; woods + camp in fl_draught. Things: jarSherd (big pieces only), stoneBlock, seatLog,
  herbHang, scorch. Bulwark: hide door, mace and the far arm; seated = thigh_n -78, shin_n 74, thigh_f -70, shin_f 56.
- Last round. Ask of every effect "what animal, plant or object could this be?" and look at 560 px. Caught this way: S-bent pour = snake; pour with a notch or a hole = head with a jaw and an eye; even runs under a
  sheet = hand, legs, jellyfish; tongues all one way along a line = fish bones; curved spurts from one point = sprout; growth rings = eyeball; paired holes or lumps = face; spots on green slime = frog;
  zigzag break = crown or teeth; wavy wet runs = worms (use `runTo`, nearly straight).
- Use: `flung` (anything thrown: two long edges, torn front; rag true for water, false for slop), `foamEdge` (never froth beads in the middle of a splash), `coat` (thick stuff on a foe, one mass, no lines inside),
  `hotSkin` (molten metal: red skin at the edges by itself; put the stream in the same list so it runs into the sheet), `potPiece` (curved pieces of one real pot: give all the same profile), `brokenString`
  (drips from a hole), `burntCloth`, `hairStone`, `wormSpray`, `fireTrail` (uneven fire along a line; for a blown flame use overlapping blazeAlong that start inside one another).
- Check R.dn / R.df in out/pv/log.txt after every pose: a fist 100 px short of its prop looks like a floating prop (war_tonics).

## B+ pass, batch al-b1 (2026-12-22): parts_al2.js
- Places (cam, once each so far): smithyYard, furnaceHouse + athanor, armouryBench, herbCellar, pestWard, fieldTent, guardRoom, stillRoom, anatomyTheatre. Bench across the front: parts_bw plankBench.
- Things: ironShield (holes), bigFlask (own colour, wax), strapBand, ladle, pourRun (thin, ends in beads), brazier + liveCoals, ewer (closed handle: T(x, y), grip, lip), strainJar, drape (cloth held up), bareArm, calxHeap, burnHole, wormLeaf, roundRun.
- Fire = `fireBody(C, [closed shapes], { r, cols })`: union of ribD bodies and `tongue`s burns as ONE fire, colour by depth. Large body: r [9, 26, 44] and an orange third colour, or it goes white. Loose sheaves of thin tongues along a path = grass.
- Molten metal, crisp = `hotMetal` + `roundRun` (rounded drips of unlike length; three even ones read as a hand).
- NEVER swellings as round bare flesh (buboMass, openSide, spew, swelling: do not use): read as eggs, teats, an organ, fruit. Plague = `crustSore` (many small dark crusts on the cloth, uneven sizes, green in the cracks) + `spray` (short ragged drops and mist, no jet), or flat green-edged spots on a bared arm (al_diagnosis).
- A blaze that comes OUT of something = `tornFire` (ribD body + 10-12 `tongue`s, holes, no outline). fireBody's closed outline at this size read as a glove or fish: small fires only. PV.flames in rows = grass.
- Folded arms: `elbowSleeve(C, R, 'n' | 'f', { to })` after R.draw(): the rig's bare round elbow reads as a stump. Powder = fine grains (r under 1.6) straight down + a thin crust; beads = popcorn. Rust or acid damage = thin streaks from each pit, no sheet (syrup).
- `zoom(C, k, p, q)` last = the whole card brought closer without re-posing.
- Bottle in the fist: grip the NECK with the far arm; a fist over the belly hides its own arm and floats. Ewer: far fist in the handle (flip: 'f' brings the elbow over the helmet), near fist under the foot.
- A foe's arm across its own face: leave `near` out of the cloak and draw PV.sleeve after it (inside the cloak the hand goes behind the hood). A short curved scar on a forearm = a mouth: run it straight from edge to edge.
- Rig: near sh (-31,-210), far sh (63,-213), reach 192, soles +290, head top -334 (scale 1, round the hips). torso 22+ stretches the near arm across his beard at chest-high targets: stand him nearer and lower the target.
- Stances used: arm over helmet; wringing, bearing down; slinging a shovel; tongs; on a block, far arm slinging a bottle; lying back on a hook; strapping himself, close; ladling over a pot; back turned under a cloak; bending to a patient; iron to his own arm; two-handed ewer; leaning in, lens and probe.

## Urgent batch, 2026-12-22 (liquid_courage): parts_x1.js
- Place: stairHall (stair up to a lit door). A foe in a lit door as a black shape reads; its shadow on a wall behind figures does not.
- Hand-over: bottle's foot at his waist line is out of reach (192 at scale 1): foot at mid-breast, his two hands under it, the other's two on its shoulder. Red wax on a tall neck = crude: plain cork, round belly.

## B+ pass, batch al-b2 (2026-12-22): parts_al3.js
- Places (E3.cam at a LOW eye, H about 1, so floor, props and a 500 px figure share one scale; once each so far): fenRoad, attic, chapelNight, strongRoom (vault), tanYard, goldShop, oakCamp, lazarGate, drawerWall (apothecary; plankBench in front), cellarStair (door leaf apart), plagueDay, feastHall + feastTable. `archPts` = any lancet or round opening in a cam wall.
- GAS = `gasMass(C, [ribD bodies], { body, shade, lite, tear, thin, deep, seed })`: torn edge, holes, lit tops, no puffs. Lay one behind, one between and one before the foes, each with its own seed; `thin` 0.42 dense .. 0.55 rags. A short jet or wisp: tear 14, deep 7, fx 0.016, fy 0.02.
- LIQUID that lands = `wetMass(C, [shapes])`: many ribD shapes and `drip`s drawn as ONE glossy body (dark edge, wet glints), tear 0 smooth .. 12 flung water. Brown water over a hood: thin even runs = dreadlocks, a smooth brown curtain = a wig, streaks along a thrown sheet = a leaf, separate drips = golf tees. What worked: one wide sheet with a slit or two, two unequal rags, short torn spikes, drops. `runCoat` came out pointed: not used.
- Flash = `flashBurst` (thin unequal spikes out of a small white heart; put its halo BEHIND the figures or the foe goes grey) + `roomDark` + `castBlack` (any figure as a hard shadow on the wall). Small detonations = `pop` (st 0 light, 1 light + hole, 2 hole): never two holes side by side, they are eyes.
- Bark on a limb = `barkArm(C, pts, half widths, { to })`: run it past the joint and leave gauntlet and wet steel showing ahead of its edge, or it reads as a log. Things: chest + roll, ampoule (stem above to hold it by), goldDrop, waterSkin (no pale stitches: football), smokePot, brokenJar, measureJug (blue drink: amber = beer), unicornHorn, pewterCup, candleBranch, loaf, fowlDish, fruitBowl, scales, coffer.
- A hero lying flat: parts_du2 `fit` with rot -91 and ankle targets (hy clamps rot in A.fig unless mirrored). A.lathe cannot do a cup's foot, stem and bowl in one: three lathes.
- Stances used: arm out high with a skin; both hands under a vessel; kneel, ampoule high; leaning back behind his forearm, pan out; wide stride on bellows; upright, throwing, dish at his breast; rubbing an arm; upright, long lance low across; bent over a counter; tiny at a door; swinging a pot (mirrored); leaning over a table with a horn.

## Batch al-b3 and the al-b2 repairs (2026-12-22): parts_al3.js
- Places, once each: brokenCloister (roofless), alleySteps (parapet() and lamp() apart), retortVault + brickHearth, granary, quarryDusk, deathDoor, glassHouse, bareRoom, palisadeYard, scribeWindow, campWall, tiltBench, cottageSill. Gas only where there is open sky (hard stop).
- See-through liquid = `wetMass(..., { clear: 0.4-0.7 })`: the thing shows through it. On a hood: `hoodClip(C, M, fn)`, a cap on the crown and `drip`s of unlike length; join shoulder drips with a thin ribD or their tops read as golf tees. Pour = two thin ribs twisting round one curve, dropping steeply at the end; the splash low and made of many tiny tongues: five longer ones read as a hand.
- Fine work with fingers = `gloveHand(C, wr, a, k, { fg: PINCH })`, then the thing, then `.front(['thumb'])` (hide the rig hand). After a throw: hide hand_f, `gloveOpen` on the wrist. A drop with a glow hung inside a glass reads as a candle: no glow, and above the rim.
- One large sore = `crustMound` (cloth bump with the robe's own rim, one ragged scab, cracks to the lanced place). Outlined on its own it read as a turtle. No gobArc near a wound: it reads as a frog's legs.
- Bark that lets steel show = `barkPlates`. A forearm too small to carry an effect: hide it and lay the same rig's arm with PV.limb at 2.2 x, elbow on elbow.
- Things: goatSkin, acidHoles, pelican + glassTube, bigTongs, ratRun (nose +x, so falling = a about 90), linstock, tongFlask, fallenChair, sickVeins, noteBook, quickGlass, silverBead, fallingQuill, firePot, manShadow, drinkHorn, saltBottle, stoneBowl, poultice. A round brick furnace with ring lines only = a beehive: bricks and iron bands.
- A lying or half-raised figure: head at the helper's breast with a clear gap, or at 117 px it lies in his lap (snatch: duelist mirrored, rot 40).
- Stances used: arm high wringing a skin; leaning over a parapet, flask; both arms up, sack; one knee, long tongs; one knee, linstock down; one knee, arm under another's shoulders, flask; tongs out level; reading from a notebook; tiny on a walk, after a throw; head back, horn; standing beside, bottle held low; bent over a bowl, close.

## Last fixes (2026-12-22)
- Fire or liquid on a foe: never a level run across an upright one (a burning cross). One lopsided splash on one shoulder, streaks of unlike length down that side (its own tornFire, eat 0), pieces thrown outward (`firePot(..., { at: { neck, sherds } })`).
- A figure's own shadow on a wall = `castBlack` of the same draw calls, 1.3 x about the boots and moved, clipped at the wall's foot, plus a dark strip on the ground from the boots. An invented shape reads as someone standing there.
- An arm behind another's back: hide the rig hand, draw `gloveHand` at the armpit over the body, then the other's near arm on top again.
- Bark on a rig's own arm: `barkPlates` with ink 0.55 and half widths about 5 px less than the limb; whole card closer with A2.zoom. Falling animals: six at most, thrown out in an arc, 0.6 size.
- New: waterBag (not goatSkin: a piglet), leanTo + charcoalPit (open-air, use for hot work near foes), treeStump.
- The rig's bare forearm standing up out of its cuff is crude: `elbowSleeve(C, R, side, { from: 0.2-0.3, to: 0.5 })` before the hand goes on top, every time an arm folds upright. A fist with a rag at the end of a thick sleeve reads as a boot: rubbing = an open `gloveHand` laid along the limb.
- Bark on an arm = `barkLong` (four long tapering plates lapping, steel between, gauntlet and elbow bare); square or round ends read as firewood. No loose hand without its arm in sight: leave it out. A bag with a loop is a handbag: one thin loose strap.
- FINAL bark on an arm = `barkLames` (broad plates wrapped right round, lapping toward the wrist, then `B.top(['upperarm_n'])` over the elbow end): barkPlates and barkLong read as logs or firewood at 117 px. Keep the plates' pale front edges as plain curves: zigzags make the S-jag. A cuff stops at the hand: elbowSleeve to 0.8.

## Urgent batch 2, 2026-12-22 (white_work): parts_x2.js
- narrowStreet, flungSheet (one wide clear sheet BEHIND the foes), petal. Water on the foes = thin runs with a drop at the end; torn tongues over shoulders = rags or icicles, `drip`s = icing. Keep petals and drops 38 px off every eye.
- Fix round 2: thrown water = ONE falling arc that ends on the first figure, then short low pieces and drops; anything arching over all of them = a dome. A bounce drawn as one long arc across a hood = a tentacle.

## Arms and grounds, 2026-12-22 (parts_al4.js)
- ARMS: `M4.man(C, pose, { at, scale, rot, mirror, hide, lit }, { n, f, both })` then `.put()`: the whole man from the rig's own layers with two new arms in the rig's own hand. Header above man() lists every option. Do both arms (`n: {}` = his fist on his hip), or the rig's bare forearm stands beside a sleeved one.
- Something between his body and his hands (a foe, a pot, a lance): `put()`, draw it, then `put({ arms: true | 'n' | 'f' })`. A far arm behind a prop: `hand: 'none'`, aimed behind it. Rod or handle: draw it in `held`, so that its butt lies over the gauntlet and under the fingers.
- Two-pass props (dropper): build man once for `.pinch('f')` or `.f.S`, place the prop from it, build again.
- Also: ironbark (bark arm), piece / gloveOut (a boot, a loose hand, fingers over an edge with HF + finger), horn4, lay (any place, flipped, washed, with a pool of light), dispensary.
- Grounds given 2026-12-22, do NOT use again: timber yard (fl_iron), inn yard after dark with the pitch kettle on its fire (al_hurled_pitch), dispensary wall of shelves and drawers by lamplight (al_reagent), lane with lit windows and washing at night (fl_fire), vineyard at evening (fl_heal), wet meadow in morning mist (fl_focus).
- Pitch or slop in flight: `A.flung` with rag true, m 17, len under 60; rag false hangs in long even fingers and reads as a hand. A solid tapering mass = an elephant's trunk.
- Low fire on the ground: blazeAlong, W about 0.6 of the half width; a row of small separate tongues = teeth. A boil: pale nearly to its edge, red only as a thin ring; red all over = a tomato.

## Second repair batch, 2026-12-22 (parts_al5.js)
- Grounds given, do NOT use again: vintners' press house by day (al_refill), wash house in the morning (al_clean_linen), hunters' log house in winter (al_hartshorn), masons' drawing house (al_steady_hand), barber-surgeon's shop at dusk (al_leech_jar).
- `foeArm(C, M, sh, el, wr, k, { hand, flip, a })`: a foe's arm and hand as ONE solid body, one light edge, no round stub. M must be what PV.cloak / E3.stand RETURN (cloakAt's colours are never defined). Far arm: `stand2`, or PV.cloak, foeArm, PV.cloak again. Leave near / far out of the cloak, and never name your own field `far`.
- Things: vessel (clear glass from a profile, stream inside), wrap + soak + tail (bandage), roll, leech (thin), stag, bob, tankard (sideSign 1 = hanging under the fist), oilLamp, hungSkin (water skin), coolRun (metal that cools to crust), staveTub, win (window in a cam wall).
- Raised hand: give the high grip to the FAR arm (front: true): its upper arm shows from the collar and does not cross the beard; the near arm takes the low grip. A vessel held at his chest with a stream out of it = crude, and a belly against his beard = eating: hold it clear, before the sky.
- `lit.dx` negative puts the light rim on the side he faces. PV.coalBed has zigzag cracks: draw lumps. The end of a bandage: square and torn; a point reads as a knife.

## Third repair batch, 2026-12-22 (parts_al5.js, one option in parts_al4.js)
- HIS FOREARM: give man()'s `o` `fore: [1, 1.3]` on every new card (true length for his head and upper arm). Left out = the old short one (finished cards).
- FOES AT HIS HEIGHT: `foeTall(C, foot, H, { k, armN: [el, wr, opts], armF, bend, dy, ...cloak options })`: full robe to the ground, a head no bigger than his. His height is 624 x scale; k about H / 720. Never E3.stand at k 1 on an open floor beside him (a big head on a short bust). Nearer than he is: a PV.cloak spine that runs out under the bottom edge.
- A foe standing in water: clip it at the waterline, thin broken ripple arcs over it (al_fen_water).
- Things: brokenBottle (uneven break), sackSpill (cloth sack held by two corners), shard (curved potsherd), boilLump, bile (bright edge on black cloth), foeBoot, crookTree + lazarGate2, leech with { wet, col, back } for one that must read on a robe.
- Glove over his helmet: man() with the far arm `front`, put(), then `M4.gloveOut(C, R.f.E, R.f.W, ...)`: hand and gauntlet over the head, the arm's root under the collar.
- Gas over a pot: a mound no narrower than the pot's mouth, its end inside the rim (a thin end over the rim = a snout); quarry's own cracks are zigzags: filter them (al_quicklime).
