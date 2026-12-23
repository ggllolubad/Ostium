# Hexweaver (batch "hx") cheat sheet
- Rig: the Hexweaver's limbs are one outline, so rig bbox() returns Infinity: use the X.* limb helpers in parts_hx.js.
  In X.forearm the joint line runs near the limb's lower edge: for mid-forearm take the midpoint of bot(t,1), top(t,1).
- Library cut-outs with holes: fill them with rd/hx_obj/clean.py / clean2.py and add the id to HAVE in parts_hx.js.
- Body parts only from the rig (a glove cut-out standing in for her hand was rejected).
- Rendering is slow: render ONE card at a time.
- Stances: CM/sheets/stance_hx.txt ("As drawn" sections). "Far arm up-forward" is at its limit (Clapper, Corpse Candle).
- Passed references: CM/out/hx/_full/blood_offering.png, corpse_candle.png, knell.png, mirror_shard.png.
- Used up: fist at mouth (Whispered Name, Echoing Hex); near fist at chin + far arm hanging (Bad Tidings, Hand It Back).
- Foes' stock cleaver is foe-coloured: a blade biting another foe vanishes; draw steel over it. Two dark foes that
  touch merge into one shape: keep a gap or a light edge between them.
- S.smoke at w~40 reads as beads; use w>=70. FX.stroke(r,'void') reads as an umbrella: do not use.
- Probe tool: CM/hx_tmp/q.js renders one card in ~3 s plus solve time.
- More passed references: martyrs_pin.png, bad_tidings.png, silver_lie.png, cracked_glass.png.
- Used up (2 each): rest silhouette; far-forward/near-back; kneeling; near arm out level (Glint, Contagion) at 2.
- Use parts_hx steelCleaver for any cleaver that must read; cut (not gash, not splitGlow) for wounds.
- More passed references: contagion.png, bind_the_fear.png, witchs_ladder.png, weeping_sores.png.
- Also closed (2 uses): near arm forward-down, near arm up-forward, far arm forward-down, near fist on hip, two hands
  on one object in front, braced under a blow. Seated fails unless a prop covers the lap.
- Thin gold/energy streams read as wires or handles; a mask under ~150 px on a hood does not read.
- Foes in dark background areas render as outlines only: give them a lit rim or place them over lighter ground.
- More passed references: lych_gate.png, blood_on_the_poppets.png, backed_with_silver.png.
## Repair batch, 2026-12-21 (horseshoe, bonfire, borrowed strength, burnt offering, hand of glory, settle up)
- Arms and legs: `U.fit(C, 'hexweaver', pose, { at, scale, mirror, hide: ['pin', 'poppet'] }, { n, f, feet })` in parts_du2. Do NOT use parts_al `fig` for her: her far hand's outline carries other pieces, so its fist centre is wrong (fit solves to the wrist joint).
  At scale 1: near shoulder (-10, -156) reaches 213, far (58, -162) reaches 219, ankles y +180, head top -272. Torso 6..24. A raised near knee is hidden by the skirt: R.top(['thigh_n', 'shin_n', 'foot_n']) after draw.
- `backlit(C, R)` = her as a dark figure against a fire, hot rim. `strawDoll` (Q maps its own points, for fire on it), `horseshoe`, `sinew` (two-ply thread), `spindle`, `spinWheel`, `gloryHand` (returns finger tips), `drift` (sickness in the air), `sore`,
  `tally` (half a snapped stick), `countBoard`, `scales`, `logFire`, `altar`, `woolBasket`.
- Places used once each: stable, hilltop at midsummer, spinLoft, stoneRing, corridor, countingHouse.
- Wrong reads caught: torn strips under a flying shade = a dragon's legs; round shiny sores = wax seals or roses; dark chips = leaves or bats (pale slivers); short ember ticks on logs = arrows; a thumb laid over the palm with a square end = pasted on (draw it under the palm);
  a halo over a foe's breast makes it see-through (0.36 at most).
- Second look: strength drawn out of an arm = `U.fibre` strands that run along the sleeve and fall in with each other (converging spokes read as a rake, crab or spider). A thing pulled through an opening: draw it twice, clipped each side of the near rim (bind_the_fear).
  `U.gush` = thin vomit or water thrown in one arc, no outline.

## Urgent batch, 2026-12-22: parts_x1.js (shared by all callings; places in metres where marked cam)
- Places used once each: hedgeGap, almshouse (cam), seaCave, funeralLane, gableWall + bellCote, belfry (cam).
- Things: hagFinger (staff as one long finger, nail), seaShell (coiled, real mouth), portative (organ), greatBell (`clap` = its clapper), bellRope, blotch / soreTrail (sickness running along a line), yew, leaves (any mass of leaves), boulder, block (one lit stone), body (volume for any closed shape), line.
- Stances used: leaning back on a level staff; letting go, arm low; organ held, both hands on it; hugging a shell, mouth in it; down-haul on a rope from a parapet; leaning back on a cord, fists at the chin.
- Wrong reads caught: a staff held at the hip toward a foe = crude (fists at the breast, staff sloping down); a foe's hand with one finger up (`point`, seen from the back) = a rude gesture (use open); a rope's tail hanging before her skirt or between legs = crude (carry it off to one side or leave it out);
  small crustSore = coins or lemon slices (use blotch); hood lying level = eyes one over the other (keep the spine's last piece above 45 deg); hoods seen from behind along the bottom edge = rounded posts (show faces, shoulders, an arm); body() on square blocks = lit boxes (use block).
## Batch hx-b1, 2026-12-22 (11 cards; things and places in parts_x1.js)
- Places used once each: threshBarn (cam), armourYard, innRoom, sideChapel, bogHut, yewYard, gableRuin + ruinWall, barrowChamber, ropeWalk (cam), limeWall, longGallery (cam).
- Things: ashHeap (along any line), silverShield and tallGlass (fn draws the reflection), tallyStick (deep notches, thumb-blood), payShade (shadow with a hand out), snuffer, blackArm (a rig arm turned black, its drawing kept), graveSlab (cutL carves on its top), handPrint, bigKnot (back, blade, front), goldCrown, antlerComb, clayPot, goldRing, sheaf, helm, tableTop.
- Stances used: sprinkling from a standing stoop; behind a shield; two-handed smash over a table; leaning on a book, snuffer out; arm sunk in a breast; bent over a slab, candle down; on a wall, mirror out; lifting a crown; cord high and low; hand coming off a hood; both arms round a frame.
- Her skirt's loose strip beside a raised thigh: pose skirt: 14 to 24 tucks it in.
- A reflection must share the blade: draw the same cleaver twice, clipped at the glass. Mirror a foe's drawing about the point of contact.
- Wrong reads caught: strands wrapped round an arm = tentacles (use veinTree under and past the elbow); a white disc with rays = a star, no mirror (show the frame, small glare inside); hand prints from square blocks = bricks (rounded pads); a tall candle under a pointed snuffer = crude (short and thick);
  whelk mouth with big ridges = teeth in a jaw (fine short ones).
- Fix round, 2026-12-22: hagFinger beckons, never hooks or hauls. A hand near a candle holds the dish's ring, face away from the flame. A hand on a breast lies flat, no hole or rim round it. Whelk mouth: chipped lip, no ticks at all; a clear gap to her lips. Rope's loose end = ropeCoil beside her.
  greatBell: clap(...) then rim() so the near lip lies over the rod. Cord = ropeLine 11 with tightKnot ('back', blade, 'front') and frayedEnd. Blood on a wrist = streaks of unlike length drawn over the hand's root, no outline. furrow = a dragged foot. A foe's hanging hand goes to its side, clear of the lap.
- Last two, 2026-12-22: a beckoning finger curls toward HER face, low, far from the foe, with a short thick claw drawn on its end; held over the foe it reads as a whip. The foe comes upright, a hand out, not bowed. A pale cord needs a dark wall behind it (ropeWalk { winR: false, wallR }) and a light rope colour.

## Urgent batch 2, 2026-12-22 (twofold_curse, witchs_ladder, lych_gate, scapegoat): parts_x2.js
- Places: hearthRoom (cam; clip draws outside its door), loftWindow (out / frame / sill) + cot, lychGate, desertGate. Things: waxDoll ('top' | 'bot' = the old half), plume (real feather), tieOn, coffinShade, wicket, plankLeaf, goatSkull (over M.headC), nail.
- Stances used: two fists apart over a fire; both hands up at a cord (near hand on the feather, low, or the sleeve covers her mouth); both hands on a gate's edge; leaning out round a gate.
- Reads caught: smooth feathers = surfboards or fairy lights (splits, barbs, down: plume); wax runs with beads under a hem = legs; a coffin shadow drawn straight at us = a hexagon (slant it, longer than wide); her behind a barred gate = in a cage (solid boards).
- Second half: stoneHill, hagStone (inHole, lip), hexGas (use this, not hexSmoke: a furry scarf), plateCoat, sackDoll (sits on an edge). Blood blobs on a doll's nose = a clown.
- Fix round 2: hagStone is now rough, pitted, hole off centre (an even ring with a side band = a tyre). Her hands on a rim: hide hand_n and hand_f, gloveHand over the stone, drawn after the smoke.

## Last thirteen (hx-b2 / hx-b3), 2026-12-22: parts_hx3.js
- Places used once each: dawnCamp, rookTree, marketStreet (cam), smokeCot, diningHall (cam), layingRoom + laidBoard, dairy (cam), curfewStreet (cam; litAt says which windows burn), carnivalStage (curtain, lights drawn last), leperGate (cam), autumnField, longHall (cam), farmStair (cam; inDoor, jamb).
- Things: mirrorShard, crowSkull, hangLamp (lit false = dead), clang (sound as broken arcs), rushLamp + scorch (fire along a hood's edge), salver, tornLoaf / crumb, pail, curd, flung (a gob in the air), bellBelow, snuffed, paintedMask, linen (bandage that turns over), ulcer, scarecrow, carpetBeater, straw, sackBaby, longClock, thornStaff, stroke, bloodRun / bloodDrop (cols for milk, pus).
- Stances used: kneeling, palm on glass, strap hauled; cut palm over a skull; walking, bell swung forward; one arm out with a slanting light; dish high, shield drawn off low; leaning over the dead, bread at the mouth; pail heaved from the breast; both arms up on a slanting rope; leaning out of a curtain, open hand; two hands along a bandage; two-handed swing; doll hugged, lips at its ear; staff thrust from a stair.
- Wrong reads caught: a shard with five even points = a star; black strands out of a body = crab legs (veinTree over the clothes, stain on the cloth); green motes = grapes; loaf over dark stain over a cloth band = a hamburger (a napkin with one corner hanging); milk in one mass = cheese, splash tongues = claws (webbed tongues with gaps, loose drops); runs with pointed ends = fangs (bloodRun ends in a bead); round sores with a dark middle = eyes (ulcer), parallel slough lines = sliced fish;
  a staff bound or shod with iron = a rifle, a root-ball head = crude (thornStaff, forked and bent); footlight tins = tombstones (scallop shells); pupils in a lit hood = cartoon eyes.
- W.ang is in RADIANS, U.ang in degrees. A foe's raised arms drawn after the cloak make two humps on its breast: pass them as near / far so the mantle lies over them. Alchemist lying down: rot -90, hide 'still', 'hose', 'pipe', and a pillow over the hose stub.
- Fix round, 2026-12-22: walking or leaning with a mirrored or bent body, always pose `skirt: 22` (two rags hang in the air before her otherwise). A black figure stooped among furrows with someone swinging a beater = field slavery: whipping_boy is now farmYard (rug on the line, wellRing, foe upright at the gate, splitStraw). Never pair splashes on a foe's breast (one, off to a shoulder and down an arm). Flung milk = a half-clear film (wetMass clear 0.7) with strings and drops over it, lumps few and unlike. A bell's rope runs from bellWheel.
  A bared flank = tornRobe (one ragged diagonal, not a window), sunkSores (lobes run together, dark pit, wet edge); round or oval sores with a pale rim = pizza.

## Live cards drawn new, 2026-12-22 (twofold_curse, sour_milk, tithe_of_blood, martyrs_pin): parts_hxl.js
- Places used once each: pottingShed (out(fn) = the garden past its door, then frame()), alpMeadow, boundBank (a down at first light), dyeYard.
- Things: dollHalf ('top' | 'bot' of a plain sackcloth doll) + straws + twitch, sourPail, sourCup (spill = lumps already out), stench, grin (her mouth wide open), plankTable, boundStone, stoneBowl (brim full), palmFlat (open hand, palm up; squash it to 0.74 to lay it on a flat top), dyeVat.
- Her far upper arm stays out from under her chin when the far fist is at breast height or lower: the elbow then hangs. A near arm crosses her face when the fist is above her shoulder: keep it at chin height or below. Forearm laid over a table or stone again: clip it short of the elbow, or its round end lies on the sleeve.
- Wrong reads caught: straw on a floor at all angles = letters (lay it nearly level); lichen as rings of dots = a wreath; a foe's own raised arm over its face (hand beside the hood).
