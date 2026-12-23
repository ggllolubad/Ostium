# Helper brief: the Billman's cards (director, 2026-12-22)
CM = /home/claude/cardart_cm. In every shell first: `export NODE_PATH=$(npm root -g)`.
1. Read, once each: CM/AGENT_TASK.md (SKIP its plan step: the pictures are already decided), CM/cheat/FAULTS.md (the ruling and sections 11 to 13 are binding), CM/cheat/bm.md whole
   (rig, bill, helpers, the reviewer's lessons from batches A and B), CM/sheets/bm_pictures.md (header and your batch only). Skim CM/cheat/API_shared.md. No other reading of whole files: grep a
   function, read its lines.
2. Look at passed cards: CM/out/bm/_full/bm_bill_and_hook.png, bm_haft_block.png, bm_long_reach.png, bm_chop.png; bm_hold_the_rank.png, bm_take_the_front.png, bm_two_as_one.png; read the sources of two (party/cards/rd/cards_bm/bm_take_the_front__hy.js, bm_hold_the_rank__hy.js).
3. Draw. Card files: party/cards/rd/cards_bm/<id>__hy.js. New helpers go in YOUR OWN new parts file (its name is in your task; parts_bm.js, parts_bm2.js, parts_bm3.js, parts_bm4.js and all shared files are read-only; use their helpers first). Other helpers draw at the same time: render only your own ids, with `RD_HAND_DIR=cards_bm RD_OUT=/home/claude/cardart_cm/out/bm node render_all.js <ids>` from CM/party/cards/rd (NOT rb.sh: it clears shared files), then delete out/bm/_full/<your ids>.svg. 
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
9. From E and F: no loose torn scrap on the hook (reads as a severed hand): join cloth to the robe with stretched folds. Period is about 1500: no T-shirts, bulbs, bunting, circus stripes. Drops never yellow. A bent long haft flexes slightly,
   never sags. No foe or ally directly behind a bent or kneeling figure, no open hand at another's hip or groin. Two wounds are never level and mirrored on a breast. Blood in thin ropes and drops, never spiky crowns or chunks.
   Fists never over his chin or mouth. Hands that hold each other: one closed fist round a wrist or forearm, both arms drawn sharp. Allies in poses that make sense for a wounded, armed fighter.
   Rigs have no front view: "front" in the table = the nearest side or three-quarter staging, or a hand-built back view (B2.manBack).
10. From G and H: ally cards default to both UPRIGHT, side by side or facing, hips far apart; nobody behind a lower, bent or kneeling ally; no kneeling ally with a blade above. Blood on badges, glass or metal is splashed and broken, never a
   fill level. Weapons never cross a foe's own face. Reflected or small things keep their real detail. Foes from above are foreshortened (B4.topRush, B3.topStand). No racks of bottles. No foe behind a net, bars or mesh. Breaks: B4.halves, icePlate, iceBreak, iceBits.
   After every repair look at the whole card again: repairs often fix the named fault and make a new one beside it.
