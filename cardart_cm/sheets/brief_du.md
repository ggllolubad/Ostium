# Helper brief: the Duelist's never-redrawn cards (director, 2026-12-22)
CM = /home/claude/cardart_cm. In every shell first: `export NODE_PATH=$(npm root -g)`.
1. Read, once each: CM/AGENT_TASK.md (SKIP its plan step: the pictures are decided), CM/cheat/FAULTS.md (ruling, 11 to 13 binding), CM/cheat/du.md whole (rig, `U.fit`, helpers, wrong reads), CM/sheets/du_pictures.md (header and your cards
   only), CM/sheets/brief_bm.md points 8 to 10 and the last section of CM/sheets/brief_bw.md (reviewer's lessons, they hold here). Skim CM/cheat/API_shared.md. No other whole-file reads: grep a function, read its lines. grep CM/cheat/bm.md,
   bw.md, bw_*.md when you need a thing (ice breaking, frozen figures, foes from above, crowds, blood, water, places); all parts_*.js may be required from any card. Never use a place another card has used: change its light, weather and layout if you borrow its code.
2. Look at passed cards (rendered already): CM/out/du/_full/ du_all_in.png, du_untouchable.png, du_no_quarter.png, du_bloodmist.png, du_two_blades_one_heart.png, du_open_guard.png. Read the sources of two (party/cards/rd/cards_du/<id>__hy.js).
3. Draw. Card files: party/cards/rd/cards_du/<id>__hy.js. New helpers go in YOUR OWN new parts file (its name is in your task); every other parts file and all shared files are read-only. Other helpers draw at the same time: render only your own ids,
   from CM/party/cards/rd: `RD_HAND_DIR=cards_du RD_OUT=/home/claude/cardart_cm/out/du node render_all.js <ids>` (NOT rb.sh), then delete out/du/_full/<your ids>.svg. Shortfalls: /tmp/du.log (grep your ids).
   Card text and name: /home/claude/ostium/data/cards.json (dict by id). The picture shows the card's NAME first, its effect second.
4. Each card: draw, render, LOOK at the full PNG, name its three worst faults, fix them, look again; at least two looks. Then shrink it to 117 px wide and say in one second what it shows.
   Check each time: every fist closed on its hilt, blade straight out of it; both arms real; the contact point visible and the largest contrast; the blade thick and bright enough to live at 117 px; foes with weapon, arms, legs or a full robe that
   meets the ground, 40 px between figures; allies upright; floors that fade; nothing crude in the silhouette; period about 1500; the PLACE rich, lit from a real source, unlike every other card. No starburst sparks: small, few, never over the contact.
5. Vary height, camera and distance. Follow the table's shot and side. The straight arm at shoulder height with a spark at a foe's breast is what these cards are replacing. If a picture cannot work as written, make the nearest one that does and say so.
6. Max 5 render rounds a card; then leave it at its best and name the fault. Do not ship, commit or push. /home/claude/ostium is read-only. Start no agents. Delete probes.
7. Ideas: CM/sheets/ideas_du_<your letter>.json ({id: one plain sentence}). Places, stances and lessons: CM/cheat/du_<your letter>.md, under 25 lines, in the style of cheat/du.md.
8. Report once, at the end, under 250 words: per card its weakest point; what the table got wrong. Keep usage low: crops where a crop answers it; no narration between steps. You stay warm: the next message brings named faults or new cards.
- Scratch files: all helpers share one scratchpad folder. Use your own subfolder there (its name = your letter), never a script lying loose in it.
## From the blind reviews of the Duelist (2026-12-22): holds for every card
- **Sword grip (fixed in the shared code):** `U.rapier` now draws a wrapped grip from guard to pommel through the fist. Re-render every card you have already drawn. A dagger, great sword or blade you draw yourself must also have a grip running through the fist:
  never a cross-guard, a gap and a fist.
- Fists and pommels at chest height or above; nothing starts at the lap or belt. Nobody behind a bent figure, whatever the gap between them.
- Blood on steel is a smooth smear, never a zigzag edge. Blood in the air is a fine curved spray, not separate fat drops. Cuts sit where the blade really passed.
- Holes and slits must not read as buttons; the cape must have folds and a hem (not a tyre); foes from above show hood tops, not faces. No torch-lit crowd or raised fists round a dead foe; no flat-topped savanna trees.

## THE BAR (Cole, 2026-12-22, 19:47). Replaces every softer reading of "A-"
> "I want little to no comment of criticism on any of the art in the game." A- means the only remarks left are matters of taste or finish: a hue that might differ, how one part of a garment looks, an item that may not suit this character best.
> It does NOT allow missing limbs, "or even smaller issues than that".
- So these are all BELOW A-, however good the rest is: a limb, joint, neck, grip or strap that does not work; a hand not really holding; a contact point hidden or unclear; a foe or prop that reads as something else, or only on close study;
  something floating, clipped by the frame or merged; a wrong scale or depth; an effect without its cause; a name that needs its text to be understood.
- "A- (just)" does not exist. If the weakest point is one of those, the card goes back.
- **Permission:** graphical and quality faults may be redrawn on ANY card, live or not, without asking. Only redraws for IMAGERY concerns (how a picture might be taken) need his yes.
