# The inventory: BUILT AND ON since 2026-12-24 (`scripts/bag_view.gd`; reviewer B+ in the second round, every picture)
Switch: `LIVE` at the top of `scripts/bag_view.gd`. `"bag_view": false` in settings.json or `--old-bag` gives the old sheet (`RunUI.show_roster`, kept whole).
**Every function of the old sheet, and where it is now:** commission, world, second descent, doom, darkness, pilgrim's heart: top middle · gold, food, light, medicine, tools: foot left · relics n of cap: dark cloth · belt: the strap · each hero: name, HP, stress, wounds (else level) under them; calling, xp, grit,
bonuses on pointing · four places with sockets and runes: their cloth · deck with counts, a card large: press the hero (with talents, path, wounds) · spare gear, equip: before the satchel · Back to the map or the camp. New: take off, hand on, exchange, choose the trinket's place, runes of the pack seen, what would change in figures at the place.
| Task | Presses before, from the chart | Now |
|---|---|---|
| Equip a spare thing | 3 | 3, or 1 and a drag |
| Change the second trinket | not possible | 3 |
| Take off, hand on | not possible | 3, or 1 and a drag |
| See a deck | 1 and a pointing a card | 2, all cards readable at once |
**How it is made**
| File | What |
|---|---|
| `scripts/bag_view.gd` | extends CampView (camp.md): the same circle, 85 px higher, the wide mat; fire at the camp behind the guardian, lantern in the room last fought in otherwise (`here()`; it never draws a room by lot) |
| `Run.equip(h, it, slot)`, `take_off`, `hand_on`, `can_wear`, `place_for` | the deeds. A taken place: they exchange if the giver can use it, else the old thing goes into the satchel |
| `tools/art/bag_set.py` | belt with 1 to 5 loops, relic cloth, candles, coins, the stitched empty place: into assets/art/camp/set, with bag.json. 10 seconds, draws here |
| `tests/bag_test.gd`, `tests/bag_coop_test.gd` | in tools/run_tests.sh | 
| `tests/bag_shot.gd` | pictures: `look tests/bag_shot.gd <out> <world>:<state> --bag`, states in its head |
**Co-op:** taking up, pointing, turning over, reading a deck are each player's own and send nothing. Only `_deed` goes through RunUI's acts ("bag:<hero>", checked by the hero's player). Spare things: only onto one's own heroes. One's own thing may be handed to the other player's hero if they have a free place; nothing of theirs is pushed out.
**While a thing is held:** the one it is held over is in the light, the rest steps back; the full figures stand on a note there (`_say_all`), the other places say theirs in the ring, or "better", "worse", "mixed" when it is too long (`_say_change`).
**Nobody sits over the sea (Cole, 2026-12-24, of the lighthouse):** `data/lantern_rooms.json` says for eleven rooms how they lie under the circle (larger, nearer, to the side); all seventy were looked at with the widest four. `mire_drown` has pictures of its own for this view (`tools/art/lantern_rooms.py`, on GitHub): draw them again when the room is drawn again. A new room whose floor ends: shoot `tests/camp_shot.gd drowned:lantern:bulwark/last_bastion,pursuivant/arbalester,billman/breaker,duelist:n:<room>` and add a line.
**Last state (2026-12-24, 18:50):** live, reviewer B+ on the screens, the lighthouse and the drowned wood. The standing Billman and Prismatic are drawn smaller here (`STANDS`), so that their heads are in the picture: not reviewed yet (picture: review/pics/bag_r5.jpg).
Not proven: after the last small changes (three rooms from scale 1.50 to 1.53, the Prismatic 0.77) `bag_test` ran out of time on the busy machine: 38 checks passed, none failed, but its last ones, seats on the floor and heads in the picture, were not reached. Before the change they missed by 3 and 5 px. Run `bag_test`, or the whole gate, first thing.
**The fallen:** by today's rule (Abbey.return_home) a dead hero's gear stays theirs and comes home with them; nobody can take it during the run. Said once where their cloth was.
**Left open:** Vessel, Billman and Pursuivant have no weapon in data/run.json (bare hands, their own bill, their own bow are written there). The Hollow Barrow's floating skull belongs to the camp's ground.
**Traps:** after drawing anything of camp_set.py anew run `python3 tools/art/bag_set.py crumbs` (specks in the shadow pictures hang in the air) · a press must never write the screen anew unless the run changed (the number of the screen is what co-op counts) · things are matched by `is_same`, not by content: two Iron Rosaries are two things · the sheet of a hero (`leaf`) is a layer over the same screen · the Abbey's hero sheet (`shop_panel.gd _hero_sheet`) shares nothing with this; `_gear_place` is still used by the old forge.

# How it came to this
## Cole's wish (, 2026-12-23, 23:48; mockups drawn 2026-12-24, nothing built)
His words: "something else i wanted to do and include as part of our immersive UI changes is the inventory because its all partchment Ui and even then does not function well so i want to make that more immersive and interactive".
- What it is today: "The Company" sheet of a run (button on the map's upper edge; heroes, gear, runes, relics, supplies, decks), all on parchment. Find it from `scripts/run_ui.gd`; also `scripts/hero_sheet*.gd` and the Abbey's hero sheet, if they share parts.
- **What bothers him (his words, 23:59):** "it feels like a spreadsheet in that it's all rows and columns of text. the items are just words at the bottom. equipping stuff doesn't really feel like equipping it. the lack of any icons or images makes it hard to
  know what everything is and what it does at a glance. and generally the parchment layout just does not feel like an actual inventory of these adventurers".
  So: things seen as things, told apart and understood at a glance; putting something on a hero must feel like putting it on (you take it up, it goes to them, you hear and see it on them); it is these adventurers' own belongings, not a list.
- **First** walk the present screen with mouse, keyboard and gamepad yourself, counting presses for the common tasks.
- Then mockups of two or three ideas, he picks. What already exists for it: the satchel that opens (he: "looks great"), 133 things and all gear in 3D (tools/art/items3d), cards that lie like real cards (`scripts/card_lie.gd`), the camp's
  "Arms and runes" mockup (pics/eof_camp_4_arms_runes.jpg), the camera that leans in, every hero's own thing. An obvious first idea: the satchel is opened and laid out on a cloth, one hero at a time, things are picked up and given to a hero.
- It must agree with the camp and the shop tables: the same thing always looks and moves the same.

## Cole's choice (2026-12-24, 09:45): B, round the fire
- "i like the layout of everyone sitting at the camp with their colored blankets with their gear on them. i think that is the easiest to read and looks nice too."
- Take a thing off, and hand it straight from hero to hero: "yes add those two things that's nice QOL".
- Runes only at the forge: "the way we talk about it is that they're hammered into a piece of equipment". In the inventory they are seen, never set.
- The weapon they were given in the hero's hands in every fight: "i think that is awesome", **not decided**. His questions: new weapons drawn to the level of the native mace? what about armour? how many weapons and tomes are there? He was asked about a trial with the Bulwark, and told that armour is not drawn on the body.
  Facts: data/run.json has 18 weapons, three each for Bulwark, Duelist, Elementalist, Alchemist, Oracle, Hexweaver; none for Vessel, Billman, Pursuivant. The mockup only laid the 3D thing into the mace's layer (`invkit.posed`): it shows the place works, not the finish.
- On the way, between rooms: a lantern in the middle instead of the fire (his answer, 11:38: "yes lantern instead of campfire for inv"). As drawn in inv_B5.
- **B mended (`b2_circle.py`): pics/inv_B3_fire (the screen), inv_B4_hand_on, inv_B5_on_the_way, inv_B6_take_off, inv_B7_nine_spare.** Reviewer 10:53: B+, nothing in the way of building it. Names 20 to 22 px (19 with nine spare things, two rows, their words only on pointing), belt, runes, relics and stores in sight, four spare things. On the way: the same circle in the room they stand in, round their lantern, in the room's own light. Only the ground picture and the light differ, so it is one screen.
  Needs for it: `art/process/render` pictures of the 70 rooms are there already (far, mid, low); blanket, cloths and things in a warm and a cold light, or tinted by the room's measured light (data/stage); every hero's resting pose; more than ten spare things (the satchel is pressed to turn over to the next ten) and more than four relics (cap 10 and more: smaller, two rows of five) are not drawn. The deck is not shown: press the hero, their cards are laid out (as at the fight's end); not drawn either.

## The present screen, walked in the code (2026-12-24; `run_ui.show_roster`, `_stores`, `_gear_place`, `_deck_fan`)
Opened from the chart ("The company") and at a waypoint. Not played by hand: the game was not imported yet, so there are no pictures of it here.
**What it must go on doing:** commission, world, second descent · gold, food, light, medicine, tools, doom and its level, the warning in the dark, the pilgrim's heart · relics with n of cap (4 to 10 and more) and what each does ·
each hero: portrait, path, level, experience, grit, HP, stress, bonuses, injuries, or dead · four places (weapon, armour, two trinkets) with sockets and runes set in them · the whole deck with counts, a card large on pointing · spare gear, equip on a living hero whose calling may use it · the belt's flasks ·
co-op: only the hero's own player may change them · Back to the chart or to the waypoint.
| Task | Presses today, from the chart | What is wrong |
|---|---|---|
| Equip a spare thing | 3: The company, the thing's name, "Equip on ..." | a drop-down of names; the page is drawn again and only a line says what happened |
| Swap for another | 3, the old one goes to the pack | trinkets always push out the first one; the second cannot be chosen |
| Take a thing off, or hand it from one hero to another | not possible | only by equipping something else first |
| See what a thing does | 1 and a pointing | only in the tip |
| Compare with what is worn | 1 and two pointings | never both at once, no difference shown |
| Use a supply or flask | not here | food, light, medicine and tools are spent at camp, on the chart and at caches; flasks only in a fight. They are only counted here |
| See a deck | 1, and a pointing for each card | 12 to 20 cards laid over one another in a strip |
| Runes in the pack | not shown | only at the Forge. The mockups show them |
Vessel, Billman and Pursuivant have no weapon in data/run.json: their first place is always empty.
A controller moves the pointer (pad.gd), the keys step it from thing to thing (key_walk.gd): things that lie in a scene work with both. The drop-down is a window of its own: whether the keys reach it was not tried.

## The three ideas (pictures `pics/inv_*.jpg`, sources `inventory_src/`)
| | How one uses it | Presses to equip | For | Against |
|---|---|---|---|---|
| **A Across the blanket** (inv_A1, A2) | seen from above, as at the shop tables; one hero sits opposite; you take a thing from the satchel, their hand takes it | 3 from the chart, 4 when another hero must be turned to | everything large and legible, the difference written at the place; same view as shops and as the camp's Arms and Runes, so it is built once for both | one hero at a time; needs hands for nine heroes and their paths |
| **B Round the fire** (inv_B1, B2) | all four at once, each with their things before them; you hand a thing to a person, who stands up if they can use it | 3 | the company as people, nothing to page through; uses the resting poses | things and names small; busy; needs every room's camp view |
| **C Dressed by lantern light** (inv_C1, C2) | one hero large before you in the company's tent, their things hang on the line; the others are shadows on the canvas | 3 or 4 | most like dressing someone; one picture for all worlds | only the weapon changes on the figure (a layer of its own in the rig: `invkit.posed(..., put={'mace': picture})`), the rest hangs beside; another view than shops and camp |

**State 2026-12-24, 09:40: reviewed twice, all three B+; Cole chose B (above).** Maker's recommendation: A, with C's weapon in the hand taken over into camp and fights. In all three a press on a thing takes it up, a second press on a place or person puts it there; dragging does the same; what cannot be used says whose it is.
Draw again: `python3 inventory_src/a_blanket.py out.jpg main|equip 2` (also b_circle, c_tent): one to two minutes each. `invkit.py`: `hang` hangs any thing of items3d upright, `satchel` is the game's satchel as a solid (satchel_mesh.py), `figure` lights a drawn hero by a fire, `cut` and `ghost` show a thing on its way.
Numbers follow data/run.json; names and wounds are invented. A hand that holds: `fk.hand` with curl 1 laid on the thing.
