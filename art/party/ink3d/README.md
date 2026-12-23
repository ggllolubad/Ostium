# ink3d: build it real, light it, then ink it

Real geometry in Python, real light with cast shadows and open-sky shading, then a pen pass in the Living Ink hand. Made 2026-12-22 for the
abbey's shop panels; meant for any background: walls, tables, tools, furniture, whole rooms. No browser, no GPU: numpy + numba.
`pip install manifold3d==4.0.0` (numba, numpy, opencv, pillow are already here). Nothing to compile; the first run spends 10-20 s on numba's cache.

    cd art/party/ink3d && export PYTHONPATH=$PWD NUMBA_CACHE_DIR=/home/claude/team/tmp/<you>/nbc PYTHONDONTWRITEBYTECODE=1
    /home/claude/team/r python3 panels/smithy.py 1 /tmp/draft.png     # 2400 x 1250 draft, about 30 s when the machine is free
    /home/claude/team/r python3 panels/smithy.py 2                    # the game's 4800 x 2500 webp, about 90 s, 3 GB

| File | What |
|---|---|
| `mesh.py` | modelling: `box hull cut add prism lathe tube curve sheet field rough_poly join`, then `.refine(L) .dent(amp,size) .wob .warp .move .rot .setup('oak', tone=...)` |
| `materials.py` | `oak iron steel brass gilt pewter stone mortar leather rope cloth vellum pages bone wax pot glass slate coal velvet fur paint` |
| `kit.py` | `nail strap plank boards wall hook ropeline`: things more than one picture needs |
| `core.py` | cameras, raster, shadows, open sky, bump, tones, hatching, outlines, tremble, grit: `render()` and `save()` |
| `panels/` | `frame.py` (the shops' shared frame, veil, `ship`), one file per shop. `smithy.py` is the model to copy |

## A picture in twenty lines
    import mesh as M, core as C; from kit import *
    s = C.Scene()
    s.put(wall(0,0,1600,700, z=-40, seed=3))                                    # rubble brought to courses, every stone its own
    s.put(box(300,40,60,5,L=14).dent(1.2,30,1).move(800,500,0).setup('oak'))    # w,h,d, rounding, longest edge
    s.put(lathe([(20,0),(24,3),(38,30),(40,60),(30,98)]).move(700,382,30).setup('pot',H=98))
    o = C.render(s, C.Flat((800,300),2600,0,0), 1600,1000, px=1, lights=[C.KEY, dict(kind='pt',p=(1000,600,90),r=640,i=.85,col='#ff8a34')])
    C.save('/tmp/a.png', o['rgb'])

World = stage units, x right, **y down**, z toward you. Lights: `dir` (d points TOWARD the light), `pt` (p place, r reach, casts all round).
A light without `col` is the key and makes the tones; one with `col` paints its colour in steps of its own (fire, window, candle).

**Rooms:** `C.Persp(eye, look, fov, W, H)` in place of `C.Flat`: a true perspective camera (things behind the lens are cut away). Floors: build
with `wall()` lying in x,y, then swap axes as smithy.py does (`m.V = [x, FLOOR - z, y]; m.F = m.F[:,::-1]`). Hatching keeps its width with distance.
Night room: `amb` .25-.4, key .3-.5, then coloured lights. Render a pale window as a `pt`/`dir` light with a blue `col`.
**Layers:** `mesh.layer = 1` is always in front and neither shaded nor shadowed by layer 0; layer 0 stays inside `clip=(x0,y0,x1,y1)` (a frame round a scene).
**Own material:** a function `f(S, **args) -> dict(col, h, ink, gloss, glow, sub)`, passed as `mats={'name': f}` (smithy: `elm`, `water`, `blank`).
Grow it in `S.R` (rest coordinates: stay with the thing when it is bent or moved), use `S.cav` (corner), `S.ao`, `S.curv` (worn edge).
**Pictures and writing on a thing:** `vellum(art=RGBA)` / `slate(art=RGBA)`, laid on by UV of a `sheet()`; `sample()` for your own.
**Emptied places for text:** `calm=` a mask (frame.calm): no hatching, grit or tremble there.

## What makes it look drawn, not rendered
- Nothing straight: every solid gets `refine` then `dent` (1-1.5 units on timber, 2-3 on stone) and outlines go through `rough_poly`.
- Tones are steps (`T`), not gradients (`cont` .22 is the little that is left). Flat faces want relief of their own: `dent`, `h` in the material.
- One colour per thing, varied by `seed` or `tones=(...)`. Two or three hues in a wall. Keep tones dark; light does the rest.
- `lamp=.3` in setup() lets a thing near a fire or candle take less of its colour, so it does not burn out.
- Pen weight comes from what meets what: thing against thing thick, a fold thinner, a corner thinnest and broken. `edge=.5` in setup() thins a thing's line, `hatch=0` stops strokes.
- Things that touch or go through each other are fine: the line falls where they meet. Many small parts beat one clever one (a tub = 15 staves).

## Traps
- **Accidental eyes.** A ring round a dark middle, seen face on: nail heads (kit.nail is a struck facet for that), pots from above, knots (oak's grain parts round them), bolts, coins, cups.
- A light within about 40 units of a thing burns it out. Keep fire `i` under 1.
- `prism` needs a simple outline (no crossings) and `bevel` under a third of its narrowest part, or it turns inside out.
- `hull` is convex: build a waist or an L from several hulls with `add`. `cut`/`add` need closed solids (not `sheet`, not `lathe(cap=False)`).
- Rest coordinates are fixed when the solid is made, before `move`/`rot`; along-grain is rest x. Upright timber: make it lying down, then `rot('z',90)` (`plank` does).
- `ridge()` lines close into rings; for scratches and creases use stretched `fbm` as `iron` and `leather` do.
- With `Flat`, only z 0 lands exactly on its stage x,y. Things 100 nearer shift about 4 % away from `eye`. To see tops, shear (smithy `ob`), do not lower D.
- A thing in front of the frame's plane shades it, unless the frame is `layer` 1.
- 600-800 meshes and 700,000 triangles are normal. Time goes to pixels and `ao_n` (40 sky directions; 16 is enough for a draft).
