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

## Traps
- A jump in distance (an `if` that answers 0.5 on one side and 3 on the other) is safe only if both are too small, never too big.
- Shadow patches that look like noise or tree rings: relief not taken at `onto(...)`, or a shape whose distance is too big (thin, bent or stretched things: multiply by 0.5..0.8). Look with `--facts`.
- Noise with a slope over about 1 (amplitude x frequency) breaks the surface. Small noise makes camouflage blotches in the tones: keep it under 0.03 slope on big plain faces.
- Courses at one height with upright joints read as masonry. For natural rock use `strata` with a tilt, few joints, `facets`, and big masses under it.
- Discs with a dark middle (barnacles, coins, rings, hoops seen end on) read as eyes. Turn them, crowd them, or leave the middle out.
- Everything that hangs needs the peg, everything that leans needs the wall: check with the numbers, not by eye.
