# Helper brief: the Elementalist's never-redrawn cards (director, 2026-12-22)
Files under CM/party that are symlinks (ls -l) point INTO the game repository: never write through them; copy with cp -L into your own scratch folder.
CM = /home/claude/cardart_cm. In every shell first: `export NODE_PATH=$(npm root -g)`.
1. Read, once each: CM/AGENT_TASK.md (SKIP its plan step: the pictures are decided), CM/cheat/FAULTS.md (ruling, 11 to 13 binding), CM/cheat/el.md and cheat/el2.md whole (rig, the course kit, places used, wrong reads), CM/sheets/el_pictures.md (header, HARD LINES, and your
   cards only), CM/sheets/brief_bm.md points 8 to 10, the last sections of CM/sheets/brief_bw.md and brief_du.md (reviewer's lessons, they hold here). Skim CM/cheat/API_shared.md. No other whole-file reads: grep a function, read its lines. grep CM/cheat/*.md when you
   need a thing (crowds, mirrors, bells, smoke, doors, foes from above); all parts_*.js may be required from any card. Never use a place another card has used: change light, weather and layout if you borrow its code.
2. Look at passed cards: CM/out/el/_full/ el_brim_over.png, and in /home/claude/ostium/assets/art/cards/ el_spark_fire.jpg, el_open_palm_frost.jpg, el_weigh_the_stacks_water.jpg, el_every_colour.jpg. Read the sources of two (party/cards/rd/cards_el/<id>__hy.js).
   His figure: `mage()` of parts_el2.js (his near upper arm is cured there: a fold of the mantle lies over it). Both arms real from shoulder to fingers; what he holds passes THROUGH the fist; his robe is a stiff skirt: no sitting.
   THE COURSES: one source file per card draws all versions: `C.course` (see how passed cards read id@course). Work out the picture in fire first, then frost and void (the two that fail most), LOOK, and only when those three stand render the rest: <id> plain, @fire @water @frost @lightning @toxin @void. Look at EVERY version full size once.
   A card marked WATER ONLY has one version.
3. Draw. Card files: party/cards/rd/cards_el/<id>__hy.js. New helpers go in YOUR OWN new parts file (its name is in your task); every other parts file and all shared files are read-only. Other helpers draw at the same time: render only your own ids, from CM/party/cards/rd:
   `RD_HAND_DIR=cards_el RD_OUT=/home/claude/cardart_cm/out/el node render_all.js <ids>` (NOT rb.sh), then delete out/el/_full/<your ids>.svg. Scripts and probes in your own subfolder of the scratchpad (its name = your letter).
   Card text and name: /home/claude/ostium/data/cards.json (dict by id). The picture shows the card's NAME first, its effect second.
4. Each card: draw, render, LOOK at the full PNG, name its three worst faults, fix them, look again. Then crop EVERY hand, elbow, shoulder, neck, knee and contact point at 2x and trace each arm from the body to its end. Then 117 px wide: say in one second what it shows. Up to 7 rounds a card (a round = the versions you need).
   Foes: solid black, never see-through, two arms, weapon in a closed fist, robe to the ground with a contact shadow, 40 px between figures. A dark arm over a dark coat: thin warm rim on forearm and lower edge only (`nearRim` in parts_du7.js), never closed round the shoulder.
5. Vary height, camera and distance; no two of yours may share a layout. If a picture cannot work as written, make the nearest one that does and say so. The HARD LINES are never bent.
6. Do not ship, commit or push. /home/claude/ostium is read-only. Start no agents. Delete probes.
7. Ideas: CM/sheets/ideas_el_<your letter>.json ({id: one plain sentence}). Places, stances and lessons: CM/cheat/el_<your letter>.md, under 25 lines.
8. Report once, at the end, under 200 words: only faults you could not cure and what the table got wrong. You stay warm: the next message brings named faults or new cards.

## THE BAR (Cole, 2026-12-22, 19:47). Replaces every softer reading of "A-"
> "I want little to no comment of criticism on any of the art in the game." A- means the only remarks left are matters of taste or finish: a hue that might differ, how one part of a garment looks, an item that may not suit this character best.
> It does NOT allow missing limbs, "or even smaller issues than that".
- So these are all BELOW A-, however good the rest is: a limb, joint, neck, grip or strap that does not work; a hand not really holding; a contact point hidden or unclear; a foe or prop that reads as something else, or only on close study;
  something floating, clipped by the frame or merged; a wrong scale or depth; an effect without its cause; a name that needs its text to be understood.
- "A- (just)" does not exist. If the weakest point is one of those, the card goes back.
- **Permission:** graphical and quality faults may be redrawn on ANY card, live or not, without asking. Only redraws for IMAGERY concerns (how a picture might be taken) need his yes.
