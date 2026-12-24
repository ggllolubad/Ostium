# Shop tables: handover (2026-12-24)
Click a keeper in the Abbey: the camera goes over their own table in a second and you trade with the things that lie there. Done: Smithy, Cellarium, Almonry. To build: five.
Read next: `art/abbey_mock/ink3/TABLES.md` (the full how-to), `docs/DEVELOPMENT.md` "A keeper's own table". Pictures: `art/process/handover/pics/table_<shop>_room.jpg`, `_table.jpg`.
Everything is on `sharp-4k`, nothing on `living-ink`.

## Cole's decisions, in his words
- "integrated into the environment ... physicalized and like ingrained within the world ... a little camera pan that pans over to on top of a table where you conduct the sale".
- "I want it to look like that item is physically sitting on the table, like a fully rendered item ... Not like an icon that you are buying, but like the item itself."
- "the cards still look like images ... They don't look like a physical card sitting there." (Made: `scripts/card_lie.gd`, `shaders/card_lie.gdshader`.)
- "that book in the chapter house doesn't look great ... the proportions are kind of odd on it, and the pages and binding don't feel like they mesh very well together."
- Bread "read as just kind of spheres or ovals right now and not like actual bread."
- "Less motion blur ... it feels very blurry to move in."
- "make sure that the shopkeepers visibly have their own purse that ostium and money is going into".
- "Lighting, we want to make sure we get right really well."
- "think about where people's eyes are going to go ... make sure that the most important thing that you are showing in that screen is in the center of it."
- Chosen from questions: the move about one second; seated, then lean in; keeper as hands and sleeves at the edge; warm pool, dark corners; click the things themselves; names always there, small; Smithy first.
- On the Smithy: "looking almost ready just fix her shoes theyr reading as rectangles rn and then your fixes too." Done: boots, both hands, larger names. He has not yet seen the Cellarium and Almonry, nor the Smithy after its reviews.

## How a table is built (T = `python3 art/abbey_mock/ink3/table_<shop>.py`)
1. List every function of `ShopPanel._build_<shop>` (scripts/shop_panel.gd); all must remain.
2. Take skin, sleeves and belt from the room figure (`assets/art/rigs_li/ky_*_room/full.webp`).
3. `assets/art/hub/tables/<shop>/table.json`: camera from `table_shop.solve(top, z_near, z_far, 948, 118, 612, cx)`, `mid` from `table_shop.middle`, light, places. Copy the Almonry's and change it.
4. `table_<shop>.py`: `build`, the keeper, `THINGS`. Draft: `T look 1.0 out.jpg 1`; `DEMO=1` lays goods out; look at 0.0, 0.64, 0.72 too.
5. `T keeper <dir>`, then `tests/keeper_still.gd <dir> table_<shop> <dir>/her`, saved as `table_<shop>_keeper.webp/.json` beside the script.
6. Ship the scripts, then on GitHub (lines in `art/process/render/queue.txt`, pushed): `cmd <name> T still`, `room`, `things`, `items`, `flow`, `move 1 8`, `move 9 16`, `move 17 24`. Home with `python3 art/process/render/fetch.py <name part>`; give them `.import` files like the Smithy's; ship.
7. `scripts/table_<shop>.gd` (`goods`, `goods_now`, `_write`) and its line in `TableSet.SHOPS`.
8. `_do_<shop>` in `tests/table_shops_test.gd`, `ACTS` in `tests/table_look.gd`. Stills: `cmd <name> env SHOP=<shop> bash art/process/render/film.sh stills tests/table_look.gd <name> 1920x1200 1280x800`. Gate: `look gate <name>`. Co-op: `cmd <name> bash art/process/render/coop.sh <name>`.
9. A grading by someone who did not draw it; B+ or better.
About two to three hours each; the ones with books longer.

## What the reviewers found (all mended unless listed under open faults)
- Keepers did not match their room figure. Lower middle empty. Tag cords tied to nothing. Three different candle flames.
- Smithy: names cut to one line, corner crowded, anvil too white, mail on the anvil like a plucked bird, stones seen edge-on.
- Cellarium: loaves one burnt mass, pry-bars like twigs, bright bare wood, body like an empty box. Almonry: quill through the hand, orange habit.

## State
| Shop | Independent grade before the last mends | Mine now |
|---|---|---|
| Smithy | B+ | A- |
| Cellarium | B | B+ |
| Almonry | B | B+ |
No second independent grading has been done since the mends.

## Infirmarium: half built by shops1, taken over by `shops4` (2026-12-24, 11:20)
Drawn and written, **nothing of it has run in the game yet** and no finals are drawn. Do not start over; go on from here:
- `table_infirmarium_lay.py` writes table.json (all places). `table_infirmarium.py`: board, patient's sheet, three remedies, slips on pegs, instruments, daybook, mortar as till, Wenna's bare arms. `table_bones.py`: the Wound Man as solids pressed flat, so the room's pen draws him; `regions()` gives what the game washes red (in table.json as `hurt`). `tools/art/items3d/ward.py`: the patients' slips (`ward_*`, `ward_on_*`).
- `table_infirmarium_keeper.webp/.json` and `data/stage/table_infirmarium.json` are made. Her own little bench is left out by `HIDE` (room.json `live.hide`).
- `scripts/table_infirmarium.gd`: every function of the old panel (patients by need, pages, stress, hurts with Treat on the slip or on the body, ease, dread, mend, daybook). Not compiled, not tested. Still to do: its line in `TableSet.SHOPS` (only together with the pictures), `_do_infirmarium` in the test, `ACTS` and a seed with hurt heroes in `table_look.gd`.
- Seen in the last drafts, to mend first: the pan of coals lies over its tag (remedies about 15 px higher); the bandage round the splints is thin strips on edge and must lie flat; the black in the Dread's phial does not show; a strap's end lies across the rolled bandages; the bone roll's end is a loose oval; ink on the splints in the room picture is too heavy.
- Good and to be kept: the Wound Man, the layout, the hands, the room picture's light.

## The five still to build
| Shop | Table | What it sells or does |
|---|---|---|
| Infirmarium (Wenna): see above | her treatment table, made real; the Wound Man as a sheet of paper on it, instruments and draughts with tags | ease stress, lift dread, mend injuries, by patient |
| Sacristy (Ide) | top of the vestment chest, relic case open on it, altar cloth for what is carried | identify, buy, carry relics; the 15 Teeth |
| Guesthouse (Hosteller) | small board: open guest book, keys on hooks for beds, three letters for the strangers | recruits, beds, hero sheet, leave behind |
| Scriptorium (Lucan) | a real sloping desk, today's pages in the open book | the Codex, the Album, a study for 40 |
| Chapter House (Aldric) | his ledger table: three books in a stack, a chosen deck dealt out as real cards | works, vows, callings, decks |
Books gain least: small text needs a page seen almost straight on. Relics and flasks are all modelled (`tools/art/items3d`).

## Traps
- The room's own `keeper_shadow` lies where the keeper used to stand: a black patch on the table in the room picture. `NO_SHADOW = True` in the table's script.
- A figure with furniture of its own (Ide's case, Wenna's bench): `HIDE = [layer names]`.
- Coins seen from the door are a heap of ink: put dish and till in with `ts.coins(S, f, over)`.
- A lamp behind the goods leaves their near sides black: add a weak warm fill from our side. `worn` over .12 or `shine` over .03 on the board steals the eye.
- A test can print PASS although main.gd did not compile: read the log for SCRIPT ERROR.
- `ship` and the queue live outside the repository (`/home/claude/team`) and are gone with the machine; push by hand and follow CLAUDE.md for `Patch-Note:`.
- When a maker in items3d changes, look at every sheet: a stray part once made a shadow picture seven times too tall and full of specks.
- What the move's pictures show must be the commonest state (belt of two loops), or it jumps at the end.

## Open faults
- Coats and jacks look a little front-on on the Almonry's cloth; the jack's collar stands up.
- Chalk crosses by the candles bought today sit a little above their candle.
- Some 300 MB of video memory while in a room (an estimate). Not tried on a real graphics card, Windows or a Mac.
- `tests/feel_film.gd` still looks for words of the old Almonry panel (a filming script, not a test).
- **Co-op test fails since tonight, not at a table:** `coop_test` (23:35, host 7, guest 5 fails) stops at "the fight is won together": no victory after 8 rounds. It passed at 19:35 with the Smithy in. Fight and end-of-fight code changed in between (main.gd, combat, spoils_view); which change did it is not traced. The gate does not run this test: run `coop.sh`.
- The release gate itself passed at 23:30 with all three tables.
