"""The Empty Sickbed (Cole, 2026-12-30): a place by the road where somebody once tended the wounded, and nobody has since: "make it kind of look a little bit like it's a left behind ... a little bit
disorganized, so it reads as like you're like scavenging these healing supplies".
    python3 sickbed.py out.png [px]          one picture; sickbed_set.py makes what the game shows
Whoever was here went in a hurry: the bedding half dragged off, a chest turned over and most of it gone, the lamp taken from its chain, the candle long out. The only light is the company's own, held
low at the left. What can still be used lies in the lower middle: a roll of linen, a bottle, a pot of salve.
WAY_HZ: where the horizon lies (the game: 372). WAY_WIN: x0,y0,x1,y1 in stage px. WAY_GONE: what has been taken (bottle, salve, stuff). WAY_IDS: a file for the masks of what can be pressed."""
import os, sys
sys.path.insert(0, '/home/claude/ostium/tools/art/items3d')
import numpy as np
from geo import *
import table_cam as tc, table_shop as ts, table_kit as tk, props as pr, kit, supplies as su
from PIL import Image
import shapely.geometry as sg

R = rng(11)
IDS = {}      # which objects belong to what can be pressed: name -> [(first, past the last)]
def mark(n, a): IDS.setdefault(n, []).append((a, len(S.obj)))
cam = tc.Cam(cx=0, cz=-.42, E=1.62, HZ=float(os.environ.get('WAY_HZ', 470)), FL=1640, th=0., ph=.262); S = tc.TableScene(cam)
S.amb = (.046, .052, .064); S.expo = 1.42; S.vig = .55
LIN, LIND = '#c9bda2', '#8d8068'

# ---- the hollow: a wall of coursed stone with a broad shallow niche, flags before it, dark road to both sides
def ashlar(x0, x1, y0, y1, z, seed, skip=lambda x, y: False, d=.34):
    g, y, M = rng(seed), y0, []
    while y < y1 - .02:
        h = min(.20 + .10 * g.random(), y1 - y); x = x0 - .3 * g.random()
        while x < x1:
            w = .34 + .40 * g.random(); a, b = max(x, x0), min(x + w, x1)
            if b - a > .05 and not skip((a + b) / 2, y + h / 2): M.append(box(a + .006, b - .006, y + .006, y + h - .006, z - .02 * g.random(), z + d, .022, (3, 2, 1), .012, int(g.integers(1e6)), 7))
            x += w
        y += h
    return M
W0 = 5.05; NX, NY, NR = .0, 1.45, 1.32      # the niche: middle, the arch's spring, its half width
niche = lambda x, y: abs(x - NX) < NR and (y < NY or (x - NX) ** 2 + (y - NY) ** 2 * 1.5 < NR ** 2)
S.add(add(ashlar(-4.6, 4.6, 0, 3.6, W0, 3, niche)), 'stone', '#6d6a66', '#45434a', (0, .5, .5), shine=.10)
def wet_(m): lo, hi = m.V.min(0), m.V.max(0); return 0 if hi[1] > 1.36 or lo[1] > 1.2 or lo[0] > -.20 or hi[0] < -.40 else (2 if lo[0] < -.30 < hi[0] else 1)      # the courses under the spout have been wet for years: the stones themselves are dark, their joints are not touched
BR = ashlar(-1.62, 1.62, 0, 2.9, W0 + .78, 5)
for k_, c_, d_, sh_ in ((0, '#5f5c5a', '#3c3a42', .10), (1, '#4f4d4e', '#34333a', .16), (2, '#3d3c40', '#2a2a30', .45)): S.add(add([m for m in BR if wet_(m) == k_]), 'stone', c_, d_, (0, .5, .5), shine=sh_)
V = []      # the arch's own stones
for i in range(13):
    a0, a1 = np.pi * i / 13 + .008, np.pi * (i + 1) / 13 - .008; k = 1 / np.sqrt(1.5)
    q = [(NX + np.cos(a) * r, NY + np.sin(a) * r * k) for r, a in ((NR - .03, a0), (NR + .27, a0), (NR + .27, a1), (NR - .03, a1))]; m = plate([tuple(p) for p in q][::-1] if False else q, .40, .02); V.append(m.move(0, 0, W0 + .12))
S.add(add(V), 'stone', '#7d7870', '#4e4b50', (0, .5, .5), shine=.12)
for s_ in (-1, 1): S.add(add(ashlar(s_ * 1.32 - .16 + s_ * .12, s_ * 1.32 + .16 + s_ * .12, 0, NY, W0 - .05, 8 + s_)), 'stone', '#7d7870', '#4e4b50', (0, .5, .5), shine=.12)
F = []; z = 1.2
while z < 6.2:
    d = .42 + .22 * R.random(); x = -4.4
    while x < 4.4: w = .45 + .5 * R.random(); F.append(box(x + .008, x + w - .008, -.12, .012 * R.random(), z + .008, z + d - .008, .02, (3, 1, 3), .010, int(R.integers(1e6)), 6)); x += w
    z += d
S.add(add(F), 'stone', '#5f5a55', '#3b383c', (0, .5, .5), shine=.14)


def drape(fn, lo, hi, res=.011, c=(LIN, LIND), **k): S.add(sdf(fn, lo, hi, res), 'cloth', c[0], c[1], (0, 300, 0, .12), shine=.04, **k)
b = kit.B(); PL = lambda m, *c, **k: S.add(m, 'wood', *(c or ('#6b4c30', '#443020')), (2., 0, .4, .2), shine=.1, **k)


def roll_(c, deg, r, L, seed):
    """a bandage wound tight and lying on its side: its end shows the turns, its last hand's breadth lies loose"""
    a = np.radians(deg); ax = A((np.cos(a), 0, np.sin(a))); n = A((-np.sin(a), 0, np.cos(a))); up = A((0, 1., 0)); t = np.linspace(0, 6.283 * 4.5, 90); g = rng(seed); W = []
    wind = lambda w: np.stack([c + ax * w * L / 2 + (n * np.cos(q) + up * np.sin(q)) * (r * (1 - .80 * q / t[-1])) for q in t])
    S.add(tube([c - ax * L * .47, c - ax * L * .2, c + ax * L * .2, c + ax * L * .47], [r * .955, r * 1.0, r * .99, r * .955], 24), 'cloth', '#d6c7a4', '#9a8964', (0, 420, 0, .10), shine=.03)
    for w in (-1, 1): S.add(tube(wind(w * .955), .0030, 4), 'cloth', '#ded0ae', '#a39270', ink=.40, shine=0)
    for w in (-.55, -.05, .42): S.add(tube([c + ax * (w * L / 2 + .006 * np.sin(q * 2 + w * 9)) + (n * np.cos(q) + up * np.sin(q)) * r * 1.004 for q in np.linspace(.2, 3.4, 16)], .0012, 4), 'plain', '#8d8064', ink=0, shadow=False)
    f = c + n * -r * .2 - up * (r - .004); tail = lambda u, v: tuple((f[k] + n[k] * -(r * .6 + .10 * u) + ax[k] * L * .94 * (v - .5) + up[k] * (.004 + .010 * np.sin(u * 5 + seed) * u)) for k in range(3)); S.add(thick(grid(tail, 12, 6), .003), 'cloth', '#d6c7a4', '#9a8964', (0, 420, 0, .10), shine=.03)


def vial(x, y, z, prof, c, c2):
    """a bottle of thick old glass with something in it; a stopper of wax and rag"""
    m = lathe(prof, 34, wear=.0015, seed=int(abs(x) * 90)).move(x, y, z); S.add(m, 'plain', c, c2, shine=.95, gloss=26, ink=.8); h = prof[-1][1]; r = prof[-1][0]
    S.add(lathe([(.0001, h - .004), (r * .86, h - .004), (r * .80, h + .026), (.0001, h + .030)], 16, wear=.002, seed=2).move(x, y, z), 'wood', '#8a6a44', '#5a4028', (30., 0, .1, .2)); q = [(x + np.cos(t) * (r + .002), y + h - .014, z + np.sin(t) * (r + .002)) for t in np.linspace(0, 6.283, 17)[:-1]]; S.add(tube(q, .003, 5, closed=True), 'cloth', '#b39a60', '#7a643a')
    p = [(max(a - .0, .001) * 1.004, b_) for a, b_ in prof if .02 < b_ < prof[-3][1]]; S.add(tube([(x - p[k][0] * .62, y + p[k][1], z - p[k][0] * .79) for k in range(len(p))], .0032, 5), 'plain', '#d9cfae', ink=0, shadow=False) if len(p) > 1 else None



# ---- the bench, a leg of it gone and that end down on the floor; the spring still runs, a thread of it
tilt = lambda m: m.rot('z', -7.5).move(-.10, .018, 0)
S.add(tilt(box(-1.10, 1.22, .40, .50, 4.55, 5.10, .02, (12, 1, 3), .008, 3)), 'stone', '#8a857a', '#56525a', (0, .5, .5), shine=.14)
for x in (-.85, .0): S.add(box(x - .12, x + .12, 0, .40 - (x + .1) * .13 - .05 * (x > -.1), 4.66, 5.02, .02, (2, 3, 2), .010, int(50 + x * 9)), 'stone', '#76716a', '#4a474e', (0, .5, .5))
for i, (x, z, w, h, a) in enumerate(((.98, 4.36, .24, .15, 24), (1.20, 4.22, .13, .09, -35), (.80, 4.20, .09, .06, 60))): S.add(box(-w / 2, w / 2, 0, h, -w * .4, w * .4, .02, (2, 2, 2), .016, 70 + i).rot('y', a).move(x, 0, z), 'stone', '#76716a', '#4a474e', (0, .5, .5))
S.add(tube([(-.30, 1.24, 5.80), (-.30, 1.23, 5.42), (-.30, 1.195, 5.24)], [.050, .046, .040], 14), 'iron', '#5c5a5c', '#5e3a26', (.1, 26, .2), shine=.4); S.add(ball(.034, .034, .006, 12).move(-.30, 1.192, 5.232), 'plain', '#141216', ink=0, shadow=False)
S.add(tube([(-.30, 1.165, 5.235), (-.299, 1.10, 5.222), (-.302, .95, 5.21), (-.299, .72, 5.20), (-.30, .52, 5.20)], [.009, .006, .004, .005, .004], 7), 'plain', '#b8d4d8', '#6f98a0', shine=.9, gloss=30, ink=.25)
stain = lambda pts, y, c, sd, k=.012: S.add(kit.slab(sg.Polygon(tk.ragged(pts, k * 1.6, k, sd)).buffer(0), .0015, 0, .0005, .012, sd, .001).move(0, y, 0), 'plain', c, ink=0, shadow=False, shine=.25)
wall = lambda pts, z, c, sd: S.add(plate([tuple(p) for p in tk.ragged(pts, .02, .010, sd)], .002).move(0, 0, z), 'plain', c, ink=0, shadow=False)
JY = sorted({round(float(m.V[:, 1].max()), 2) for m in BR if wet_(m)}); ms = [[], [], []]      # moss: low cushions grown along the bed joints under the spout, thickest where the water runs
for y in JY:
    if not .5 < y < 1.16: continue
    for i in range(34):
        g = R.random(5); dx = (g[0] + g[1] - 1) * .17; f = 1 - abs(dx) / .19; ms[i % 3].append(ball(.012 + .018 * f * g[2], .004 + .010 * f * g[3], .007, 9).move(-.30 + dx, y - .004 * g[4], W0 + .772))
for m, c in zip(ms, ('#3c4630', '#465232', '#333c2c')): S.add(add(m), 'plain', c, ink=0, shadow=False)
# the lamp is gone from its chain
for k in range(17): S.add(tube([(.70 + np.cos(t) * (.013 if k % 2 else .004), 2.30 - k * .046 + np.sin(t) * .026, 4.62 + np.cos(t) * (.004 if k % 2 else .013)) for t in np.linspace(0, 6.283, 13)[:-1]], .0052, 5, closed=True), 'iron', '#4a4848', '#5e3a26', (.1, 26, .2), shine=.3)
S.add(tube([(.70, 1.54, 4.62), (.70, 1.49, 4.62), (.715, 1.455, 4.62), (.745, 1.455, 4.62), (.755, 1.49, 4.62)], .0075, 7), 'iron', '#4a4848', '#5e3a26', (.1, 26, .2), shine=.4)
# strokes scratched in fives; the last five was never finished
x = -1.04
for i in range(23):
    five = i % 5 == 4; h = .065 + .02 * R.random(); y = 1.30 - .115 * (i // 10) + .01 * R.random(); x = -1.04 if i in (10, 20) else x; q = [(x, y, W0 + .751), (x + .010 * (R.random() - .3), y + h, W0 + .751)] if not five else [(x - .175, y + .015, W0 + .750), (x - .01, y + h, W0 + .750)]; x += .040 if not five else .045; S.add(tube(q, [.0050, .0022], 5), 'plain', ('#b5aa96', '#9c9180', '#c2b8a4')[i % 3], ink=0, shadow=False)
S.add(tube([(1.02, .022, 3.98), (1.46, .024, 4.16), (1.98, .020, 4.30)], [.024, .020, .022], 9), 'wood', '#7a5a38', '#4a3420', (2., 0, .3, .2))      # a staff, where it fell

i_ = len(S.obj)
# ---- the pallet, shoved out of square, two of its slats broken; the tick slid off its frame, straw out of a split
RY, PC = 5.0, (-.44, 3.26); put = lambda m: m.rot('y', RY).move(PC[0], 0, PC[1]); PT = .30
for z in (-.27, .27): S.add(put(tube([(-1.0, .075, z), (0, .072, z + .01), (1.0, .075, z)], .062, 12)), 'wood', '#5a4028', '#3a2818', (2., 0, .4, .2), shine=.1)
for i in range(9):
    x = -.86 + i * .215
    if i == 7: PL(put(add([box(x - .085, x + .085, .135, .165, .02, .35, .006, (1, 1, 6), .004, 40 + i, long='z'), box(-.085, .085, -.015, .015, -.17, .17, .006, (1, 1, 5), .004, 60, long='z').rot('x', -29).move(x, .108, -.372)])))
    else: PL(put(box(x - .085, x + .085, .135, .165, -.35, .35, .006, (1, 1, 6), .004, 40 + i, long='z').rot('y', (0, 2, -1, 0, 1, -3, 5, 0, -4)[i] * .4)))
def tick(p):
    q = p - A((PC[0] - .17, 0, PC[1] + .05)); a = np.radians(RY + 5); x = q[..., 0] * np.cos(a) - q[..., 2] * np.sin(a); z = q[..., 0] * np.sin(a) + q[..., 2] * np.cos(a); y = q[..., 1] + .055 * np.clip(-x - .60, 0, 1) ** 1.2 * 2.4 - .030 * np.exp(-((x - .1) / .32) ** 2 - (z / .2) ** 2) * -1
    return s_box(np.stack([x, y, z], -1), (0, .222, 0), (.84, .062, .285), .055) + .010 * noise(p * 5.0, 3) + .005 * np.sin(x * 26 + 2 * np.sin(z * 8)) * np.clip(np.abs(z) * 4, 0, 1)
S.add(sdf(tick, (-1.46, .06, 2.74), (.70, .37, 3.82), .012), 'cloth', '#8d7c5c', '#5d5038', (0, 260, 0, .2), shine=.04)
for i in range(46):      # straw
    g = R.random(4); c = A((.20 + .26 * g[0], .175 + .02 * g[2], 3.00 + .20 * g[1])) if i < 20 else A((.34 + .27 * g[0], .018, 2.62 + .24 * g[1])); t = g[3] * 6.28; l = .035 + .05 * g[2]; S.add(tube([c - (np.cos(t) * l, 0, np.sin(t) * l), c + (0, .006, 0), c + (np.cos(t) * l, .004, np.sin(t) * l)], .0022, 4), 'plain', '#b89a56' if i % 3 else '#94783c', ink=.35)

# ---- the sheet, dragged by one corner off the bed and over the floor, stepped on since
SP_ = smooth_path(A([(0, .316, 3.46), (0, .312, 3.20), (0, .312, 2.95), (0, .300, 2.88), (0, .235, 2.845), (0, .110, 2.80), (0, .034, 2.72), (0, .018, 2.62), (0, .016, 2.46), (0, .016, 2.30)]), 9); SL_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(SP_, axis=0), axis=1))]); SL_ /= SL_[-1]
def linen(u, v, up=0.):
    u, v = np.asarray(u, float), np.asarray(v, float); y, z = np.interp(v, SL_, SP_[:, 1]), np.interp(v, SL_, SP_[:, 2]); e = .01; dy, dz = np.interp(np.clip(v + e, 0, 1), SL_, SP_[:, 1]) - np.interp(np.clip(v - e, 0, 1), SL_, SP_[:, 1]), np.interp(np.clip(v + e, 0, 1), SL_, SP_[:, 2]) - np.interp(np.clip(v - e, 0, 1), SL_, SP_[:, 2]); l = np.hypot(dy, dz) + 1e-9; ny, nz = -dz / l, dy / l
    w = .62 - .20 * np.sin(np.clip(v, 0, 1) * np.pi) ** 2 * .9 - .10 * v; x = -.46 + .30 * v + (u - .5) * 2 * w * .62 + .018 * np.sin(v * 17 + 2) + .010 * np.sin(v * 41); f = (u - .5) * 13 + 2.6 * np.sin(v * 4.2 + 1) + .9 * np.sin(v * 11 + u * 5); d = np.abs(np.sin(f)) ** 1.6 * (.016 + .020 * np.sin(v * np.pi) ** 2) + .011 * np.abs(np.sin(f * .43 + v * 15)) ** 2 + .006 * np.sin(u * 31 + v * 23) ** 2; d = d * np.clip(np.minimum(u, 1 - u) * 14 + .25, 0, 1) + up
    x, y, z = x, np.maximum(y + ny * d, .010 + up), z + nz * d * .6; k = np.clip((np.hypot(x - .10, z - 2.36) - .060) / .035, 0, 1); return x, y * k + np.minimum(y, .014 + up) * (1 - k), z      # flat under the bottle that stands on it
S.add(thick(grid(linen, 110, 150), .004), 'cloth', '#c0b394', '#7f735b', (0, 420, 0, .12), shine=.04)
cmix = lambda a, b, k: '#%02x%02x%02x' % tuple(int(np.clip(int(a[i:i + 2], 16) * (1 - k) + int(b[i:i + 2], 16) * k, 0, 255)) for i in (1, 3, 5))
def blot(uc, vc, ru, rv, c, sd):
    g = rng(sd); a = g.random(5) * 6.28
    def f(r, t): t2 = t * 2 * np.pi; k = 1 + .22 * np.sin(t2 * 2 + a[0]) + .14 * np.sin(t2 * 5 + a[1]) + .08 * np.sin(t2 * 9 + a[2]); return linen(uc + ru * r * k * np.cos(t2), vc + rv * r * k * np.sin(t2), .0032)
    for m_, (r0, r1, k_) in enumerate(((0, 1.16, .30), (0, 1.09, .55), (0, 1.02, 1.12), (0, .95, .86), (0, .72, .72))):      # soaked in: faint outside, darkest at its rim, paler where it dried first
        S.add(add([grid(lambda r, t: tuple(a_ + d_ for a_, d_ in zip(f(r * r1, t), (0, .0005 * m_, -.0004 * m_))), 14, 60)]), 'cloth', cmix('#c0b394', c, k_), None, (0, 420, 0, .12), ink=0, shadow=False, shine=.02)
blot(.60, .30, .17, .075, '#6e4230', 3); blot(.33, .44, .06, .025, '#6e4230', 5); blot(.52, .80, .09, .05, '#8a7a60', 6)      # old blood, gone brown; and a boot has been on it

mark('bed', i_); i_ = len(S.obj)
# ---- the chest, on its side, its lid hanging: three things that nobody took, and what is no use any more
CO, CR = A((1.18, .012, 2.84)), -17
def chest(m): return m.rot('y', CR).move(*CO)
W_, H_, D_ = .46, .30, .30      # lying on its long side: the mouth looks at us
for i, (x0, x1, y0, y1, z0, z1, l) in enumerate(((-W_, W_, 0, .022, 0, D_, 'x'), (-W_, W_, H_ - .022, H_, 0, D_, 'x'), (-W_, -W_ + .024, .022, H_ - .022, 0, D_, 'y'), (W_ - .024, W_, .022, H_ - .022, 0, D_, 'y'), (-W_ + .02, W_ - .02, .020, H_ - .020, D_ - .020, D_, 'x'))): S.add(chest(box(x0, x1, y0, y1, z0, z1, .004, (6, 3, 3), .003, 90 + i, long=l)), 'wood', '#74502f', '#46301c', (2., 0, .4, .2), shine=.14)
S.add(chest(box(-W_ - .008, W_ + .008, 0, .022, -.30, 0, .004, (8, 1, 3), .003, 97, long='x').rot('x', -3.5).move(0, .004, -.012)), 'wood', '#7c5733', '#4a331d', (2., 0, .4, .2), shine=.14)      # the lid, fallen open on the floor
for x in (-.30, .30): S.add(chest(add([box(x - .020, x + .020, H_ - .001, H_ + .004, -.004, D_ + .004, .001), box(x - .020, x + .020, .018, H_ + .004, -.006, -.001, .001) if False else box(x - .020, x + .020, .026, .031, -.29, -.01, .001), ball(.007, .004, .007, 8).move(x, H_ + .004, .04), ball(.007, .004, .007, 8).move(x, H_ + .004, .25), ball(.007, .004, .007, 8).move(x, .032, -.24)])), 'iron', '#55555a', '#6a3e26', (.1, 26, .3), shine=.3)
S.add(chest(box(-.36, .36, .024, .028, .06, .27, .001)), 'cloth', '#4a3a2c', '#33271d', (0, 300, 0, .1))
mark('chest', i_); i_ = len(S.obj)
# inside it: one roll left, an empty rack, a rag
loc = lambda x, y, z: tuple(chest(ball(.001).move(x, y, z)).V.mean(0))
S.add(tube([loc(-.31, .060, .13), loc(-.22, .060, .11)], .034, 18), 'cloth', '#6f6048', '#463b2c', (0, 420, 0, .2)); S.add(thick(grid(lambda u, v: tuple(np.stack([A(loc(-.26 + .42 * t_ , .030 + .030 * abs(np.sin(t_ * 9)), .06 - .20 * t_ + .06 * w_)) for t_, w_ in zip(np.ravel(u), np.ravel(v))], 0).T.reshape(3, *np.shape(u))), 26, 4), .003), 'cloth', '#75664c', '#4a3f2e', (0, 420, 0, .2));  
pr.folded(S, *loc(.16, .024, .17), .22, .16, 2, 5, CR + 12, ('#6a6a62', '#5c5a52', '#74726a'))

mark('chest', i_); mark('stuff', i_); i_ = len(S.obj)
# what can still be used, nearest to us and best lit
roll_(A((.60, .064, 2.40)), 18, .064, .19, 8)
path = smooth_path(A([(.64, .012, 2.36), (.74, .010, 2.25), (.90, .024, 2.20), (1.04, .010, 2.25), (1.20, .030, 2.21), (1.32, .012, 2.10), (1.50, .012, 2.08)]), 12); n = len(path); w_ = np.clip(np.linspace(0, 1, n) * 9, .25, 1); tw = .5 * np.sin(np.linspace(0, 9, n)); L_ = [path + A([(0, 0, 0)])]      # its end has run off over the flags
dv = np.gradient(path, axis=0); dv /= np.linalg.norm(dv, axis=1)[:, None]; sd_ = np.stack([-dv[:, 2], 0 * dv[:, 0], dv[:, 0]], 1); hw = .040
S.add(thick(grid(lambda u, v: tuple(np.stack([np.interp(u * (n - 1), np.arange(n), path[:, k]) + np.interp(u * (n - 1), np.arange(n), sd_[:, k]) * (v - .5) * 2 * hw for k in range(3)], 0) + np.stack([0 * u, .010 * np.abs(np.sin(u * 17 + 1)) * (1 + (v - .5) * np.sin(u * 23)), 0 * u], 0)), 120, 5), .003), 'cloth', '#c4b697', '#85785e', (0, 420, 0, .12), shine=.03)
mark('salve', i_); i_ = len(S.obj)
vial(.10, .017, 2.36, [(.0001, 0), (.046, 0), (.053, .012), (.053, .150), (.042, .185), (.020, .204), (.020, .250), (.028, .258)], '#7a2a22', '#3c1512')      # a full one, stood up by whoever looked last
mark('bottle', i_); i_ = len(S.obj)
px_, pz_ = .34, 2.27; S.add(lathe([(.0001, 0), (.062, 0), (.083, .034), (.086, .082), (.070, .112), (.074, .124), (.066, .124), (.060, .108), (.0001, .106)], 36, wear=.002, seed=6).move(px_, .010, pz_), 'plain', '#2f5a5c', '#16302f', shine=.9, gloss=18, ink=.9); S.add(lathe([(.0001, .110), (.046, .111), (.064, .116)], 26, cap=False).move(px_, .012, pz_), 'plain', '#b5702a', '#7a4416', shine=.8, gloss=14)      # yellow-brown salve, a finger's scoop out of it
S.add(add([tube([(px_ - .030 + .020 * k, .1235, pz_ - .030 + .006 * k), (px_ - .012 + .016 * k, .1255, pz_ + .002), (px_ + .016 + .008 * k, .1235, pz_ + .026)], [.002, .0042, .002], 6) for k in (0, 1)]), 'plain', '#c98638', '#8a4e1a', ink=.25, shadow=False, shine=.9, gloss=14)      # two fingers have been through it
S.add(tube([(px_ + np.cos(t) * .074, .108, pz_ + np.sin(t) * .074) for t in np.linspace(0, 6.283, 29)[:-1]], .0065, 7, closed=True), 'cloth', '#a83a28', '#5a1c14')
def rag2(p): q = p - A((px_ + .135, .012, pz_ + .055)); return s_ell(q, (0, .008, 0), (.075, .016, .060)) + .007 * noise(p * 30, 5) + .004 * np.sin(q[..., 0] * 80 + q[..., 2] * 40)
drape(rag2, (px_ + .03, .010, pz_ - .04), (px_ + .25, .05, pz_ + .15), .005, ('#a5967a', '#6f614a'))      # its cover, pulled off and dropped

mark('salve', i_)
# what cannot: a bottle broken where it fell, what was in it dried on the stone; the bowl upside down
def pool(cx, cz, rx, rz, y, c, sd, sh=.1, gl=8): g = rng(sd); a_ = g.random(4) * 6.28; q = [(cx + rx * np.cos(t) * k, cz + rz * np.sin(t) * k) for t in np.linspace(0, 6.283, 90)[:-1] for k in (1 + .16 * np.sin(2 * t + a_[0]) + .10 * np.sin(3 * t + a_[1]) + .05 * np.sin(7 * t + a_[2]),)]; S.add(kit.slab(sg.Polygon(q).buffer(0), .0012, 0, .0004, .012, sd, .0006).move(0, y, 0), 'plain', c, ink=0, shadow=False, shine=sh, gloss=gl)
pool(-.79, 2.40, .235, .115, .0120, '#3f342e', 5); pool(-.79, 2.40, .218, .105, .0128, '#33271f', 5); pool(-.78, 2.39, .150, .072, .0138, '#37190f', 6, .5, 16); pool(-.78, 2.39, .105, .046, .0150, '#4a1712', 7, 1.4, 30)      # what was in it: dried at the rim, still wet in the middle
g_ = lathe([(.0001, 0), (.055, 0), (.066, .016), (.067, .070), (.063, .075), (.060, .020), (.0001, .010)], 30, seed=3); jag = g_.V[:, 1] > .05; an = np.arctan2(g_.V[:, 2], g_.V[:, 0]); g_.V[jag, 1] += (.030 * np.sin(an * 3 + 1) + .018 * np.sin(an * 7))[jag]; S.add(g_.rot('x', 8).move(-.80, .012, 2.42), 'plain', '#2f4a38', '#16241a', shine=1.1, gloss=34, ink=.9)
for i, (x, z, k, a) in enumerate(((-.66, 2.34, .040, 20), (-.62, 2.46, .026, 80), (-.92, 2.33, .032, 140), (-.72, 2.27, .022, 200), (-.99, 2.42, .020, 10), (-.55, 2.40, .017, 60))): S.add(plate([(-k, -k * .5), (k * .8, -k * .7), (k * .5, k * .6), (-k * .3, k * .9)], .004, .001).rot('x', 90 - 14 * (i % 3)).rot('y', a).move(x, .020, z), 'plain', '#3e5e48', '#1c2e22', shine=1.1, gloss=34)
S.add(lathe([(.150, .0), (.156, .010), (.140, .070), (.090, .108), (.058, .114), (.054, .126), (.0001, .126)], 40, wear=.002, seed=4).move(-1.34, .010, 2.70), 'wood', '#8a6038', '#5a3c22', (3., 0, .1, .2), shine=.2)
S.add(lathe([(.0001, .004), (.050, .004), (.072, .010), (.078, .022), (.073, .024), (.060, .012), (.0001, .009)], 32, wear=.002, seed=2).move(-.98, .316, 3.42), 'iron', '#6d6f76', '#5e3a26', shine=.3) if False else None
pr.folded(S, -.86, .545, 4.80, .38, .28, 2, 4, 9, ('#a89c82', '#968a70', '#b0a488'))      # two cloths left of a pile, one slid down in front of the bench
def heap(p): q = p - A((-.62, 0, 4.24)); return smin(s_ell(q, (0, .035, 0), (.27, .060, .14)), s_ell(q, (.16, .045, .05), (.13, .075, .10)), .07) + .020 * noise(p * 11, 5) + .012 * np.sin(q[..., 0] * 44 + 4 * np.sin(q[..., 2] * 21) + q[..., 1] * 20)
drape(heap, (-.98, .0, 3.98), (-.28, .20, 4.50), .0085, ('#a0947a', '#6a5f4a'))
# the candle is out, burnt to a stub and run down over the bench's end
pr.candle(S, .40, .478, 4.66, h=.075, r=.034, lit=False, seed=4, k=0)
# leaves blown in, weeds up through the joints
for i in range(34):
    g = R.random(6); x, z = -2.0 + 4.0 * g[0], (4.35 - 1.1 * g[1] ** 2 * 1.4) if i < 22 else 2.0 + 1.4 * g[1]; l = .024 + .020 * g[2]
    if abs(x) < .5 and z < 2.7 or .70 < x < 1.75 and 2.45 < z < 3.35 or .95 < x < 2.05 and 3.90 < z < 4.38: continue
    m = plate([(0, -l), (l * .45, -l * .3), (l * .38, l * .3), (0, l), (-l * .42, l * .25), (-l * .4, -l * .35)], .0016, .0005); m.V[:, 2] += 7 * m.V[:, 0] ** 2; S.add(m.rot('x', 90 + 16 * (g[4] - .5)).rot('y', g[3] * 360).move(x, .024, z), 'plain', ('#7a4c24', '#5e3a1e', '#8a6a2c')[i % 3], '#3a2614', ink=.6)
for i, (x, z, h) in enumerate(((-1.62, 3.72, .17), (-1.30, 4.52, .20), (1.62, 3.52, .15), (.34, 4.60, .16), (1.74, 4.62, .22), (-1.9, 2.62, .14))):
    for j in range(7): g = R.random(3); a = j * .9 + g[0]; S.add(tube([(x, .0, z), (x + np.cos(a) * h * .22, h * .6, z + np.sin(a) * h * .15), (x + np.cos(a) * h * (.45 + .3 * g[1]), h * (.75 + .4 * g[2]), z + np.sin(a) * h * .3)], [.0050, .0042, .0008], 5), 'plain', '#62703a' if j % 2 else '#4a582c', ink=.5)

ts.put_in(S, b)
S.amb = (.040, .048, .066); S.expo = 1.52
S.lamp((-.95, 1.20, 1.15), '#ffb870', 2.15, .10, 8, .30); S.lamp((1.7, 2.6, 2.2), '#8fa4c8', .42, .25, 8, .25); S.lamp((.4, 2.4, 3.4), '#9fb4d8', .22, .3, 8, .3)
px = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
n0 = len(S.obj)
gone = [q for n in os.environ.get('WAY_GONE', '').split(',') if n for q in IDS[n]]; S.meshes = [m for m in S.meshes if not any(a <= m[1] < b_ for a, b_ in gone)]      # taken already
WIN = tuple(float(q) for q in os.environ.get('WAY_WIN', '0,0,1600,1000').split(','))
im = S.shot(px, WIN, spp=1.0); Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)).save(sys.argv[1]); print('done', im.shape)

if os.environ.get('WAY_IDS'): np.savez_compressed(os.environ['WAY_IDS'], **{n: np.any([(S.g['oid'] >= a) & (S.g['oid'] < b_) for a, b_ in q], 0) for n, q in IDS.items()})
