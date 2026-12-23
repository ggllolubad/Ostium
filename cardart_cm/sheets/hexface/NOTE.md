# Hexweaver head proposal (2026-12-22), mock-up only

hexface.js: drawHead(f, E, 'A'|'B'|'C', { HC, H, hA, rubric }) draws neck, face, hair, bone pin, red rag and plait with the game's own figure engine. It replaces the block from the neck limb to the rubric rag in hexweaver().
dirAC2.patch: the trial switch (env HEXFACE=A|B|C), against art/party/dirAC2.js. NOT applied. It loads hexface.js by an absolute path; for real use, move the chosen variant's code into the repo and drop the switch.
card_kit.patch: lets the plait hang plumb (counter-turns the `plait` bone against pelvis + torso + head + lean).

CM/party/{dirAC2,body,engine,kit...}.js and party/worlds are symlinks into /home/claude/ostium/art/party. Editing them edits the game. Work on a `cp -rL` copy.

## Card rig
1. art/party/dirAC2.js hexweaver(): remove the matted-hair part (hG) and the old head block, call the new head. Cards read this same file through the symlink.
2. cards/card_kit.js hero(): card_kit.patch. This file is separate in CM/party/cards and in the repo's tools/art/cards.
3. Cards that redraw named bones over other things (R.top(['head', ...]), overArm in parts_hx6, her() in parts_hx8) must name 'plait' too, or the plait disappears; seen in drink_deep.
4. Re-render and look at every card that shows her (79 files in cards_hx name her rig, plus a few in other batches; some show only a hand). Cards drawn by hand, not from the rig, need their own redraw: spite (close-up of her eye, nose edge and black hair). Check that locks, hush fingers, breath and masks placed on the old mouth and nose still meet the new ones.

## Hero rig in the game
1. art/party/worlds/hero_hexweaver_X.js holds a second copy of the same head call for the three paths (pactbound, doomsayer, mirrorhex). Their kerchief, huke and hood cover the hair, so they need the face and neck without the cap, and a decision on the plait.
2. Re-export with render_rig.js / render_rig_lit.js and tools/art/import_living_ink.py: assets/art/rigs_li/hexweaver, __pactbound, __doomsayer, __mirrorhex and data/rigs_li/*.json. `plait` is a new bone: the idle and action motions (tools/anim/hero_motions.py) and data/hub_poses.json (tools/art/hub_poses.py) should give it a little lag or counter-turn.
3. Portraits: tools/art/portraits_from_rig.py hexweaver -> ui/portraits/hexweaver.png and _oval.png.

## Other pictures
- Built from the rig: the title/banner art in art/cover (covers.py, paint/vortex.py, paint/vortex_banner.py); re-render and re-export, itch page too.
- Drawn small in art/cover/paint/kit.js (c_bell, c_foresight, c_hall, c_threshold): check only.
- assets/art/hexweaver.png and ui/portraits/hexweaver_full.png show an older design (green robe, blindfold), assets/art/rigs/hexweaver is the legacy rig: this head is not in them.
- Event pictures: two likely ones looked at (hag_kettle, mire_hags_washing), her face is in neither. The rest were not checked.

## State, 2026-12-22 22:15
A2 (approved by the owner) is installed in the CARD WORKSPACE only: party/dirAC2.js is now a real file here (no longer a link), with party/hexhead.js, cards/card_kit.js, rd/rig.js. The game repository is untouched. For the in-game figure, her three paths, portraits, cover: follow install/INSTALL.md (other chat's work); `plait` needs idle motion before the rig is exported.
