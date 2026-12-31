# How to redraw a room (2026-12-22)

The fight rooms are no longer drawn as flat shapes. A room is **built in real space, lit, and then inked**: walls, water, furniture
and cloth are solid shapes in metres; the light really falls on them and really throws shadows; the outlines, creases, worn edges,
hatching and tones are then drawn from those shapes. Pilot: Brine Grotto. It replaces lik.js and the battle kits for rooms.

## The files (art/party/scenes/)
| File | What it is |
|---|---|
| `bg_<room>.js` | five lines: calls `room_kit3.js` with the room's name and its look. `tools/art/rooms_render.py` finds the room by this name |
| `room3/<room>.cpp` | the room: what stands where, what it is made of, the lights. **This is what you write** |
| `room3/march.h` | shared: noise, shapes (`box`, `ell`, `cylY`, `cone`), joins (`smin`, `smax`), `strata` rock, `facets`, `cask`, `onto` |
| `room3/things.h` | shared: things to stand in rooms (cloth, cradle, basket, stool, hide boat, net, weed, shoe). Add yours at its foot |
| `room3/stone.h` | shared: `ashlar` walls, `voussoir` arch stones, openings (`archPointed`, `archRound`, `archSeg`), `paving`, `timber` with snapped ends, `hanging` (banners), `crust` (barnacles), `coral`, `skull`, `bone`, `tear` (the void) |
| `room3/surf.h` | shared: what things are made of: `stoneSurf`, `woodSurf`, `ironSurf`, `bronzeSurf`, `siltSurf`, `weedSurf`, `ropeSurf`... |
| `room3/main.h` | the camera, the light, mirrors, lit air. Include it at the foot of your .cpp |
| `room3/ink.py` | the pen: outline, crease, worn edge, cel tone, hatching, air. Its LOOK table is what `look` in bg_<room>.js changes |
| `room3/draft.py` | quick looks while you work |
Do not change a shared function others call; add a new one, or copy it into your own .cpp. march.h, main.h and ink.py: ask rooms1 (or
add an option whose default changes nothing).

## The order that works
1. Look at the old room at full size. Write down what it is: its idea, layout, light, colours, things. **Players know the room: keep those.**
   Read its world's bible entry. Write the list of what is wrong.
2. Lay it out in metres: X right, Y up, Z away from the eye, floor Y = 0. The camera never moves: eye 1.2 m up, horizon at 300 of 480.
   `x = 740 + X * 652 / Z`, `y = 300 - (Y - 1.2) * 652 / Z`. Fighters stand at Z 6 (feet at y 430, a man is 190 units tall).
   **On screen only about x 190..1290 and y 25..480 is seen**, and the hand of cards covers the foot. Heroes stand at x 280..660, foes at 890..1200.
   What stands behind a fighter's body (y 240..430) is mostly hidden: put the things worth seeing above y 235, in the gap x 680..860, or at the sides.
3. At least four depths that overlap: a dark frame near the eye (Z 3..4, fore), the stage, a middle thing (pillar, arch, stair), and a far place
   beyond it with its own faint light.
4. One light that matters, and one or two weak ones. Say where it comes in and let it fall. Never paint a glow where no light is.
5. Build big shapes first, draft at 0.5, fix the composition and the light. Then materials. Then things. Then marks (stains, tide lines, moss).
6. `draft.py`, look, write what is wrong, fix. Crop at `--scale 3.5` to see the finish before the full render.
7. Full render, `room_lights.py`, a real fight, ship.

## The room file
```
#include "march.h"
#include "things.h"
enum { STONE = 1, WATER, WOOD ... };            // one number per material, below 1000
#define NEARZ 2.2f                              // where looking begins
#define SUN_DIR V(.3f, 1, -.2f)                 // toward the sun, the moon or the sky hole
#define SUN_TOP 13.f                            // above this height the sun is free
#define SUN_SOFT 9.f                            // 4 soft shadow .. 30 hard
static void setup() {}                          // fill lists here, once
static H map(v3 p) { H h = {99, 0}; if (VIS & 4) { fore things, ids 2000 + material } if (VIS == 4) return h;
  if (VIS & 1) { far things: put(h, distance, STONE); } if (VIS & 2) { mid things, ids 1000 + material } return h; }
static void surf(Sf &s) { ... s.id % 1000 ... set s.al (colour), s.wet, s.ln, s.em }
static const Lamp LAMPS[] = {{{x, y, z}, {r, g, b}, strength, reach, shadows 0/1}, ...};
#define NLAMP 2
#include "main.h"                               // last
```
- **map**: the distance from p to the nearest surface. It may be too small, never too big. Far things may answer with a rough
  distance (`put(h, len(p - c) - r, ID)`) until p is near: that is what keeps a room full of things fast.
- **surf**: colour as `hex(0x......)`, `s.wet` 0..1 (gives the glint, sharpness `s.gl`), `s.ln` 0..1 draws a pen line at that point (joints, planks, staves,
  cracks: use the distance to them, about 0.01 m wide), `s.em` own light (flames, windows). `s.px` is the size of a picture point there: leave out what is smaller.
- **relief** (rock, masonry joints, plaster, folds): take the smooth wall's distance `a = wall(p)`, find the wall's own point `q = onto(wall, p, a)`, work out how far
  the stone stands out THERE, and use `a - out`. Never work relief out at p itself: rays fall through and you get black ragged patches and rings.
- Optional: `WATER_ID` (a flat surface that mirrors), `SHAFT 1` with `SHAFT_Z0/Z1` and `shaftat(p)` (lit air between those depths), `GOBO(p)` (things above
  the picture that break the sun, 0..1), `SUNHIT(p)` (a quick no, saves time), `STEP` (0.9 for clean shapes, 0.55 for rough rock), `FARZ` (40), `GBOX` (the box of the room
  that is sampled for shadows: set it round your room; memory grows with it), `GCELL` (0.06).

## The look (`look: { ... }` in bg_<room>.js; full list in ink.py)
`sunk`, `lampk`, `fillk`, `ambk` strength of sun, lamps, the front fill, the dark · `fill`, `amb`, `shadow`, `sun` their colours · `gamma` lower = lighter half-tones ·
`steps`, `soft`, `smooth` number of tones, softness of their edges, share of smooth light · `hatch [gap, strength]`, `hatchat [single, crossed]` tone below which strokes begin ·
`line [thin, heavy]` · `edge` worn edges · `air`, `airz [from, to]`, `airk` far things fade to this · `shaft`, `shaftk` lit air · `water`, `mirror` ·
`vig` dark edges · `quiet [y0, y1, k]` darkens the fighters' band · `forek` how dark the near frame is · `sheen` glints · `sat`.

## Commands and times
```
export NODE_PATH=$(npm root -g); T=/home/claude/team/tmp/<you>
/home/claude/team/r python3 art/party/scenes/room3/draft.py <room> $T --scale .75            # one thread
/home/claude/team/r python3 art/party/scenes/room3/draft.py <room> $T --scale 3.5 --crop 600 200 900 400
/home/claude/team/r python3 art/party/scenes/room3/draft.py <room> $T --scale .75 --relook   # only the ink again: seconds
/home/claude/team/r --big env OMP_NUM_THREADS=2 python3 tools/art/rooms_render.py --jobs 1 <room>
python3 tools/art/room_lights.py <room>
```

The machine is shared: a draft at 0.5 takes about 30 s of work (minutes of waiting), 0.75 a minute, a full room 5 to 15 minutes. Put several rooms in one queue
slot: `r bash -c "draft.py a ...; draft.py b ..."`, and write the next thing while you wait.
Example rooms: `brine_grotto.cpp` (natural rock and water), `throne.cpp` and `belfry.cpp` (built stone, timber, hangings).

## Seas, storms and ships (room3/coast.h, room3/fleet.h, 2026-12-23)
`stormSky(r, lx, ly, wx, wy, bright, dark, mid, pale)` a cloud bank lit from one place, for `SKY_ID`. `sea(x, z, amp, dir, crest)` a steep sea, `foamNet` white water, `seaSurf` its colour.
`slateOut` + `slateSurf` a slate cliff with its tide marks. `ship(p, Ship{half length, half beam, depth}, hole, part)` a planked hull, whole or with its ribs bare where `hole(x, v) > 0`; `shipSurf`.
`rigging`, `sail`, `blackShip`, `rigSurf` (fleet.h) masts, yards, shrouds and dead sails under rime. Examples: `coast_cliffs`, `coast_cove`, `coast_boss`, `fleet_*`.

## What the first ten rooms taught
- The near frame must stay outside x 250..1240 below y 230, or it stands on the fighters: a rock 1 m wide at Z 3.7 is 180 units across.
- Light through an opening needs three things: the wall behind it ends (`fmaxf(d, -(a + .8f))`), nothing solid stands outside, and SUN_SOFT 60 or more. Ask with a ray from the floor toward
  SUN_DIR which thing blocks it.
- One opening with its boards or glass gone gives one strong beam, and that beam makes the room. Even light from every window makes none.
- Barnacles, moss and frost in patches (`patchy`) with bare stone between; spread evenly they read as noise.
- A radius worked out from height (`r - k * (y - y0)`) goes negative far away and leaves crumbs in the air: clamp it.

## Traps
- A jump in distance (an `if` that answers 0.5 on one side and 3 on the other) is safe only if both are too small, never too big.
- Shadow patches that look like noise or tree rings: relief not taken at `onto(...)`, or a shape whose distance is too big (thin, bent or stretched things: multiply by 0.5..0.8). Look with `--facts`.
- Noise with a slope over about 1 (amplitude x frequency) breaks the surface. Small noise makes camouflage blotches in the tones: keep it under 0.03 slope on big plain faces.
- Courses at one height with upright joints read as masonry. For natural rock use `strata` with a tilt, few joints, `facets`, and big masses under it.
- Discs with a dark middle (barnacles, coins, rings, hoops seen end on) read as eyes. Turn them, crowd them, or leave the middle out.
- Everything that hangs needs the peg, everything that leans needs the wall: check with the numbers, not by eye.

## Cold rooms (room3/cold.h, 2026-12-23)
`#include "cold.h"` after things.h. For ice, snow, frost, fire under a crust and smoke. Worked examples: `rime_*.cpp`.
- **Ice** has two parts. Shape: `a - iceWall(onto(wall, p, a), up, T, worn, seed, amp)` (cups cut by melt water, hard layers, cracks); `spireIce` a tower, `iceLump` a broken block.
  Look: `iceSurf(s, q, up, T, sc, clear, frost, seed)` looks *into* the ice: blue with depth, white where bruised, silver sheets behind each other, bubbles, dirt lines, cracks.
  The room must say how much light stands in the ice: in `setup()` set `ICE_LIGHT` (colour at a point) and `ICE_DEPTH` (metres inside). That is what makes a fire glow through a wall.
  On flat ice give `up` a sideways direction, or the years draw rings like a map. Keep `ICE_LIGHT` under .65: ice is a dark thing with light in it, not a lamp.
- **Snow**: height `drift(x, z, y, wind, amp, seed)` (lips lean over their hollows, so pass y) + `banked(...)` against things that stand in it; `snowSurf(s, ash)`.
- **Frost**: `rimed(s, k, wind)` after any other surface: white on what faces up and into the wind. `icicles(p, a, b, spacing, longest, seed)`: put the line inside what they hang from.
- **Black glass and fire**: `crustPlates` gives relief and the distance to the seam; `glassSurf`, then `ember(s, seam, half width, heat)`. Fire belongs in a few long cracks: in every crack it reads as leopard skin.
- **Smoke and cloud** are solid: `column(p, puffs, n, k)` minus `heaped(onto(...), R, seed)`, with the lamp at its root so its underside is lit. Set `s.sky` .5..1 and `skyink` .4 in the look. `steamAt` for thin steam, in `volume()`.
- **Wood**: `oldWood(s, along, across, seed, dark, pale)`; `charWood(s, {along, across, seed}, heat)`.
- Traps: a helper box that answers for something far (`if (inside) ... else put(h, distance to the box + .1)`) must use exactly the edges of its `if`, or an invisible wall is drawn. Snow under the sun goes white at once: `sunk` .6.

## Round rooms, clocks and brass (room3/clockwork.h, 2026-12-23)
Worked examples: `spire_*.cpp`. `Round{cx, cz, R}`: `rWall(r, p)` distance to the wall, `rAng(r, p) * R` metres along it (feed `ashlar`), `onWall(r, p, angle, y)` the space of a
thing fixed to it. `helix(...)` a stair on the wall; `domeStone` + `domeIn` a dome of cut stone with ribs; `wheel` a toothed wheel; `dialInk` a clock face at one minute to twelve;
`caseClock`, `turned` (brass column), `hoop`, `globe`; `brassSurf`, `strike` + `struck` (the green burn of the lightning).
- Rooms with windows or an open roof: answer `{distance outside, WALL}` at the very top of `map` once a point is a metre outside the shell. Light rays run far out, and each
  step there costs as much as one inside: this halved the time.
- The sun through a window comes in low (`SUN_DIR` y .4): give it `sunk` 3 or its pattern on the floor is lost beside the lamps.

## The light on the fighters (tools/art/stage_light.py, 2026-12-23)
The figures take the room's own light. `room3/stage_light.h` walks the finished scene once more and measures, over the plane the fighters stand on (Z 6.3, feet at y 424), what light comes from
right, left, above, below, in front and behind, from the sun and lamps with their shadows and off every wall, floor and glowing thing round about; how lit the air is; what the floor is like. The result is
`data/rooms/<room>_stage.json`; `rooms_fast.py` makes it with every room. Alone: `python3 tools/art/stage_light.py <room>` (10 s), all on GitHub: `render 'cmd stagelight python3 tools/art/stage_light.py --all'`.
**A room whose scene or `look` changed must be measured again**, or its figures stand in the old light.
- So a lamp you put in for the walls also falls on people. A lamp on our side of the stage without shadows lights all faces alike and flattens them; one strong light from the side or from behind seats them best.
- The measure of brightness is a white card stood on the stage and drawn by the pen. If figures look wrong, change the room's lamps, not the shader.
- Snow or rain in `streaks` that falls over the whole stage near the eye (a box wider than 10 m that begins nearer than 6.5) also falls in front of the fighters.

## Props and the near frame take the room's light (since 2026-12-30, `room3/unite.h`)

Cole: the props and pillars "do not read as in the same environment or same lighting". They were drawn as separate pictures and laid on top. Now:

- The middle things (ids 1000+) are drawn in the far picture: floor shadow, reflection, haze, one weight of line. `<room>_mid.webp` stays as an empty file. The near frame (ids 2000+) is still its own picture, but the whole room shades it and throws its colours on it.
- `rooms_fast.py`, `rooms_low.py` and `draft.py` ask for this themselves (`-DUNITE=1`). The camp, floor and stage-light cameras keep the old way. In `queue.txt` use `whole <room>`: the room and the strip below it belong together, or a cut shows at row 480.
- Settings in the look: `bounce` (light thrown back, 1), `kin` (how far a thing's colour is pulled to the light round it, .38), `foretop` (how light the near frame may get; 0 = measured from the room), `thin` (takes mist away from before the props where they drown in it).
- What stands near us must end at the ground in the scene itself (`fmaxf(d, gy(x, z) - p.y)`) and have something at its foot (stones, a shadow). `RAGFOOT` in `rooms_low.py` is for chains and thin ends only.
- After a run over many rooms, look for things that turned black: a sky that gives no number in one direction once blackened six rooms. `gather()` leaves such samples out; `RK3_NAN=1` prints them.
