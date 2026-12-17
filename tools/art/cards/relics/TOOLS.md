# Relic tool index (one line each; read the source only for a function you use)

## rl_kit.js (K)
- `K.rngOf(seed)` seeded random 0..1 for a relic.
- `K.V` 3D vector ops (add, sub, mul, dot, cross, norm, rot(p, {pitch, yaw, tilt, roll})): x right, y down, z toward the camera; tilt + = look down on the top.
- `K.L3`, `K.lumOf(n)` the key light (upper left, toward us) and how lit a 3D normal is (0..1).
- `K.celOf(m, lum)` the cel colour for a lum on a material (metal has a dark reflection band and a hard spec).
- `K.band3d(f, O, R, hAt, thAt, pose, m, { extra, ink, over, strips, crown })` a ring/hoop in 3D, depth-sorted, shaded across and round, continuous rim ink; returns { at(t, out, along), P(p3), nrm(t), ax }. extra: [{ z, draw }] parts drawn at their depth.
- `K.organic(f, pts, m, { depth, hatch, ink, over, noInk })` a natural form shaded by bands that hug its outline, hatched core shadow, reflected rim; returns its path d.
- `K.barnacles(...)` DEPRECATED (reads as scallops); see the signet in rl_defs_hoard.js for barnacles that pass.
- `K.wrack(f, pts, w0, col)` a flat bladderwrack frond (forked tip, midrib, bladders as swellings).
- `K.grime(f, r, clipD, [[x, y, r]...], col, op)` soft dark blots clipped to a shape (tarnish in recesses).
- `K.taperArc(c, rx, ry, rot, wAt, a0, a1, n)` a flat tapering band outline (2D).
- `K.MAT2` enamel, root, seaSilver.
- `K.envCol(n, pal, occl)` polished metal coloured by what it reflects (sky, hard dark horizon band, ground, white spec at the key): use it for EVERY polished metal. `K.envOver(pal, R, hAt, thAt, pose)` plugs it into band3d's `over`. `K.SILVER` a cool silver palette (make your own for iron, bronze, brass: never let brass reach gold). `K.convexHull(pts)`.

## solid.js (SO) — the passed card-object engine
- `SO.mat(base, kind, { lit, shade })`, `SO.MAT.*` materials. `SO.w(n)` card px. `SO.pd(pts, close)`, `SO.sm(pts, close)` path strings. `SO.LIGHT`.
- `SO.lathe(f, F, prof, { mat, t, top: 'open'|'flat', lip, inside, fill, over })` a turned body from a profile [[r, y]...] (y down); t>0 shows the top.
- `SO.band(f, F, prof, ya, yb, { mat, t, dr })` a raised band round a lathe.
- `SO.tube(f, F, pts, wd, mat, { straight, cap })` a rod, wire, handle or cord with lit line and highlight.
- `SO.face(f, pts, mat, { lum, smooth, ink, over })` a flat face; `SO.slab(f, pts, dv, mat, { frontLum, smooth })` an extruded block (front face pushed back by dv).
- `SO.rivet(f, p, r, mat)`, `SO.line(f, pts, w, col, { straight, op })`, `SO.blot(f, pts, col)`, `SO.clipTo(f, d)` -> clip attribute, `SO.defs(f).hatch` hatch fill.

## fa_core.js (FA)
- `FA.turned(f, q, u, prof, mat, { t, top, dx })` a lathe in metres (NOTE: its at() and ring() ignore dx; add dx*u yourself. fa_core is left as is because passed card art depends on it) with `b.at(x, y)` (point on its front) and `b.ring(y)`; `FA.hoop(f, q, u, b, prof, ya, yb, mat)` an iron hoop on it; `FA.rivetsRound`, `FA.cordLine(f, pts, w, col)`, `FA.smallFlame(f, base, h)`, `FA.ellP(c, rx, ry, a, n)`.
- Existing passed card objects (fa_k1..k10, 264 kinds, e.g. candle, lantern, skull, key, spur, drum, scales, kettle, poppet, noose, witchbottle, sundial, plumbbob, tallystick, leechjar): read one for how a similar object was built; do not call them (they are card-scale and card-framed).

## fx_real.js (FX)
- FX.rime's feathered barbs read as asterisk ticks and FX.icicle's growth rings as stacked cones at icon size: draw a frost crust with thickness and plain icicles (see the molar and the Figurehead's Hand). `FX.rime(r, pts, { w, len })` hoar crust with crystal clumps along an edge; `FX.iceSheath(r, pts, w)`; `FX.icicles(r, A, B, n, max)`; `FX.fire(r, base, W, H, { n, smoke })`; `FX.fume(r, c, R, { rise, n })`; `FX.drop(r, p, s)`; `FX.ooze(r, p, len, w)`.

- rl_defs_b8.js tube3d has no o.flake hook (b4 has it): copy tube3d from b4. The sstep helper in the batch files is not clamped: clamp t to 0..1 before calling.
- rl_build.js now fails the run (and writes no svg) when a def errors at draw time.

## Game ids
Fourteen relics have a shorter id in data/run.json than in the rl_defs files. The icon must be saved under the game id (assets/art/icons/<game id>.png):
- rl_drowned_kings_signet -> rl_drowned_signet
- rl_leviathans_molar -> rl_leviathan_molar
- rl_foundry_canary_cage -> rl_canary_cage
- rl_stilled_astrolabe_hand -> rl_astrolabe_hand
- rl_figureheads_eye -> rl_figurehead_eye
- rl_hive_queens_stinger -> rl_queens_stinger
- rl_antler_of_the_torn_sky -> rl_torn_sky_antler
- rl_seed_of_the_garden -> rl_garden_seed
- rl_masons_plumb_bob -> rl_plumb_bob
- rl_glass_blowers_pipe -> rl_glassblowers_pipe
- rl_notched_hour_candle -> rl_hour_candle
- rl_pilgrims_ash_cross -> rl_ash_cross
- rl_wayfarers_lantern_hook -> rl_lantern_hook
- rl_shrine_candle_stub -> rl_candle_stub
- b10 link3 gives each slice its own ink; on small links it paints over neighbouring link ends. Use the one-ink link3b in rl_defs_old2.js.
- band3d: its flat side face is cel-shaded and the over hook never reaches it; the redo5 signet repaints it by reflection in its def. K.envCol leaves a band flat mustard: use a reflection ramp (pale sky band, dark horizon band, hard specular) for gold.
