You are an independent art reviewer for Ostium, a dark-fantasy deck-builder made in Godot. You did NOT make the work you are reviewing. Find what is wrong, specifically and harshly where deserved, grounded only in what you can see, and GRADE it. Do NOT edit, create or delete project files; only look and report. You may write throwaway crops with PIL into /home/claude/ostium/art/party/revision/out/crops/ (create it) and Read them.

## Subject
The Alchemist ("the Brewer"): a stocky, practical brewer of flasks who hires on with the company; a bandolier of glass flasks across the chest, a flask in his far hand, burn-scarred gloved hands. Bible entry: /home/claude/ostium/art/party/bible/01_company.md (section "Alchemist"). This is his REVISION PASS: the owner (Cole) found the old Transmuter and Apothecary read as the base, so the paths were redesigned from concept rounds he picked from, and he asked for a new idle (no longer staring up at a raised bottle). Every look also had a detail pass on Cole's note that each "could use a little more detail to make them pop".
- Base (plainer than the paths by design): /home/claude/ostium/art/party/out/dirAC2_alchemist.png (600x820). Felt cap with spectacles, linen shirt, long waxed apron, a copper pot still on his back, the new LOW READY idle: head level on the foe, the flask held by the neck out before him at belt height, the near fist on the hip.
- Transmuter, the Gold-Maker: /home/claude/ostium/art/party/out/worlds/hero_paths_B_alchemist_transmuter.png. A court adept after the Paracelsus portraits (c.1530-40): black flat bonnet with a brass hat-medallion, a knee-length damask gown (Schaube) worn open with a marten shawl collar, fur facings and a velvet hem guard edged in brass braid, puffed slashed upper sleeves, a green brass-buttoned doublet under it, a long sword with a hollow brass pommel at the far hip (Paracelsus's "Azoth"), a purse on a brass frame, the fireclay crucible hanging on chains from the near fist, and the copper-headed alembic in the far hand.
- Plaguewright: .../hero_paths_B_alchemist_plaguewright.png. The beaked leather mask with a smoked lens and a wide hat over a hood, the black waxed coat as the whole garment (buttoned to the hem, topstitched, waxed sheen), long flared gauntlets, the pointer cane held like a baton, a smouldering slotted brass pomander at the belt. No back piece.
- Apothecary, the fen herbalist: .../hero_paths_B_alchemist_apothecary.png. A green waxed hood and shoulder cape, quilted jack sleeves under a leather jerkin with a cut fringe, laced leather bracers, thigh-high waxed waders strapped and buckled to the belt; on his back a wicker creel of fen simples (meadowsweet, valerian, bogbean, sweet flag) with its lid thrown back and three bundles drying on twine off a peg; at the back hip a stoneware salve crock and a brass-necked dropper; a root knife at the front of the belt; a planted iron-shod spud staff (a digging blade at its foot) gripped in the near hand. He must read as a gatherer who brews, AND as someone fit for a dangerous delve.
- All four side by side: /home/claude/ostium/art/party/revision/out/al_paths_current.jpg (and at about game size: al_paths_small.jpg in the same folder)
- Source: /home/claude/ostium/art/party/worlds/hero_alchemist.js, function alchemist() (the header lists the looks; the game keys map base -> 'idle1', transmuter -> 'goldmaker', plaguewright -> 'plague', apothecary -> 'herbalist'; other branches are rejected concepts, ignore them)
- Other heroes for "don't copy" checks: /home/claude/ostium/art/party/out/dirAC_*.png, dirAC2_oracle.png, dirAC2_hexweaver.png, /home/claude/ostium/art/party/out/worlds/hero_billman_*.png, hero_pursuivant_*.png, hero_paths_A_*.png, hero_elementalist_X_*.png
- The owner's design lessons (apply them as review criteria): claude.ai project doc summarised here: build it real in 3D then project it (straps go over the shoulder and round the back, nothing placed for the viewer); no accidental eye shapes (soft ovals with dark centres or pale rings); no tube limbs; cloth must not read as paper; fur is locks, not scales or patches; every strap, rope or chain fixed at both ends; heavy things look heavy; size gear from real period objects; check every raised or reaching limb against what the joint allows; grips cover what they hold and the forearm meets a held object square unless the wrist plausibly bends; period dress roughly accurate.

## Owner decisions that are settled (do not grade against them)
- The picks themselves: Gold-Maker, Plaguewright (bible signature: beak, black waxed coat, cane), fen herbalist. The plague-doctor costume is 17th century; the owner accepts it as the bible's signature, stylised.
- The rig is fixed: proportions and stance are the accepted base's. The new idle (far arm hanging behind the chest with only forearm, fist and flask clearing its front edge; head level) is the owner's request; you may flag it if the arm or grip is anatomically wrong or reads badly, but do not ask for the old raised-bottle pose. The herbalist's near arm is raised to hold the planted staff by his wish for a fit-for-combat look.
- Signature items kept for the card art: the bandolier of flasks and the flask in the far hand on every look; the crucible and alembic (Transmuter), the beak mask and cane (Plaguewright), herbs and bandages/salves (Apothecary).
- Gold is for holy things only: brass and copper stay greener and duller than gold.
- Every hero must look prepared to hold their own in a dangerous delve (not necessarily a warrior), and each path's look must tie logically to how it plays.

## Binding rules
Read /home/claude/ostium/art/party/GUIDE.md (especially section 9) and /home/claude/ostium/art/party/LOGIC_CHECKLIST.md.
- Build everything as it would be on a real 3D person, then view it from this camera (facing right, chest turned toward us). Nothing is placed or sized for the viewer.
- Every piece shows how it is worn and secured (straps, knots, laces, pins).
- No reuse of other heroes' gear shapes.
- Materials read as themselves.
- Readable at game size (about 45% height). No eye shapes other than real eyes and the plague mask's one lens.
- Red only for blood and the company's rubric strip.
- Historically plausible (about 1500-1550), stylised on top.

## Grading
Give each of the four looks (base and three paths) a letter grade (A+ to F), and say whether each path reads apart from the others and from the base at game size:
- A: a benchmark the owner would sign off as is.
- A-: sign-off quality with only trivial nits.
- B: good, but has at least one visible problem a player would notice.
- C: several real problems.
Grade honestly. Do not inflate to end the loop, and do not deflate to look strict. This is round 4 of the Alchemist's revision pass. Round 3 graded base A-, Transmuter A-, Plaguewright A-, Apothecary B+ (earlier: R1 B/B/B+/C+, R2 B+/B+/B+/B). Since round 3: Apothecary: the crown peak removed (the hood keeps its own curve, a sewn ridge drawn inside the outline), the grey halos beside the waders removed at the source (the fen-mud wash is kept inside the leg and the boots no longer throw their soft cast shadow; the alpha now drops from 255 to 0 at the leg's edge), the knee seam between the thigh piece and the boot covered with a soft crease so each wader reads as one leg, the jerkin's sides now come in at the waist and flare over the hips, its skirt flaring at the hem; nits on the A- looks: the Transmuter's floating shadow under the far facing removed (the facing ends at the hem), the Plaguewright's pomander moved back so its chain clears the cane. Judge the current renders fresh; do not assume a listed design worked.

## Report (under 900 words)
- Grades: each look with a one-line reason, plus sub-grades for: silhouette and read at game size; headwear; body covering and kit; back piece; the held props.
- Fixes needed to bring each look to at least A-, ranked most important first. For each: which look, what is wrong, where (pixel coordinates in its 600x820 render), and a concrete fix. A look already at A- gets no fixes.
- What works, briefly.
