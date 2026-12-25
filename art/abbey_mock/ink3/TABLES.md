# A keeper's own table: how one is made (2026-12-24)
Done: Smithy, Cellarium, Almonry, Guesthouse, Chapter House. To do: Infirmarium, Sacristy, Scriptorium. This page is enough to build one without having seen the others being built; for the picture, open the three in the game first.

**What it is.** Click the keeper: the camera goes in, over and down onto their table in one second (any press ends it), and the trade is done with the things that lie there. The old panel stays behind `-- --old-panels` and `"shop_tables": false`.

## What Cole has ruled
- What matters most lies in the middle and lower middle; the further out, the less it matters. Never leave the lower middle bare.
- You click the thing itself. Its tag holds only name and price; names are always there, small but readable at 1280 x 800.
- Things are things, never icons on a cloth: modelled, with a shadow that touches them; no two of a row alike. Bread must be bread. Cards must be physical cards (`scripts/card_lie.gd`, `shaders/card_lie.gdshader`). The Chapter House book: boards larger than the leaves, leaves that curve out of the gutter, a spine with raised bands, honest proportions.
- The keeper is hands and sleeves at the far edge, and what is seen of them is seen from above. Every keeper has a purse or till of their own; what you pay is seen to land and to stay in it.
- A warm pool of light, dark corners. Little blur in the move, no visible change of pictures.

## The files of one shop
| File | What it says |
|---|---|
| `assets/art/hub/tables/<shop>/table.json` | the layout, both cameras, the light, the places things lie in. The drawing scripts and the game read the same file |
| `art/abbey_mock/ink3/table_<shop>.py` | what stands there: `build`, the keeper, `THINGS` (what the game lifts or swaps: tags, dish, till). Its commands are in `table_shop.py` |
| `art/abbey_mock/ink3/table_<shop>_keeper.webp/.json` | the live figure as the game lights it in this room, for the pictures of the way in |
| `data/stage/table_<shop>.json` | the light where the keeper stands, measured |
| `scripts/table_<shop>.gd` | `goods` (what lies where, from the save), `goods_now` (tips, prices, what a press does), `_write` (every word). One line in `TableSet.SHOPS` |
Shared: `table_shop.py` (commands, light, tag, candle), `table_folk.py` (hands, forearms, sleeves, mitts, scars, straps, shoes, feet), `table_kit.py` (cloth, vellum, wafers, heaps), `tools/art/items3d` (all gear, relics, flasks, supplies; its README).

## Steps
1. **List every function of the old panel** (`ShopPanel._build_<shop>`): each button, tooltip, limit, empty state. All of it must be there at the end.
2. **Look at the room's own figure** (`assets/art/rigs_li/ky_*_room/full.webp`): take skin, sleeves, cuffs, colours, what hangs at the belt from it. The table's lamp is orange: habits must be modelled darker and greyer than they should look.
3. **Camera:** `table_shop.solve(top, z_near, z_far, 948, 118, 612, cx)`. The board should be about 1.7 m deep: at 1.3 m the camera ends up straight overhead. In a low room give `FL=1380`, or it stands above the ceiling (a black picture). `mid` comes from `middle(room, camera)`.
4. **Scene:** `room_scene` builds the room; `drop` takes away what stands where the board goes, and what hangs in the camera's way. Set `KEEPER p` so that the figure stands behind the middle of the board.
5. **Draft:** `/home/claude/team/r python3 table_<shop>.py look 1.0 out.jpg 1` (about a minute). `DEMO=1` lays goods out. Look at 0.0, 0.64 and 0.72 too: room, just before and just after the figure gives way to the hands (`SWAP`).
6. **Keeper's picture:** `keeper <dir>`, then `tests/keeper_still.gd` with `<dir> table_<shop> <dir>/her`, saved as `table_<shop>_keeper.webp/.json`.
7. **Ship the scripts, then draw on GitHub:** `still`, `room`, `things`, `items`, `flow`, `move 1 8`, `move 9 16`, `move 17 24`, each its own `cmd` line. Bring them home with `fetch.py`, ship again with their `.import` files (copy the options of the smithy's: lossy .92, the move .85 without mipmaps, the flow lossless).
8. **Game side and tests:** `_do_<shop>` in `tests/table_shops_test.gd` presses everything. Look with `SHOP=<shop>` and `tests/table_look.gd` (its `ACTS` says what to press) through `film.sh stills`: 1920x1200 and 1280x800.
9. Then a grading by someone who did not draw it.

## What went wrong, so that it does not again
- **Light:** a lamp behind the things leaves every near side black; bread looked burnt. Each table needs a weak warm fill from our side (the last lamp of the Cellarium). `vig` above .80 hides the dish of ostia in the corner. `light.amb` must be there or `items` stops.
- **Wood:** `worn` above .12 or `shine` above .03 on the board makes a bright patch that takes the eye from the goods.
- **Iron** with a grain reads as bark. Give the mesh one smooth `T`, or use the `iron` of items3d.
- **Hands:** anything from the side view looks wrong from above. `fk.hand` has `curl`, `spread`, `bony`, `fat`, `hook` (thumb over the edge), `grime`, `burn`. What is held must pass between thumb and first finger, not through the back of the hand.
- **Feet** seen from above are foreshortened wedges, never boxes: `fk.shoe`.
- **The body** between the hands is seen from the chest down to the knee: an empty apron reads as an open box. Put cord ends, pocket and keys at heights of .5 to .8 m.
- **Tags:** the cord ends at a nail (`tag`), or round the thing. A cord that ends in the air is seen at once.
- **Shadow ground** under items and `things`: plain stuff, no wood grain.
- **The way in:** hands come down while the camera moves, so set `S.moves` round what comes down, or they ghost. What `build` draws in the pictures of the way must be the commonest state (a belt of two loops), or it jumps at the end.
- **Places:** `tilt` is negative to turn a face toward us. `k` sizes by id: coats about 1.0, weapons .9, trinkets .75. `patch` and `drape` for small or hanging grounds.
- **Words:** `_named` gives two lines and an ink edge; a price goes straight under the last line (`_lines`). No tooltip on "Step back": it covered its own words.
- **Tests that say PASS while main.gd did not compile:** read the log for SCRIPT ERROR. `flow_test`, `feel_test` and `ui_tour` also walk through the shops and look for words of the old panels.
- One table holds about 300 MB of video memory while the player is in the room (an estimate).

## The five to come (plan, not ruled)
Infirmarium: Wenna's table; the Wound Man stays a sheet of paper on it, instruments and draughts with tags. Sacristy: the vestment chest's top with the relic case open. Guesthouse: a small board with the guest book, keys on hooks for beds, letters for the strangers. Scriptorium: a real sloping desk, today's pages in an open book. Chapter House: the ledger table that stands there, three books in a stack, a chosen deck dealt out as real cards. The three with books gain least: small text needs a page seen almost straight on.

## Learned at the Guesthouse and the Chapter House (2026-12-24)
- **Books:** `table_book.py` (`Open`, `closed`). A small deep board (1.46 m wide, .87 deep, 1080 stage px a metre) brings the eye nearer and steeper: 15 px writing on the page can be read. The game writes the words; the picture has only the ruling.
- **A thing on a thing** (tag on letter, seal on page): turn `things.y_sort_enabled` off, and move its shadow up with `TableGuesthouse._settle_shades`.
- **Cards on a table** (`table_chapter.gd`, `Near`): `CardLie` is made for cards of .33 m. Give it metres multiplied, or bends and shadow swallow a small card.
- **Keep a ring empty or with a cross in it**: a number and a wafer in a ring made an eye.
- **Figures drawn flat in the room** (the four at supper) are left out over the table and must hide the keeper (`front_of` in table_guesthouse.py).
- `table_imports.py <shop>` writes the .import files. A room with a strong moon needs it let down on the way in (`mood` in table_chapter.py).

## The keeper in the ROOM view (2026-12-24, after Cole: "no neck / floating head", "objects floating on table", "hands not resting on anything")
Four questions for every room picture before anybody else sees it: does the head stand on a neck; what carries each hand, seat and foot, and is there a shadow; does every thing stand on something; is what is nearer in front.
- **Space first.** Ask the room where the table's edge and the goods are in the figure's own canvas (`stage` of a point, minus the figure's box): then draw arms to that. A figure drawn for another place (`ky_*_room`) never fits a table by itself: Fenn and Wenna have their own (`fenn_table`, `wenna_table` in keepers_yard.js; `base.LIVE[NAME]` in the table's script).
- **Depth:** `KEEPER over=[bones on the board], over_z=<how far from us they lie>`: things nearer than that cover the arms. `behindTable(f, y, bones)` (worlds/kit_keep3.js) leaves out what is below the board's edge.
- **The way in:** `KEEPER.update(room=T.room, edge=(x, TOP, Z1))` holds the drawn figure to the table's far edge; without it the hands hang behind the table half way. Then redraw `flow` and `move`.
- **Hands on a board:** `plantHand` when an arm leans on it (fingers TOWARD us; turned sideways at eye level it is a shin and a foot), `pressHand` for a hand that lies flat. `nape` for necks. In live_keeper.gd bones on a board do not move: a rig whose key ends in `_table`.
- **Contact:** `table_shop.touch` (room) and `palms` (over the table) darken the board by themselves where something meets it; goods get theirs from `shaders/table_contact.gdshader`. One side only, away from the lamp: dark all round lifts a thing off the board.
- **Low eye:** seen from the door things cover their own price slips. `door: [size, px back]` at a place in table.json sets them clear and lets them grow to true size on the way in.
- **Pictures for the eye:** `tests/keeper_rooms.gd <out> <WxH> <shop>...` (no hint ring, 186 ostia).

