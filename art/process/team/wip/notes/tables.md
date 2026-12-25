# The Abbey's shops as tables (tables, 2026-12-23): the plan for all eight
Status: plan and mockups only. Nothing in the game has changed. Drafts and their scripts: tmp/tables/src (table_cam.py, table_kit.py, table_smithy / _cellarium / _chapter.py, shoot.py).
Cole so far: keeper = hands and sleeves at the edge; move = about one second, skippable; lighting must be right; cards like physical cards on the table; ostia a real heap that grows and shrinks.

## One idea, eight times
Click the keeper: the camera goes in, over and down onto that keeper's table (1.0 s, starts on the click; any click or key ends it; "Interface effects: Subtle" or Reduced motion: a 0.15 s fade).
Close (Esc, right click, "Step back" at the foot of the table): the same way back, 0.6 s. The table is loaded when you enter the room.
- **Camera:** drawn from the room's own 3D scene. 16 in-betweens at 0.6 size (1440 x 750), each smeared by its own speed, two at a time blended so it is smooth at any frame rate, ending on the 4K still.
  About 1.5 MB of frames and 1.5 MB for the still, 70 MB of video memory while in the room (freed at the door).
- **Light:** one lamp a table. The scene also writes a small light map of the table (how bright, what colour, from where); every live thing (gear, runes, cards, tags, wafers) is coloured by it and throws its shadow the way that lamp throws it.
- **Ostia:** 8 drawn heaps (none, 1, 3, 8, 20, 50, 120, 300 and more); the heap changes as you pay. Wafers go hand to hand: heap to keeper when you buy, keeper to heap when you sell. The exact number is on a tag beside it.
- **Empty and sold places:** a chalk outline of what lay there, or a clean patch in the dust.
- **What must stay as today:** every function and tooltip, text at least today's size, one click to buy, hover, right click and Esc, tutorial pointers (`hub:panel`), co-op refresh, `UiFeel` sounds and coins, 16:9 / 16:10 / 21:9 / 4:3 (pictures drawn 2400 x 1250 round the 1600 x 1000 stage).

## Shop by shop (functions read from shop_panel.gd)
| Shop | Surface, in its room | On it | Everything that must be kept | Text-heavy? |
|---|---|---|---|---|
| **Smithy** | NEW oak bench built round the anvil that is there | left: hide with 16 stitched pockets, a row a hero; right: blanket with the armoury; middle: anvil with the chosen piece, order slip, four tools with tags, three stones to buy, rune tablet with eight hollows | heroes 4 a page (portrait, name, calling, level, reason, four slots, pick); armoury 16; piece: name, text, temper, sockets, runes, who wears it; temper 25/45, cut a socket 35, strip a rune, set a rune 8, buy a rune 30, give to, back on the rack; every tooltip. Gained: the 17th armoury piece can be reached (today it cannot), names under the pieces | no |
| **Cellarium** | NEW counter across the aisle | far side his stores, a chalk line, near side what goes down with you, laid out one by one; slate; dish | four goods: name, text, price, cap; usual + works + bought + total; buy, put back; slate: totals, belt n of m, relics n of m, ostia spent | no |
| **Almonry** | Fenn's counter (there, he already leans on it) | gear with tags; flasks in a rack; the belt laid out with its loops; armoury in the chest behind you, opened on the counter to sell | gear: name, text, for whom, price; flasks and price; belt loops, belt full, widen the belt; armoury 6 a page with sell value and why; alms note | some |
| **Infirmarium** | Wenna's table (part of her figure: needs a real one) | the Wound Man chart as a sheet on the table; the patient tokens; her instruments and draughts with tags: ease, lift dread, mend | patients by need, 7 a page; stress, injuries on the body with names, treat each; dread count; shattered or fit; three services with text and price; daybook | half: the chart is paper and stays paper |
| **Sacristy** | the vestment chest's top | the open relic case on it (its trays stay: 18 to a tray), an altar cloth in front for what is carried | 15 Teeth and their hints; case: owned, veiled, for sale, carried; identify, buy, carry and leave; tray turning; carried n of m | no |
| **Guesthouse** | the Hosteller's board (NEW, small) | the guest book open; keys on hooks for the beds; the strangers as three letters of introduction with portraits | roster 7 a page; whole hero sheet (portrait, reason, stats, stress, wounds, gear, deck); take in, leave behind, send away; beds; three recruits with price seals | **yes: book** |
| **Scriptorium** | Lucan's sloping desk (drawn into his figure: needs a real one) | the Codex as the open book; its leather tongues; the Album shut beside it (opens as today); a study is commissioned by laying ostia on the page | six sections, lists of 11 to 15 lines a page, foe drawing, scrolling moves, cards, tips on and off, study 40 | **yes: book.** The table is mostly a frame round today's pages; the win is camera, light, page turns |
| **Chapter House** | the Prior's ledger table, which already stands there | charter, callings and decks are three books in a stack; the open one is the register; a chosen deck is dealt out beside it as real cards; seal and wax by his hand press what you sign; vows are a strip of vellum with a wax place for each | works with price and "signed"; 15 vows, sworn or open, and what they pay; callings with progress, sheet, paths, deck; 27 decks with task, price, seal; calling row filter | **yes: books + cards** |

The company sheet at the cross (yard) is not a keeper's table: later, perhaps laid on the well's rim.
Rooms that need new furniture: Smithy, Cellarium, Guesthouse (all visible in the room view), Infirmarium and Scriptorium (table now belongs to the drawn figure). Untouched: Chapter House, Almonry, Sacristy.

## Risks
1. **Room pictures change** where a bench is added; the bench takes the foot of the Smithy's view (bottom fifth). See the mockup.
2. **Books gain least**: small text needs a page seen almost straight on, so those three look closest to today.
3. **Slanted columns**: seen in perspective, the Smithy's rows step outward toward you. Fine for things, worse for lists: lists stay on paper.
4. **Icons are drawn standing, lit from the upper left** with a shadow painted at their foot. On a table they need that foot shadow cut off (shader), and lamps should stand upper left. Goods seen from above (bread, candles, bottles) are redrawn.
5. **Hands** are new drawing in the 3D pen: eight pairs. The hardest art here.
6. Keeper changes from drawn figure to hands during the move: hidden in the blur at about 60% of the way, when her shoulders have left the picture (earlier shows a body without a head: tried).

## Learned from the mockups (17:00)
- The rooms' pen takes a camera that looks down without change (table_cam.py): the same scene gives the room, every step of the move and the table. Steps cost 10 to 20 s each at half size.
- What lies on the table can be laid on it all through the move (one plane, one projection): nothing has to pop in at the end.
- For `market`: table_kit.py has cloth, vellum, stitches, wafers and heaps of them, fists, flat hands and sleeves as solids. over.py lays icons, cards and tags with light and shadow.
- Known faults of the drafts: icons in the armoury all stand upright; Hild's hammer head covers a corner of a pocket; loaves too glossy and alike; Cellarium wood a little too even in the lower half; the heap does not shrink yet in the film
  (only its tag counts down); the bench in the Smithy hides Hild below the belt; the list in the Prior's book is near the lower limit of contrast.
