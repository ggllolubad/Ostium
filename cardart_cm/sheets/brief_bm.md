# Helper brief: the Billman's cards (director, 2026-12-22)
CM = /home/claude/cardart_cm. In every shell first: `export NODE_PATH=$(npm root -g)`.
1. Read, once each: CM/AGENT_TASK.md (SKIP its plan step: the pictures are already decided), CM/cheat/FAULTS.md (the ruling and sections 11 to 13 are binding), CM/cheat/bm.md whole
   (rig, bill, helpers, the reviewer's lessons from batches A and B), CM/sheets/bm_pictures.md (header and your batch only). Skim CM/cheat/API_shared.md. No other reading of whole files: grep a
   function, read its lines.
2. Look at passed cards: CM/out/bm/_full/bm_bill_and_hook.png, bm_haft_block.png, bm_long_reach.png, bm_chop.png; bm_hooked.png, bm_reel_in.png; read the sources of two (party/cards/rd/cards_bm/bm_reel_in__hy.js, bm_haft_block__hy.js).
3. Draw. Card files: party/cards/rd/cards_bm/<id>__hy.js. New helpers go in a NEW parts file, party/cards/rd/parts_bm3.js (parts_bm.js, parts_bm2.js and all shared files are read-only for you; use their helpers first). Render: `CM/rb.sh bm <id>`.
   Card text and name: /home/claude/ostium/data/cards.json (a dict by id). The picture shows the name first, the effect second.
4. Each card: draw, render, LOOK at CM/out/bm/_full/<id>.png at full size, name its three worst faults, fix them, look again; at least two looks. Then shrink it to 117 px wide and say in one second what it shows.
   Check each time: both fists closed on one unbroken haft in front of the chest, at the ribs or above; the whole bill readable; the hook really in what it pulls; foes with weapon, arms and a clear shape,
   40 px between figures; allies at least 0.8 of his size; floors that fade; nothing crude in the silhouette; the PLACE rich and different from every other card; no even patterns or rows of copies.
5. Vary height, camera and distance within the batch. Follow the table's shot and side. If a picture cannot work as written, make the nearest one that does and say so in the report.
6. Max 5 render rounds on one card; then leave it at its best and name the fault. Do not ship, commit or push. Do not touch /home/claude/ostium. Start no agents. Delete probes.
7. Add each card's idea to CM/sheets/ideas_bm.json. Report once, at the end, under 250 words: per card its weakest point; new helpers in one line each; anything the table got wrong.
Keep usage low: crops instead of full views where a crop answers it; no narration between steps.
8. Reviewer's lessons from C and D (19 first drafts, 8 passed): name the ACTION SHAPE first (swing, pull, shove, catch) and make it the largest contrast; props and scenery must stay weaker. The hook catches CLOAK CLOTH at the
   shoulder or upper arm, or a shield rim: never a strap, belt, cord, neck or hood of a foe; its feet scrape the ground, never lifted or hanging. The foe comes toward him, facing him. The spike never lies on the breast in a pull.
   Never the hero behind a bent or turned-away foe, no butt or shaft pointing at a rear or lap. No tall empty frames (gallows). Contact points visible at 117 px. Foes in different poses with clear gaps, no two hands on each other.
   Smoke in one soft curl, dust low and thin, ice as a hand-wide crust on black cloth, sweep trails thin, tapered, behind the foes. Not every card a side-on lunge with a raised rear elbow: change camera, height, stance.
