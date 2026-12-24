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

## State
- In the game but SWITCHED OFF: `READY := false` in `scripts/merchant_table.gd`. Players get the old writ. To see it: `"merchant_table": true` in settings.json. To release it: READY := true.
- Works: buying everything, prices, sold marks, cannot afford, camp's market, keyboard, arrival camera with him, light and door dress of 15 worlds, reduced motion. `tests/merchant_table_test.gd`: 129 ok (last run 23:28). margin_test, stops_test, offer_ui_test, flow_test, shape_test passed earlier this evening, with an earlier state of the table.
- The table alone was checked at 16:9, 21:9, 4:3, 16:10, 3840x2160 and in Vulkan BEFORE he was added. The new shaders (energy, man) have only been seen in opengl3.
- SOURCE IS AHEAD OF THE PICTURES: after the last render these went into `tools/art/merchant` and compile, but were never drawn: the ledge on his shoulders (a jump in `hangD`), lower hump, door 8 cm higher (its gap is hidden now), hands drawn back off the wares.

## Files
- `scripts/merchant_table.gd` (scene, camera `_stand_at`, wares), `scripts/merchant_man.gd` (him), hooks in `run_ui.gd` (`stall`), `ui_feel.gd` (`till`, `ghost_of`), `key_walk.gd` (`keys_reach`).
- `data/merchant_table.json`: layout, cameras, colours of each world (`energy`: light, dark).
- `shaders/merchant_energy.gdshaderinc` (the light of each world, `kind` 0..14), `merchant_man`, `merchant_lit` (table and wares, spill of his light), `merchant_shade`.
- `tools/art/merchant/`: `man.h` (him), `dress.h` (what each world leaves on the door's frame), `mix.h` (cloth, trinkets, hood), `man.py` (draws). `art/abbey_mock/ink3/table_merchant.py` (table, cloth, purse, box, slips). Pictures: `assets/art/merchant/`.

## Next steps
1. Draw him again (about 5 minutes on GitHub; ship sources first, fetch with `art/process/render/fetch.py --wait mfin`). Lines for `art/process/render/queue.txt`:
   `cmd mfin_fig python3 tools/art/merchant/man.py final fig` / `... final table` / `... final dress` (dress must follow every change of door or hood).
   Table: `cmd x python3 art/abbey_mock/ink3/table_merchant.py still` (or `arrive`, `things`, `things room`, `things mid`). Wares: see the head of `tools/art/items3d/shoot.py`, places `room_*`, `mid_*`.
   `still` has NOT been drawn since the border's last change (dots out of the diamonds, tally moved): draw it with `arrive`, so both show the same cloth.
2. Import, then look: `godot --path . --rendering-driver opengl3 --script res://tests/merchant_table_shot.gd -- <out> drowned:first:4 drowned:way:4 drowned:full:4 sky:first:4` (states: first, way, full, hover, ware, sold, poor, camp).
3. Mend the faults below; sheet merchant5 with all 15 worlds small; Cole's yes and the review; then READY := true, all suites, both renderers, all window shapes, a short film, a `Patch-Note:`.
4. Motion still missing: finger taps, keys that sway, the small hand that puts something back, his hand taking your coins. There now: breath and the moving light.

## Open faults
- The far picture of the room ends in a hard edge while the camera goes down (u 0.2 to 0.5); it needs a floor under it.
- Over the table little of his inside is seen, and "He trades in ..." is written across it. Man over the table is drawn at 54 degrees, the table at 62: on purpose, so his opening stays in sight.
- Purse covers two card prices and its own sum is under the coins (`purse_nudge` was dropped; `near` lies over `words`): move it down and right in the json and draw `things` again, all three cameras.
- Labels are a little yellow in the middle of the lamp's pool; white wares burn out (skull, shell): `spill` and `warm` in merchant_lit.
- Left cuff over the table looks torn off; a stray scrap of cloth lies by the right one. A black slit at the lower left of the hood's rim.
- Frost and scale on the lintel are too bright (dress light pass).
- Hangman's Knot is a noose lying for sale: an item of the library, not of this scene. Worth asking Cole about.
- feel_test: its last part (the Abbey's cellar, not the merchant) failed in the test copy because the cellar has a table now.

## Traps
- `MerchantMan.WORLDS`, `man.py WORLDS`, `dress.h` cases and `kind` in the shader share one order.
- `things.json` has `sum_0` for the purse's slip; `purse_0..8` are the heaps. In an inner class of MerchantTable `DIR` means TableSet's own.
- New class_name scripts need an import before a headless test, else it hangs. coop_test was not run (two Godots at once; it does not touch the merchant).
