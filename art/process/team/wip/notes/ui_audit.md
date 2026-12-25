# Interface audit, 2026-12-23 (uiA). Pictures: shots/uiA/a/ (1920x1200, tests/ui_tour.gd). Pass mark B+; worst first.
Taken by uiA: rows marked A (shared textures, buttons, cards, dialogs, fight HUD). Rows marked B are free for a second helper: the run screens' own layouts.

| # | Element | Grade | What is wrong | Who |
|---|---|---|---|---|
| 1 | Shop plates, tags, slates (every buy/sell/treat button) | C | drawn 1:1 at 52 px, stretched: smeared edges, broken outlines ("Sell", "Treat"), blurred wafers, chalk smears on the slate; hard one-frame hover | A |
| 2 | Parchment panel `btn_parch` (settings, dialogs, tips, Ordo strip, HP plates, chips, merchant lists, roster rows, toasts) | C+ | a 240x72 picture stretched to 1500 px: vertical streaks, outline broken at the corners, enlarged 2.4x at 4K | A |
| 3 | Veil behind dialogs (abandon, crypt offer, fight won/lost) | C | pale cream wash over the whole game; everything else dims to dark | A |
| 4 | Chronicle and order summary | C- | flat boxes, no margin at the edge, status chips of the fighters drawn on top of them | A |
| 5 | Picked look `slip_sel` (rows, Ordo foe slips, hero plate) | C+ | blurred red double line, crosses its own corner | A |
| 6 | Everyday and crimson ribbons | B- | airbrushed, no ink hand, grey ends; 1 frame between states; tails of neighbours cross in the fight (kit buttons over the vigour disc) | A |
| 7 | Numbers on HP and stress bars | C+ | small, dark on red, run over the glass end; "Stress 45" on pale glass cannot be read | A |
| 8 | Block badge | C | flat blue square with a number | A |
| 9 | "queued" badge, "x3" copies badge | C | flat rectangles | A |
| 10 | Empty belt / exhausted places | C | dashed wire boxes | A |
| 11 | Hovered entry | C | the pen stroke strikes through the second line of a two-line choice | A |
| 12 | Card: upgraded marks | B- | red blobs in the lower corners, a drip across the picture, the rule runs over the picture's edge | A |
| 13 | Card back, pile backs | B- | flat board with a clip-art ring; pile backs blur at 4K (140 px) | A |
| 14 | Blackletter titles | B- | the letter k reads as f ("Strike" = "Strife", "Make" = "Mafe"), so half the panels fall back to small capitals and titles of one screen do not match | A |
| 15 | Settings: title on the ruled line; whole sheet rebuilt and its title written again at every click; slider knob is an 18 px bitmap | C+ | A |
| 16 | Writ behind Prepare | C+ | flat taupe round the sheet, every other sheet lies over its world | B->A |
| 17 | The Company (roster): the road's line runs under the title ribbon | C+ | text crosses the cartouche | B |
| 18 | Strike a card: heroes as tall stretched ribbons, the picked one another kind of box | C+ | mismatched for one job | B |
| 19 | Threshold: boxed list, white square note; Prepare shows the same choices as ruled rows | C+ | mismatched for one job | B |
| 20 | Level-up talents | C+ | bare words, name and effect the same size | B |
| 21 | Descent's end: twelve centred lines in four colours, gold on parchment | C+ | poor contrast; also "0 of 30" on the unsealed card, "In the company" | B |
| 22 | Camp: two rows of ribbons touching | B- | crowded | B |
| 23 | Infirmary: "Patients" over the shelf, callouts across the paper's edge, daybook against the frame, hint across the sheet | C+ | text meets edges | A |
| 24 | Sacristy: "Carried into the next descent" over the cloth's stitched border | B- | | A |
| 25 | Prepare: course picked = red square; writ note = white box; portraits' empty place | B- | flat boxes | B |
| 26 | Smithy hand lettering on lit brick | B- | contrast | A |
| 27 | "Back" over the crumbs on the sheet | B | crossing | B |
| 28 | Album, map, shrine, cache, title, church | A- / B+ | small things only | - |
| 29 | Card frames, cost coin, text fit | B+ | keep | - |

## After (uiA, 2026-12-23 evening; own grades, not yet reviewed blind). Sheets: sheets/ui_buttons, ui_cards, ui_fight, ui_panels .jpg
| Rows | Now | Left |
|---|---|---|
| 1 plates, tags, slates | B+ | shop_panel.gd and ui/shop now belong to `tables` |
| 2, 5 paper and picked slip | A- | - |
| 3, 4 veil, chronicle | B+ | - |
| 6 ribbons | B+ | the two kit ribbons over each other keep their tails close to the vigour disc |
| 7, 8, 10 plate numbers, Block, empty places | B+ | - |
| 9 "queued" badge | - | never shown in play: hands drop a queued card. Left alone |
| 11 to 15 | B+ to A- | - |
| 23, 24, 26 infirmary, sacristy, smithy words | B+ | to be rebuilt by `tables` |
| 16 to 22, 25, 27 | - | uiB |
