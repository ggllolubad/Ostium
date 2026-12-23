# Repair brief (director, 2026-12-22)
Files under CM/party that are symlinks (ls -l) point INTO the game repository: never write through them; copy with cp -L into your own scratch folder.
CM = /home/claude/cardart_cm. In every shell first: `export NODE_PATH=$(npm root -g)`.
Read once each: your section of CM/sheets/bw_repairs.md, CM/sheets/brief_bw.md (rules, grips, THE BAR at its end: the owner's own words, it decides everything), CM/cheat/FAULTS.md, CM/cheat/bw.md; grep CM/cheat/bw_A.md, bw_B.md, bw_c.md, bw_d.md for your cards' helpers.
grep a function and read its lines; no other whole-file reads.
The cards are finished in their idea: keep picture, place, light and layout (but for a RESTAGE), cure the named faults and any other you find. Sources: CM/party/cards/rd/cards_bw/<id>__hy.js, edited in place (first copy each to CM/sheets/bak_live/).
New helpers go in your own new parts file; if a helper in another parts file is at fault, copy it into yours and change the copy. Render only your own ids, from CM/party/cards/rd: `RD_HAND_DIR=cards_bw RD_OUT=/home/claude/cardart_cm/out/bw node render_all.js <ids>`,
never rb.sh; delete the .svg files it leaves for your ids. Use your own subfolder of the scratchpad for scripts; others share it.
Every card: fix, render, LOOK at the full PNG, then crop EVERY hand, elbow, shoulder, neck, knee, strap and contact point at 2x and trace each arm and leg from the body to its end; fix again; up to 7 renders. Then 117 px: say what it shows.
If an id of yours is in CM/sheets/blank_bg.txt, or its backdrop is plain haze or rays, give it a real drawn place (owner, 2026-12-22; last line of FAULTS.md). A repair must not make a new fault beside the old one. Do not ship, commit or push; /home/claude/ostium is read-only; start no agents; delete probes. Report once, under 250 words: only what you could not cure, and anything that needs the director.
