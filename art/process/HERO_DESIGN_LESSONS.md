# Hero design lessons (from Cole's reviews of the Billman, the Pursuivant, the Bulwark and the Duelist revision passes, Dec 2026)

Repo copy of the claude.ai project doc `claude/ostium/hero-design-lessons.md`; keep the two in step.

Every rule here came from a correction Cole made or a fault an independent review found more than once. Apply all of them before showing any hero, path look or redesign, and check the work against them in the independent review. The general art method (`art/process/ART_METHOD.md`) also applies, in particular its rule 7.

## The first principle: build it real, then project it (standard for ALL art)
Decide where every piece actually is on a real, three-dimensional person, then draw what this camera sees of it. Never place, size or shape anything because it "looks good from this side" or for the viewer's convenience.
- **Chest emblem:** centred on the real breastbone and laid across the chest. Seen at 35°, it sits near the chest's turning edge and its far half compresses, the way a Templar cross on a real surcoat would look from this angle.
- **Ropes, bandoliers and straps:** go over the shoulder and round the back, and disappear where the body hides them. They never just end at the armpit.
- **Rivet rows and quilting:** run round the trunk and crowd together where it turns away.
- **Armour keeps its real size:** a sallet's bevor covers from under the eyes down onto the collarbones, so it doesn't read as a mask.
- **Tools:** `onBody(prof, theta, v)`, `onChest(prof, lateral, v)` and `seen(theta)` in `art/party/worlds/hero_billman.js` and `hero_pursuivant.js`.
- **Limbs come out of the body (Cole, Oracle review, Dec 16):** an arm starts at the shoulder socket and is covered by whatever lies between it and the camera. A cape, mantle, shawl or pauldron hanging over the shoulder covers the top of the upper arm; only what really reaches past it (the elbow and forearm held out in front) is drawn over it. Never paste a whole arm on top of the garments: split the near arm's draw so the upper arm goes before the shoulder garment and the forearm after it. The Oracle's near arm had its upper half drawn over her shoulder cape on the base and every path.

## Workflow
1. Start from the references Cole chose. Stay historically accurate (Billman: about 1470), and stylise only on top of that. Search for references when a piece's real construction is unclear.
2. Decide the 3D layout before drawing anything. Write it in the file header.
   - Which side of the figure faces the camera. A figure facing screen-right with its chest turned toward us shows its RIGHT side: right shoulder toward the back, left shoulder at the chest's front edge.
   - Where each hand, foot and prop really is.
   - The layer order that follows from that.
3. Measure proportions and do not eyeball them.
   - Write the canon (segment lengths in head heights) in the file and place limbs by two-bone IK from it.
   - Check the bone lengths back from the rig.
4. Keep the house style. New heroes use the cast's 6.4-head stylised figure and the same 96 px head. Existing heroes are NOT re-proportioned, because their animations depend on them. Stature and build vary per character within that style.
5. Before showing Cole anything, run an independent review agent: one that did not make the work, checked against the requirements, this doc, GUIDE.md and LOGIC_CHECKLIST.md, at full size and at game size. Have it grade each look (A+ to F) and keep fixing and re-grading until every look is a solid A-. When Cole has his own notes, apply them first, then run the review. Cole called this "the ideal art pipeline" (Dec 16). The loop itself: `art/party/revision/README.md`.
6. Show the work beside existing heroes at the same scale, with close-ups of the head, hands, joints and props.

## Body
- **Neck:** about 0.15 to 0.2 head heights showing below the jaw. Too little reads as no neck; 0.3 or more reads as a giraffe. The collar sits on the trapezius slope.
- **Athletic torso:** the chest projects past the belly, with a visible step under the chest. The waist comes in front and back, and the hips flare slightly. A rectangle reads as fat. Don't overdo the chest either, or it reads busty.
- **Thick-set is not wide:** thick-set means thick limbs and neck and broad shoulders, not a boxy trunk.
- **Arms:** keep them close to the cast's stylised length (about 85% of anatomical) so they don't read long beside the other heroes.

## Grips and limbs
- **Forearms must not lie along a haft.** If the reach makes that unavoidable, use real foreshortening: a limb pointing toward the camera shows shorter on screen. Don't loosen the grip check to hide it. A supporting hand can cradle a stock from below instead of gripping it as a fist.
- **Every limb part needs volume.** Swell over the muscle, taper to the wrist or ankle, add folds at the crook and a cuff. Quilting channels run down the limb. A limb that turns away from the light is one darker value, not two garments. Fold marks must be soft, or they read as numerals.
- **The fist closes on the handle, never on a joint of the tool.** The Bloodletter's hand was wrapped round the saw's frame-and-blade joint; the handle must run through the fist along the knuckle row, with the tool's working parts clear of the hand.

## Joint range of motion (Cole, Duelist review, Dec 16 2026)
- **Check every raised or reaching limb against what the joint allows, in 3D, before drawing.** The Duelist's raised dagger arm had the elbow about 70 degrees behind the shoulder line, drawn at full length because it pointed straight back in the picture plane. A shoulder swings only about 30 to 45 degrees behind the line of the shoulders at shoulder height. Work out the elbow's real direction (back, out to the side, up), then project it: an arm swung out to the far side shows foreshortened.
- **A blade held square to the fist turns with the forearm.** A steeper forearm tilts the blade toward level unless the wrist is bent. Check where the point ends up after moving the arm.
- **A rig change on a hero already in the game means a re-export and a motion check.** Re-run `tools/art/relight_all.py --only <keys> --force`. In `tools/anim/hero_motions.py`, keys from `arm()` follow the new rest on their own; hand-set keys must be offset to keep the world angles they were tuned at. Then run `lint.py`, and pose the key frames with `posetest.py`.

## Armour and kit
- **Show how every piece is worn:** what it protects, how it's secured (laces or arming points through eyelets, buckled straps, belt hooks, slings), and where it sits.
  - Couter or poleyn = a cop on the point of the joint, a fluted fan on the outside, laces at the top, and a strap below.
- **Never reuse another hero's gear shapes** (pauldrons, poleyns, boots, helmets), and don't reuse one path's piece on another path at a different size. Find a different period-correct variant (Breaker: a pauldron with an upright neck flange; Shieldmate: a single-plate spaulder).
- **Make the reference's signature pieces read clearly.** Ref C's quilted linen skirt needs about 0.8 head heights of pale linen showing below short mail. Dirt and mud go on the hem only, never as a wash over the whole piece, and stay inside the cloth's outline.
- **Read at game size.** Nothing may form an eye shape: no ovals with a dark centre, and no concentric rings (eye motifs belong to the void worlds only). Key props get the lightest values with one strong edge highlight. Thin needles and spikes vanish. A carried prop such as a rope must look like its material, not a plank.
- **Weapons:** stylised is fine if they stay roughly historically accurate and read as what they are. Use Cole's weapon references when he gives them (Breaker: the ref 7 war hammer).
- **Colour:** red only for blood, doom and rubric, so no red crosses on livery. The company's emblem is the abbey door.

## Path looks (Cole, Pursuivant review, Dec 2026; applies to every hero's revision pass)
- **Paths must read apart at a glance**, the way the Billman's do. Adding kit to the same outfit is not enough: three versions of one coat with different belt items read as the same picture at game size.
- **Change at least two of these three per path:** what's on his head (helmet, hat, hood), his body garment (length, cut, material), and what he carries on his back or shoulders. Keep the man the same: face, stature, stance, and the signature weapon.
- **Give each path one role idea and build it from history.** Pursuivant: the Arbalester is a Genoese-style crossbowman (cervelliere and aventail, knee-length gambeson, the great pavise); the Inquisitor is a confessor (galero, ankle-length robe, no pavise); the Pyrewarden is a hooded smoke-man (hood up, face scarf, scorched leather apron). Bulwark: the Last Bastion is the lost garrison's last man (hounskull, torn company tabard, bound arm, broken banner, arrows in him); the Ironwarden is a northern frost guard (tall Baltic cone with the mail over the face, wolf-fur cloak, fur leg wraps); the Thornguard is a penitent (sackcloth hood over the helm, crown of thorns, hair shirt and cilice, penance chain and a dragged stone). Duelist: the Bladedancer is a showman fencing master (velvet beret and plume, open shirt, two blades); the Executioner is the town headsman who also hangs (black hood and its cape, leather apron, heading sword, hangman's rope coiled on the back, the noose at the belt); the Bloodletter is a barber-surgeon (linen coif, smock under a leather bib apron, bare bloodied hands, bow-saw and falciform knife, instruments in a belt case).
- **A path with a period role gets a period check (Cole, Dec 16).** The review checks the gear against the real trade. Bloodletter, about 1500-1550: bare hands (no surgical gloves before the 1890s), a falciform amputation knife (Science Museum, about 1550, 26 cm), a frame saw with pinned blade (Gersdorff, 1517; screw tensioners are later), cautery irons (Mary Rose surgeon's chest, 1545), a fixed-blade lancet (folding ones are later), instruments in a case at the belt. Forms with no period evidence were dropped: sewn breast pockets and a long tube case on the back.
- **Check the silhouettes side by side at 45%** before review, and again in the review brief.

## Weapons from period baselines
- **Size and heft come from a real object, not from eyeballing.** Find a museum piece from the period and write its numbers in the file header. Pursuivant crossbow: Met 29.158.647, Central European, c.1425-75, 95.6 cm long, bow span 75.5 cm, 4 kg.
- **A heavy weapon must look heavy.** Cole rejected a slim stock and a thin bow as "very thin and fragile". Use a deep stock and a thick steel bow with a heavy cord bridle and a thick string. If a reviewer says a thick bar reads as a blade, fix the shading (a soft lit middle, a shaded lower half, blunt tips). Don't make it thinner.

## Recurring review faults (Bulwark and Duelist revision passes, 25 review rounds, Dec 2026)
These cost the most rounds. Check for them before sending a look to review.
- **Period references for named pieces.** When Cole names a historical piece (the hounskull bascinet), build it from photos of real examples: the tall back-peaked skull, the long conical visor with rows of breathing holes, the flanged sight slit, the temple pivot. A guessed version read as a rounded bulb with a stub.
- **No accidental eye shapes.** Wounds, dents, brooches and chest discs turned into eyes at game size whenever they were a soft oval with a darker centre or a paler ring. Make dents angular, keep stains ragged with no ring, and clip soaks to each wrap turn separately.
- **Tube limbs.** A bare or cloth-covered upper arm with straight parallel sides reads as a log or post. Give it a rounded deltoid cap, a swell for the biceps and triceps, and a taper to the elbow. Wrap bindings in diagonal turns that bow round the limb, never level hoops. Show where a cut-away sleeve was (a ragged upright oval round the deltoid), and let the garment above (a hood's slack, a mantle) lie over the shoulder.
- **Cloth must not read as paper.** A sack over a helm should sit on the plate, not stand above it. Round its corners, bow its sides, put the sag into drag folds from the tented corners, coarsen the weave, and break the outline with threads. Torn hems need irregular tears, not even sawtooth.
- **Fur is locks, not scales or patches.** Use long, flowing clumps that vary in size, mostly unlined, with guard hairs. Grade colour by region (grizzled grey above, tawny below), not at random, which reads as camouflage. A beard is one mass with an uneven hem and fine strands; big even points read as teeth or icicles.
- **Frost is fine needles growing into the wind**, on the windward side only. Opaque white blobs read as cotton wool. Snow lies only on top surfaces.
- **Chains, straps and ropes are fixed at both ends** (a shackle, a ring, a buckle, a hitch, a loop over a visible belt). A chain lying on a body follows the surface; it doesn't stand off it. A dragged weight is a real-size stone on the ground with a scrape behind it.
- **Pale linen on white reads as fleece.** A near-white cap with almost no shading and a grainy texture read as a sheepskin or aviator cap. Use off-white, hand-shaded light and shade, near-zero texture and grain, crisp darker creases and a thin turned hem.
- **Engine shading bands.** The part shader lays a hard level shadow band across long or tall parts (a blade's square end, a coif's face rim, smock skirts); it reads as a stripe or a separate piece. Cap the band with the part's `maxShade` (about 5 px on a blade, 9 on a cap, 12 on a skirt panel). Never use `noShade` on a figure part: it also switches the part off in the relight passes, so the scene's lamps, fires and spells stop shading it (every figure is lit in game from its shading maps, `tools/art/relight_all.py`). Folds drawn by hand stay fixed whatever the light does, so keep them few. Smoothed outlines overshoot sharp corners into spikes unless the points are marked sharp.
- **Blood follows the action.** The hand that does the work is the bloodiest part of the arm; blood on a blade lies along the cutting edge with drips hanging plumb; matched round blots read as spots.
- **Watch for regressions.** Rewriting a block can silently drop a piece drawn inside it (the Thornguard's back chain vanished for three rounds; a moved coil hid the Executioner's noose). Check the piece list after each rewrite.

## Path creativity and grounded magic (Elementalist revision pass, 12 review rounds, Dec 16 2026)
- **Reinvent each path around a role; don't re-kit the base.** Cole rejected three robed scholars "with some colored fingers". Show him two rough concepts per path side by side before polishing anything; he picks, mixes and steers. Accumulator became a charge-porter (wired into his brass vessel), Catalyst a living ward (bare, written over, casts with bare hands), Prismatic a star-gazer (pointed felt hat, star-chart mantle, armillary staff).
- **Props differ by path too.** Not every path carries the base's signature prop (the book). One path casts through a staff whose head shows the attuned course (the game's attunement read). The most infused path needs no prop at all.
- **Hoods and cowls are allowed, but never the default** (Cole, Dec 16, correcting the Elementalist ruling "too many cowls", which was about that hero only). Use one only when the role calls for it, and give it depth and construction: a real rim with thickness, the lining turning at the opening, drag folds from the crown, a seam or gore, an uneven hem where it meets the shoulders. A hood drawn as a simple, smooth, rounded arc reads as a geometric shell. Don't stack forward curves either: a bowed rig plus a forward-curling cowl reads as too much hunching. Lift the head instead.
- **A wizard hat must stay grounded:** a pointed felt hat after the period's sugarloaf and astrologers' hats, not a crown and not a cartoon. Build a bent cone from a curved centreline with an evenly tapering width, or the bend pinches.
- **Magic comes out of real things:** the eye, wards on the skin, a vessel's seams, a sphere's heart, a book's page edges. Keep it small, soft and in the course's colour. No auras, and no glowing beam between hand and object (use separate motes instead). Wards go on skin only: a lit line on cloth reads as a crack.
- **Bare skin needs hand shading.** The part shader throws diagonal skin limbs into flat shadow, so keep `shade` around 0.15 and shade by hand:
  - a soft full shadow over the turned-away third of the limb, and a lit crescent along the top;
  - a step in the outline where the deltoid inserts;
  - a bony elbow point, with one outline running through the joint;
  - a forearm thickest just below the elbow, tapering hard to a thin wrist.

  Interior modelling strokes read as chalk ticks; put the form into the outline and the value planes. Old scars are healed glyph shapes a shade paler than the skin, not zigzags.
- **Fleece edges:** irregular broken locks, darker on the inner side, partly under the garment's cut edge. Even ovals read as beads or teeth, and a smooth roll reads as rim light.
- **Metal (brass):**
  - turn hatching off;
  - one hard, narrow highlight on the lit side, a shaded turn with reflected light, and irregular dents strongest in the light;
  - hoops and bands curve round the form and end exactly at the outline.

  A bottle outline reads as a jug; a domed riveted cylinder reads as a vessel.
- **Ringed devices (armillary spheres, lenses):** fill the interior with light so no dark ring sits round a bright centre, which reads as an eye. Draw back halves before the light and front halves after it. A level ellipse round a bright core is an eye.
- **GUIDE 9 bans long coats** because they read as 1800s dusters. Use a cassock, a pleated jerkin and a bib apron instead.
- **Kit the pose hides** (a plate on a chest behind both arms) moves to where the pose shows it, or is dropped (the scrying glass).
- **Editing trap:** a replacement string that ends in a `//` comment can comment out a closing brace that followed on the same line.

## Path ideas that hold up in play, and rest-pose changes (Alchemist revision pass, 4 review rounds, Dec 16 2026)
- **Every hero must look ready for the delve (Cole).** A gentle healer in a habit or a frail forager "should not be down there". Give each path real protection or a real weapon that fits its trade: padded sleeves, bracers, waders, an iron-shod digging staff that doubles as a club.
- **The look must follow how the path plays (Cole).** The fen herbalist works because the creel of herbs, the salve crock and the dropper match his cards (Herb Pouch, Poultice, Tincture). Before building, check that a path's theme has cards behind it. A theme with no cards behind it (a poison-taster) adds lore the game never pays off.
- **Identity can't rest on small props.** The Fen-Leecher's leeches in small jars were unreadable at game size, and so was a mithridatist's adder coiled on a forearm (it read as a striped strap). Carry the role in big shapes: headwear, garment, back piece, held prop.
- **Don't echo another hero's path.** A smelter with a furnace on his back read as the Elementalist's charge-porter with his brass vessel. Check the whole company, not just the hero's own paths.
- **Flair Cole likes:** pieces no one else in the company wears (the Gold-Maker's soft velvet bonnet, marten shawl, damask gown and long sword). A stiff disc brim echoes other wide-brimmed hats; a soft bonnet with a turned-up back does not.
- **Show a whole concept row, then let Cole steer.** Two ideas per path plus two idle options, at full size and at game size. He picked, rejected and redirected within a few messages.
- **Soft cast shadows make halos.** A mud wash wider than the leg, or a boot's default cast, leaves semi-transparent grey ghosts beside a limb. Keep washes inside the outline, and pass `cast: false` (or set `f.o.cast = false` around a helper call) for pieces that throw them.
- **A new idle (rest pose) on a hero already in the game:**
  - Measure the old rest angles (upper arm, forearm, held prop) before re-exporting. After export, rebase every hand-set key so it keeps its world angle.
  - Keep each keyed angle within a half turn of the key before it, or the arm spins the long way round. Where the desired path is the long way (cocking a throw up over the crown), add an in-between key.
  - A far arm hanging on the far side is drawn behind the torso. Clips that bring it in front of the chest (a hug, a shake) or behind the head need z overrides, worked out from the new layer list, not hard-coded layer numbers.
  - Update the abbey (hub) poses and card poses that were built on the old rest, then run the motion audit (`tests/motion_audit.gd`, headless) and compare it with the audit of the old rig.

## Cloth, arms and hands at the newest standard (hero pass, 7 blind review rounds, Dec 22 2026)
- **Cloth hangs from a body.** Draw the garment as one outline over a real trunk (breast, girdled waist, hip, one eased knee), then let the folds start where the body holds the cloth: gathers at the belt, swags between the shoulders, long falls from the hip and the knee. Even vertical lines from top to hem read as a slab. Tools: `gown`, `upperSleeve`, `wideSleeve`, `cowl` in `art/party/worlds/kit_vessel2.js`.
- **A fold is a trough, a dark core and a broad lit plane** (`fold()` in kit_vessel2.js). A thin pale line beside a dark one reads as chalk.
- **No airbrush on cloth.** A soft round glow on a thigh or knee reads as a blur spot. Use a lit shape with an edge (`plane()`).
- **Where one cloth runs on into another, ink only the free edges** (`open()`). An outline all the way round makes a sleeve look like a separate pod.
- **Every arm shows shoulder, elbow, forearm.** Three of the four review rounds were spent on this: forearms leaving a sleeve with no elbow, a far arm starting behind the head, a near arm laid on like a sausage. Show the cloth drawn tight over the elbow's point, and let the forearm be its full length.
- **A hand holds things with jointed fingers** (`hand6` in kit_vessel.js, the hand helper in kit_touch2.js), round the object, not beside it. Anything hanging from a hand hangs plumb from a cord over a finger or wrist.
- **Belts curve round the waist and end at the outline.** A straight bar with ends past the hips reads as a plank.
- **Two legs are never the same leg twice.** One takes the weight, the other is eased, and their wear differs.
- **Reads-as traps found this time:** a ribbed shoulder cape read as a shell and then a pumpkin (keep it short over the arm, long down the back); a round bowl with a flared neck guard read as a 1940s German helmet (a sallet needs its long tail, keel and eye slit); a sack hood with a standing point reads as a Klansman's (round it down); a flat-topped veil read as a lampshade.
- **After a redraw:** `figures_dense.py --redrawn`, `hub_poses.py`, `hero_motions.py`, `lint.py`, `portraits_from_rig.py`, then `tests/motion_audit.gd` against the old audit. Layer names change, so the motions must be written again even when no pivot moved.
- **Straps carry weight, so they run whole.** A pack harness or satchel strap starts at a ring or buckle on the load, goes over
  or round the body, and comes back to another ring; the cloth is dragged into folds where it bites (`hideBand` in kit_touch2.js).
- **A bare arm has a shoulder cap, biceps over triceps, a blunt elbow and a forearm fullest just below it** (`bareArm` with
  `swell: true`). Straight edges meeting in a sharp V is the fault reviewers name first.
- **A bare chest is turned with the body:** breast, arch of the ribs, hollow belly, each a plane with an edge, the far side in shade.
- **An open coat has two fronts.** Draw the far one too: it covers the root of the far arm.
- **Check the card-art chat's rulings before a hero is redrawn** (project memory `areas/card-art.md`, branch `cardart-workspace`): a new face or
  mark chosen for the cards holds for the hero, the paths and the portraits too. Large hooked noses with a leer are out: they read as a caricature.
