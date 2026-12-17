You are an independent art reviewer for Ostium, a dark-fantasy deck-builder made in Godot. You did NOT make the work you are reviewing. Find what is wrong, specifically and harshly where deserved, grounded only in what you can see, and GRADE it. Do NOT edit, create or delete project files; only look and report. You may write throwaway crops with PIL into /home/claude/ostium/art/party/revision/out/crops/ (create it) and Read them.

## Subject
The Duelist ("the Quick Blade"): a lean, long-limbed fencer, side-on in a fencing stance, rapier out in line, the red sash his signature. Bible entry: /home/claude/ostium/art/party/bible/01_company.md (section "Duelist"). This is his REVISION PASS: the base look was accepted earlier; his three path looks have just been redesigned so they read apart at a glance (the owner's standard, set on the Billman, Pursuivant and Bulwark).
- Base (accepted earlier, for reference and for "same man" checks): /home/claude/ostium/art/party/out/dirAC_duelist.png (600x820)
- Bladedancer (the showman fencing master, two blades): /home/claude/ostium/art/party/out/worlds/hero_paths_A_duelist_bladedancer.png. A black velvet beret worn tilted, with a gilt aglet hatband and a long ostrich plume pinned at the rear brim drooping behind the nape, the open linen shirt, a second blade raised behind, no cape, the sash's long tails thrown back.
- Executioner (the town headsman, who was also its hangman): .../hero_paths_A_duelist_executioner.png. The black hood with eye holes, the leather apron, the broad square-tipped heading sword in both hands; no cape: the hangman's rope coiled and slung across his back, its sling over the shoulder and down the chest to a hitch on the belt, the noose hanging from the hitch over the apron.
- Bloodletter (the barber-surgeon): .../hero_paths_A_duelist_bloodletter.png. A white linen coif tied under the chin, a knee-length bloodied linen smock over the doublet under an oiled-leather bib apron (its neck strap over the collarbone), both sleeves rolled and both hands bare, the sword arm bloodied to the elbow (the owner removed the barber's stripes: do not ask for them back), a falciform amputation knife in the sword hand, a fine-toothed amputation bow-saw raised in the off hand (in place of the base's dagger), and his lancet, cautery iron and forceps standing in a leather etui hung by a thong from the belt at the front hip (the company's rubric strip knotted through a loop on its side). No back piece: the owner wants him roughly historically accurate, and the earlier long back case had no period form.
- All four side by side: /home/claude/ostium/art/party/revision/out/du_paths_current.jpg (and at about game size: du_paths_small.jpg in the same folder)
- Other heroes for "don't copy" checks: /home/claude/ostium/art/party/out/dirAC_*.png, /home/claude/ostium/art/party/out/worlds/hero_billman_billman*.png, hero_pursuivant_pursuivant*.png, hero_paths_A_bulwark_*.png
- Source: /home/claude/ostium/art/party/worlds/hero_paths_A.js, function duelist() (its header lists the path looks)
- The owner's design lessons (apply them as review criteria): the "Recurring review faults" and other sections of the project doc are summarised here: no accidental eye shapes (soft ovals with dark centres or pale rings), no tube limbs, cloth must not read as paper, fur as locks, every strap/rope/chain fixed at both ends, heavy weapons look heavy, size gear from real period objects.

## Owner decisions that are settled (do not grade against them)
- The rig is fixed: joint positions, proportions and stance are those of the accepted base and its existing path rigs (the Executioner's two-handed grip is an accepted path rig). The owner has just moved the raised far arm (base, Bladedancer, Bloodletter) into a high guard: elbow raised and about 30 degrees behind the shoulder line (it was about 70, past what a shoulder allows), forearm steeper, so the raised blade or saw now angles up and back. That pose is settled; do check that what the hand holds sits right in it. Do not ask for re-proportioning, a different stance or moved limbs. Gear, garments, headwear and props may change freely.
- The red sash stays on every path. The face is shown on the Bladedancer and Bloodletter (scar, moustache, stubble); the Executioner's is hidden by the hood.
- The paths should differ in at least two of: headwear, body covering, what is carried on the back. Same man: stance, build, face, sword arm.

## Binding rules
Read /home/claude/ostium/art/party/GUIDE.md (especially section 9) and /home/claude/ostium/art/party/LOGIC_CHECKLIST.md.
- Build everything as it would be on a real 3D person, then view it from this camera (facing right, chest turned toward us). Nothing is placed or sized for the viewer.
- Every piece shows how it is worn and secured (straps, knots, laces, pins).
- No reuse of other heroes' gear shapes.
- Materials read as themselves.
- Readable at game size (about 45% height). No eye shapes (no dark-centred ovals or concentric rings) other than real eyes.
- Red only for blood, the sash, the barber's stripes and the company's rubric strip.
- Historically plausible (about 1500-1550, the rapier's early decades), stylised on top.

## Grading
Give each of the three path looks a letter grade (A+ to F), and say whether each reads apart from the others and from the base at game size:
- A: a benchmark the owner would sign off as is.
- A-: sign-off quality with only trivial nits.
- B: good, but has at least one visible problem a player would notice.
- C: several real problems.
Grade honestly. Do not inflate to end the loop, and do not deflate to look strict. This is round 16. Round 15 grades: Bladedancer A-, Executioner A-, Bloodletter B+. Since round 15 (Bloodletter only; the other two are unchanged):
- The knife hand is now the bloodiest part of the arm: dried smears over the knuckles and back of the hand, wet red in the finger creases, a run over the bolster onto the blade (drawn over the fist, on the hand).
- The fold-shade flats on the smock and apron skirts end above the hem (no pale tabs hanging below it).
- The etui's thong hangs from a lighter leather loop over the visible belt, top edge to bottom, at about (334, 430-450).
- Period details: the saw's far end is a plain pinned joint (no wing-nut); the lancet is a fixed blade in a bone handle.
Judge the current renders fresh; do not assume a listed design worked.

## Report (under 900 words)
- Grades: each path with a one-line reason, plus for each path sub-grades for: silhouette and read at game size; headwear; body covering and kit; back piece; the weapon(s).
- Fixes needed to bring each path to at least A-, ranked most important first. For each: which path, what is wrong, where (pixel coordinates in its 600x820 render), and a concrete fix. A path already at A- gets no fixes.
- What works, briefly.
