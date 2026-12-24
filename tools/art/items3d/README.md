# items3d: the game's things as solids, lying on a table (2026-12-23)
35 pieces of gear and 8 runes (`gear.py`), relics `rl_*` and flasks `fl_*` (`relics.py`, `relics_iron.py`, by family; `grep @model` says which are there), built with `kit.py` from the abbey rooms' solids (`art/abbey_mock/ink3`) and drawn in the same pen by `shoot.py`: from any camera, in any light, with their own shadows.
- **A scene of your own** (the merchant, the floor after a fight): write a `table.json` with `camera`, `light` and `places` (see the head of `shoot.py`; the smithy's is `assets/art/hub/tables/smithy/table.json`), then
  `python3 tools/art/items3d/shoot.py my/table.json --out my/items all`. About 3 s a thing and place. `m` is how wide a thing is there, in metres.
- **A picture is three layers:** the thing (clear ground, ink line whole, glass half clear), its shadow at rest (red) and its shadow when it is lifted 3.5 cm (green). Lift the thing 8 to 14 px and pass from red to green: it leaves the cloth.
- **A new thing:** a function with `@model('id')` in `gear.py` that adds parts to `B`: x right, z away, y up, resting on y = 0, at any size. `B.iron steel dark brass verdigris wood leather cloth bone cord stone wax gem glass glow flame weed barnacles`; `puff` a garment or bag lying flat, `strip_on` straps over it, `blade`,
  `rod`, `turned`, `wrap`, `links`, `slab`, `soft`. Make it stout: it is seen 125 px wide.
- Traps: a pale ring round a dark middle is an eye; black drops are holes; small spheres in the sockets of a skull shine: no shine there; what lies flat needs a soft rim or it reads as a box.
- Not here: cards (`scripts/card_lie.gd`).
- The ground under a thing must be a plain stuff: wood grain leaves its marks in the shadow picture.
Needs what the abbey rooms need: numpy, numba, opencv, scipy, scikit-image, embreex, shapely, mapbox_earcut.
