# Review: three heroes at rest, three shop tables (independent, 2026-12-23)
Sheet: `sheets/review_rest_tables.jpg` (crops 1 to 12). By `art/process/GRADING.md`, the redraw test. Not a blind grading: one grader, names known.

Looked at: `rigs_li/rest_*/full.webp` at full size beside the standing `full.webp`; `tmp/poseA/camp/way.png`, `field.png`; `sheets/rest_pilot.jpg`.
Tables: newest pictures are `tmp/tables/three_smi.jpg` (Smithy, 1920x1200) and `three_two.jpg` (Almonry above, Cellarium below, 1280x800), both 22:36. There is no smithy_fix.jpg. Hover states and rooms come from the older `shots/tables/{s1,cel,alm}`.
Places: rest figures in px of the 540x738 `full.webp`; "src" = units of the drawing scripts; tables at 1280x800.

| Piece | Grade | Pass | The one worst fault |
|---|---|---|---|
| Bulwark at rest | **B+** | A- | No lap: the mail hangs as on a standing figure and hides the hip and near thigh |
| Hexweaver at rest | **B+** | A- | The far thigh ends in a blunt stump, without knee or shin |
| Vessel at rest | **B** | A- | Lower legs about 1.7 times too long, so nobody is sitting on those heels |
| The three in the camp pictures | **B** | B+ | Lit by the light painted into them (upper left), so the side toward the fire is the dark one |
| Smithy table | **B+** | B+ | The mail on the anvil, the centre of the picture, reads as a plucked bird |
| Almonry table | **B** | B+ | The lower middle is empty: bare cloth, then bare wood |
| Cellarium table | **B** | B+ | The goods are one drawing repeated, and the loaves, bars and candles are not convincing as things |

**Worth keeping.** All three poses say who it is at once, even small. Heads, gear and pen are truly the standing figure's. The three share one scale with the standing figures (crown of the seated figure at about 73% Bulwark, 65% Vessel, 64% of the crouched Hexweaver): right. Toe-to-hand cord, gauntlets on the mace, scapular over the knees: good ideas. Hild's hands and boots are the best hands of the three tables.

# A. Before the other 33 are drawn (each of these counts 36 times)
1. **Light: judge with the rigs' own maps, do not repaint.** `camp/bg.py` tints `full.webp`, which carries the light from the upper left; faces, helm front and shins toward the fire are then the dark side, and cream, green and steel all go peach. I put the rigs' `_s` maps under a low light at the fire (crop 7, `tmp/rrt/relit.png`; formula after `rig_lit.gdshader`, rim layers left out, not the game itself): faces, palms, knees and toes light up properly and the colours stay. So the drawings are fine here; the mock is not. Take the next camp picture from the game.
2. **Measure the legs from the standing rig.** Hip to knee at rest against standing (rig units): Bulwark 103/101 against 88/93, Hexweaver 73/68 against 62/57, i.e. 9 to 20% longer. A thigh in side view may not be longer than the standing one; toward us it must be shorter. Let the script print the ratio and stop above 1.05.
3. **Sitting needs a lap.** In all three the standing trunk is set down whole and the cloth below the belt still falls straight. Rule for the kit: (a) the belt's front dips and the belly folds over it; (b) skirt or mail runs forward along the near thigh to the knee, then falls; (c) it is pressed flat and spread where it meets stone or ground; (d) a dark, narrow contact line under the seat, not an even hem.
4. **Cloth on the ground lies.** Its edge runs along the ground in long flat curves, two or three folds spread outward. No row of points standing on the ground line.
5. **Draw every limb to its end.** Where a shin goes under, show the bend of the knee and the first third of the shin before something covers it.
6. **Head and eyes go to the fire** (which sits low: about the height of a seated figure's knees) or to the work in the hands. Never level as in a fight.
7. **Camp floor.** Contact shadows are one soft oval along the front edge. Wanted: a tight dark line under stone, heel, seat and hem, plus a long soft shadow away from the fire (left for those on the left, right for the Hexweaver), and warm light on the floor round the fire, not only on the cloth. Set the near figure 15 to 20 px lower than the far one: now all sit on one line, like a frieze.

# B. Figure by figure, in order of worth
**Vessel (B)**
1. Legs: toes at src x 134, knee edge near 470 to 494. Their own shin is 142 src plus a pointed foot of about 55, so about 200 where some 336 is drawn (my estimate, cloth allowed for). Bring the knees back to about 440 and the toes forward to about 235, half hidden by the near sleeve; let the haunch bulge over the heel at about (225 to 260, 720 to 760).
2. The near sleeve falls as a pillar from shoulder to floor (`full` x 165 to 265, y 535 to 715) and hides hip and seat. Let the elbow bend it: over the thigh, its end lying on the lap or spread on the ground.
3. Far wrist (crop 6, `full` 350 to 380, 595 to 640): sits on the outside of the sleeve. Bring it out of the dark mouth, with lining visible above and below it.
4. Foot (crop 5): a lump with three beads. Draw the sole up, heel, arch, five toes tucked, or cover all but the toes.
5. Bow the head 10 to 14 degrees more, white eye down to the fire. Now it is the fight's head and looks over the flames.
6. One rope end shows below the hem at `full` (257, 706) with no rope above it: finish the cord over the thigh or leave it out. Palms: a soft shadow and a dent under each, they float.

**Bulwark (B+)**
1. Lap (crop 1): mail over the near thigh toward the knee, falling at its side; the points only at the end of the fall. Show at least two thirds of the near thigh; now about a quarter shows.
2. Far arm (crop 2, `full` 360 to 420, 430 to 530): forearm and elbow are one grey mass above the knees and read as a third knee. Drop the elbow behind the near fist, or open a gap of ground between elbow and knee, and put a dark step between upper arm and forearm.
3. The knees lie on top of one another. Move the far knee 20 to 25 px right and 8 px up, the far foot likewise, so that the mace stands plainly between two legs.
4. The door leans toward the Bulwark but touches nothing we can see. Show the contact: the back plate or pack against a hinge band, with a shadow there. In the altar camp it also cuts through the wall candles at (135, 250): move the figure 40 px right.

**Hexweaver (B+)**
1. Far leg (crop 3, `full` 380 to 410, 635 to 665): give it a knee cap turned out and up, higher than the near leg, and the wrapped shin going back under the near thigh.
2. Rags (crop 4): two rows of upright teeth round a tub as deep as a thigh and a half. Take the upper row away; spread the lower on the ground to the back and front; let the near thigh show as one long form from hip to the wraps.
3. Eyes: the pupil looks past the hands. Down to the pinch; head 5 to 7 degrees more.
4. The poppet lies dark on dark behind the seat and is lost at camp size. Move it 15 px out, face up, pin clear of the rags.

**Camp pictures, beside the figures:** two oval shadows lie on the cloth with nothing over them (way.png at (1140, 670) and (1250, 800); field.png at (1140, 670)). The fire is a flat two-colour shape without ink, the only thing there in another pen.

# C. Tables
**All three**
1. **Lower middle:** only the Smithy obeys Cole's rule. See each shop.
2. **The keeper must be the same person as in the room** (Cole's remark about the merchant's cloth, again). Crops 9 and 10. Room pictures are a little older: check against today's.
3. **Tag cords** in Almonry and Cellarium rise from the tag and end in the air or on top of the thing (crop 11). Loop them round haft, collar, basket rim or box corner, as the Smithy does with its tools.
4. Candle flames: white-blue in Smithy and Almonry, orange in the Cellarium. One flame.

**Smithy (B+): passes; make these small changes**
1. The mail on the anvil (crop 8, (570 to 740, 280 to 415)): do not bend the flat picture over the edge. Lay it on the anvil's face with a hanging hem that has straight sides and rings of one size; sleeves flat. Check every body armour in this place.
2. Hild's arms: bare forearms with the lightning scars, not leather sleeves; soot and burns on the knuckles. Pose, thumbs and boots are good; the boots are too glossy.
3. The stones "Hild will cut" (565, 645, 725 at y 118) are seen from the edge, so no sign can be read; the ones in the slab below show how. Tilt them up or lay them flat.
4. Armoury: third row 15 px lower (the alembic's tip touches "Stormglass Blade" at (950, 392)); "Masterwork Pearl" and "Masterwork Shroud" almost run together at (1122, 513).
5. The hover note covers the words "Step back" it explains (735, 765): put it above.

**Almonry (B)**
1. Fill the lower middle: goods cloth and its row about 70 px down (things at y 480, not 410), things a quarter larger, the empty third of the cloth gone. Or lay the thing in hand there, large, with its words, as in the Smithy.
2. Fenn: dark brown habit and brown fur cuffs as in the room (crop 10), not orange sleeves, cream wool and a grey panel.
3. Quill: it stands upright in the back of the hand (435, 60). Between thumb and two fingers, slanting, nib on the page.
4. Coat, padded jack and flasks are seen from the front, tray and cloth from above. Lay coats flat, collar foreshortened; the jack's collar stands up like a pipe. Flasks on their side, or seen from the top.
5. One-line names in the armoury leave their price a line too low (Bone Dice, Oilskin Coat, Grave Moss): price straight under the name.

**Cellarium (B)**
1. Loaves (crop 12, (210 to 430, 325 to 525)): a dark mass over the chalk line and tight to the slate. Three real shapes (round, long, broken with pale crumb), lighter crust, flour, gaps; stay inside the column.
2. Pry-bars read as twigs: bark lines and a wood-coloured tip. Smooth dark iron, one long highlight, a flattened claw, rust. Keys a step lighter, or lying on a cloth: now black on brown.
3. Candles: too thick, yellow-grey and all one drawing. Thinner, paler, wicks to alternate sides, two or three bent or used.
4. The eye goes to the bright worn wood in the middle (540 to 740, 90 to 220 and 560 to 760) and to the loaves. Take that shine down by half. Start the player's side 50 px lower and close up the band at y 540 to 640, so that the piles fill the lower middle and the numbers sit at them.
5. Godric's body between the hands is a dark box that reads as an empty chest: show the tunic and cord. His mittened hands are right.
6. The dish of ostia (1175, 665) lies in the dark; it is what the player counts. Light as in the Almonry.
7. In the 21:27 hover pictures (`cel/05_over_buy_light.png`, `05_then.png`) the string round the candle bundle is stretched through the tag down to the third row. Not visible at 22:36, but that is not a hover picture: check.

**Reading at 1280x800:** names and numbers read in all three. Weakest: the small italics under the Almonry's goods on green, and the tag words in the Cellarium and "A wider belt" (pale brown on tan): ink as dark as on the Smithy's tags.

# D. The three at rest, second look (22:59 state: Bulwark on a pack)
| Piece | Before | Now | The one worst fault left |
|---|---|---|---|
| Bulwark | B+ | **A-** | A round blue-black patch on the haft under the fists |
| Hexweaver | B+ | **A-** | The cord comes out between the fingers of the near fist |
| Vessel | B | **B+** | Hard dark ovals under both palms read as stains or holes in the lap |
| The three in the camp | B | **B+** | The fire is right in direction, weak in strength and colour |

Mended: laps, leg lengths (`check.js` passes all twelve), far knee, far arm, sleeves, heads and eyes, floor contact, light from the right side. The pack is better than the stone.

**Left to do, in order of worth** (px of the 540x738 `full.webp`)
1. **Vessel, palms** (crop about (285 to 340, 655 to 685) and (350 to 400, 645 to 675)): `vessel.js` line 65 lays two hard-edged ellipses at 0.42 and 0.5 over one another. Follow the hand's own outline, 3 to 5 units below it, darkest at the heel of the hand, faded out; no edge.
2. **Vessel, foot** (195 to 236, 692 to 713): still a lump. Longer and flatter: heel under the haunch, arch, ball, five toes pressed under. The hem's far corner (425, 710) is as sharp as a box: round it over the knee. With 1 and 2 done this is an A-.
3. **Hexweaver, near fist** (315 to 346, 593 to 622): the cord enters between the finger ends and leaves at the bottom. It must run through the fist along its axis: in at the thumb side on top, out by the little finger.
4. **Bulwark, haft** (350 to 377, 477 to 508): a disc with an edge, bluer than anything near it. It is the ellipse in `bulwark.js` line 61 ('#0b0a10' at 0.5). A soft dark brown shadow instead, or none. The far fist above it is drawn with `thumb: false`: let the thumb's tip show over the end of the haft, so that the hand is whole.
5. Hexweaver: the flask on the belt is cut into green splinters by the cloth (290, 665): show its neck or its whole side. The brown rag under the thigh (280 to 328, 695 to 717) reads as a plank: fray it, bend it.
6. **Camp light:** the floor by the fire is warmer than the people on it. About half as much again on the sides turned to the fire, and more orange there (knees, shins, palms, faces); leave the far sides cool. The Bulwark has no warm edge at all. This is a setting of the light, not drawing. The two oval shadows with nothing over them are still on the cloth.

# E. The README's 13 rules
None is wrong. **Two are missing, two need a word more.**
- **Missing, 14: whole hands, logical grips** (Cole asked for this check on every character). Palm, four fingers, a thumb that joins the palm on the right side for that hand and that view. What is held runs through the fist along its axis, thumb side to little-finger side, never out between the fingers. Wrist in line with the forearm. Look at every hand at five times its size. Rule 7 speaks only of touching.
- **Missing, 15: nothing stands by itself.** A staff, banner, bill or board is held, leans on the sitter or their pack (contact shown), is strapped to the back, or lies down. Nothing is stuck in the ground: some camps have flagstones. Rows of the list that break this now: `hexweaver__pactbound` (knife stands in the ground: lay it on the lap); `hexweaver__doomsayer` (staff upright behind: in the crook of the arm); `billman__hookman` (a man's weight against a free-standing bill: lean the bill on the shoulder); `bulwark__last_bastion` (door at a slant against what? pack behind it; the banner is on the back in the standing figure, keep it there); `pursuivant` (board stood up: show the leg or pack that props it).
- **Rule 7, add:** the shadow is soft, brown-black, and takes the hand's shape. No ellipse with an edge (faults 1 and 4 above, in two of three figures).
- **Rule 1, add the arms:** upper arm plus forearm at most 1.05 of the longer standing arm; `check.js` measures legs only.
- Small: rule 11 should say "without the shadow"; `billman` at 96 % is over rule 12's 95.
