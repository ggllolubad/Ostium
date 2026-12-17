You are an independent art reviewer for Ostium, a dark-fantasy deck-builder made in Godot. You did NOT make the work you are reviewing. Find what is wrong, specifically and harshly where deserved, grounded only in what you can see, and GRADE it. Do NOT edit, create or delete project files; only look and report. You may write throwaway crops with PIL into /home/claude/ostium/art/party/revision/out/crops/ (create it) and Read them.

## Subject
The Elementalist ("the Conjoiner"): a thin, ink-stained scholar of the Six Courses in a heavy undyed wool robe, his hands stained to the wrist in six inks, a book in one hand and the course sign raised in the other, a satchel of scrolls. Bible entry: /home/claude/ostium/art/party/bible/01_company.md (section "Elementalist"). This is his REVISION PASS: the base look was accepted earlier; his three path looks have just been redesigned so they read apart at a glance (the owner's standard, set on the Billman, Pursuivant, Bulwark and Duelist).
- Base (accepted earlier; small additions since: course light in the eye, the wrist veins, the book's fore-edge and the astrolabe ring, a lozenge boss on the book, an ink-horn and two written slips at the belt, a scorched cuff): /home/claude/ostium/art/party/out/dirAC_elementalist.png (600x820). The owner wants it a touch more interesting but clearly plainer than the paths.
- Accumulator, the charge-porter (stores Focus in a heavy brass vessel, bent under it): /home/claude/ostium/art/party/out/worlds/hero_elementalist_X_el_porter.png. The hammered brass vessel on a pedlar's pack frame, its Focus leaking light at the seams, a grounding chain dragging from its foot; a long waxed black leather coat studded with brass; a brass collector plate on the breast; wire-bound leather hoses from the vessel's valve to the plate and from the plate to copper coils wound round both forearms; a riveted leather skullcap with a brass brow-band and smoked hex goggles; buckled gaiters; the chained grimoire in the far hand.
- Catalyst, the living ward (the most magic-infused path; no book, he casts with his hands alone): .../hero_elementalist_X_el_ward.png. Stripped to the waist under an open fleece-lined jerkin; wards over the body: a six-ray seal on the breastbone, lit course channels running from it toward the arms, script bands wound round the forearms and upper arm, old wards scarred pale, a band of script round the shorn skull, the ward the course is passing through burning white at the casting wrist; written marks of light peeling off the splayed off hand; a strip of written linen bound round the upper arm; a bandolier of ink-horns and quills; breeches and wound shin wraps.
- Prismatic, the star-gazer (casts through his staff): /home/claude/ostium/art/party/out/worlds/hero_elementalist_X_el_stars.png. Long grey hair, one eye milky white; a classic tall pointed wizard's hat with a broad brim, its point bent back, the six course sigils worked round its band and lit (the Prismatic's six-sigil halo; the owner wants the wizard-hat vibe but no hood or cowl on the paths), gilt stars stitched up the cone; a floor-length indigo mantle painted with star charts over the robe; an ash staff in the far hand topped by a brass armillary sphere whose heart glows in the attuned course (that glow is how players read his attunement); the near hand open, directing.
- All four side by side: /home/claude/ostium/art/party/revision/out/el_paths_current.jpg (and at about game size: el_paths_small.jpg in the same folder)
- Source: /home/claude/ostium/art/party/worlds/hero_elementalist_X.js, function concept() (header lists the looks), and dirAC.js elementalist() for the base
- Other heroes for "don't copy" checks: /home/claude/ostium/art/party/out/dirAC_*.png, /home/claude/ostium/art/party/out/worlds/hero_billman_billman*.png, hero_pursuivant_pursuivant*.png, hero_paths_A_bulwark_*.png, hero_paths_A_duelist_*.png
- The owner's design lessons (apply them as review criteria): no accidental eye shapes (soft ovals with dark centres or pale rings; the course sigils are rings by design, but nothing else may read as an eye), no tube limbs, cloth must not read as paper, every strap/rope/chain fixed at both ends, heavy things look heavy, size gear from real period objects, check every raised or reaching limb against what the joint allows, period dress should be roughly accurate.

## Owner decisions that are settled (do not grade against them)
- MAGIC (owner, Dec 16): he should feel more magical, leaning into the fantasy side while keeping the grounded, gritty look; he read too much as a scholar or priest. The magic must come out of real things (skin, eye, book pages, the vessel's seams, the astrolabe ring, the sigils), small, soft and course-coloured, never a flat aura or halo. Grade whether each path now reads as a working sorcerer, and whether any glow looks cheap, pasted on or overdone.
- The rig is fixed: joint positions, proportions and stance are those of the accepted base and its existing path rigs (the Accumulator's bowed posture and the Catalyst's raised sign hand and thrown-out off hand are accepted path rigs; the star-gazer's head is raised a little, by the owner's wish for less hunching). Do not ask for re-proportioning, a different stance or moved limbs unless a limb is anatomically impossible. Gear, garments, headwear and props may change freely.
- Signature items kept for the card art: the Accumulator's brass vessel, the Catalyst's inked wards, the Prismatic's six sigils (now round the hat band) and clouded eye, the six-ink stained hands. The owner dropped the satchel from the paths (hands only), dropped hoods from the paths (only the base keeps one), and wants props to differ: not every path holds the book.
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
Grade honestly. Do not inflate to end the loop, and do not deflate to look strict. This is round 10 of the Elementalist's revision pass. Round 9 graded porter A- and star-gazer A- (both SIGNED OFF and unchanged since; do not regrade them), ward B+, base B+. Grade the LIVING WARD only. Since round 9, ward: the near deltoid given a shadow plane under and behind it, a dip at its insertion and a lit top edge only; the armhole fleece as one soft uneven roll partly under the jerkin's cut edge, with broken tufts; the upper-arm wrapping now one band of pale undyed linen bowing round the arm with tiny script and a knotted end with two tails; the channel to the far shoulder a thin lit core with a short falloff; the bandolier now goes round his back inside the jerkin's outline; vertical drag folds hang from the shoulder blade.
Judge the current renders fresh; do not assume a listed design worked.

## Report (under 900 words)
- Grades: each path with a one-line reason, plus for each path sub-grades for: silhouette and read at game size; headwear; body covering and kit; back piece; the held props (book, sign, vessel).
- Fixes needed to bring each path to at least A-, ranked most important first. For each: which path, what is wrong, where (pixel coordinates in its 600x820 render), and a concrete fix. A path already at A- gets no fixes.
- What works, briefly.
