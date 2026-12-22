# Duelist (batch "du") cheat sheet (2026-12-21, repair batch 1)
- Rig `duelist`, faces right (mirror: true = left), at = hips. At scale 1: head top y -308, near shoulder (13, -183), far shoulder (-34, -176), a fist reaches 165, ankle 278, sole 325. All bones exist, both arms and legs real.
- Use parts_du2 `U.fit(C, 'duelist', pose, o, { n, f, feet: { n, f }, knee, heel, aimN, aimF, flip })`: both arms, both legs solved, blade aimed (deg). Shortfalls and wrists over 70 in /tmp/du.log. o.rot past 9 works here (leaps, falls);
  the shared probe clamps it. R.top(['hand_n']) puts the fist back over a hilt; hide rapier and dagger and draw `U.rapier(C, fist, deg, length, { wet: [t0, t1], part })` for any length.
- cape: positive lifts it behind him (62 = flying), sash likewise. Head reads well turned -8..14.
- Wounds: `rent` (a cut laid open along a line, lips and wet inside) + `runs` (thin uneven runs: [x, y, length, width]; root them 5 px inside). Long even slits stacked read as smiles: slope them, keep them narrow, few runs of unequal length.
- Liquids: a gush straight down with a strand each side = octopus or man with arms: throw it in one arc, gobs ahead of it, splash where it lands. `slopSheet` narrow at the lip does it.
- Glass cup: flesh mound with paired marks = a face; blood level drawn as an ellipse. Creases fanned round its foot = insect legs (left out). Field furrows as waves = the sea: run them to a vanishing point. Cliffs in even courses = brick.
- Fleam: brass case in the fist, stout shank, one side cutter; blood only on the point or the steel vanishes.
- Things: cupGlass, basin, board (oblique plank, snap), ropeLine, frayed, trough, fleam, carcass, meatHook, slate, breath, frostGrass, persWall (receding wall), cobbles, plaster, lattice.
- Places used once each: alley in rain, barber's shop, gorge with rope bridge, stable yard, slaughterhouse, rooftops, frosted field.
- Stances used: follow-through on back foot, arm level (Lacerate); bent behind a bench; landing on one knee, blade up; boot on trough, arm down to a collar; close crop, arm low forward; body flat out in the air; up from one knee, rising thrust.

## Urgent batch, 2026-12-22 (drag_to_the_block, second staging): parts_x1.js
- Place: scaffold (town roofs, rail, boards). Thing: chopBlock, big in the near foreground, the axe's edge down in its top (battleAxe with the haft low, W 88). The foe is driven back by a level sword and looks round at the block: nobody touches, nobody kneels. Stance used: walking forward behind a level blade.

## Urgent batch 2, 2026-12-22 (hanging_day, condemned, drag_them_up): parts_x2.js
- Places: quay (+ treadwheel), woodEdge (+ trodden path, grass, oakTrunk), dungeonStair. Things: netLoad, cask, wireSnare, peg, mallet, greatSword (lugs), manacle (back / front round a blade), chalkX.
- Stances used: low cut, blade level, back arm out; down on one knee, both hands on a raised mallet; leaning back up a stair, both hands on a chain.
- A fist closed on top of an upright peg, or a tool held level at the lap, reads crude: lift the tool overhead. A chain's loose tail goes nowhere near his lap: stop it two links past the fist.
- Second try (no foe near a chain or wire): hedgeBank + rabbitSnare; bigCuff (two jaws, 'back' / 'front') on greatSword k 2.75, chain to a fist at the frame edge (take the fist's real place from R.bbox('hand_n')). A bare-looking hand with red bands at the wrist = a bound wrist: grey glove, stitched cuff.
- Fix round 2: thin wire must be dark and thick (15 px with its ink, on pale mud) to live at 117 px; three drops at most; its tail bends down to a low tie on the peg (straight = a magnifying glass). `hopTrack` = rabbit prints.
