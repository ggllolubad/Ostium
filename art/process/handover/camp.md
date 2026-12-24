# The camp by the fire: state 2026-12-24, 11:40 (built, switched OFF, not graded yet)
Switch: `READY` at the top of `scripts/camp_view.gd`; before that `"camp_view": true` in settings.json or `--camp`. `--old-camp` always gives the old sheets, and so does a world without its place.

## Files
| File | What |
|---|---|
| `scripts/camp_scene.gd` | **the scene alone, for the camp and for the inventory**: ground, fire, blanket, company, cloths, things, the two eyes and the way between them |
| `scripts/camp_view.gd` | the camp: what a press does (field, way, tend, forge, hone, hone_sure, strike, cull) |
| `scripts/camp_seat.gd`, `camp_fire.gd`, `camp_thing.gd` | one sitting hero, the fire, one thing with its shadow |
| `shaders/camp_ground, camp_flame, camp_figure` | what the fire lights, the flames, the rim on the figures |
| `data/camp.json` | which room is the camp in each world, field and way, and its words |
| `tools/art/camp_rooms.py`, `art/party/scenes/camp/` | the 30 grounds, drawn from the fight rooms' own scenes with a fire as a lamp. `places.json`: spot, fire, night. One again: `render 'cmd NAME python3 tools/art/camp_rooms.py <room>'`, 3 minutes |
| `tools/art/camp_set.py` | blanket, hearth, cloths, things, in both cameras: `render 'cmd NAME JOBS=4 python3 tools/art/camp_set.py --px 2.0 --out /tmp/shots/x <ids>'`, then merge pictures and set.json by hand into assets/art/camp/set |
| `tests/camp_shot.gd` | pictures: `look tests/camp_shot.gd <out> <world>:<state>[:<party>] --camp` (states in its head) |

## For the inventory (Cole's inv_B1): how to use the scene
The head of `camp_scene.gd` shows it in six lines: `pitch(room)`, `sit(heroes)`, `spread(i)` lays hero i's cloth in their colour (`CLOTH`), `put(id, stage px)` lays a thing, `lean(1.0)` goes over the blanket.
The cloths `cloth_0..3` lie before the four places at y 540 to 812, as in inv_B1. Things are drawn for the far eye only where camp_set.py's `PLACES` has them; gear is still to be drawn there (add the ids, `FAR` camera).

## Traps
- A hero of the run is known by `key` and `subclass`; `places_for` decides who sits where (wide ones inside, written ones left).
- In co-op nothing is played out on the way: every machine changes screen at the same moment.
