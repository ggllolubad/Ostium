#!/usr/bin/env python3
"""The album's small pieces in the ink hand (2026-12-23), over the ones card_album.py drew: the six rarity tokens, the iron
ring that shuts the book, the three roundels that are not a calling (cut from the icons, which are modelled), the note
and the slip, and the leaf corners without the stray shadow at their far edge. Into assets/art/ui/album/.
Run: python3 tools/art/ui/album_bits.py   (after card_album.py and seals.py)"""
import os, sys
import numpy as np, cv2
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, os.path.join(H, "..")]
import seals as Q
from seals import hexc, ss, blur, fbm, light, steps, tone, strokes, put, INK, L
from PIL import Image
ART = os.path.join(H, "..", "..", "..", "assets", "art"); OUT = os.path.join(ART, "ui", "album"); Q.OUT = OUT
hv = L + np.array([0, 0, 1]); hv /= np.linalg.norm(hv)

def metal(h, m, cols, seed, rust=.0, k=.030, size=1.):
    n = light(h, k); df = (n * L).sum(2); sp = np.clip((n * hv).sum(2), 0, 1); H_, W = h.shape; nn = fbm(H_, W, 120, seed)
    v = np.clip(df * .95 + (nn - .5) * .22, 0, 1); c = tone(steps(v, (.22, .42, .62, .80), .05) * .8 + v * .2, [hexc(x) for x in cols])
    r = ss(.60, .74, fbm(H_, W, 50, seed + 3)) * rust; c = c * (1 - r[..., None]) + hexc("6a3416") * (.35 + .9 * v[..., None]) * r[..., None]
    g = steps(sp ** 26, (.42, .74), .06) * .6 * (1 - r); c = c + (hexc("fff2dc") - c) * g[..., None]
    s = strokes((H_, W), m, np.clip(.95 - v * 1.3, 0, 1), 13. * size, 128, seed + 5, 2.6 * size); return c * (1 - .5 * s[..., None]) + INK * .5 * s[..., None]

def finish(c, m, d, name, size, sh=(15, 10), w0=4.6):
    """ink round it (d: px in from the edge), its shadow, saved small"""
    N, W = m.shape; y, x = np.mgrid[0:N, 0:W].astype(np.float32); w = w0 * (1 + .55 * ss(-.5, .6, ((x / W - .5) * .55 + (y / N - .5) * .62) * 2)); ln = (1 - ss(w - 1.2, w + .6, d)) * m
    c = c * (1 - ln[..., None]) + INK * ln[..., None]; im = np.zeros((N, W, 4), np.float32)
    put(im, hexc("0c0603"), blur(cv2.warpAffine(m, np.float32([[1, 0, sh[1]], [0, 1, sh[0]]]), (W, N)), 9) * .55); put(im, c, m); Q.save(im, name, size)

def mark(k, N, cx, cy, r):
    """what is struck on each token: the door, one pip, two, three, the forked road, the flame"""
    m = np.zeros((N, N), np.uint8); A = dict(lineType=cv2.LINE_AA, shift=4); P = lambda x, y: (int((cx + x * r) * 16), int((cy + y * r) * 16)); poly = lambda p, v=255: cv2.fillPoly(m, [np.array([P(*q) for q in p], np.int32)], v, **A)
    if k == "S": return Q.door(N, N, cx, cy, r * .98)
    if k in "CUR":
        n = "CUR".index(k) + 1
        for i in range(n):
            a = -np.pi / 2 + i * 2 * np.pi / n; e = 0 if n == 1 else .44; cv2.circle(m, P(np.cos(a) * e, np.sin(a) * e + (.07 if n == 3 else 0)), int(r * (.30 if n == 1 else .25) * 16), 255, -1, **A)
    if k == "X":
        def road(p):
            p = np.array(p, float); t = np.linspace(0, 1, 30)[:, None]; q = (1 - t) ** 2 * p[0] + 2 * t * (1 - t) * p[1] + t * t * p[2]; d = np.gradient(q, axis=0); d /= np.hypot(*d.T)[:, None]; o = np.c_[-d[:, 1], d[:, 0]] * .12; poly(np.vstack([q + o, (q - o)[::-1]]))
        road([(0, .72), (0, .2), (-.50, -.62)]); road([(0, .72), (0, .2), (.50, -.62)])
    if k == "L":
        t = np.linspace(0, 1, 40); w = .52 * np.sin(np.pi * t ** 1.5) ** .9; yy = -.80 + 1.45 * t; s = .16 * np.sin(t * 5.2 + .4) * (1 - t); poly(list(zip(s - w, yy)) + list(zip((s + w)[::-1], yy[::-1])))
    return m.astype(np.float32) / 255

def coins():
    M = {"S": ("0f1012", "26282c", "44474d", "6d7178", "a2a6ac"), "C": ("1b1915", "39362f", "625d53", "8f897c", "c2bcae"), "U": ("241207", "4d2a12", "80502a", "b17a42", "e0b078"),
         "R": ("23272d", "4c535c", "828b96", "b9c1ca", "eff3f6"), "X": ("241207", "4d2a12", "80502a", "b17a42", "e0b078"), "L": ("0b0706", "1f1512", "3a2a23", "5d463a", "8b6d5a")}
    N = 912; y, x = np.mgrid[0:N, 0:N].astype(np.float32); cx = cy = N * .488; r0 = N * .394; an = np.arctan2(y - cy, x - cx); rr = np.hypot(x - cx, y - cy)
    for i, (k, cols) in enumerate(M.items()):
        e = r0 * (1 + .012 * np.sin(an * 3 + i * 1.7) + .008 * np.sin(an * 7 + i)) + (fbm(N, N, 60, 40 + i) - .5) * 9; d = e - rr; m = ss(0, 3, d)
        g = blur(mark(k, N, cx, cy, r0 * .60), 3.4); lump = fbm(N, N, 90, 50 + i) - .5; bead = np.cos(an * 44) * .5 + .5; rb = np.exp(-((d - 74) / 9) ** 2)   # struck by hand: a beaded ring, not quite true
        h = ss(0, 18, d) * 34 - ss(40, 54, d) * 24 + rb * bead * 13 + g * 44 + lump * 5 * (1 - .6 * g) + (fbm(N, N, 22, 60 + i) - .5) * 1.0; c = metal(blur(h, 2.6), m, cols, 70 + i, rust=.0 if k in "RL" else .22, k=.034)
        if k == "L": q = blur(mark(k, N, cx, cy, r0 * .56), 5); c = c * (1 - .92 * q[..., None]) + tone(q * (.45 + .55 * ss(r0 * .5, -r0 * .4, y - cy)), [hexc(z) for z in ("5e1c08", "b2491a", "f0912a", "ffd98a")]) * .92 * q[..., None]
        moat = np.clip(blur(g, 9) - g, 0, 1) * 1.5; c = c * (1 - .55 * np.clip(moat, 0, 1)[..., None]); edge = ss(.35, .5, g) * ss(.65, .5, g); c = c * (1 - .75 * edge[..., None]) + INK * .75 * edge[..., None]
        finish(c, m, d, "coin_%s.png" % k, (228, 228))

def ring():
    N = 920; y, x = np.mgrid[0:N, 0:N].astype(np.float32); cx, cy = N * .5, N * .575; rr = np.hypot(x - cx, (y - cy) * .97); wob = (fbm(N, N, 120, 5) - .5) * 8
    d = 52 + wob - np.abs(rr - 262); band = 26 - np.abs(d - 40)   # a forged ring in a plate with one clinched nail
    px, py = np.abs(x - cx) - 128, np.abs(y - 128) - 92; pl = -np.hypot(np.maximum(px + 22, 0), np.maximum(py + 22, 0)) - np.minimum(np.maximum(px + 22, py + 22), 0) + 22 + wob * .6
    kn = 60 - np.hypot(x - cx, y - 220) * 1.; D = np.maximum(np.maximum(d, pl), 0); m = np.maximum(ss(0, 3, d), ss(0, 3, pl)); top = pl > 0
    h = np.where(top, ss(0, 16, pl) * 26 + 24, np.sqrt(np.clip(1 - ((rr - 262) / 54) ** 2, 0, 1)) * 62); nail = np.clip(1 - (np.abs(x - cx) + np.abs(y - 118)) / 62, 0, 1); h = h + np.minimum(nail * 2.2, .9) * 26 + (fbm(N, N, 70, 9) - .5) * 9 + (fbm(N, N, 16, 11) - .5) * .8
    c = metal(blur(h, 3.0), m, ("0e0d0d", "242323", "434447", "6b6d71", "a5a8ac"), 21, rust=.6, k=.030); cross = ((pl > 0) & (pl < 5) & (d > 5)); c[cross] = INK
    finish(c, m, np.where(top, pl, d), "ring.png", (230, 230), sh=(20, 13))

def roundels():
    for n, ic, k in (("emblem_worlds", "n_start", .98), ("emblem_neutral", "rl_wreckers_lantern", .98), ("emblem_grim", "s_silence", .92)):
        i = Image.open(os.path.join(ART, "icons", ic + ".png")).convert("RGBA"); a = i.getchannel("A").point(lambda v: 255 if v > 150 else 0); i.putalpha(i.getchannel("A").point(lambda v: max(0, min(255, int((v - 110) * 255 / 90))))); i = i.crop(a.getbbox()); s = 240 * k * .80 / max(i.size); i = i.resize((round(i.width * s), round(i.height * s)), Image.LANCZOS)
        o = Image.new("RGBA", (240, 240), (0, 0, 0, 0)); o.alpha_composite(i, ((240 - i.width) // 2, (240 - i.height) // 2)); o.save(os.path.join(OUT, n + ".png"), optimize=True); print("wrote", n)

def papers():
    """the sealed note in a place still to be earned, and the slip a card's record is written on: the chart's own rag paper
    (tools/art/chart/paper.py), drawn at 3x and 2.4x, under the seal every other paper in the game wears"""
    sys.path.insert(0, os.path.join(H, "..", "chart")); from paper import paper
    s = Image.open(os.path.join(ART, "ui", "seal_door.png")).convert("RGBA")
    def lay(w, h, S, margin, off, name, seal, at, rules=None, **k):
        W, Hh = round(w * S), round(h * S); b = round(margin * S); pg, _, edge = paper(W - 2 * b, Hh - 2 * b, S, margin=2.2, holes=False, **k); P = np.zeros((Hh, W, 4), np.float32); P[b:Hh - b, b:W - b] = pg; a = P[..., 3]
        im = np.zeros((Hh, W, 4), np.float32); put(im, hexc("0c0603"), blur(cv2.warpAffine(a, np.float32([[1, 0, off * .7 * S], [0, 1, off * S]]), (W, Hh)), off * 1.1 * S) * .62)
        c = P[..., :3]; inn = np.clip(a - cv2.erode(a, np.ones((3, 3))), 0, 1); c = c * (1 - .55 * cv2.GaussianBlur(inn, (0, 0), .7)[..., None])   # the pen finds the sheet's edge
        if rules:
            r = np.zeros((Hh, W), np.float32); g = np.random.default_rng(4)
            for x0, y0, x1, y1, wd in rules:   # Lucan's red ruling, by hand: it swells, starves and never quite meets at the corners
                n = int(max(abs(x1 - x0), abs(y1 - y0)) / 7) + 2; t = np.linspace(0, 1, n); wob = np.cumsum(g.normal(0, .07, n)); wob -= np.linspace(wob[0], wob[-1], n); px, py = x0 + (x1 - x0) * t + (wob if x0 == x1 else 0), y0 + (y1 - y0) * t + (wob if y0 == y1 else 0)
                for q in range(n - 1): cv2.line(r, (int(px[q] * S * 16), int(py[q] * S * 16)), (int(px[q + 1] * S * 16), int(py[q + 1] * S * 16)), float(np.clip(.62 + .3 * np.sin(q * .21 + x0) + g.normal(0, .06), .3, .95)), max(1, round(wd * S)), cv2.LINE_AA, 4)
            c = c * (1 - r[..., None] * .8) + hexc("8e2418") * r[..., None] * .8
        put(im, c, a); u = Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8), "RGBA"); q = round(seal * S); u.alpha_composite(s.resize((q, q), Image.LANCZOS), (round(at[0] * S - q / 2), max(0, round(at[1] * S - q / 2)))); u.save(os.path.join(OUT, name), optimize=True); print("wrote", name, u.size)
    lay(124, 92, 3., 4, 2.6, "note.png", 25, (102, 49), seed=31, folds=(2, 1), wear=.10, dark_edge=.45, wrinkle=.4, mottle=.45, fold=.7)
    lay(440, 620, 2.4, 8, 8, "slip.png", 50, (220, 22), seed=47, folds=(1, 1), wear=.5, dark_edge=.8, wrinkle=.16, mottle=.55, fold=0,
        rules=[(34, 92, 406, 91.6, .9), (34, 96, 406, 96.2, .6), (34, 560, 406, 560.3, .6), (34, 564.4, 406, 564, .9), (34.3, 97, 34, 559, .5), (406, 97, 405.8, 559, .5)])

if __name__ == "__main__":
    A = sys.argv[1:] or ["coins", "ring", "roundels", "papers", "curl"]
    for a in A:
        if a == "curl":
            import card_album as C; C.make_curl()
        else: globals()[a]()
