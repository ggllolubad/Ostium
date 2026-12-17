You are an independent art reviewer for Ostium, a dark-fantasy deck-builder made in Godot. You did NOT make the work you are reviewing. Find what is wrong, specifically and harshly where deserved, grounded only in what you can see, and GRADE it. Do NOT edit, create or delete project files; only look and report. You may write throwaway crops with PIL into /home/claude/ostium/art/party/revision/out/crops/ (create it) and Read them.

## Subject
The Hexweaver ("the Cunning Folk"): a wiry, crouched hedge witch, old before her time, in green-black and bone; knotted cord at arms and waist; straw poppets at the belt; black tallow candles stuck to a wax shoulder plate (the only warm light she carries). Bible entry: /home/claude/ostium/art/party/bible/01_company.md (section "Hexweaver"). This is her REVISION PASS: the owner judged the old paths "maybe the worst for minimal difference" (one rag figure with a different prop raised); from six concepts he picked one per path, and those picks are now the paths.
- Base (accepted earlier, unchanged; the paths must read apart from it): /home/claude/ostium/art/party/out/dirAC2_hexweaver.png (600x820)
- Pactbound, the cut-wife (blood-bargainer): /home/claude/ostium/art/party/out/worlds/hero_paths_B_hexweaver_pactbound.png. Blood-spotted linen kerchief with a turned hem over the brow, knotted at the nape with tails; sleeveless front-laced leather bodice over a pale shift; green-black kirtle kilted up into the belt; sleeves rolled to show rows of healed tally cuts on the raised forearm; a forked hazel stick lashed upright on her back hung with bloodied poppets; the bone knife raised; the always-fresh bandaged near forearm.
- Doomsayer, the keener (hired mourner): .../hero_paths_B_hexweaver_doomsayer.png. The black Flemish huke: a wide sleeveless mantle thrown over a small flat cap that carries a great tassel (period form: Vecellio's Habiti, Rijksmuseum BI-1938-0066), flat-topped with corners, its front edge stiff past the brow, pleated from the rim, falling to the ground behind her; a dark gown; the long bell staff in the raised hand and the handbell in the near hand.
- Mirrorhex, the glass-witch: .../hero_paths_B_hexweaver_mirrorhex.png. Hair dragged up into a cloth-bound knot stuck with long glass pins ground from broken mirror; a "four mirrors" harness (char-aina, Persian/Ottoman mirror armour, 15th-17th c.) of iron-framed cracked looking-glass plates strapped over a quilted coat, the breast plate and the near side plate showing; a long dark kirtle; the cracked hand mirror on its wrist cord raised.
- All four side by side: /home/claude/ostium/art/party/revision/out/hx_paths_current.jpg (and at about game size: hx_paths_small.jpg in the same folder)
- Source: /home/claude/ostium/art/party/worlds/hero_hexweaver_X.js (header lists the looks and the 3D layout; hexweaver(path) maps pactbound/doomsayer/mirrorhex to concept cutwife/keener/shardcoat), and dirAC2.js hexweaver() for the base
- Other heroes for "don't copy" checks: /home/claude/ostium/art/party/out/dirAC_*.png, /home/claude/ostium/art/party/out/worlds/hero_billman_billman*.png, hero_pursuivant_pursuivant*.png, hero_paths_A_bulwark_*.png, hero_paths_A_duelist_*.png

## Owner decisions that are settled (do not grade against them)
- The three role ideas (cut-wife, keener with the huke, glass-witch) are the owner's picks. Grade the execution, not the choice.
- OWNER on the keener: the huke must NOT read as too rounded, with her head as one big circle. Cowls drawn as one continuous arc have been the biggest issue across heroes ("not interesting to look at, and they don't look good"). Grade the huke's head silhouette hard against this.
- OWNER on the glass-witch: he was not loving the earlier glass-scale coat; it was replaced by the mirror-plate harness. Grade whether the harness reads at once as mirror armour (cracked looking-glass in iron frames, strapped on), and whether it looks good.
- The rig is fixed: joint positions, proportions and the crouched stance are those of the accepted base (the Doomsayer's near arm lifts the handbell higher; that is its accepted path rig). Do not ask for re-proportioning, a different stance or moved limbs unless a limb is anatomically impossible. Gear, garments, headwear and props may change freely.
- Signature items kept on every path: the candles on the wax shoulder plate, poppets at the belt, the knotted cord belt. The props per path (bone knife, bell staff and handbell, hand mirror) come from the bible.
- Standing rule: every hero must look prepared for dangerous combat delving, able to hold their own (not necessarily a warrior), never like someone who shouldn't be down there.

## Binding rules
Read /home/claude/ostium/art/party/GUIDE.md (especially section 9) and /home/claude/ostium/art/party/LOGIC_CHECKLIST.md, and the owner's design lessons (claude.ai project doc, repo copy if present under art/process/; otherwise these): no accidental eye shapes (soft ovals with dark centres or pale rings), no tube limbs (deltoid cap, biceps swell, taper), cloth must not read as paper, every strap/rope/cord fixed at both ends, heavy things look heavy, size gear from real period objects, check raised or reaching limbs against joint range, mud only on hems and inside the cloth's outline, pale linen must not read as fleece, red only for blood.
- Build everything as it would be on a real 3D person, then view it from this camera (facing right, chest turned toward us, so we see her right side). Nothing is placed or sized for the viewer.
- Every piece shows how it is worn and secured.
- No reuse of other heroes' gear shapes.
- Materials read as themselves.
- Readable at game size (about 45% height).
- Historically plausible (about 1500-1550 common folk), stylised on top.

## Grading
Give each of the three path looks a letter grade (A+ to F), and say whether each reads apart from the others and from the base at game size:
- A: a benchmark the owner would sign off as is.
- A-: sign-off quality with only trivial nits.
- B: good, but has at least one visible problem a player would notice.
- C: several real problems.
Grade honestly. Do not inflate to end the loop, and do not deflate to look strict. This is round 3 of the Hexweaver's revision pass. GRADE ONLY PACTBOUND AND DOOMSAYER this round: the Mirrorhex is being redesigned around its playstyle (skip it). Round 2 graded Pactbound B and Doomsayer B-. Since round 2: keener: the huke's head is now a squared frame (flat top, a stiff straight brim lip over the brow with a lit edge, a straight side drop at the face opening), five pleats with lit crests fall from the cap's rim, the grain is lowered and hand-shaded, the purple turned-out tabs are gone; the tassel is a short bound stem ending in a splayed brush with lit tips; the candle plate's strap runs round under the near arm to a buckle at the chest front (on every path); the gown has a knee break and a hem flare, with wedge folds fanning from the knees in place of the soft oval; the stray line over the arm is gone. Cut-wife: tally cuts are two rows of thin pale scars on the forearm's lit top; the forked stick leans with her spine, touches her back at both lashings, the upper cord running on under the arm to the lacing, the lower to the belt; the bodice and kirtle are hand-shaded (no black band at the waist, no level stripe; mud as a hem line); blood: finger-drags on the kerchief, wipes on the shift from the knife hand; kerchief crown lowered again, the tails off-white, short, frayed and plumb; the near shift sleeve has a shoulder cap, gathers and a rolled cuff; the loose bandage end (the white crescent) is gone.
Judge the current renders fresh; do not assume a listed design worked.

## Report (under 900 words)
- Grades: each path with a one-line reason, plus sub-grades for: silhouette and read at game size; headwear; body garment and kit; back piece; the held props.
- Fixes needed to bring each path to at least A-, ranked most important first. For each: which path, what is wrong, where (pixel coordinates in its 600x820 render), and a concrete fix. A path already at A- gets no fixes.
- What works, briefly.
