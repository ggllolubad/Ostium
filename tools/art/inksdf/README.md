# inksdf: solid things, inked (icons, chart marks, stops, still scenes)

Every picture here is a real solid built from signed distances in C++, traced once, toned in cel steps with grit and
hatching that follows the form, and inked from its true edges. A 384 px icon takes about a second.

| File | Draws |
|---|---|
| `ink.h` | the engine for one object: shapes, paths, noise, materials, the colour hand and the engraver's hand |
| `scene.h` | the engine for a place: camera, coloured lights with shadows, air, alpha layers, a crop of the stage's own view |
| `parts.h`, `figs.h` | skull, fire, coins, chain, blade, hand, weed, barnacles; a seated watcher, a sleeper |
| `gear_w/a/t.cpp`, `flasks.cpp`, `status.cpp`, `nodes.cpp`, `misc.cpp` | all icons of assets/art/icons but the relics |
| `nodes.cpp --mode 1` | the chart's marks (assets/art/map/ink_*), the same solids in iron-gall ink and one red |
| `camp.cpp`, `crypt.cpp` | vignettes field_camp, crypt_offer |
| `ground.cpp`, `shrine.cpp`, `cache.cpp` | the stage ground, the shrine's and the cache's layers (`*_install.py`) |
| `table.cpp` | the table under the chart, Lucan's desk under the album; `book.cpp`: the shut album |
| `../chart/` | the chart: `paper.py` (folded paper as relief), `pen.py` (a quill), `glyphs.py` (what is drawn on land and sea), `chart.py` (base sheet, plain sheet, one land per world), `furniture.py` (compass, ribbon, stain) |

    python3 run.py gear_w.cpp w_rusted_mace --ss 3 --sheet /tmp/x.jpg     # one or more names, or all; builds when a source is newer
    python3 run.py camp.cpp field_camp --size 1500x750 --ss 2
    python3 install.py icons|marks|scenes [names]                        # render at full size and put them in the game

Making one: `PIC(name, setup, map[, glass])`. In `setup` turn it (`rx ry rz`), name the materials, add light fx. In `map`
`add(h, distance, material, point, id)`: a new id gives a thin line where two parts of one material meet. y is up, z comes
toward you, light is upper left. Rope, cord, chain and tubes run along a `Path`; turned things are a profile in `lathe`.
Traps: `pw()` not `powf()` (a tiny negative base is NaN and smears); a tube thicker than .24 needs `path.rm`; never `new`
inside `map`; flames cast no shade because `g_sh` is 1 while light is worked out; a light must not sit inside a pot;
smoke is not counted in the framing, so leave it room with `zoom` and `cy`.
