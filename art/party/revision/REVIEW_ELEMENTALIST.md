You are an independent art reviewer for Ostium, a dark-fantasy deck-builder made in Godot. You did NOT make the work you are reviewing. Find what is wrong, specifically and harshly where deserved, grounded only in what you can see, and GRADE it. Do NOT edit, create or delete project files; only look and report. You may write throwaway crops with PIL into /home/claude/ostium/art/party/revision/out/crops/ (create it) and Read them.

## Subject
The Elementalist ("the Conjoiner"): a thin, ink-stained scholar of the Six Courses in a heavy undyed wool robe, his hands stained to the wrist in six inks, a book in one hand and the course sign raised in the other, a satchel of scrolls. Bible entry: /home/claude/ostium/art/party/bible/01_company.md (section "Elementalist"). This is his REVISION PASS: the base look was accepted earlier; his three path looks have just been redesigned so they read apart at a glance (the owner's standard, set on the Billman, Pursuivant, Bulwark and Duelist).
- Base (accepted earlier, for reference and for "same man" checks): /home/claude/ostium/art/party/out/dirAC_elementalist.png (600x820)
- Accumulator (stores Focus in a heavy brass vessel on the back, bent under it): /home/claude/ostium/art/party/out/worlds/hero_paths_A_elementalist_accumulator.png. A tall slumped felt hat, brim pinned up behind, chin cord, a feather and a course-paper in the band; the robe hitched into the belt at the front hip over buckled leather gaiters; the hammered brass vessel on its carrying frame, its stored Focus leaking light at the seams, a lit sight-glass.
- Catalyst (quicker, nervous; ink-drawn ward sigils on forearms and face): .../hero_paths_A_elementalist_catalyst.png. Shorn scalp inked with wards; a knee-length sleeveless dark scholar's gown over a linen shirt, sleeves rolled off the inked, half-lit forearms; gartered hose; a girdle book hung from the belt; written course-slips turning in the air off the warding hand; up on the toes of the front foot.
- Prismatic (the six sigils in a halo on the hood, one eye clouded white): .../hero_paths_A_elementalist_prismatic.png. A pointed seer's hood with the six sigils lit round the face, one eye milky white; a hip-length indigo-black mantle over the robe with a ragged hem hung with cut-glass prisms and brass tokens on cords, closed at the throat by a horn toggle.
- All four side by side: /home/claude/ostium/art/party/revision/out/el_paths_current.jpg (and at about game size: el_paths_small.jpg in the same folder)
- Other heroes for "don't copy" checks: /home/claude/ostium/art/party/out/dirAC_*.png, /home/claude/ostium/art/party/out/worlds/hero_billman_billman*.png, hero_pursuivant_pursuivant*.png, hero_paths_A_bulwark_*.png, hero_paths_A_duelist_*.png
- Source: /home/claude/ostium/art/party/worlds/hero_paths_A.js, function elementalist() (its header lists the path looks)
- The owner's design lessons (apply them as review criteria): no accidental eye shapes (soft ovals with dark centres or pale rings; the course sigils are rings by design, but nothing else may read as an eye), no tube limbs, cloth must not read as paper, every strap/rope/chain fixed at both ends, heavy things look heavy, size gear from real period objects, check every raised or reaching limb against what the joint allows, period dress should be roughly accurate.

## Owner decisions that are settled (do not grade against them)
- MAGIC (owner, Dec 16): he should feel more magical, leaning into the fantasy side while keeping the grounded, gritty look; he read too much as a scholar or priest. The magic must come out of real things (skin, eye, book pages, the vessel's seams, the astrolabe ring, the sigils), small, soft and course-coloured, never a flat aura or halo. Grade whether each path now reads as a working sorcerer, and whether any glow looks cheap, pasted on or overdone.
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
Grade honestly. Do not inflate to end the loop, and do not deflate to look strict. This is round 2 of the Elementalist's revision pass. Round 1 graded Accumulator B-, Catalyst B, Prismatic B. Since round 1: the owner asked for more magic (above), added on every path; Accumulator: vessel recoloured to brass with a shadowed underside, hammered seams, the red stopper replaced by a waxed-leather cover, the eye-like dent and green blotches removed, the sight-glass given a bezel and lit, the hem now swags up to a tuck at the front hip, shaped gaiters with buckled straps, a new tall hat with the brim pinned up behind and a chin cord; Catalyst: forearms in skin tone (the part shader was throwing them into shadow), smaller off-white rolled sleeves with fold rings, the shoulder's dark disc replaced by an armhole seam, a shorn scalp with hair only at the back and sides, calf swell and garters on the hose, the floating book replaced by a girdle book hung from the belt; Prismatic: the cope, morse and orphrey replaced by a hip-length seer's mantle hung with prisms, a pointed hood, a milky clouded eye. Check that round 1's faults are gone, and judge the new pieces as hard as the old.
Judge the current renders fresh; do not assume a listed design worked.

## Report (under 900 words)
- Grades: each path with a one-line reason, plus for each path sub-grades for: silhouette and read at game size; headwear; body covering and kit; back piece; the held props (book, sign, vessel).
- Fixes needed to bring each path to at least A-, ranked most important first. For each: which path, what is wrong, where (pixel coordinates in its 600x820 render), and a concrete fix. A path already at A- gets no fixes.
- What works, briefly.
