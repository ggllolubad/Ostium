# The abbey yard, built real (2026-12-22)

The first screen of the game. Every house, slate, saint, hen and blade of grass is a solid in metres; each pixel of the round is looked
up along its own line of sight, lit by one moon (az -28, 24 degrees up, the same as `yard_life.gd MOON`) and by the lamps that burn there,
each throwing its own shadow, then set down as ink. Replaces `ring.js` + `pano.py` (kept: `layout.js` still reads the plan from them).

| File | What |
|---|---|
| `kit.py` | frames (a house's own axes, settled so nothing is ruled), walls with openings, boxes, beams, tubes, turned and modelled (`sdf`) things, slates one by one, voussoirs, quoins |
| `props.py` | barrels, sacks, baskets, crates, candles, lanterns, boards and signs, banners, herbs, hens, cats, crows, the mule |
| `build.py` | windows with the room behind them, doors on their straps, roofs, spires, chimneys, buttresses, saints, canopies |
| `houses.py` | the nine houses, the gate, the wall and its towers, cart, well, memorial |
| `yard.py` | the ground, ways, grass, pond, trees, small things; puts it all together |
| `ray.cpp` | the picture: `materials.h` (stone by kind, oak, plaster, slate, mud ...), `sky.h`, `shade.h` (light, tones, hatching, the pen) |
| `probe.h`, `stage.py` | the light where people walk, measured in the same scene: `data/stage/yard.json` (bake.py runs it) |
| `title_art.py` | the title's gilded name and rule |

    node yard3d/layout.js > yard3d/layout.json                      # only if the plan (plan.js) changes
    python3 yard3d/yard.py /tmp/y.bin [church ground ...]           # build all, or only some
    g++ -O3 -march=native -ffast-math -pthread yard3d/ray.cpp -o /tmp/ray
    RAY=/tmp/ray python3 yard3d/view.py /tmp/y.bin 2 /tmp/a.jpg 28 52 -18 30 1100 1     # azimuths, elevations (degrees), px a radian, samples
    /tmp/ray /tmp/y.bin pick 34 2                                   # what is there, front to back: material, part, house, place
    python3 yard3d/bake.py /tmp/bake                                # the game's files at 4K density (about 25 minutes of one core)

Traps: a thing seen as dots or dashes on a flat wall is a gap between triangles (split edges must match on both sides). Two flat things at one
height flicker: floors inside houses lie 2 cm up. A house's inside must end before the curtain wall. Room boxes behind side windows show up
inside a house whose door is open: use `rm=False` there. The seven saints' heads are written to `yard.json` (the secret reads them).
