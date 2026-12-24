# Shop tables: the Infirmarium (shops4, 2026-12-24)
How a table is built: shop_tables.md and art/abbey_mock/ink3/TABLES.md. Begun by shops1 (layout, Wound Man, slips, instruments, Wenna's arms, most of the game side), finished here.
## What lies there (`scripts/table_infirmarium.gd`)
- **Left, her patients,** the worst off first, seven to a page: what their calling carries (`hand_*` of `tools/art/items3d/hands.py`, the same thing as before their cards in a fight) and a slip with their name. What ails them is in signs
  on the slip: a measure of stress (red past half), a stitched gash for each injury, a black drop for each Dread, "Shattered" in red; the tip says it in words. A press lays their sheet out, and their thing goes over onto it.
- **Middle, the sheet** of the chosen one: the Wound Man, each hurt washed red with its name and price in the margin; press the price or the part of the body.
- **Before it, on boiled linen:** vinegar and smoke (ease), cups, lancets and the black phial (lift the Dread), splints and needle (mend the Shattered). Paid into her old mortar, upper right. Right: instruments, her daybook.
- Every function of the old panel is there; `_do_infirmarium` in tests/table_shops_test.gd presses all of it. Controllers move the pointer (scripts/pad.gd), so nothing more is needed for them.
## Files
`art/abbey_mock/ink3/table_infirmarium_lay.py` (writes table.json), `table_infirmarium.py`, `table_bones.py` (the Wound Man), `tools/art/items3d/ward.py` (slips). Places: `ward` slips, `own` things on the slab, `theirs` the same things large on the sheet.
## Traps
- The pen's stains (`S.stains`) take on wood and stone only. On cloth: thin patches of the same weave, and `S.grp` with `shoot._now[0] = S`, so that no ink line runs round them.
- `items` ends with `calm()`: the things as seen from the door are drawn in the table's lamp and would glare in the room.
- A hand and a bare forearm are two solids: `one_skin` makes them one, or a line runs round the wrist.
- The room's round window is left out: two blue slivers of it between the beams looked like eyes.
- A test in tests/table_shops_test.gd must leave the save as it found it: the shops after it count the guests. Run the whole chain (no shop named) before shipping, not only your own.
- A piece pressed under the pointer stays lifted, so words laid anew on it must be posed again (`_dress` here).
- Veins as tubes get black lines however they are grouped: they are stains in the skin, the sinews are the skin itself raised.
- `table_infirmarium.py` lets the retort and the chalice stand nearly upright (`lean` 5): from over the table one sees their shoulders; leaned back they looked like front views.
## State
Reviewer, 13:14: **B+, passes** ("the best middle of all the tables"); 14:19, after six of the seven touch-ups: B+, nothing worse. Left, small: the line across each wrist could die half way; the stress number a size larger. Gate and co-op passed; four window shapes, both renderers looked at.
Open: the hover note is the pale parchment one of every table; the reviewer wants the fight's dark note, above the thing. That is one change in table_view.gd for all shops, not made here.
