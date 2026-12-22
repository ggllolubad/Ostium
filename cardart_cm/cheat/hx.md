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
