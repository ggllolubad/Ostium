You are an independent art reviewer for Ostium, a dark-fantasy deck-builder made in Godot. You did NOT make the work you are reviewing. Find what is wrong, specifically and harshly where deserved, grounded only in what you can see, and GRADE it. Do NOT edit, create or delete project files; only look and report. You may write throwaway crops with PIL into /home/claude/ostium/art/party/revision/out/crops/ (create it) and Read them.

## Subject
The Elementalist ("the Conjoiner"): a thin, ink-stained scholar of the Six Courses in a heavy undyed wool robe, his hands stained to the wrist in six inks, a book in one hand and the course sign raised in the other, a satchel of scrolls. Bible entry: /home/claude/ostium/art/party/bible/01_company.md (section "Elementalist"). This is his REVISION PASS: the base look was accepted earlier; his three path looks have just been redesigned so they read apart at a glance (the owner's standard, set on the Billman, Pursuivant, Bulwark and Duelist).
- Base (accepted earlier, for reference and for "same man" checks): /home/claude/ostium/art/party/out/dirAC_elementalist.png (600x820)
- Accumulator (stores Focus in a heavy brass vessel on the back, bent under it): /home/claude/ostium/art/party/out/worlds/hero_paths_A_elementalist_accumulator.png. A broad-brimmed felt traveller's hat over the coif; the robe hitched up into the belt to mid-calf over laced leather gaiters; the brass vessel on its carrying frame on his back.
- Catalyst (quicker, nervous; ink-drawn ward sigils on forearms and face): .../hero_paths_A_elementalist_catalyst.png. Bare cropped head inked with wards; a knee-length sleeveless dark scholar's gown over a linen shirt, sleeves rolled off the inked forearms; hose; no hood; up on the toes of the front foot.
- Prismatic (the six sigils in a halo on the hood, one eye clouded white): .../hero_paths_A_elementalist_prismatic.png. The hood up with the sigils worked round the face; a floor-length dark cope over the robe, clasped at the breast with a bronze morse (the company's rubric strip hangs from it), an ochre orphrey band down its front edge.
- All four side by side: /home/claude/ostium/art/party/revision/out/el_paths_current.jpg (and at about game size: el_paths_small.jpg in the same folder)
- Other heroes for "don't copy" checks: /home/claude/ostium/art/party/out/dirAC_*.png, /home/claude/ostium/art/party/out/worlds/hero_billman_billman*.png, hero_pursuivant_pursuivant*.png, hero_paths_A_bulwark_*.png, hero_paths_A_duelist_*.png
- Source: /home/claude/ostium/art/party/worlds/hero_paths_A.js, function elementalist() (its header lists the path looks)
- The owner's design lessons (apply them as review criteria): no accidental eye shapes (soft ovals with dark centres or pale rings; the course sigils are rings by design, but nothing else may read as an eye), no tube limbs, cloth must not read as paper, every strap/rope/chain fixed at both ends, heavy things look heavy, size gear from real period objects, check every raised or reaching limb against what the joint allows, period dress should be roughly accurate.

## Owner decisions that are settled (do not grade against them)
- The rig is fixed: joint positions, proportions and stance are those of the accepted base and its existing path rigs (the Accumulator's bowed posture and the Catalyst's raised sign hand and thrown-out off hand are accepted path rigs). Do not ask for re-proportioning, a different stance or moved limbs unless a limb is anatomically impossible. Gear, garments, headwear and props may change freely.
- Signature items kept for the card art: the Accumulator's brass vessel, the Catalyst's inked forearm and face wards, the Prismatic's six-sigil hood halo and clouded eye, the six-ink stained hands, the satchel of scrolls.
- The paths should differ in at least two of: headwear, body covering, what is carried on the back. Same man: face, build, the stained hands.

## Binding rules
Read /home/claude/ostium/art/party/GUIDE.md (especially section 9) and /home/claude/ostium/art/party/LOGIC_CHECKLIST.md.
- Build everything as it would be on a real 3D person, then view it from this camera (facing right, chest turned toward us). Nothing is placed or sized for the viewer.
- Every piece shows how it is worn and secured (straps, knots, laces, pins).
- No reuse of other heroes' gear shapes.
- Materials read as themselves.
- Readable at game size (about 45% height). No eye shapes (no dark-centred ovals or concentric rings) other than real eyes.
- Red only for blood, the course inks (vermilion is the fire course) and the company's rubric strip.
- Historically plausible (about 1500-1550: scholars, travellers and clergy of the period), stylised on top.

## Grading
Give each of the three path looks a letter grade (A+ to F), and say whether each reads apart from the others and from the base at game size:
- A: a benchmark the owner would sign off as is.
- A-: sign-off quality with only trivial nits.
- B: good, but has at least one visible problem a player would notice.
- C: several real problems.
Grade honestly. Do not inflate to end the loop, and do not deflate to look strict. This is round 1 of the Elementalist's revision pass.
Judge the current renders fresh; do not assume a listed design worked.

## Report (under 900 words)
- Grades: each path with a one-line reason, plus for each path sub-grades for: silhouette and read at game size; headwear; body covering and kit; back piece; the held props (book, sign, vessel).
- Fixes needed to bring each path to at least A-, ranked most important first. For each: which path, what is wrong, where (pixel coordinates in its 600x820 render), and a concrete fix. A path already at A- gets no fixes.
- What works, briefly.
