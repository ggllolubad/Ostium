# How to draw a new screen in Ostium's current art (2026-12-24)

For any chat that proposes or builds a screen: story, events, menus. Read this first, then only the note it sends you to.
Branch: `sharp-4k`. Setup in a fresh container: `bash art/process/team/setup_here.sh`. Never push to `living-ink`.

## The one rule
**Nothing on a screen is a flat shape, an icon or a crop of another picture.** Places and things are built as solids in metres, lit by the lamps that stand there, and only then inked by our own pen. Mockups are made the same way: a sketch with flat
shapes gets judged as if it were the art, so Cole cannot decide from it.

## What to use for what
| You need | Use | Read |
|---|---|---|
| A thing: tooth, chain, lock, book, cup | `tools/art/items3d/` (more than 200 things exist; a new one is a small `@model` function) | its `README.md` |
| **The fifteen Teeth** | exist: `tooth_00` to `tooth_14` in `tools/art/items3d/sacristy.py`, in the order of `data/story.json`, each its own kind | same |
| Trophies of the 45 rulers | exist: `rx_<ruler>` | `handover/things_3d.md` |
| The church, the abbey's rooms | `art/abbey_mock/ink3/room_*.py` (church: `room_church.py`): real rooms, any camera can be set in them | `ink3/TABLES.md` |
| Leaning over a table or slab | the shop tables: `table_shop.py`, `table_kit.py` (cloth, vellum, wax), `table_book.py` (books) | `ink3/TABLES.md` |
| Keepers' hands from above | `table_folk.py` | same |
| Abbot, Prior, keepers standing | their figures `assets/art/rigs_li/ky_*_room` | HANDOFF.md, "The Abbey's own figures" |
| Cards lying somewhere | `scripts/card_lie.gd` | |
| A fight room or event place | `art/party/scenes/room3/` | `ROOM_METHOD.md` |
| Small notes by the pointer | `UiStyle.note_theme()` (dark cloth) | |
Drawing runs on GitHub, not in the chat's container: a line in `art/process/render/queue.txt`, home with `python3 art/process/render/fetch.py --wait <name>`.

## The order that works
1. Write what the player does here, and the ONE thing that matters most. It goes in the lower middle.
2. Choose the real place and where the player stands or leans. Set the camera there.
3. Lay out in metres. Build with the parts above. One warm lamp that is really in the picture, dark corners.
4. Put words on few, short lines. A choice is a thing you press, with its name and one line under it; the rest shows when you point at it. No panels of text, no plain rectangles as buttons, no bars or grids of numbers.
5. Lay the real game screen's size over it: 1600 x 1000, also 1280 x 800 and 21:9.
6. Look at it at 1:1 with the list below. Then somebody who did not draw it grades it on `GRADING.md` (A- for everything, section 0), beside a finished screen.
7. Two or three ways as pictures, with questions, to Cole. Build only what he picks.

## Look for these first (Cole found them in work that had passed)
- Every head sits on a neck; nothing floats; hands, seats and feet touch what carries them, with a dark line at the touch.
- Everything stands or lies on something, its shadow on one side only, away from the lamp.
- What is in front covers what is behind.
- Ring round a dark middle, bead on a triangle: reads as an eye.
- Nothing curled, bent or worn so far that it reads as damaged.
- Any material enlarged past its own size (a stone or a wood texture stretched) reads as wallpaper.

## Finished screens to hold yours against
`handover/pics/table_*_table.jpg` (eight shop tables), `tro3_3_whole_top.jpg` and `tro3_5_near_all_three.jpg` (the low stone table), and in the game: camp, inventory, merchant.

## The Teeth and the altar: the five sketches of 2026-12-24, and what to do instead
What was wrong: the Tooth is an old flat icon blown up; lock, chain, iron clasps, altar plate and arch are plain vector shapes; the church behind is a blurred crop; stone is a stretched picture; grey and red gradient boxes as buttons; two screens are tables of numbers.
What is good and should stay: the Tooth between two people who each want something; the choice made with things, iron on one side and altar on the other; saying plainly "now" and "in the end".
- **The choice:** build one altar as a solid in `room_church.py` at the far wall under the sealed door: hip high, white linen, its board upright. The camera leans over it as at the shops. In the middle the world's own Tooth on its cloth (`tooth_NN`, large). Left an open iron clasp with chain and lock, modelled;
  right the hollow in the altar with its warm light. Abbot's hands at the iron, Prior's gloved hands at the hollow. You press iron or hollow, or lay the Tooth there. Under each: its name and the "now" line; "in the end" when pointed at.
- **All fifteen:** the altar's upright board with fifteen real hollows in the order of the doors: a Tooth clasped in iron, a Tooth lying lit, an empty hollow. Point at one for its words. Courses as six small lamps or seals along the edge that fill, not bars; the sums only in a note.
- **It must not look like the low stone table** that now lies in the nave for the rulers' trophies (`handover/trophies.md`): that one is knee high, dark, red cloth, fifteen sunk places. No Tooth lies there; no trophy lies on the altar.
- **One home for the Teeth:** today they stand in the lid of Sister Ide's relic case in the Sacristy (fifteen little arches, see `table_sacristy_table.jpg`). If they move to the altar, that lid needs another use. A question for Cole.
- **In a fight:** the six course marks under every hero are too many beside the vials; show a mark only when it does something. "Combust, 15 + 6 from its Tooth" is fine.
- `run_ui.show_hub` and the church are being changed for the stone table today; start from the branch after that is in.
