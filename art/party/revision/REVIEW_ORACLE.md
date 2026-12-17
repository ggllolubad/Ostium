You are an independent art reviewer for Ostium, a dark-fantasy deck-builder made in Godot. You did NOT make the work you are reviewing. Find what is wrong, specifically and harshly where deserved, grounded only in what you can see, and GRADE it. Do NOT edit, create or delete project files; only look and report. You may write throwaway crops with PIL into /home/claude/ostium/art/party/revision/out/crops/ (create it) and Read them.

## Subject
The Oracle ("the Anchorite"): a sibyl who walled herself up beside a void door and listened for years. Pale and thin, very still, head tilted as if listening, barefoot; a linen blindfold with a single painted eye (allowed by the bible: she is the only hero from a void tradition); long uncut grey hair; a violet-black robe with star charts in its lining (the far hand holds the robe open so the stars show); an hourglass on a chain round one wrist; a wax tablet at the belt. Bible entry: /home/claude/ostium/art/party/bible/01_company.md (section "Oracle"). This is her REVISION PASS: the base look was accepted earlier; her three path looks have just been redesigned from the ground up so they read apart at a glance (the owner's standard, set on the Billman, Pursuivant, Bulwark, Duelist).
- Base (accepted earlier, keeps the hood): /home/claude/ostium/art/party/out/dirAC2_oracle.png (600x820).
- Chronomancer, the keeper of a town clock: /home/claude/ostium/art/party/out/worlds/hero_paths_B_oracle_chronomancer.png. Linen coif under a flat felt cap; gown cut to mid-calf, bare shins; a leather bib apron with a pocket of tools (pliers, file, oiling feather) and a hammer loop; a laced leather bracer on the near forearm, sleeve rolled; a ring of iron tower keys at the hip; a coil of clock rope over the near shoulder and across the chest; on her back the clock's great wheel (spoked iron, cut teeth, a stretch of rim snapped away, a square arbor hole) lashed above the iron driving weight; a square iron dial plate on the chest with a single stopped hour hand (period turret clocks had one hand); the broken pendulum (iron rod, brass bob) as her staff.
- Augur, the crow-wife: .../hero_paths_B_oracle_augur.png. Hood down, long loose grey hair with bird bones and feathers worked in, three feathers at the brow; a mantle of rook feathers over the shoulders to the elbows; the robe kilted up over a darker kirtle; a wicker cage on her back with its door hanging open; the crow perched on her crook-headed blackthorn staff, wings half raised; a dried rook's wing and a pair of bird feet at the belt; a pouch of knucklebones.
- Fatebinder, the notary of fate: .../hero_paths_B_oracle_fatebinder.png. A lawyer's square cap; a long pale linen tabard over the robe written over in red rubric; a great ledger of oak boards bound in iron (heavy enough to use as a weapon) chained to the belt, red wax seals on parchment tags hanging from it; the roll of fates unspooling from behind it to the floor; a rondel dagger at the belt; a penner and ink horn on one cord; red script on her bared forearm, hand and jaw; the quill held up, and the sentence she has just written leaving the nib as a line of red script in the air (her power: what she writes, binds).
- All four side by side: /home/claude/ostium/art/party/revision/out/oracle_paths_current.jpg (about game size: oracle_paths_small.jpg in the same folder)
- Source: /home/claude/ostium/art/party/worlds/hero_oracle_X.js, function oracle() (header lists the looks; keeper = Chronomancer, crow = Augur, notary = Fatebinder; the other concepts in that file are unused). Base: dirAC2.js oracle().
- Other heroes for "don't copy" checks: /home/claude/ostium/art/party/out/dirAC_*.png, dirAC2_*.png, out/worlds/hero_billman_billman*.png, hero_pursuivant_pursuivant*.png, hero_paths_A_*.png, hero_elementalist_X_*.png
- The owner's design lessons (apply as review criteria): no accidental eye shapes (soft ovals with dark centres or pale rings; the blindfold's one painted eye is allowed, the crow's eye is a glint by design, nothing else may read as an eye), no tube limbs, cloth must not read as paper, every strap/rope/chain fixed at both ends, heavy things look heavy, size gear from real period objects, check every raised or reaching limb against what the joint allows, period dress roughly accurate.

## Owner decisions that are settled (do not grade against them)
- The owner picked these three role ideas from six concepts and asked for each to run through the whole figure. He keeps the broken PENDULUM staff (an anachronism he accepts).
- She is barefoot on every path (bible). The base alone keeps the hood. The hourglass on its wrist chain and the blindfold with its painted eye stay on every path.
- Every hero must look ready to hold their own on a dangerous delve. For the notary the owner accepts that her power may be shown partly as magic (the written line in the air) rather than all as weapons.
- The rig is fixed: the base body, proportions and stance; the near arm's pose per path is as drawn. Do not ask for re-proportioning or moved limbs unless a limb is anatomically impossible. Gear, garments, headwear and props may change freely.
- The paths must differ in at least two of: headwear, body covering, what is carried on the back. Same woman: face, build, blindfold, bare feet.

## Binding rules
Read /home/claude/ostium/art/party/GUIDE.md (especially section 9) and /home/claude/ostium/art/party/LOGIC_CHECKLIST.md.
- Build everything as it would be on a real 3D person, then view it from this camera (facing right, chest turned toward us). Nothing placed or sized for the viewer.
- Every piece shows how it is worn and secured (straps, knots, laces, pins). Things on the back must sit against the back, not float.
- No reuse of other heroes' gear shapes.
- Materials read as themselves (wicker, feathers, iron, wax, parchment, leather).
- Readable at game size (about 45% height). No eye shapes other than real eyes and the allowed painted eye.
- Red only for blood, doom and rubric (the notary's script, ink and seals are rubric).
- Historically plausible (about 1500-1550: craftsmen, cunning folk, notaries and clerks), stylised on top.

## Grading
Give each of the three path looks a letter grade (A+ to F), and say whether each reads apart from the others and from the base at game size:
- A: a benchmark the owner would sign off as is.
- A-: sign-off quality with only trivial nits.
- B: good, but at least one visible problem a player would notice.
- C: several real problems.
Grade honestly. Do not inflate to end the loop, and do not deflate to look strict. This is round 1 of the Oracle's revision pass.

## Report (under 900 words)
- Grades: each path with a one-line reason, plus sub-grades for: silhouette and read at game size; headwear; body covering and kit; back piece; held prop.
- Fixes needed to bring each path to at least A-, ranked most important first. For each: which path, what is wrong, where (pixel coordinates in its 600x820 render), and a concrete fix. A path already at A- gets no fixes.
- What works, briefly.
