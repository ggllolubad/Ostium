# The wandering merchant and his table: handover, 2026-12-23 23:30

Pictures: `pics/merchant5_first.jpg` (as you come upon him), `pics/merchant5_table.jpg` (over the table), `pics/merchant5_worlds_and_way.jpg` (Baths, White Silence, Torn Sky; the camera's way), `pics/merchant4_what_he_chose_from.jpg`. All real pictures from the game, in the state described below.

## Decided by Cole (all his words: `art/process/refs/merchant/NOTES.md`; his 1, 2, 3, 4 are M, N, O, P of merchant4)
- One and the same man in every world. "a mysterious, shrouded man that is very dark and almost amorphous", lives in the door worlds, sells what he finds there. Not towering.
- "the idea of 4 is the coolest ... almost energy ... that changes color based on what world is in". "Keep the glow of 4 ... the strongest part of it." "I like that the door changes depending on what world he's in."
- Inside: "the ribs and the spine with the things stacked on the spine ... keys can be hanging off of the spine and the ribs, and then some things are stacked on the ribs", in 4's body.
- "the long, skinny hands of 1, but then the ink of 3". Cloth "a mix between 1 and 4's". The straps "don't really link up to anything ... we should fix".
- Table: "the cloth does not visually match what it looks like when you're looking at the merchant himself ... could use some more detail, and then also organization of items".
- Earlier: built like the Abbey shops: first a view of him, then about one second of camera down until only hands stay; "just some light finger taps or other fidgeting"; cards must look like real cards lying there; most important in the middle; names always shown, small; click the things themselves.
- Not asked yet: his yes to merchant5, and the independent review (the coordinator wants A- for him, B+ for the table) BEFORE it is switched on.

- **On merchant5 (00:11):** "one note i want to make on the merchant is his wrists kind of taper into nothing when they should be visibly connected to some kind of arms coming out from his stomach/ inner area." So: forearms that can be followed from the hands back
  into the opening among the ribs, in the first view, on the camera's way and over the table. The Hangman's Knot "is fine".

## State (2026-12-24, 10:35)
- In the game but SWITCHED OFF: `READY := false` in `scripts/merchant_table.gd`. Players get the old writ. To see it: `"merchant_table": true` in settings.json. To release it: READY := true.
- NEW today: his ARMS (man.h `armD`, `onArm`, `J1_`, `J2_`): one skin with the hands; off the backbone between two ribs as raw muscle held by sinews, first joint, sewn seam, upper arm with a rag of sleeve, elbow, forearm, hand. The same bones in both pictures. The old cuffs are gone. Ribs and light stand further forward in him.
- The table is 9 cm shorter at his side and he sits 10 cm further back (shroud.h ZF, ZB), so that over the table you see the ribs, the light and both elbows. Over the table he is drawn at 50 degrees (`TILT`) and moved up by `TLIFT` so that his hands lie where the table's camera has them.
- Mended: hard edge under the room on the camera's way (`_floor_on`), prices free of cards and purse, whites and labels under the lamp (merchant_lit: a shoulder), "He trades in" now under the name at the lower left, black slit of the hood, lintel's dress less bright, straps end round his side.
- Motion: fingers tap (merchant_man.gd `_tap`, shader `tapped`, places of the fingers in fig.json / table.json), keys on the ribs sway (blue of fig_f / table_f).
- `tests/merchant_table_test.gd`: all ok, 10:20.

## Files
- `scripts/merchant_table.gd` (scene, camera `_stand_at`, wares), `scripts/merchant_man.gd` (him), hooks in `run_ui.gd` (`stall`), `ui_feel.gd` (`till`, `ghost_of`), `key_walk.gd` (`keys_reach`).
- `data/merchant_table.json`: layout, cameras, colours of each world (`energy`: light, dark).
- `shaders/merchant_energy.gdshaderinc` (the light of each world, `kind` 0..14), `merchant_man`, `merchant_lit` (table and wares, spill of his light), `merchant_shade`.
- `tools/art/merchant/`: `man.h` (him), `dress.h` (what each world leaves on the door's frame), `mix.h` (cloth, trinkets, hood), `man.py` (draws). `art/abbey_mock/ink3/table_merchant.py` (table, cloth, purse, box, slips). Pictures: `assets/art/merchant/`.

## Next steps
1. The reviewer's word (team/review/merchant.md), Cole's yes; then READY := true and a `Patch-Note:`.
2. How to draw him: ship tools/art/merchant, then `render 'cmd mfin_fig python3 tools/art/merchant/man.py final fig' 'cmd mfin_table ... final table' 'cmd mfin_dress ... final dress'`. Quick draft: `BARE=1 man.py <view> <scale> x0 y0 x1 y1 <out>` (without his coats).
   Look: `look tests/merchant_table_shot.gd <out> drowned:first:4 drowned:way:4 drowned:full:4` (states: first, way, full, hover, ware, sold, poor, camp).
3. Not made: the small hand that puts something back, his hand taking your coins.

## Open faults
- The Hangman's Knot is fine (Cole).
- The real shop can offer the same gear twice (Run.merchant_stock draws three times without looking): the shot script avoids it, the game does not.

## Traps
- Every id in `FRONT` lies before the table; if the arm's id is not pushed right after onArm, his hands vanish under the cloth.
- `MerchantMan.WORLDS`, `man.py WORLDS`, `dress.h` cases and `kind` in the shader share one order.
- `things.json` has `sum_0` for the purse's slip; `purse_0..8` are the heaps. In an inner class of MerchantTable `DIR` means TableSet's own.
- New class_name scripts need an import before a headless test, else it hangs. coop_test was not run (two Godots at once; it does not touch the merchant).
