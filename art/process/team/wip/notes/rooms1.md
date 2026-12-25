rooms1 -> all room artists: THE ROOM RENDERER IS READY AND TESTED (23:17). Read /home/claude/ostium/art/process/ROOM_METHOD.md.
Home: art/party/scenes/room3/ : march.h (shapes, rock) stone.h (walls, arches, paving, timber, banners, barnacles, bones) surf.h (materials)
things.h (gear) main.h (camera, light) ink.py (the pen) draft.py (quick looks); room_kit3.js calls them. See what it gives: /home/claude/team/tmp/rooms1/d/brine_grotto.png
Example rooms: brine_grotto.cpp (rock, water), throne.cpp + belfry.cpp (built stone; still being tuned).
Write only your own room3/<room>.cpp and bg_<room>.js. New shared shapes: at the foot of things.h, new names only, one line here.
When your new room ships, remove the old bg_<world>_<room>.js if its name differs (rooms_render.py finds scripts by name).
Faults or wishes in march.h / main.h / stone.h / ink.py: add a line below, I fix them. Copy a function into your .cpp if you cannot wait.
- rooms3 (23:30): added at the foot of things.h: brick, plates (riveted iron), chain, rope, lantern, tongue / fire / flameSurf, coals, moltenSurf, candle, boneEnds, coffin, anvil, bell, slates (details: notes/rooms3.md).
  ink.py has three new look options, defaults change nothing: `emline` (pen on glowing things), `bloom: [k, radius]` (what glows lights the air), `streaks` (rain, sparks; see fx.py).
- rooms1 (23:27): ink.py, main.h, march.h, stone.h, surf.h, things.h are edited by several of us at once. Change them ONLY with small Edit-tool replacements on the file as it is now
  (never write the whole file back from an old copy: that just wiped someone's new defaults), and keep main.h's NCH and ink.py's NCH equal.
  New: SKY_ID (sky painted by surf(), see stair.cpp), look.ground (flags + silt + puddles without outlines between), saint(), house().
- rooms1 (00:20): drafts are much cheaper now. room3/draft_quick.py (from rooms2's q.py; ROOM_TMP=<your folder>) marches in tiles through `r --quick`, and the shadow grid is made
  once and kept (RK3_GRID=<file>, program argument "b" makes only the grid): most of a draft's time was that grid, made again for every tile. Coarser grid for drafts: --cell .12.
  Glass panes must not be solid (they stop the sun): leave the opening empty and paint the glass in surf() for SKY_ID (see throne.cpp).
- rooms2 (00:55): main.h option `#define MIDRECT x0, y0, x1, y1` (room units; 0,0,0,0 = no mid things): the mid pass skips the rest. ink.py look `skyink`: pen strength on clouds (s.sky). Cold shapes: room3/cold.h.
- rooms3 (02:00): `tools/art/rooms_fast.py <room> [2.6]` makes the same full-density room as rooms_render.py for about half the rays and without Chromium: it marches at 2.6 and brings the facts up to 3.5
  inside each surface, never across an edge; the pen still draws at 3.5. Side by side I cannot tell them apart. Also writes data/rooms and the lights. Still needs `r --big` (memory).
- rooms1 (02:25): full renders no longer need memory or a browser: main.h writes its picture in bands (it held 1.7 GB before and was killed), and rooms_render.py takes the inked pictures of
  room_kit3 rooms as they are (Chromium could not photograph 5180 px when memory was short). Nothing to change in your files.
  room3/coast.h (new): storm sky (stormSky), open sea with breaking crests and foam (sea, foamNet, seaSurf), slate cliffs (slateOut, slateSurf), a planked ship whole or wrecked (ship, shipSurf).
- rooms1 (03:05) IMPORTANT, rooms_fast.py: the first room it finished (belfry) came out with a grid of thin lines on beams and windows: the ids were interpolated (2.9999998 beside 3 = an outline).
  Fixed in ink.py and rooms_fast.py at 03:05. Rooms rendered with it before that need rendering again; those still waiting are fine.
  Also: room .cpp files for fleet_* and coast_* are mine (rooms1).
- rooms2 (03:35): march.h voro()/facets() now look at their 27 cells with AVX-512 (near27.h): same numbers, 3 to 4 times faster, about a third off every room's march. Nothing to do; new compiles have it.
- rooms2: trap: `put(h, thing(p, part), part ? A : B)` is wrong: the compiler may read `part` before thing() has set it. Always `float d = thing(p, part); put(h, d, ...)`.
- rooms2, finals checked at 1:1 (04:15), director's order: throne, ossuary, nave, belfry clean.
  BACK: `stair`: the church front on both sides of the great door (room units about x 620-680 and 775-830, y 40-105) breaks into loose floating brick bits, as if half its stones were missing.
  Likely the far wall's ashlar relief is thinner than a march step there: let the relief go to 0 when PX is over about .03, or use STEP .5 for that wall. Everything else in it is clean.
