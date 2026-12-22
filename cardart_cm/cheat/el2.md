# Elementalist repairs (batch "el", parts_el2.js, 2026-12-21)
## Him
- `mage(C, { torso, head }, { at (hips), scale, mirror, rot, course, legs, bag, hide }, { n, f })`: rig head, coif, mantle and torso; robe following his legs; two arms solved exactly. Scale 1: head top y -310, near shoulder
  (11, -193), fist reaches about 230 (len 1.2: 260), ankles y +268, soles +296. legs omitted = standing in his own skirt; { n: { a }, f: { a } } = stride (ankles on the card); k on one leg = that knee down; null = cropped.
- Arms: { to, grip deg | open (spread, curl, flip, wrist), bend 1 | -1, len 1-1.4, roll, tips: [5 courses, index..little, thumb] }. `course` sets eye, veins, finger ends, hem sign.
- Order: R.draw() ; prop ; R.top('f', ['hand']) ; R.top('n'). R.farArm() + draw({ far: false }) = something between. Light: R.eye(), R.veins('n'), R.veins('f') AFTER draw: veins are laid on top of everything, so leave out
  veins('f') when the far forearm is behind the robe. Shortfalls in /tmp/el.log.
- Close work (hand over 120 px): `handBack(C, wrist, deg, k, { side, course, spread, curl: [5], tips: [thumb..little] })`, whole hand 200 k. side -1 = thumb up when it points left. H.paths / tips / dir before H.draw() for prints and
  finger effects. Draw him with n open, then R.top('n', ['mouth', 'fore', 'sleeve']), then H.draw(). Back of the hand only; no palm view, no grip.
- `print(C, course, H, foe)` = the hand bitten into cloth. `chainLibrary` = place 1 (used in el_open_palm).
## The course kit
- `cast(C, c, from, to, { w 74, sag, k, seed })`, `hit(C, c, p, R, { dir, avoid: foe.eyesAt })`, `take(C, c, foe, { c, r }, { k, seed })` (foe = PV.cloak's return), `sweep(C, c, path, { h 70, w 46 })` source to front,
  `grain(C, c, p, r, { dir })`, `light(C, c, p, r, k)`. Colours CC[c] = [body, hot, deep, light]. NEXT[c] = the next course.
- Order: foe, take, him, cast, hit. Put the take's centre 100+ px below the hit or the hit hides it. cast needs 200 px or more. from = the finger ends (R.wr + 36 * scale).
- Parts: warp (turbulence on edges: what makes fire lick and water tear), bed + root (a fire's foot), sheet, strands, arc, splinter, frond, rime, rip, scrap, tearD, melt, slime, fume, jag, taper.
- take: arms are not in the foe's outline, so nothing lies on sleeves. sweep: tried on a bare floor only (out/el/kit_sweep.jpg); toxin still reads as leaves or a banner there and lightning as a bare branch: rework before el_wash_of_colour.
- Kit trial file: cards_el/zz_kit__hy.js (not a card; `rb.sh el zz_kit@frost`). Delete before shipping by folder.
## Wrong reads caught
- Fire of many equal small tongues = braid or straw; tongues from one point = lily; bright roots in a row = teeth. Water jets with inked edges = feathers, claws; thick white runs = tusks; even radial splash = starfish.
- Toxin: drops on a string = vine with buds; splat with knobbed arms = frog, crab; pointed splat = maple leaf; hole high in a blob = eye; row of bubbles on a rim = garland; long body with an open front = crocodile.
- Void: alternating long and short points = star; fringe all round a small hole = gem or flower; thin cracks fill with their own glow (30 px at the root). Frost hit with even spikes = dahlia. Lightning in three parallel lines = thorn branch.
- The 'fig' filter's pale halo washes out anything dark right behind a hand: handBack is drawn without it.
