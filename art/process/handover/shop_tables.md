# Shop tables: handover (2026-12-24)
Click a keeper in the Abbey: the camera goes over their own table in a second and you trade with the things that lie there. Done: Smithy, Cellarium, Almonry, Sacristy.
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
9. A grading by someone who did not draw it; A- or better (GRADING.md section 0; the grades below were given when B+ passed).
About two to three hours each; the ones with books longer.

## What the reviewers found (all mended unless listed under open faults)
- Keepers did not match their room figure. Lower middle empty. Tag cords tied to nothing. Three different candle flames.
- Smithy: names cut to one line, corner crowded, anvil too white, mail on the anvil like a plucked bird, stones seen edge-on.
- Cellarium: loaves one burnt mass, pry-bars like twigs, bright bare wood, body like an empty box. Almonry: quill through the hand, orange habit.

## State
| Shop | Independent grade before the last mends | Mine now |
|---|---|---|
| Smithy | B+ | A- |
| Cellarium | **B+ (12:41)**, was B | |
| Almonry | **B+ (12:41)** | |
| Sacristy | **B+ (12:41)**, second look | |

Cole, 2026-12-24, on the Cellarium and Almonry tables: "no notes on the tables, they look amazing!" Their look and layout are the measure: do not change them.

## Sacristy: how it is made
- Places: `table_sacristy_lay.py` writes table.json (18 cells, 15 niches, five squares on the cloth: the middle one first). Teeth and veiled relics: `tools/art/items3d/sacristy.py`. Game: `scripts/table_sacristy.gd`.
- A relic in the case that is not known lies in a veil; more than 18 make a second tray (the arrows by "The relic case"). The lid shows the Teeth brought home, as the old panel did.
- Left open: from the door one square lies on the cloth, however many the company may carry (the pictures of the way in know no save); a parchment note can cover the cloth's hem (tooltips are the whole game's).

## Infirmarium: built (`shops4`): see shop_tables_4.md

## 2026-12-24, evening: the room views of Cellarium, Almonry and Infirmarium mended (rooms1)
Cole found a missing neck, floating flasks and hovering hands in pictures that had passed. What was changed and how to keep it so: TABLES.md, "The keeper in the ROOM view". The near views he liked are the same but for a shadow under the hands and Wenna's hands 14 px further in.

## The five still to build
| Shop | Table | What it sells or does |
|---|---|---|
| Infirmarium (Wenna): built, see shop_tables_4.md | her treatment table, made real; the Wound Man as a sheet of paper on it, instruments and draughts with tags | ease stress, lift dread, mend injuries, by patient |
| Guesthouse (Hosteller) | small board: open guest book, keys on hooks for beds, three letters for the strangers | recruits, beds, hero sheet, leave behind |
| Scriptorium (Lucan) | a real sloping desk, today's pages in the open book | the Codex, the Album, a study for 40 |
| Chapter House (Aldric) | his ledger table: three books in a stack, a chosen deck dealt out as real cards | works, vows, callings, decks |
Books gain least: small text needs a page seen almost straight on. Relics and flasks are all modelled (`tools/art/items3d`).

## Traps
- **The pen lays stains only on stone, wood, plaster and cloth, never on `skin`:** soot, cold or old stains on a hand do not show. `ide()` in table_sacristy.py gives that one hand the stuff `plaster` (p = -9, -9), which takes them. Hild's soot has the same fault.
- A thing that is moved to a layer of its own (the squares on the altar cloth) must take its shadow along, or it lies black under itself.
- `look` ends with PASS also when a table's script does not compile: one still in the folder instead of fifteen is the sign.
- The Cellarium's goods: how many there are of each stands twice, `WAYS` in provisions.py and in table_cellarium.gd.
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
- 2026-12-24, 13:40: release gate passed and `coop.sh` passed (host and guest 0 fails) with Smithy, Cellarium, Almonry and Sacristy as shipped. The co-op test opens no keeper's table: in the Abbey each player trades on their own save, through the same code.
- Small remarks left by the reviewer at 12:41, none needed to pass: Sacristy: "Foundry Canary Cage" takes two lines and its second touches the reliquary's roof; Last Rites Oil small on its silk. Cellarium: the bottles in the crate and those below the line look like two things. Almonry: the mace stands over the baize's left edge; two flasks stand upright among those that lie.
