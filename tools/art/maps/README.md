# The fifteen maps (2026-12-23)
Every world's map is a thing of its own (Cole: "its own material and ink"): sail, six great fen leaves, mosaic, slate, bronze, ensign, ice, tapestry, lead, wasps' paper, star vellum, hide, a burnt shift, a leaf, gold leaf.
What each is made of and why: art/process/team/notes/maps.md. In the game: scripts/world_map.gd, data/world_maps.json, `RunUI.show_map`.

    python3 build.py 2.4 <world|all>     assets/art/map/worlds/<world>.webp: the lit sheet with its shadow on clear ground, and <world>.json, its place on the stage (x y w h)
    python3 things.py <world|all>        <world>_0.webp and _1.webp: the two things that hold it down, things_<world>.json their places (the abbey rooms' pen: art/abbey_mock/ink3)
    python3 marks.py                     assets/art/map/marks: the rooms' marks as tones, inked by map_mark.gdshader; clouds, blots, rubbed ground
    python3 rulers.py [id ...]           assets/art/map/rulers: every ruler cut as an engraving in three tones, from its own picture; run it for a new ruler
    python3 backs.py                     the undersides (rolls, the turned panels) and the dust, steam and frost that is wiped away
    python3 table.py                     data/world_maps.json: inks, places, how each opens
    python3 check.py [world ...]         MAY IT SHIP? the reviewer's limits: noise <= 6, lines <= 5 %, an unscouted road >= 3 : 1. Run it on every map that changes

2.4 px a stage unit is a 4K window. Draw on GitHub: `render 'cmd maps-x cd tools/art/maps && python3 build.py 2.4 mire baths'`.
mk.py: a Sheet has height, colour, shine and light of its own; `light()` lights it from the upper left and inks it. lk.py, lk2.py: bold signs for the land. w_*.py: a map each; w_new.py: eleven.
The land is loud at the rim and quieter behind the rooms (`quiet` for its ink, `fld`/`hold` for the stuff itself). lk3.py: signs with depth. Where rooms lie no line of the land may be longer than 120 px and stronger than 1.4 : 1, double, dashed or stitched: it would be read as a road. `tests/map_ways_test.gd` holds the roads to their side: through no strange room, not over a name. Rooms stand in columns x 150..1450, y 250..760.
