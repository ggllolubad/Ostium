# A map of its own for every world (maps, 2026-12-23): plan and mockups. Nothing in the game has changed.
Cole: yes, each world its own material and ink, the land bolder. Sheet: `/home/claude/team/sheets/maps_mockups.jpg`; the four full screens beside it, `maps_<world>.jpg`.
Drawn by `tmp/maps/src`: mk.py (relief, one lamp upper left, cast shadow, pen), lk.py (bold signs), w_<world>.py (four whole maps), sw.py (eleven corners),
things.py (table and the things on it, in the Abbey rooms' own 3D pen), over.py (the game's marks, from real maps dumped by dump.gd), meas.py (contrast).

## Rules for all fifteen
- **The ring is always red**, so "ringed in red" stays true; what the red is made of changes (coral, wax, blood, rust...).
- Light stuffs take dark roads and words, dark stuffs (Drowned, Mire, Pits, Barrow, Spire, Garden) take pale ones. On dark stuffs the raven and the scales are filled pale, or they vanish.
- Under every room the stuff is rubbed back (today's `scrape`, one a world). Each road and ring has a thin rim of the ground's own tone.
- Biggest landmarks stand along the top and in the lower right corner, where few rooms fall. Rooms are placed by chance, so some always cover a landmark: the land must read from what is left.
- Same on all: header, buttons, the Abbey's title label, compass, key, the line at the foot, sizes and places of everything clicked.
- One table, the company's own. Two small things a world lie on the map's edge and hold it down; none covers a room or a word.

## The fifteen
| World | Made of, by whom | Mark; red | Edge, folds, damage | Opened | Land at a glance | On the table |
|---|---|---|---|---|---|---|
| **Drowned Kingdom** * | three widths of sail, roped; harbour fishers | lime paint; coral | bolt rope, felled seams, tide lines of salt, barnacles, two clean void holes | unrolled | roofs, steeple and cathedral under the waterline, the fallen bell, an eel | hand bell gone green, sounding lead |
| Rotmire | six great water leaves laced with dark twine; eel-catchers | bone scratch rubbed with tallow; bog-iron rust | dried curling rims, few dark lacings (one every 60 px), mould | unrolled | houses on piles, reeds, a punt | eel hook, tallow light |
| Boiling Baths | the bath house floor in mosaic, lifted on its bed; the temple's masons | dark red stones; cinnabar | rope border, stones fallen out, mortar showing | wiped clear of steam | domed bath house over blue water | strigil, folded towel |
| Sulphur Pits | mine slate; the overseer's surveyor | chalk, brimstone for the gas; red lead | flaked layers, chipped rim, yellow bloom | wiped with a sleeve | the mine cut through: wheel, shaft, galleries | lamp, lump of chalk |
| Storm Foundry | hammered bronze sheet; apprentice smiths | graver, blacked; red enamel | rolled hem, rivets, a strike with its heat colours | unrolled (springs open) | chimneys, the long shed, rods | tongs, rivets |
| Stormwrack Coast | ensign of a ship they wrecked; wreckers | tar, lamp yellow for the false light; red lead | hoist rope and eyelets, torn fly, salt | unrolled | cliff, false light with its beam, the ship | horn lantern, shell |
| Icebound Fleet | the admiral's paper chart, frozen into a slab of ice; the ship's boys prised it off | ship's ink seen through ice; blood on top | broken rim, white cracks, bubbles, frost | breath and a wiping hand | black hulls with rigging in the floes | whaler's hook, mitten |
| Sundered Rime | woven hall hanging; women of the mead hall | wool, madder; madder | knotted fringe, border; one side rimed, the other charred, an orange seam between | unrolled | snow peak, the hall, a burning peak | shuttle, obsidian flake |
| Hollow Barrow | coffin lead; the plumber who closed the graves | bright scratches; the lead's own red rust | rope-mould edge, creases, white bloom, mould | unrolled (lead sheet rolls) | barrows with black doors, bare trees | coffin nail, a sprig of rue |
| **Venom Spires** * | wasps' paper, three leaves thick, torn from a nest; a carter drew on it | burnt stick; dried blood | torn layers, comb still on the back, a fern burnt by lightning | unrolled | banded towers with holes, struck; the cart road; wasps | a dead wasp, the burnt stick |
| Stilled Spire | blue-black vellum bound in brass; the astronomers | silver; copper red | brass rule with degrees, screws, frost creeping in | unrolled from its rod | observatory on its peak, orbits, aurora | dividers, watch key |
| **White Silence** * | reindeer hide, frozen stiff; the hunters | soot in fat; blood | fur all round, legs left on, mends in sinew, cracks, frost | unrolled (creaks) | black sun, white peaks, tents, the herd, the bear | shore stones, bone knife |
| **Black Pyre** * | a penitent's shift, unpicked and laid flat; the inquisition's clerk | hot iron; sealing wax | burnt rim, black flame with a violet edge, needle holes, neck opening | unrolled | roofless church, stakes and smoke, crosses, ash hills | dead candle, branding iron |
| Blighted Garden | one great leaf; the last gardener | scraped to the pale flesh; petal red | saw-toothed rim, bites, blight spots, pink rot | uncurls (same motion) | gate in its hedge, huge mushrooms | pruning knife, seed heads |
| Torn Sky | gold leaf on a black panel; nobody human | scratched through to the black; the red clay under the gold | cracks, lost leaf, violet strike | turned up | broken islands with arches, a stair | flakes of leaf, a feather |
\* whole mockup. The two "wiped" openings and "turned up" are small: the same left-to-right reveal with another edge, or one flip.

## Colours (ink / room fill / red / roads / words): in `PAL` of w_*.py and `PALS` of sw.py
Drowned 101a1e e9e6d2 f8744a eeead6 f1edda. Pyre 170c0a e6dfd2 980c14 1d0f0b 1b0e0a. Silence 14161b f6f6f2 b3111d 15171c 14161b. Spires 15120e f0e8d0 a01210 16120d 16120d.

## Does it read as fast as today? Measured on the finished pictures at 1280 x 800, middle value of all roads (contrast with the ground beside them)
| | walked road | open road (red) | scouted | unscouted |
|---|---|---|---|---|
| today, parchment (4 worlds) | 9.0 to 10.6 | 3.3 to 4.3 | 4.0 to 4.3 | 1.8 to 1.9 |
| Drowned | 7.7 | 3.7 | 6.9 | 3.9 |
| Pyre | 8.6 | 5.2 | 5.9 | 2.6 |
| Silence | 12.8 | 5.1 | 8.8 | 2.9 |
| Spires | 7.7 | 4.0 | 6.5 | 2.5 |

Only the walked road is weaker than today on three of them; it is still the strongest line on each. The strands of a coarse ground help the number a little (Spires most). By eye at 1280 x 800 all four read at once.
The eleven corners were only checked at three points each, not over a whole map.

## Built (2026-12-23, evening): Cole said yes to all fifteen, two things each, stiff ones opened their own way
- Game: `scripts/world_map.gd` (loading, inks, marks, roads, rings, openings), `data/world_maps.json` (written by `tools/art/maps/table.py`), `shaders/map_*.gdshader`. Pictures: `assets/art/map/worlds`, `marks`.
  The old chart is behind `-- --old-maps` or `"world_maps": false` in settings.json; when it goes, `chart.webp`, `land/` (9 MB) and the ink_* icons only it uses can go too (`ink_*`, `scrape` are still used by the writs and the camp: look first).
- **Rooms stand on a blot** of the map's own ink with a light mark, on every map; ringed rooms are larger, on a breathing warm ground, ring 5 px with a rim. Unscouted rooms: three grey clouds, small, no blot. Roads between them darker than before.
- **The land is quiet behind the rooms** (`mk.quiet`: 55 % inside x 118..1492, y 262..762) and full at the rim.
- Rime: `burn` in the data is the line of the burnt edge; right of it every ink is the `other` set. Coast: `bands` is the flag's pale cross; only roads change there.
- Opening: unrolled (ten, each with its own underside; lead slower), wiped (Baths steam, Pits dust, Fleet frost), turned over (Sky gold panel, Foundry bronze: a sheet with a rolled hem does not roll). Reduced motion: it simply lies there.
- Loading: asked for on a loader thread when a descent begins or is taken up, kept until it ends, about 45 MB of video memory (the old chart's two layers: 63 MB while the map was open).
- Seen on OpenGL at 16:10 (all fifteen), 1280 x 800, 16:9, 21:9 and 4:3 (one or two each), on Vulkan (Sky, Baths, Rime). Building the screen takes as long as before (36 ms against 43). 16 MB more to download.
- Not seen: a co-op course drawn on a dark map (the pens are lightened there, `WorldMap.coop_ink`), a map at 3840 x 2400.
- Import settings are in the .import files on purpose: sheets .60 (compared at 1:1, no difference to see), things .75, marks lossless.

## Second pass after the blind review (2026-12-23, night)
Cole: the Rotmire had too much stitching (now six leaves, sixteen before); all maps reviewed (`notes/maps_review.md`). All fifteen drawn again.
- **Gate:** `tools/art/maps/check.py` (noise 6, lines 5 %, unscouted road 3 : 1; the Rime's weave may have noise 13). Before: 6 of 15 passed. Now all. And `tests/map_ways_test.gd`.
- **Where you stand** is a lit lantern in its own amber (`marks/here.webp`), never an ink of the map or the red of a choice. Nothing moves there, so reduced motion loses nothing.
- **Roads** bend round rooms (`WorldMap._round`: 52 units clear, less on the Long Road, where all marks are drawn at 0.78).
- **Rulers** are cut as engravings in three tones (`tools/art/maps/rulers.py` -> `assets/art/map/rulers`), inked like the marks; a new ruler needs one run of it. The Hive Queen is cut by hand there (her own picture shows no head at this size).
- **The last road** comes to the throne in one soft curve beside the name or the picture (`WorldMap._last_roads`: each its own place on the room, or the farther joins the nearer); long names go in two lines.
- On dark maps only the lantern burns, on a dark disc (`here_dark.webp`).
- No false roads left: railway, galleries, cart roads, midrib and long cracks are gone from the room field. One landmark left, another right.
- Taken out: a gibbet (Coast) and a tree hung with things (Rotmire): in silhouette they read as a hanging.
- Table things turned to show what they are: branding iron with its mark in the cloth, a pick for the lamp, a strigil from the side, a towel with folds, a knife with its blade on the leaf.

## Known faults of the mockups
Drowned: the bell drawn on the map is a little stiff. Pyre: middle of the map is thin on land. Silence: frost along the foot still looks a little like small firs. Spires: the lightning fern is pale and scratchy.
Swatches: Baths is the busiest ground, Rime's roads cross from pale to charred cloth and are weak there (keep the burn to the outer edge in the final), Barrow and Sky have the weakest red.
