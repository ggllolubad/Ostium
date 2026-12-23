# Helper brief: the Bulwark's never-redrawn cards (director, 2026-12-22)
CM = /home/claude/cardart_cm. In every shell first: `export NODE_PATH=$(npm root -g)`.
1. Read, once each: CM/AGENT_TASK.md (SKIP its plan step: the pictures are decided), CM/cheat/FAULTS.md (the ruling and sections 11 to 13 are binding), CM/cheat/bw.md whole (rig, `him()`, helpers, wrong reads),
   CM/sheets/bw_pictures.md (header and your cards only), CM/sheets/brief_bm.md points 8 to 10 (the reviewer's lessons, they hold here too). Skim CM/cheat/API_shared.md. No other whole-file reads: grep a function, read its lines.
   CM/cheat/bm.md is worth a grep for a thing you need (ice breaking B4.*, bolts, blood, foes from above, places); all parts_*.js helpers may be required from any card.
2. Look at passed cards (rendered already): CM/out/bw/_full/ bw_stand_fast.png, bw_into_the_breach.png, bw_come_and_take_it.png, bw_windbreak.png, bw_keep_the_back_rank.png, bw_last_ditch.png. Read the sources of two
   (party/cards/rd/cards_bw/<id>__hy.js), one with him + door, one with a foe.
3. Draw. Card files: party/cards/rd/cards_bw/<id>__hy.js. New helpers go in YOUR OWN new parts file (its name is in your task); every other parts file and all shared files are read-only. Three other helpers draw at the same time:
   render only your own ids, from CM/party/cards/rd: `RD_HAND_DIR=cards_bw RD_OUT=/home/claude/cardart_cm/out/bw node render_all.js <ids>` (NOT rb.sh), then delete out/bw/_full/<your ids>.svg. him()'s warnings: /tmp/bw.log (grep your ids).
   Cut-outs of all Bulwark cards are built in /home/claude/ostium/build/emblem2/_objcut. If you need another: build one id with NOFX=1 rd/objcut.js, tell nobody, do NOT run objmeta.py (it rewrites a shared file); X2.cutObj avoids it.
   Card text and name: /home/claude/ostium/data/cards.json (dict by id). The picture shows the card's NAME first, its effect second.
4. Each card: draw, render, LOOK at the full PNG, name its three worst faults, fix them, look again; at least two looks. Then shrink it to 117 px wide and say in one second what it shows.
   Check each time: both his arms real (shoulder to fist) and the fists closed on what they hold; the door readable as his door (planks, bands, thickness) and where he says it is; the contact point visible and the largest contrast;
   foes with weapon, arms, two legs or a full robe and a clear shape, 40 px between figures; allies upright, at least 0.8 of his size; floors that fade; nothing crude in the silhouette; period about 1500; the PLACE rich and unlike every other card.
5. Vary height, camera and distance. Follow the table's shot and side. A row of side-on "he leans at the left, foe at the right" cards is what these 51 are replacing: no two of yours may share a layout. If a picture cannot work as written,
   make the nearest one that does and say so.
6. Max 5 render rounds a card; then leave it at its best and name the fault. Do not ship, commit or push. /home/claude/ostium is read-only (but for a cut-out). Start no agents. Delete probes.
7. Ideas: write CM/sheets/ideas_bw_<your letter>.json ({id: one plain sentence}), not the shared ideas_bw.json. Places, stances and lessons: CM/cheat/bw_<your letter>.md, under 25 lines, in the style of cheat/bw.md.
8. Report once, at the end, under 250 words: per card its weakest point; what the table got wrong. Keep usage low: crops where a crop answers it; no narration between steps. You stay warm: the next message brings named faults or new cards.
## From the first blind review (2026-12-22): holds for every card
- **Grips.** The commonest fault: his fist laid ON the door instead of holding it. A fist on a door or shield is now always `require('./parts_grip')`: `overEdge(C, p, deg, k)` = plated fingers hooked over an edge (deg = where the fingers
  point on the face we see: 0 right, 90 down, 180 left; k about 1.15 beside a figure at scale 1); draw him with the forearm ending just behind the edge, then the door, then overEdge. Seen from the inner side: `strapGrip(C, p, deg, k)`, then his hand
  over its middle. The plain rig fist is only for hafts, ropes and bars.
- Mace head: the rig's is a black lump. Use parts_bw5 `flangeHead` over it, or light its flanges; head big enough for the blow.
- Sparks: a third of what you think; they must never cover the contact. Wood breaks in splinters, not fire.
- Foes' fists close OVER the shaft. No foe that does nothing. Every spike seen from one viewpoint.
- Scratch files: all helpers share one scratchpad folder. Use your own subfolder there (its name = your letter), never a script lying loose in it.

## THE BAR (Cole, 2026-12-22, 19:47). Replaces every softer reading of "A-"
> "I want little to no comment of criticism on any of the art in the game." A- means the only remarks left are matters of taste or finish: a hue that might differ, how one part of a garment looks, an item that may not suit this character best.
> It does NOT allow missing limbs, "or even smaller issues than that".
- So these are all BELOW A-, however good the rest is: a limb, joint, neck, grip or strap that does not work; a hand not really holding; a contact point hidden or unclear; a foe or prop that reads as something else, or only on close study;
  something floating, clipped by the frame or merged; a wrong scale or depth; an effect without its cause; a name that needs its text to be understood.
- "A- (just)" does not exist. If the weakest point is one of those, the card goes back.
- **Permission:** graphical and quality faults may be redrawn on ANY card, live or not, without asking. Only redraws for IMAGERY concerns (how a picture might be taken) need his yes.
