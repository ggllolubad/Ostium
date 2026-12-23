# Helper brief: the Oracle's never-redrawn cards (then her repairs) (director, 2026-12-22)
Files under CM/party that are symlinks (ls -l) point INTO the game repository: never write through them; copy with cp -L into your own scratch folder.
CM = /home/claude/cardart_cm. In every shell first: `export NODE_PATH=$(npm root -g)`.
1. Read, once each: CM/AGENT_TASK.md (SKIP its plan step: the pictures are decided), CM/cheat/FAULTS.md (ruling, 11 to 13 binding), CM/cheat/or.md whole (rig, places used, wrong reads), CM/sheets/or_pictures.md (header, HARD LINES, and your
   cards only), CM/sheets/brief_bm.md points 8 to 10, the last sections of CM/sheets/brief_bw.md and brief_du.md (reviewer's lessons, they hold here). Skim CM/cheat/API_shared.md. No other whole-file reads: grep a function, read its lines. grep CM/cheat/*.md when you
   need a thing (crowds, mirrors, bells, smoke, doors, foes from above); all parts_*.js may be required from any card. Never use a place another card has used: change light, weather and layout if you borrow its code.
2. Look at passed cards: /home/claude/ostium/assets/art/cards/ or_wring_the_bird.jpg, or_entrails.jpg, and CM/out/hx/_full (the Hexweaver's newest: lych_gate, sin_eater) for the finish wanted. Read the sources of two Oracle cards (party/cards/rd/cards_or/<id>__hy.js).
   Her figure: parts_or / parts_or2 / parts_or3 (grep them). KNOWN FAULTS of her older cards, cured at the source FIRST, once, in your parts file: a round pad on the mantle with a loose pale bar, a square-cut wrist lying ON the sleeve (the hand comes OUT of the sleeve's end), forearms as loose tubes, the far fist alone at the belt. Chest dial: twelve even marks, never a pale cross. Both arms real from shoulder to fingers; what she holds passes THROUGH the fist.
   All sources lie in and go to cards_or.
3. Draw. Card files: party/cards/rd/cards_or/<id>__hy.js. New helpers go in YOUR OWN new parts file (its name is in your task); every other parts file and all shared files are read-only. Other helpers draw at the same time: render only your own ids, from CM/party/cards/rd:
   `RD_HAND_DIR=cards_or RD_OUT=/home/claude/cardart_cm/out/or node render_all.js <ids>` (NOT rb.sh), then delete out/or/_full/<your ids>.svg. Scripts and probes in your own subfolder of the scratchpad (its name = your letter).
   Card text and name: /home/claude/ostium/data/cards.json (dict by id). The picture shows the card's NAME first, its effect second.
4. Each card: draw, render, LOOK at the full PNG, name its three worst faults, fix them, look again. Then crop EVERY hand, elbow, shoulder, neck, knee and contact point at 2x and trace each arm from the body to its end. Then 117 px wide: say in one second what it shows. Up to 7 rounds a card (a round = the versions you need).
   Foes: solid black, never see-through, two arms, weapon in a closed fist, robe to the ground with a contact shadow, 40 px between figures. A dark arm over a dark coat: thin warm rim on forearm and lower edge only (`nearRim` in parts_du7.js), never closed round the shoulder.
5. Vary height, camera and distance; no two of yours may share a layout. If a picture cannot work as written, make the nearest one that does and say so. The HARD LINES are never bent.
6. Do not ship, commit or push. /home/claude/ostium is read-only. Start no agents. Delete probes.
7. Ideas: CM/sheets/ideas_or_<your letter>.json ({id: one plain sentence}). Places, stances and lessons: CM/cheat/or_<your letter>.md, under 25 lines.
8. Report once, at the end, under 200 words: only faults you could not cure and what the table got wrong. You stay warm: the next message brings named faults or new cards.

## THE BAR (Cole, 2026-12-22, 19:47). Replaces every softer reading of "A-"
> "I want little to no comment of criticism on any of the art in the game." A- means the only remarks left are matters of taste or finish: a hue that might differ, how one part of a garment looks, an item that may not suit this character best.
> It does NOT allow missing limbs, "or even smaller issues than that".
- So these are all BELOW A-, however good the rest is: a limb, joint, neck, grip or strap that does not work; a hand not really holding; a contact point hidden or unclear; a foe or prop that reads as something else, or only on close study;
  something floating, clipped by the frame or merged; a wrong scale or depth; an effect without its cause; a name that needs its text to be understood.
- "A- (just)" does not exist. If the weakest point is one of those, the card goes back.
- **Permission:** graphical and quality faults may be redrawn on ANY card, live or not, without asking. Only redraws for IMAGERY concerns (how a picture might be taken) need his yes.
