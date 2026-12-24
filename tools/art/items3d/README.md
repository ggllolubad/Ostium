# items3d: the game's things as solids, lying on a table (2026-12-23)
`gear.py` the 35 pieces of gear and 8 runes; all 103 relics `rl_*` in `relics.py` (lights, vessels), `relics_iron.py` (metal), `relics_wild.py` (beasts, sea, stone, glass), `relics_holy.py` (church, books, cloth, cords), `relics_craft.py` (leather, wood, rope);
the 16 flasks `fl_*` (10 in `relics.py`, the Alchemist's six in `relics_craft.py`); the supplies in `supplies.py`, each in three amounts: `food food_2 food_3` (one, a few, a heap), the same for `light medicine tools`, also `ostia` and `cull`; coins and the purse in `spoils.py`. Built with `kit.py` from the abbey rooms'
solids (`art/abbey_mock/ink3`) and drawn in the same pen by `shoot.py`: from any camera, in any light, with their own shadows. Ids are the icons' names.
- **To look at them:** `sheet.py <out> <ids or rl_*>` sets each beside its icon, large and at game size. Draw it on GitHub (its head says how): 130 things take two minutes there.
- **Flames on a layer of their own:** `shoot.py ... --flames` leaves the fire out of the picture and writes `<place>_f.webp`; the thing's entry in `<place>.json` gets `f`, its rect there. Same size and corner as the picture, so lay one on the other and let it flicker.
- **A scene of your own** (the merchant, the floor after a fight): write a `table.json` with `camera`, `light` and `places` (see the head of `shoot.py`; the smithy's is `assets/art/hub/tables/smithy/table.json`), then
  `python3 tools/art/items3d/shoot.py my/table.json --out my/items all`. About 3 s a thing and place. `m` is how wide a thing is there, in metres.
- **A picture is three layers:** the thing (clear ground, ink line whole, glass half clear), its shadow at rest (red) and its shadow when it is lifted 3.5 cm (green). Lift the thing 8 to 14 px and pass from red to green: it leaves the cloth.
- **A new thing:** a function with `@model('id')` in `gear.py` that adds parts to `B`: x right, z away, y up, resting on y = 0, at any size. `B.iron steel dark brass verdigris wood leather cloth bone cord stone wax gem glass glow flame weed barnacles`; `puff` a garment or bag lying flat, `strip_on` straps over it, `blade`,
  `rod`, `turned`, `wrap`, `links`, `slab`, `soft`. Make it stout: it is seen 125 px wide.
- Traps: a pale ring round a dark middle is an eye; black drops are holes; small spheres in the sockets of a skull shine: no shine there; what lies flat needs a soft rim or it reads as a box.
- Not here: cards (`scripts/card_lie.gd`).
- The ground under a thing must be a plain stuff: wood grain leaves its marks in the shadow picture.
Needs what the abbey rooms need: numpy, numba, opencv, scipy, scikit-image, embreex, shapely, mapbox_earcut.
