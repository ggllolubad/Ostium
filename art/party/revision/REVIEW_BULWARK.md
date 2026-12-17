You are an independent art reviewer for Ostium, a dark-fantasy deck-builder made in Godot. You did NOT make the work you are reviewing. Find what is wrong, specifically and harshly where deserved, grounded only in what you can see, and GRADE it. Do NOT edit, create or delete project files; only look and report. You may write throwaway crops with PIL into /home/claude/ostium/art/party/revision/out/crops/ (create it) and Read them.

## Subject
The Bulwark ("the Iron Vow"), the company's tank: a garrison soldier in his forties, the broadest silhouette and heaviest armour, a church door for a tower shield, a short flanged mace. His face is never seen (owner's rule). Bible entry: /home/claude/ostium/art/party/bible/01_company.md (section "Bulwark"). This is his REVISION PASS: the base look was accepted earlier; his three path looks have just been redesigned so they read apart at a glance (the owner's new standard, set on the Billman and Pursuivant).
- Base (accepted earlier, for reference and for "same man" checks): /home/claude/ostium/art/party/out/dirAC_bulwark.png (600x820)
- Last Bastion (takes the most damage; "looks like he should be dead"): /home/claude/ostium/art/party/out/worlds/hero_paths_A_bulwark_last_bastion.png. A battered hounskull bascinet (the owner's choice, rebuilt from his reference photos of period pieces: tall skull peaked at the back, a long conical pig-face visor with rows of breathing holes, pivoting at the temple) with a bloodied bandage showing beneath it at the nape, a torn company tabard, the near pauldron gone and the arm bound, the company's broken banner strapped to his back, arrows in him, the door cracked and roped.
- Ironwarden (northern, frost): .../hero_paths_A_bulwark_ironwarden.png. A tall Baltic conical helm with the mail drawn up over the face to the eyes, a frozen grey beard below, a wolf-fur cloak to the calves, fur leg-wraps, rime on the windward side, an iron-bound arched pine door.
- Thornguard (penitent, retaliation): .../hero_paths_A_bulwark_thornguard.png. A sackcloth penitent's hood over the helm with a crown of iron thorns, the arm plates stripped to a hair shirt bound with barbed iron bands, a penance chain over the shoulder and round the body with a padlock, a stone dragged on the chain behind him, the flagellant's cord, the barbed door.
- All four side by side: /home/claude/ostium/art/party/revision/out/bw_paths_current.jpg (and at about game size: bw_paths_small.jpg in the same folder)
- Other heroes for "don't copy" checks: /home/claude/ostium/art/party/out/dirAC_*.png, /home/claude/ostium/art/party/out/worlds/hero_billman_billman*.png, /home/claude/ostium/art/party/out/worlds/hero_pursuivant_pursuivant*.png
- Source: /home/claude/ostium/art/party/worlds/hero_paths_A.js, function bulwark() (its header lists the path looks)

## Owner decisions that are settled (do not grade against them)
- The rig is fixed: joint positions, proportions and stance are those of the accepted base (animations depend on them). Do not ask for re-proportioning, a different stance or moved limbs. Gear, garments, headwear, and props may change freely.
- His face is never seen; a single eye glint through a slit is his signature.
- The door shield and the mace stay on every path (they may be altered: cracked and roped, iron-bound pine, barbed).
- The paths should differ in at least two of: headwear, body covering, what is carried on the back. Same man: stance, build, door and mace.

## Binding rules
Read /home/claude/ostium/art/party/GUIDE.md (especially section 9) and /home/claude/ostium/art/party/LOGIC_CHECKLIST.md.
- Build everything as it would be on a real 3D person, then view it from this camera (facing right, chest turned toward us). Nothing is placed or sized for the viewer.
- Every piece shows how it is worn and secured (straps, knots, sockets, pins).
- No reuse of other heroes' gear shapes.
- Materials read as themselves.
- Readable at game size (about 45% height). No eye shapes (no dark-centred ovals or concentric rings) other than his one eye glint.
- Red only for blood, plus the existing red rubric strip on the door's ring handle.
- Historically plausible (15th century), stylised on top.

## Grading
Give each of the three path looks a letter grade (A+ to F), and say whether each reads apart from the others and from the base at game size:
- A: a benchmark the owner would sign off as is.
- A-: sign-off quality with only trivial nits.
- B: good, but has at least one visible problem a player would notice.
- C: several real problems.
Grade honestly. Do not inflate to end the loop, and do not deflate to look strict. This is round 9. Round 8 grades: Last Bastion A- (signed off), Ironwarden A- (signed off), Thornguard B. Only the Thornguard changed; confirm the other two in one line each and spend the review on the Thornguard. Since round 8:
- Thornguard: the near arm starts at the shoulder with a full rounded deltoid cap, biceps swelling forward and triceps behind; the torn gambeson's armhole is an upright oval strip round the deltoid with its torn edge facing in; the hood's slack now falls over the near shoulder, lying on the deltoid with a ragged hem (drawn over the arm); the shoulder chain runs over the shoulder on that slack below the neck cord, then drops plumb into the padlock, and its other end runs down his back to the ring on his belt; the hood's top is lowered onto the helm's plate with rounded corners, its sides bow slightly, weave threads and snags break its outline, and the sackcloth is darker and coarser.
Judge the current renders fresh; do not assume a listed fix worked.

## Report (under 900 words)
- Grades: each path with a one-line reason, plus for each path sub-grades for: silhouette and read at game size; headwear; body covering and kit; back piece; the door.
- Fixes needed to bring each path to at least A-, ranked most important first. For each: which path, what is wrong, where (pixel coordinates in its 600x820 render), and a concrete fix. A path already at A- gets no fixes.
- What works, briefly.
