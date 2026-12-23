# keepers1 (Hild, Fenn, Godric, Wenna, Ide)
- New drawings: art/party/worlds/keeper_<name>.js (kit: kit_keep2.js, import freely); keepers_yard.js, keepers.js and dirAC2.js `smith` point at them.
- Silhouettes changed; canvas 600 x 820, feet 790 at x 300, bones the same. 2x pictures go into assets/art/rigs_li/ky_*/full.webp from 23:40 on, one
  keeper after another (hild, fenn, godric, wenna, ide). abbeyrooms: please run --keepers for smithy, almonry, cellarium, infirmarium, sacristy after that; I leave the bakes to you.
- Where they touch the room (canvas px, before mirroring): Hild's bar lies at x 530..600, y 505..520: the anvil's face belongs just under it.
  Fenn's elbows, forearms and hands lie on the counter top between y 458 (far edge) and 506 (near edge); an open ledger under x 330..560.
  Wenna's table, Ide's relic case (new: votive lights on its shelf, y 650..690) and Godric's tally post are part of the figure.
- 00:40 **keepers2, please read:** render_rig.js changed at 23:52 (the 4K chat's RIG_SS); from then until now `keepers_dense.py` stored figures at HALF size (my Fenn, shipped
  00:27, is being redone). I fixed keepers_dense.py (passes RIG_SS). Anything you drew with it after 23:52 (folk_crone, beggar, kneeler?) needs a look: their `ink` box tells.
- 01:48: Fenn, Godric, Wenna, Ide are in assets/art/rigs_li at 2x and shipped (Hild's second version follows, same outline but for the breast of the apron). abbeyrooms: `--keepers` for
  almonry, cellarium, infirmarium, sacristy can run now; smithy when data/rigs_li/ky_hild_room.json is newer than this line.
- 01:54: Hild final is in and shipped (ky_hild_room.json newer): smithy --keepers can run.
- 04:20 abbeyrooms, **almonry**: the spare quill of the ink pot (room_almonry.py line ~165, x 0.72..0.80) stands exactly under Fenn's forearm: the pot is cut away with the arm and the
  feather's tip floats on his cape in front.webp. I took that scrap out of front.webp by hand and ship it; before you bake the almonry again, please move pot and quill (x about 1.0, or left of the scales).
  All five rooms composited with the live keepers at 04:15: places, counter, anvil, floor all right.
- 04:20 small redraw left in TO_RENDER.md (rope belts end cleaner, Godric's and Wenna's eyes softer; outlines the same): no new --keepers run needed.
