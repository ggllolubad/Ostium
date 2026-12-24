# Interaction feedback (feel, 2026-12-23): scripts/ui_feel.gd

Rank: S small (many a minute: a touch only) · M medium (a purchase, a reward: 0.25 to 0.6 s) · L large (rare, up to 1.2 s, any click ends it).
"Now" was read from the code before the change: squash and soak on every button (UiFlair), one press sound, titles written in, ink wipes.

| Act | Now (before) | Should have | Rank |
|---|---|---|---|
| Any button | squash, soak, ui.press | nothing more | S |
| Merchant: buy a card, gear, relic, rune, flask | coins heard, the page redrawn, the thing gone, gold cut to the new sum | coins go from the purse to the price; the thing goes into the pack (a satchel looks over the screen's foot); gold rolls down | M |
| Merchant: bread, candles, tools | the same | the same, one coin when repeated fast | M then S |
| Not enough gold | a toast (lost when the page redraws), rattle | the price shakes dully, red, 0.2 s; purse rattle | S |
| Strike a card (paid or free) | the card is gone | the struck card burns away where it lay | M |
| Upgrade a card | page changes | the upgraded face takes the wax seal, slides to the deck | M |
| Take a reward card | page changes, no sound of its own | card slides to the hero's portrait (the deck), reward.card | M |
| Take a relic, gear, a rune | page changes | the thing goes into the pack, relic.gain | M |
| Take nothing, pass, back | press | nothing | S |
| Give gear, equip from the pack | toast | the thing is buckled on where it was pressed: short stamp, buckle sound | S |
| Talent, calling | page changes | seal pressed on the choice; levelup sound | M |
| Set a rune (road forge) | toast | the rune is struck into its socket: stamp and four sparks | M |
| Camp: heal, respite, treat | toast, bars poured again from empty | coins; health and stress figures roll and tint; bars flow from where they stood | M |
| Field camp: rest, talk | goes to the map in silence | camp.rest (the log on the fire), nothing drawn | S |
| Event option | page rewritten | a blot of ink soaks in where the choice was marked | S |
| Event gains, shrine, cache | whole scenes of their own | nothing: already the best in the game | - |
| Map: choose a room | quill sound, road inked in, ring drawn | nothing more | - |
| Gold, Ostia, food, light... changed anywhere | cut | roll to the new value, brief tint (green up, red down), one shared function | S |
| Church: choose a door | ring warms (uiB) | nothing more | - |
| Church: a sealed door | toast | the bolt does not give: one dull knock | S |
| Prepare: shape, ruler, course, deck | redrawn (uiB makes it pass over) | nothing more: uiB's pass-over is the feedback | - |
| Start the descent | door.open, ink wipe | the order's seal is pressed on the writ, then the door | M |
| Abbey shop: buy | wafers fly, count runs, figure bounced 18% | wafers kept, fewer, they land; count by the shared function, no bounce | M |
| - Smithy | hammer sound | + sparks where the piece lies on the anvil | M |
| - Chapter: sign a work, a deck; swear a vow | pen and stamp sound; a vow silent | + the seal pressed where it was signed | M |
| - Guesthouse: recruit | the same | + the seal pressed in the book | M |
| - Infirmary | bandage sound | + stress figure rolls, bar flows down | M |
| - Cellar | coins | + chalk dust off the board; one wafer when repeated | S |
| - Almonry, relic case | coins | wafers only (a seal here would land on the next thing for sale, the list closes up) | M |
| Carry a relic, take a hero into the company | silent redraw | set down with a little dust, buckle | S |
| Sell | wafers to the dish | kept | M |
| Locked or unaffordable thing clicked | nothing at all | it holds: a 3 px dull shake, the price red, one low knock | S |
| Ostia brought home | number cut | on the first look at the dish: wafers drop in, the count rolls up, reward.ostia | M |
| A new card (after a descent) | card dealt | it lies under the order's seal; the wax cracks in two and falls, low candlelight | L |
| - the next cards | dealt (Cole's calm motion, 12-21) | seal cracks at once, half as long | M |
| A door unsealed (end of a descent) | a line of text | the same cracking seal between title and lines, door.unlock | L |
| Tabs, page turn, album | leaf turns, sound | nothing | - |
| Settings switch, slider | latch sound | nothing | - |
| Fight: play, queue, reorder, take back, end the turn | lift, ribbon, reorder sound, wax crack, latch | nothing: already full, and scenelight owns the light | - |
| Fight: a card that cannot be played | hint line, knock | the card holds: 3 px shake | S |
| Save | silent by itself | nothing | - |

Rules in the code: one medium effect at a time (a new one hurries the last away); a repeat inside a second is smaller; nothing takes the mouse; every node lives on
UiFeel's own layer over the screens, so a redraw does not cut it; positions are read one frame after the act, off the redrawn screen; `Settings > Game > Interface
effects: Full / Subtle` (`ui_effects`), and Reduced motion means Subtle too: then numbers and tints only.
Co-op: only the player who pressed sees the gesture (coop.gd tells UiFeel whose press it was); figures roll for all.

Use from a screen: `UiFeel.count(label, "gold", value, "%d")` after making a figure; `UiFeel.price(label, amount)` on a price; then one of
`UiFeel.paid({"icon": id})`, `UiFeel.paid({"card": cid})`, `UiFeel.refused()`, `UiFeel.taken({...})`, `UiFeel.seal()`, `UiFeel.burn(cid)`, `UiFeel.honed(cid)`, `UiFeel.blot()` in the act, before the redraw.
