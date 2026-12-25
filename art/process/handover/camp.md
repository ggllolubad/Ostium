# The camp by the fire: LIVE since 2026-12-24
Reviewer: field camp, waypoint, tend, forge, hone, strike, the fire (stills), the lantern scene and all 30 grounds B+ (two rounds, `/home/claude/team/review/camp.md` of that day).
Switch: `READY` at the top of `scripts/camp_view.gd`; one player's own: `"camp_view": false` in settings.json, or `--old-camp`. The old sheets stay as the fallback, also for a world whose place is not drawn.
Tests: `tests/camp_test.gd` (every effect against the old sheets, keyboard, layout, all 36 seats), `tests/camp_coop_test.gd` (host and guest), both in `tools/run_tests.sh`; `dec08_check` honing and back.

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

## For the inventory: how to use the scene
The head of `camp_scene.gd` shows it: set `lift = 85` first, then `pitch_lantern(room)` (any fight room: its own far, mid and low pictures, the room's measured light, a lantern in the middle; Cole said yes to it on 2026-12-24) or `pitch(room)` (a camp's ground and fire), `sit(heroes)`, `spread(i)` lays hero i's cloth in their colour (`CLOTH`), `put(id, stage px)` lays a thing, `lean(1.0)` goes over the blanket.
Carried things (gear, runes, relics, flasks) lie on the cloths as `far_<id>`, 162 of them; large on the near cloth as `near_<id>` or the table's own picture.

## Traps
- A hero of the run is known by `key` and `subclass`; `places_for` decides who sits where (wide ones inside, written ones left).
- In co-op nothing is played out on the way: every machine changes screen at the same moment.
- Hit areas are measured from where the eye WILL be (`CampThing.home`, `rect()`, `spot()`), never from where it is on the way.
- `SOCKET_AT` in camp_view.gd: where a rune sits on each piece, and its turn in degrees. New gear with a socket needs a line there.
- `camp_rooms.py` with `"floor": 1` in places.json takes over what the end-of-fight floors mended; `heads` changes a shared header for this room only (the Torn Sky's gold).
- No parchment at the camp: notes at the pointer take the dark cloth (`set/note.webp`, `_note_theme`).
- Before shipping run `tests/camp_test.gd`: run_ui.gd names CampView, so one parse error here stops the whole game.

## Never checked
A real graphics card, macOS, a gamepad by hand (its paths are the keyboard's). The shop's own brigandine still has the black neck; only `near_brigandine_open` is mended.

## State 2026-12-24, 18:50 (by `bag`, after the camp's helper left)
- All 30 grounds drawn anew: `camp_rooms.py` no longer cuts the middle layer along the fight picture's MIDRECT (racks, kegs, wheels and mushrooms were sliced or missing). Hanging things set down in `places.json` ("add"); the camps in baths_cistern and rime_crevasse moved off water and a ledge.
- Several wounds: "2 wounds" beside the ampoules, their names in the note (`CampView.wounds`).
- `pitch_lantern` lays each room by `data/lantern_rooms.json`; see inventory.md.
- Open, small: the crow in barrow_mound has no shadow under its feet; the chipped joint in barrow_tomb looks like a shadow without its thing.
- After drawing anything of camp_set.py anew: `python3 tools/art/bag_set.py crumbs`.
