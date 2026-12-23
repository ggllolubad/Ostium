#!/usr/bin/env python3
"""The kingdom's charts (assets/art/map): chart.webp, the old folded sheet with its border and rhumb lines, and
land/<world>.webp, what the chart-maker inked on it for that world: coast, hills, what stands there and what swims there.
  chart.py base|land|writ [world ...] [--s 2.5] [--out dir]
Everything is laid in stage px on the sheet's 1560 x 812 (run_ui.gd show_map); --s is pixels per stage px (2.5: 4K)."""
import sys, os, argparse; sys.path.insert(0, os.path.dirname(__file__))
import numpy as np, cv2; from PIL import Image
from paper import *; from pen import Pen; import glyphs as G
OUT = os.path.join(os.path.dirname(__file__), '..', '..', '..', 'assets', 'art', 'map'); SW, SH = 1560, 812; IN = 31
ROSE = (99, 671)   # the compass the game lays on: its rhumb lines run from here
# land: blobs (x, y, r, +/-) that raise or drown the ground; items: (glyph, how many families, members, size, on land?)
W = {
 'drowned': dict(seed=3, bias=-.16, blobs=[(0, 420, 260, .9), (1560, 380, 210, .7), (700, 60, 130, .3), (820, 700, 120, .3)], items=[('steeple', 9, 2, 44, 0), ('waves', 22, 2, 34, 0), ('serpent', 1, 1, 74, 0), ('boil', 2, 1, 80, 0), ('ship:1', 2, 1, 46, 0), ('hill', 7, 4, 32, 1), ('ruin', 4, 2, 32, 1), ('scrub', 8, 2, 26, 1)]),
 'mire': dict(seed=5, bias=.30, blobs=[(520, 420, 170, -.62), (1120, 560, 190, -.6), (900, 120, 120, -.4)], items=[('reeds', 26, 4, 30, 1), ('pool', 15, 2, 46, 1), ('dead', 12, 3, 38, 1), ('hut', 5, 2, 38, 1), ('waves', 8, 1, 30, 0), ('gibbet', 2, 1, 40, 1), ('hill', 3, 3, 28, 1)]),
 'baths': dict(seed=9, bias=.34, blobs=[(330, 620, 150, -.6), (1230, 170, 170, -.6), (780, 420, 90, -.5)], items=[('spring', 14, 2, 40, 1), ('arches', 4, 1, 56, 1), ('chimney', 7, 2, 40, 1), ('hill', 8, 4, 32, 1), ('mountain', 2, 5, 44, 1), ('tree', 8, 4, 28, 1), ('waves', 5, 1, 30, 0)]),
 'pits': dict(seed=12, bias=.6, blobs=[], items=[('headframe', 9, 1, 48, 1), ('crater', 9, 2, 50, 1), ('vent', 10, 2, 42, 1), ('spoil', 9, 3, 34, 1), ('mountain', 4, 6, 44, 1), ('stump', 8, 4, 26, 1), ('crosses', 3, 1, 32, 1)]),
 'foundry': dict(seed=15, bias=.5, blobs=[(760, 760, 200, -.7), (700, 420, 60, -.35)], items=[('chimney', 13, 2, 48, 1), ('rod', 11, 2, 44, 1), ('spoil', 8, 3, 34, 1), ('mountain', 4, 6, 46, 1), ('tower', 4, 1, 40, 1), ('waves', 3, 1, 30, 0), ('stump', 5, 3, 24, 1)]),
 'coast': dict(seed=18, bias=.05, blobs=[(350, 90, 420, .75), (1000, 120, 300, .4), (420, 780, 330, -.9), (1300, 620, 330, -.8)], items=[('cliff', 14, 1, 50, 1), ('light_', 3, 1, 56, 1), ('ship:1', 6, 1, 48, 0), ('waves', 22, 2, 36, 0), ('hill', 8, 4, 32, 1), ('gibbet', 3, 1, 38, 1), ('scrub', 10, 3, 26, 1), ('cloud', 5, 1, 60, 0), ('tree', 4, 4, 26, 1)]),
 'fleet': dict(seed=21, bias=-.42, blobs=[(30, 60, 200, .8), (1540, 760, 200, .7)], items=[('floes', 26, 1, 62, 0), ('ship', 8, 1, 50, 0), ('berg', 8, 1, 54, 0), ('cracks', 9, 1, 76, 0), ('ice_peak', 3, 4, 44, 1)]),
 'rime': dict(seed=24, bias=.55, blobs=[(860, 430, 120, -.5)], items=[('mountain', 11, 7, 54, 1), ('fir', 15, 7, 32, 1), ('cracks', 5, 1, 70, 1), ('hill', 5, 3, 30, 1), ('tower', 3, 1, 38, 1), ('floes', 2, 1, 50, 0)]),
 'barrow': dict(seed=27, bias=.55, blobs=[(1140, 420, 110, -.55)], items=[('barrow', 14, 2, 48, 1), ('stones', 5, 1, 60, 1), ('crosses', 9, 2, 36, 1), ('dead', 9, 3, 38, 1), ('hill', 9, 4, 32, 1), ('gibbet', 2, 1, 38, 1), ('scrub', 8, 3, 26, 1)]),
 'hive': dict(seed=30, bias=.6, blobs=[(420, 520, 90, -.5)], items=[('hive', 15, 4, 50, 1), ('comb', 9, 1, 64, 1), ('dead', 8, 3, 34, 1), ('hill', 7, 3, 32, 1), ('cracks', 5, 1, 70, 1), ('scrub', 6, 3, 26, 1)]),
 'spire': dict(seed=33, bias=.6, blobs=[], items=[('mountain', 9, 7, 54, 1), ('tower', 7, 2, 46, 1), ('rod', 7, 1, 44, 1), ('cloud', 9, 1, 58, 1), ('fir', 6, 5, 28, 1), ('ruin', 3, 1, 34, 1)], orbits=True),
 'silence': dict(seed=36, bias=.6, blobs=[(700, 300, 150, -.5)], items=[('dune', 26, 3, 46, 1), ('stone1', 6, 1, 36, 1), ('bones', 5, 1, 48, 1), ('tent', 3, 1, 44, 1), ('mountain', 2, 5, 48, 1), ('cracks', 3, 1, 66, 0)], star=True),
 'pyre': dict(seed=39, bias=.6, blobs=[], items=[('pyre', 11, 2, 42, 1), ('church', 7, 1, 44, 1), ('stump', 13, 5, 26, 1), ('ruin', 7, 2, 34, 1), ('dune', 9, 3, 38, 1), ('crosses', 6, 1, 34, 1), ('hill', 5, 4, 30, 1)]),
 'garden': dict(seed=42, bias=.6, blobs=[(960, 560, 110, -.55)], items=[('hedge', 8, 1, 64, 1), ('orchard', 7, 1, 54, 1), ('bloom', 14, 3, 40, 1), ('tree', 9, 5, 30, 1), ('pool', 3, 1, 46, 1), ('ruin', 3, 1, 32, 1), ('scrub', 7, 3, 26, 1)]),
 'sky': dict(seed=45, bias=-9, blobs=[], items=[('isle', 21, 1, 62, 0), ('cloud', 26, 2, 60, 0), ('cracks', 10, 1, 80, 0), ('rod', 3, 1, 40, 0)], nocoast=True, wheel=True)}
def clear(x, y, s):
    """keep off the title, the key along the foot, the compass and the border"""
    if x < IN + 16 + s * .5 or x > SW - IN - 16 - s * .5 or y - s * .95 < IN + 12 or y > SH - IN - 44: return True
    return (505 < x + s * .5 and x - s * .5 < 1055 and y - s < 98) or np.hypot(x - ROSE[0], y - ROSE[1]) < 66 + s * .6
def land(world, S):
    r = W[world]; w, h = int(SW * S), int(SH * S); P = Pen(w, h, S, r['seed']); q = 2.; gw, gh = int(SW / q), int(SH / q)
    X, Y = np.meshgrid(np.arange(gw) * q, np.arange(gh) * q); f = (noise(gw, gh, 170 / q, r['seed'] + 100, 5, .52) - .5) * 1.9 + r['bias']
    for x, y, rad, k in r['blobs']: f += k * np.exp(-((X - x) ** 2 + (Y - y) ** 2) / rad ** 2)
    f = f.astype(np.float32); lnd = (f > 0).astype(np.uint8); K = 1.
    n, lab, st, _ = cv2.connectedComponentsWithStats(1 - lnd, connectivity=4)
    for i in range(1, n):
        if st[i, 4] * q * q < 2600: lnd[lab == i] = 1
    n, lab, st, _ = cv2.connectedComponentsWithStats(lnd, connectivity=4)
    for i in range(1, n):
        if st[i, 4] * q * q < 260: lnd[lab == i] = 0
    def lines(mask, lev, wd, k, amp=.35, minlen=60):
        cs, _ = cv2.findContours(cv2.resize((mask > lev).astype(np.uint8) * 255, None, fx=2, fy=2, interpolation=cv2.INTER_LINEAR) // 128 * 255, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
        for c in cs:
            c = c[:, 0].astype(float) * q / 2
            if len(c) * q / 2 < minlen: continue
            c = np.c_[np.convolve(np.r_[c[-8:, 0], c[:, 0], c[:8, 0]], np.ones(9) / 9, 'same')[8:-8], np.convolve(np.r_[c[-8:, 1], c[:, 1], c[:8, 1]], np.ones(9) / 9, 'same')[8:-8]][::3]; ins = (c[:, 0] > IN + 17) & (c[:, 0] < SW - IN - 17) & (c[:, 1] > IN + 17) & (c[:, 1] < SH - IN - 49); run = []
            for i, p in enumerate(c):
                if ins[i] and not (505 < p[0] < 1055 and p[1] < 98) and np.hypot(p[0] - ROSE[0], p[1] - ROSE[1]) > 62: run.append(p)
                elif len(run) > 3: P.line(run, wd, k, amp, .3); run = []
                else: run = []
            if len(run) > 3: P.line(run, wd, k, amp, .3)
    if not r.get('nocoast'):
        lines(lnd.astype(np.float32), .5, 1.7, .95 * K); ds = cv2.distanceTransform(1 - lnd, cv2.DIST_L2, 5) * q
        for i, (d, wd, k) in enumerate(((4.5, .75, .75), (9.5, .65, .62), (16, .55, .5), (24.5, .5, .38), (36, .45, .28))): lines(ds, d, wd, k * K, .5 + .1 * i, 90)
        wash = np.exp(-np.maximum(ds - 2, 0) / 26) * (1 - lnd) * .55 + (1 - lnd) * .16; P.wash = cv2.resize(cv2.GaussianBlur(wash.astype(np.float32), (0, 0), 1.2), (w, h), interpolation=cv2.INTER_LINEAR)   # a green-blue wash laid along the shore
        # beaches: a dotted line just inside the shore, and rivers down to it
        dl = cv2.distanceTransform(lnd, cv2.DIST_L2, 5) * q
        for _ in range(7):
            for t in range(60):
                x, y = P.r.uniform(80, SW - 80), P.r.uniform(80, SH - 120)
                if dl[int(y / q), int(x / q)] > 70 and not clear(x, y, 20): break
            else: continue
            p = np.array([x, y]); path = [p]; a = P.r.uniform(0, 6.28)
            for i in range(90):
                gx = cv2.getRectSubPix(dl, (9, 9), (float(p[0] / q), float(p[1] / q))); g = -np.array([gx[:, -1].mean() - gx[:, 0].mean(), gx[-1].mean() - gx[0].mean()]); g = g / (np.hypot(*g) + 1e-3); a = a + P.r.normal(0, .55); d = g * .75 + np.array([np.cos(a), np.sin(a)]) * .6; p = p + d / (np.hypot(*d) + 1e-3) * 7
                if not (IN + 10 < p[0] < SW - IN - 10 and IN + 10 < p[1] < SH - IN - 46) or clear(p[0], p[1], 6) or lnd[int(p[1] / q), int(p[0] / q)] == 0: break
                path.append(p)
            if len(path) > 8: c = P.curve(path, 3); P.line(c, 1.05, .72, .3, .95); P.line(c[len(c) // 3:] + [1.8, .9], .75, .6, .3, .95)
    if r.get('orbits'):
        for i, rr in enumerate((95, 150, 212, 290, 385)): a = np.radians(np.linspace(P.r.uniform(0, 90), P.r.uniform(250, 400), 90)); P.line(np.c_[1010 + np.cos(a) * rr, 400 + np.sin(a) * rr * .62], .7, .42, .25); b = a[P.r.integers(10, 80)]; P.line(G.arc(1010 + np.cos(b) * rr, 400 + np.sin(b) * rr * .62, 4, 4, 0, 360, 12), 1.2, .6, .05, closed=True)
    if r.get('star'):
        for i in range(24): a = np.radians(i * 15); L = 74 if i % 2 else 112; c = np.array([1180, 190.]); P.line([c + np.array([np.cos(a), np.sin(a)]) * 30, c + np.array([np.cos(a), np.sin(a)]) * L], .8, .5, .15, .95)
        P.fill(G.arc(1180, 190, 21, 21, 0, 360, 30) + P.r.normal(0, .8, (30, 2)), .8)
    if r.get('wheel'):
        for rr in (120, 128, 190): P.line(G.arc(430, 430, rr, rr * .7, 0, 360, 80), .75, .42, .3, closed=True)
        for i in range(16): a = np.radians(i * 22.5); P.line([(430 + np.cos(a) * 128, 430 + np.sin(a) * 90), (430 + np.cos(a) * 190, 430 + np.sin(a) * 133)], .7, .4, .15)
    todo = []; taken = []
    for name, fam, mem, sz, on in r['items']:
        for _ in range(fam):
            for t in range(80):
                x, y = P.r.uniform(60, SW - 60), P.r.uniform(70, SH - 80)
                if clear(x, y, sz) or lnd[int(y / q), int(x / q)] != on: continue
                if name in ('serpent', 'boil', 'ship:1') and lnd[int(max(0, y - sz * .6) / q):int((y + sz * .35) / q), int((x - sz * (1.05 if name == 'serpent' else .7)) / q):int((x + sz * (1.7 if name == 'serpent' else .7)) / q)].any(): continue   # room in the open sea
                if any(np.hypot(x - a, (y - b) * 1.3) < (sz + c) * .85 for a, b, c in taken): continue
                break
            else: continue
            taken.append((x, y, sz * (.7 + .18 * mem)))
            for j in range(mem):
                xx, yy = (x, y) if j == 0 else (x + P.r.normal(0, .42 * sz * mem ** .55), y + P.r.normal(0, .20 * sz * mem ** .5)); ss = sz * P.r.uniform(.8, 1.12) * (1 if j == 0 else .9)
                if clear(xx, yy, ss) or lnd[int(min(gh - 1, yy / q)), int(min(gw - 1, xx / q))] != on: continue
                todo.append((yy, xx, ss, name))
    for yy, xx, ss, name in sorted(todo): nm, _, fl = name.partition(':'); getattr(G, nm)(P, xx, yy, ss, .74, *([True] if fl else []))
    notes(P, r['seed'], taken)
    return P
def scribble(P, x, y, w, k=.6, h=3.2):
    """a line of quick writing nobody could read: loops and strokes only"""
    X = x
    while X < x + w:
        L = P.r.uniform(9, 30); L = min(L, x + w - X); n = max(6, int(L / 1.1)); t = np.linspace(0, 1, n); a = np.abs(np.interp(t * L / 3.0, np.arange(24), P.r.uniform(.2, 1, 24))); yy = y - h * a * np.abs(np.sin(t * L / 1.7 + P.r.uniform(0, 3))); 
        if P.r.random() < .5: j = P.r.integers(1, n - 1); yy[j] -= h * 1.3
        if P.r.random() < .35: j = P.r.integers(1, n - 1); yy[j] += h * 1.1
        P.line(np.c_[X + t * L + .7 * np.sin(t * L * 1.9), yy], .62, k, .06, .4, step=1.0); X += L + P.r.uniform(3, 6)
def notes(P, sd, taken):
    """a few hands' worth of notes in the empty places, with a pointer to what they are about; one mark in red"""
    done = 0
    for t in range(400):
        x, y = P.r.uniform(120, SW - 230), P.r.uniform(110, SH - 100)
        if clear(x - 5, y, 26) or clear(x + 105, y, 26) or any(a - c < x + 100 and x - 6 < a + c and b - c * 1.1 < y + 14 and y - 12 < b + c * .5 for a, b, c in taken): continue
        n = P.r.integers(2, 4)
        for i in range(n): scribble(P, x, y + i * 7.5, P.r.uniform(52, 96) * (1 if i < n - 1 else .6), .62)
        a = P.r.uniform(2.6, 3.7); s = np.array([x - 5, y + 2]); P.line(P.curve([s, s + np.array([np.cos(a), np.sin(a) * .6]) * 14, s + np.array([np.cos(a), np.sin(a)]) * 28], 5), .7, .55, .1, .8); taken.append((x + 45, y + 5, 52)); done += 1
        if done == 6: break
    for t in range(100):
        x, y = P.r.uniform(200, SW - 200), P.r.uniform(140, SH - 140)
        if clear(x, y, 20) or any(np.hypot(x - a, y - b) < c * .7 for a, b, c in taken): continue
        P.line(G.arc(x, y, 9, 8, 20, 395, 24), 1.3, .62, .2, .6, red=True); break
def finish(P, crease, S, ink=0x4a3018, red=0x9c3d2b, k=.74):
    """iron-gall ink sinks in, dries darker at its edges, breaks where the paper is folded, and has faded with the years"""
    H, WW = P.a.shape; n = noise(WW, H, 26 * S, 5, 3); g = noise(WW, H, 1.6 * S, 6, 1); fade = (.62 + .62 * n) * (.82 + .36 * g) * (1 - .82 * crease); a = P.a; soft = cv2.GaussianBlur(a, (0, 0), 1.1 * S); al = np.clip(np.maximum(a, soft * .30) * fade * k, 0, 1); ar = np.clip(np.maximum(P.red, cv2.GaussianBlur(P.red, (0, 0), S) * .3) * fade, 0, 1); c = hexc(ink) * np.ones((H, WW, 1), np.float32); t = al + ar * (1 - al); col = (hexc(red) * ar[..., None] + c * (al * (1 - ar))[..., None]) / np.maximum(t, 1e-4)[..., None]
    ws = getattr(P, 'wash', None)
    if ws is not None:
        X, Y = np.meshgrid(np.arange(WW, dtype=np.float32) / S, np.arange(H, dtype=np.float32) / S); m = sst(IN + 15, IN + 18, np.minimum(np.minimum(X, SW - X), Y)) * sst(SH - IN - 47, SH - IN - 50, Y) * sst(58, 74, np.hypot(X - ROSE[0], Y - ROSE[1])); box = np.maximum(np.maximum(505 - X, X - 1055), Y - 98); m = m * sst(-14, 14, box); b = np.clip(ws * m * (.55 + .8 * noise(WW, H, 34 * S, 77, 4)) * .62 * (1 - .4 * crease), 0, .6); t2 = t + b * (1 - t); col = (col * t[..., None] + hexc(0x5f7c78) * (b * (1 - t))[..., None]) / np.maximum(t2, 1e-4)[..., None]; t = t2
    return np.dstack([np.where(t[..., None] > 1e-3, col, hexc(ink)), t])
def border(P, S):
    """the neat line: a heavy rule, a scale ladder of degrees, a fine rule; and the ruled key along the foot"""
    a = IN
    for d, w, k in ((0, 2.3, .95), (4.5, .75, .85), (12, .9, .9), (15.5, .55, .7)): P.line([(a + d, a + d), (SW - a - d, a + d)], w, k, .4, .0, step=16); P.line([(SW - a - d, a + d), (SW - a - d, SH - a - d)], w, k, .4, 0, step=16); P.line([(SW - a - d, SH - a - d), (a + d, SH - a - d)], w, k, .4, 0, step=16); P.line([(a + d, SH - a - d), (a + d, a + d)], w, k, .4, 0, step=16)
    st = 26.; o0, o1 = a + 5.4, a + 11.2; m = P.r
    def cell(p0, p1, q1, q0): P.fill(np.array([p0, p1, q1, q0]) + m.normal(0, .35, (4, 2)), .80 * m.uniform(.85, 1.05))
    for i, x in enumerate(np.arange(a + 12, SW - a - 12, st)):
        if i % 2: x1 = min(x + st, SW - a - 12); cell((x, o0), (x1, o0), (x1, o1), (x, o1)); cell((x, SH - o0), (x1, SH - o0), (x1, SH - o1), (x, SH - o1))
    for i, y in enumerate(np.arange(a + 12, SH - a - 12, st)):
        if i % 2: y1 = min(y + st, SH - a - 12); cell((o0, y), (o1, y), (o1, y1), (o0, y1)); cell((SW - o0, y), (SW - o1, y), (SW - o1, y1), (SW - o0, y1))
    for x in (a + 8.3, SW - a - 8.3):
        for y in (a + 8.3, SH - a - 8.3): P.wipe(G.arc(x, y, 11.5, 11.5, 0, 360, 28)); P.line(G.arc(x, y, 11.5, 11.5, 0, 360, 28), 1.4, .9, .15, closed=True); P.line(G.arc(x, y, 7.6, 7.6, 0, 360, 22), .7, .8, .1, closed=True); [P.line([(x + np.cos(t) * 2, y + np.sin(t) * 2), (x + np.cos(t) * 11, y + np.sin(t) * 11)], 1.3 if i % 2 == 0 else .7, .85, .05, .9) for i, t in enumerate(np.arange(8) * np.pi / 4)]
    y = SH - a - 47; P.line([(a + 18, y), (SW - a - 18, y)], 1.1, .8, .5, .2, step=16); P.line([(a + 18, y + 3.4), (SW - a - 18, y + 3.4)], .5, .65, .4, .2, step=16)
def base(S):
    w, h = int(SW * S), int(SH * S); pg, cr, ed = paper(w, h, S, 11, (4, 2), 9, stains=((1330, 690, 74, .62), (560, 610, 40, .34), (1190, 250, 52, .30)), wax=((214, 214, 5.5), (226, 226, 2.6), (1408, 610, 4.2)), soot=((905, 585, 33, .62), (928, 598, 33, .42)))
    P = Pen(w, h, S, 2); border(P, S); R = Pen(w, h, S, 4); c = np.array(ROSE, float)
    for i in range(32):   # rhumb lines, ruled fine from the compass
        a = np.radians(i * 11.25 + .0); d = np.array([np.cos(a), np.sin(a)]); t = 9999.
        for ax, lo, hi in ((0, IN + 17, SW - IN - 17), (1, IN + 17, SH - IN - 50)):
            if abs(d[ax]) > 1e-6: t = min(t, ((hi if d[ax] > 0 else lo) - c[ax]) / d[ax])
        if t > 66:
            p0, p1 = c + d * 55, c + d * t; R.line([p0, p1], .62 if i % 4 else .85, .34 if i % 4 else .46, .22, .1, step=30, red=(i % 8 == 4))
    for L in (R.a, R.red): L[int(12 * S):int(98 * S), int(505 * S):int(1055 * S)] = 0
    P.a = np.maximum(P.a, R.a); P.red = np.maximum(P.red, R.red); np.save(os.path.join(a_.tmp, 'crease_%g.npy' % S), cr.astype(np.float16)); ik = finish(P, cr, S, 0x35210f, k=.88); al = ik[..., 3:]; rgb = pg[..., :3] * (1 - al) + ik[..., :3] * al * (.55 + .45 * pg[..., :3] / .9); A0 = pg[..., 3]; sh = cv2.GaussianBlur(np.roll(A0, (int(5 * S), int(3.5 * S)), (0, 1)), (0, 0), 4 * S) * .75 * (1 - A0); al = A0 + sh * (1 - A0); return np.dstack([rgb * (A0 / np.maximum(al, 1e-4))[..., None], al])   # with its shadow on the table
def writ(S):
    """sheet.png: the same paper without a map, for every screen that is written on it (1508 x 940)"""
    global SW, SH
    SW, SH = 1508, 940; w, h = int(SW * S), int(SH * S); pg, cr, ed = paper(w, h, S, 23, (3, 3), 9, stains=((1345, 120, 60, .5), (160, 830, 84, .5)), wax=((1330, 838, 5.2), (1341, 850, 2.6)), soot=((190, 210, 33, .40),), wear=.8, dark_edge=.95, wrinkle=.30, mottle=.50, fold=.55, holes=False); P = Pen(w, h, S, 6); a = IN
    for d, wd, k in ((0, 2.1, .95), (5, .7, .8)): P.line([(a + d, a + d), (SW - a - d, a + d)], wd, k, .5, 0, step=16); P.line([(SW - a - d, a + d), (SW - a - d, SH - a - d)], wd, k, .5, 0, step=16); P.line([(SW - a - d, SH - a - d), (a + d, SH - a - d)], wd, k, .5, 0, step=16); P.line([(a + d, SH - a - d), (a + d, a + d)], wd, k, .5, 0, step=16)
    for x, sx in ((a, 1), (SW - a, -1)):   # penwork at the corners: a knot and three leaves run out along each rule
        for y, sy in ((a, 1), (SH - a, -1)):
            P.wipe(G.arc(x + sx * 2.5, y + sy * 2.5, 13, 13, 0, 360, 28)); T = lambda q: np.array([(x + sx * u, y + sy * v) for u, v in q])
            for fl in (0, 1):
                F = (lambda q: T([(v, u) for u, v in q])) if fl else T; P.line(P.curve(F([(-6, 3), (4, -6), (15, -1), (11, 10), (0, 11), (2, 4), (16, 6), (40, 9), (58, 6)]), 7), 1.15, .9, .1); [P.line(P.curve(F([(u, 8), (u + 6, 12 + 1.5 * i), (u + 15, 11), (u + 7, 8.5), (u, 8)]), 5), .8, .85, .05, step=2) for i, u in enumerate((22, 36, 49))]
            P.line(G.arc(x + sx * 7, y + sy * 7, 2.2, 2.2, 0, 360, 10), 1.6, .9, 0)
    ik = finish(P, cr, S, 0x35210f, k=.86); al = ik[..., 3:]; return np.dstack([pg[..., :3] * (1 - al) + ik[..., :3] * al * (.55 + .45 * pg[..., :3] / .9), pg[..., 3]])
def save(im, p, q=90): Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(p, **(dict(quality=q, method=5, alpha_quality=95) if p.endswith('webp') else dict(optimize=True))); print(p, im.shape[1::-1], os.path.getsize(p) // 1024, 'KB')
if __name__ == '__main__':
    A = argparse.ArgumentParser(); A.add_argument('what'); A.add_argument('worlds', nargs='*'); A.add_argument('--s', type=float, default=2.5); A.add_argument('--out', default=OUT); A.add_argument('--tmp', default='/tmp'); a_ = A.parse_args(); os.makedirs(a_.out + '/land', exist_ok=True)
    if a_.what in ('base', 'all'): save(base(a_.s), a_.out + '/chart.webp')
    if a_.what in ('writ', 'all'): save(writ(a_.s), a_.out + '/sheet.png')
    if a_.what in ('land', 'all'):
        cr = np.load(os.path.join(a_.tmp, 'crease_%g.npy' % a_.s)).astype(np.float32)
        for k in (a_.worlds or W): save(finish(land(k, a_.s), cr, a_.s, k=.70), '%s/land/%s.webp' % (a_.out, k), 88)
