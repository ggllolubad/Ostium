# Shop tables, second half: Guesthouse and Chapter House (shops2, 2026-12-24)
How a table is built: shop_tables.md and art/abbey_mock/ink3/TABLES.md. New for these two:
- `art/abbey_mock/ink3/table_book.py`: a real book (Cole's fault: "the proportions are kind of odd ... pages and binding don't feel like they mesh"). Boards larger than the leaves, leaves in gatherings that rise out of the gutter and slope at the
  fore-edge, headbands, ribbon, corner shoes; `Open(...).put(S or kit.B, o)`, `page(side, u, v)`, `closed(...)`. `python3 table_book.py out.jpg [1]` shows it from the table and from low down. Import freely.
- `table_guesthouse_lay.py`, `table_chapter_lay.py`: the layouts (they write table.json). Both boards are small (1.46 m wide, .87 deep, 1080 stage px a metre): a page is seen at 61 degrees, so small writing stays readable.
- `table_imports.py <shop>`: writes the .import files with the Almonry's options.
- `folk/traveller0..3`: the four at supper in the Guesthouse, copied out of art/party/out, which GitHub has not. They are drawn flat, so over the table they are left out.
## Guesthouse (`scripts/table_guesthouse.gd`)
Book in the middle (left the guests, right the chosen guest whole), three letters over it with their price pinned on, key-board at the left (key: bed free; slip with a name: taken; press a slip to turn to that guest),
what the guest wears on a cloth at the right, two slips under it (company in and out, send away), bowl and cash-box. More guests than eight or more letters than three: pages.
## Chapter House (`scripts/table_chapter.gd`)
Four books: Works and Vows open in the middle, Callings and Decks open to the left with their cards dealt out beside them (`CardLie`, read under the pointer). Seals of wax are things (`places.seal`, models `wax_0..2` in table_chapter.py).
`chapter_tab` keeps the old names; "vows" is new (the old charter had both).
## Traps
- `things.y_sort_enabled` is off on these two: a tag lies on a letter, a seal on a page. `_settle_shades` moves their shadows up with them.
- The Chapter House's moon is let down on the way in (`mood` in table_chapter.py), or the table is grey and misty.
## State (2026-12-24, 13:15)
Both passed the independent reviewer at **B+** (Guesthouse at once, Chapter House at the second round); its touch-ups are made in both and drawn. Not yet seen by Cole.
Tests: table_shops_test for both, flow_test, table_view_test, co-op (host and guest 0 fails); four window shapes, OpenGL and Vulkan. Not tried on a real graphics card, Windows or a Mac.
**The reviewer's cap, worth remembering:** Aldric's dark gloves first read as a dark-skinned man's bare hands with a manacle at the wrist. A glove needs seams, a cuff that goes up into the sleeve and a bit of the wearer's own skin (`glove` in table_chapter.py); never put a ring round a wrist.
Small things left open: some bare wood between the closed books and the open one in the Chapter House; two large dark knots in its planks (change `rng(88)` in `board`, then draw `still` and `move` again).
