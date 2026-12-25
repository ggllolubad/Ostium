# Interface audit B (uiB, 2026-12-23): run screens and the pictures on them. Worst first. Seen at 1920x1200, opengl3
Grade by GRADING.md (what would a redraw change). Shots: /home/claude/team/shots/uiB/before

| # | Element | Grade | Fault |
|---|---|---|---|
| 1 | Wear on the hero's oval (ui_cameo shader): victory, spoils, camp, end | D (finish) | black salt-and-pepper pixels sprayed over the face and the cream ground |
| 2 | Any refresh of a writ (buy, treat, socket, equip, strike tabs, threshold picks) | C | the whole page drops out and settles in again, title rewritten, bars poured from empty: every purchase blinks |
| 3 | Prepare: a picked shape, ruler, deck, course | C | one-frame cut; the world's painting is buried under a flat grey-brown wash |
| 4 | Dims behind the crypt offer, abandon | C | a white fog over the church and the chart, not a dark room |
| 5 | Toasts | C | red on the dark ground under the sheet; lost at once wherever the screen is drawn again after them (merchant, camp, forge, scout) |
| 6 | Hidden cache, open | C | the result's text crosses the open lid |
| 7 | Seals (ui/seal*.png) | C | flat red octagon, no wax, no light |
| 8 | Talent choice | C | three bare lines on an empty sheet; the talents' icons unused |
| 9 | Threshold | C+ | boxes on boxes, name and line pressed to the top edge, white bare rectangle, unlike the prepare screen's list |
| 10 | Bars' numbers | B- | centred on the whole ampoule: they run off the glass into its neck |
| 11 | Oval frame (ui/portrait.png) | B- | cut flat by the picture's edge top, bottom and sides; plain band |
| 12 | Merchant | B- | purse on top of "For Clemence"; no icons under Services; headings against the panel's edge |
| 13 | Roster | B- | the supplies' line runs into the title's ribbon; "Pack:" with nothing; lone "x2" on a line; "armor" |
| 14 | Strike a Card | B- | hero tabs are ribbons pulled tall, names wider than their face; copy marks are flat red boxes over the neighbour |
| 15 | Shrine's four ribbons | B- | four widths, neighbours touch |
| 16 | A Calling | B- | the three panels off centre and near the rule; 14 px text; unreadable cards with no magnifier |
| 17 | Sheet (map/sheet.png) | B | two wax drops read as pebbles under every Back; a cut-off ring; corner knots drawn in straight facets |
| 18 | Field camp picture | B | puffy red bedroll, everything lit but the camp, striped night sky |
| 19 | Crypt offer picture | B+ | hand and sleeve soft; rest holds |
| 20 | Unlock | B | "0 of 30" pale gold on parchment; end lines in pale gold |
| 21 | Victory | B | experience wears the Ostia coin |
| 22 | Event, resolve | B+ | choices hang at a fixed height under a short text; "+ [icon] 5" splits the number |
| 23 | Map | A- | marks jump to size on hover with no easing |
| 24 | Forge | B+ | names break in two; text off the panel's middle |
| 25 | Relic, gear, rune, legendary, card spoils, make room | A- | nothing but the above |
| - | vignettes/shrine.png, portraits/*_full.png, btn/slot/tab*.png | - | nothing loads them (notes/unused_art.md) |

## After (14:45; seen again at 1920x1200, 1280x800, 1440x1080, 2560x1080)
1 A- · 2 A- (tests/refresh_shot.gd measures it: no frame carries more than a quarter of a change, unchanged parts stay put) · 3 A- · 4 A- · 5 A- · 6 A- · 7 A- · 8 A- · 9 A- · 10 A- · 11 A- · 12 A- · 13 B+ (empty gear slots are bare words) · 14 A- · 15 A- · 16 B+ (much text over small cards) · 17 A- · 18 A- · 19 B+ (keyline added, picture not redrawn) · 20 A- · 21 A- · 22 A- · 23 A- · 24 B+ (one rune button a slot) · 25 A-
Album pieces: tokens B to A-, ring B- to A-, tab emblems C to A-, leaf corners B to B+, note and slip B to B+ (new wax only).

## Second round (16:45)
Roster gear A- · A Calling A- · forge A- · crypt offer A- · album note and slip A-. Twelve screens looked at 1:1 at 3840x2160: nothing soft, no line lost. All 14 redraws on Vulkan: largest step .37, most .25.
Co-op: coop_test 0 failures on the published branch; a guest's writ and event pass over (.35, .23) and leave no old picture. Sheets uiB_5, uiB_6.

## Third round, after the blind review (20:00). Own grades, not reviewed again. Sheet uiB_7_review.jpg
A-: threshold, event result, paths sheet, conjunctions, roster, field camp, the camp, settings, unsealed card, upgrade / Make Room, abandon.
B+: fight record (second leaf still empty in round one), forge, church sheet, homecoming, writ (left column long), cache, shrine, dialogs, strike a card, event.
"0 of 30" came from the test's save (a real descent passes the deed's words); the tour now does the same. Dark letters on the blue plate were the tour's too: the shops letter it cream.
Left with others: fight hand, tag numbers, warnings, small words (uiA); map (maps). Not touched: album candle, title signs.
