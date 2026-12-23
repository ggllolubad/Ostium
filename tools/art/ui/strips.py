#!/usr/bin/env python3
"""Buttons that are things, for scripts/ink_box.gd (2026-12-23): long pieces with a left end, a body and a right end. The
body is a piece of its middle as long as the button needs, another piece for each button, and the ends are laid over it
(they fade out over F stage px), so nothing is stretched. In the ink hand of the shop panels, at 4K density. Run: python3 tools/art/ui/strips.py [kind ...]
  ink/scroll_s*.png  vellum ribbon, its tails tucked level: the everyday action
  ink/banner*.png    the same ribbon dyed crimson, gilt rules, tails hanging: what moves the game on
  ink/tongue*.png    a leather index tongue, tongue_on for the open one
  ink/wash*.png      thin red ink over a line of a list, wash_on for the one picked
  shop/plate*.png    riveted iron (smithy, sacristy, chapter house)    shop/tag*.png   paper tag on twine (books, infirmary)
  shop/slate*.png    framed slate (cellar)      mark/groove.png, groove_fill.png   a slider's channel
Picture: [left end A + F] 2 [body M] 2 [right end F + B], H high; the button's own box is y T..T+FH. See ink_box.gd STRIPS.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

F = 14
GEO = {   # A left end, M body, B right end, H height, T top of the face, FH height of the face
    "scroll_s": (34, 330, 34, 54, 8, 30), "banner": (34, 330, 34, 60, 8, 33),
    "plate": (22, 330, 22, 58, 5, 46), "tag": (40, 320, 16, 54, 6, 40), "slate": (16, 300, 16, 58, 5, 46), "tongue": (30, 190, 40, 68, 4, 56), "wash": (30, 330, 30, 44, 4, 36), "groove": (9, 330, 9, 16, 3, 10), "groove_fill": (9, 330, 9, 16, 3, 10)}
RUB = (0.60, 0.115, 0.075)

def cut(p, kind, name):
    """the drawn thing (A + M + B long) into its picture: left end, body, right end; the ends fade out over the body"""
    A, M, B, H, T, FH = GEO[kind]
    out = Pic(A + F + 2 + M + 2 + F + B, H); f = px(F)
    def put(x, to, n, fade):
        i, o = px(x), px(to); n = min(px(n), out.a.shape[1] - o, p.a.shape[1] - i); al = p.a[:, i:i + n].copy()
        # only the solid thing passes over; its shadow there is the body's own, or it would be laid twice
        if fade: t = slice(n - f, n) if fade < 0 else slice(0, f); al[:, t] *= np.linspace(*((1, 0) if fade < 0 else (0, 1)), f)[None] * (al[:, t] > 0.93)
        out.rgb[:, o:o + n] = p.rgb[:, i:i + n]; out.a[:, o:o + n] = al
    put(0, 0, A + F, -1); put(A, A + F + 2, M, 0); put(A + M - F, A + F + M + 4, F + B, 1)
    out.save(name)

def rect_pts(x0, y0, x1, y1, amp, seed, n=60):
    """an oblong with a hand-cut edge, clockwise from the upper left; also its four sides"""
    r = lambda k: wob(n, 1, 9, seed + k) * amp
    tx = np.linspace(x0, x1, n); ty = np.linspace(y0, y1, 12); s = lambda k: wob(12, 1, 4, seed + k) * amp * 0.6
    top = list(zip(tx, y0 + r(1))); rt = list(zip(x1 + s(2), ty)); bt = list(zip(tx[::-1], y1 + r(3))); lf = list(zip(x0 + s(4), ty[::-1]))
    return top, rt, bt, lf

STATES = {"": dict(k=1.0), "_hover": dict(k=1.07, warm=1, mark=1), "_down": dict(k=0.84, dy=1.4), "_off": dict(k=0.80, grey=0.7, inka=0.6)}

def finish(p, st):
    k = st["k"]; g = st.get("grey", 0)
    if g:
        lum = p.rgb.mean(2, keepdims=True); p.rgb = p.rgb * (1 - g) + lum * np.array([1.0, 0.965, 0.90]) * g
    if st.get("warm"): p.rgb = p.rgb * np.array([1.02, 0.995, 0.95])

def drop(p, m, st, a=0.5):
    dy = 2.6 if not st.get("dy") else 1.0
    p.over((0.03, 0.02, 0.012), blur(shift(m, 1.2 * D, dy * D), 1.8 * D) * a)

def lozenge(pen, x, y, r): pen.poly([(x - r * 0.8, y), (x, y - r), (x + r * 0.8, y), (x, y + r)]); return pen

# ---------------------------------------------------------------- the ribbons
def ribbon(kind, state):
    st = STATES[state]; A, M, B, H, T, FH = GEO[kind]; W = A + M + B; red = kind == "banner"; seed = 40 if red else 20
    p = Pic(W, H); dy = st.get("dy", 0); y0, y1 = T + dy, T + FH + dy; x0, x1 = 17, W - 17; h, w = px(H), px(W)
    hang = 9.5 if red else 3.2       # how far the tails lie below the face
    ia = st.get("inka", 1.0)
    face = rect_pts(x0, y0, x1, y1, 0.2, seed); fm = p.pen().poly([q for s in face for q in s]).get()
    tails = []
    for sx in (1, -1):
        X = lambda v: v if sx == 1 else W - v
        t0, t1 = y0 + hang, y1 + hang - (0 if red else 2.4) ; t0 = t0 if red else y0 + 2.6
        tail = [(X(27), t0), (X(1.8), t0 - 1.6), (X(9.6), (t0 + t1) / 2 + 0.6), (X(2.4), t1 + 1.2), (X(27), t1)]
        fold = [(X(17), y1 - 0.4), (X(27), t1), (X(27), y1 - 0.4)]
        tails.append((sx, X, tail, fold, t0, t1))
    tm = p.pen()
    for _, _, tail, fold, _, _ in tails: tm.poly(tail).poly(fold)
    tm = tm.get(); drop(p, np.maximum(fm, tm), st, 0.55 if red else 0.45)
    mat = cloth(h, w, seed, "7d1611") if red else paper(h, w, seed, "f2e0b6")
    # the tails lie behind, in the face's shadow, darkest at the fold
    xx = np.arange(w)[None] / D; near = np.exp(-np.minimum(np.abs(xx - x0), np.abs(xx - x1)) / 6.0)
    p.over(mat * ((0.66 if red else 0.80) - 0.34 * near)[..., None] * st["k"] ** 0.6, tm)
    q = p.pen()
    for sx, X, tail, fold, t0, t1 in tails:
        q.line(tail[:1] + tail[1:4] + tail[4:], 1.25, seed + sx, 0.25, 0.45)
        q.line([fold[0], fold[1]], 1.1, seed + 3 + sx, 0.1, 0.3).line([(X(27), y1), (X(27), t1)], 0.9, seed + 4, 0.1, 0.3)
    p.ink(q.get(), 0.93 * ia)
    f = p.pen()
    for sx, X, tail, fold, t0, t1 in tails: f.poly(fold)
    p.ink(f.get(), 0.62 * ia)
    q = p.pen()     # hatching out from under the face
    for sx, X, tail, fold, t0, t1 in tails:
        n = int((t1 - t0) / 2.6)
        for i in range(n):
            y = t0 + 2 + (t1 - t0 - 3) * (i + 0.5) / n; l = 5.5 if i % 2 else 8.5
            q.line([(X(17), y), (X(17 - l * 0.55), y + 0.15), (X(17 - l), y)], 0.75, seed + i, 0.12, 0.3, 1, taper=True)
    p.ink(q.get(), (0.75 if red else 0.6) * ia)
    # the face: bows to the light, turns away at its foot
    yy = np.arange(h)[:, None] / D; t = np.clip((yy - y0) / (y1 - y0), 0, 1)
    bow = 1.05 - 0.20 * t ** 2.0 - 0.10 * np.exp(-t * 9)
    rgb = mat * bow[..., None] * st["k"]
    ends = np.exp(-np.minimum(np.abs(xx - x0), np.abs(xx - x1)) / 7.0); rgb = rgb * (1 - 0.20 * ends)[..., None]
    p.over(rgb, fm); d, fc = rim(fm)
    bevel(p, fm, d, fc, 0.20, 0.26, 1.1, 2.2)
    q = p.pen()
    q.line(face[0], 1.15, seed + 1, 0, 0.4).line(face[1], 1.35, seed + 2, 0, 0.4).line(face[2], 1.9, seed + 3, 0, 0.45).line(face[3], 1.25, seed + 4, 0, 0.4)
    p.ink(q.get(), 0.94 * ia)
    if red:
        # two rules in worn gilt, with their own edge of shadow
        for y, s in ((y0 + 4.0, 1), (y1 - 4.2, 2)):
            g = p.pen().line([(x0 + 3.5, y), (x1 - 3.5, y)], 1.35, seed + 30 + s, 0.18, 0.25).get()
            sh = p.pen().line([(x0 + 3.5, y + 0.8), (x1 - 3.5, y + 0.8)], 1.4, seed + 30 + s, 0.18, 0.25).get()
            p.ink(sh, 0.55 * ia)
            wear = np.clip(0.62 + 0.55 * fbm(h, w, 7 * D, 4, seed + 60 + s), 0.12, 1)
            gold = col("d9ab54") * (1.0 if not st.get("warm") else 1.18); p.over(np.clip(gold[None, None] * (0.86 + 0.18 * grain(h, w, 1, 6, seed + 61))[..., None], 0, 1), g * wear * (1 if ia == 1 else 0.45))
        q = p.pen()
        for x in (x0 + 5.6, x1 - 5.6): lozenge(q, x, (y0 + y1) / 2, 2.7)
        lz = q.get(); p.ink(shift(lz, 0.6 * D, 0.7 * D), 0.6 * ia); p.over(col("dcb05c") * (1.15 if st.get("warm") else 0.92), lz * (0.95 if ia == 1 else 0.35))
    else:
        q = p.pen().line([(x0 + 2.2, y0 + 2.7), (x1 - 2.2, y0 + 2.7)], 0.55, seed + 30, 0.18, 0.3).line([(x0 + 2.2, y1 - 3.0), (x1 - 2.2, y1 - 3.0)], 0.55, seed + 31, 0.18, 0.3).get()
        p.ink(q, 0.55 * ia, (0.24, 0.15, 0.09))
        if st.get("mark"):
            q = p.pen()
            for x in (x0 + 5.6, x1 - 5.6): lozenge(q, x, (y0 + y1) / 2, 2.7)
            lz = q.get(); p.over(RUB, lz); p.ink(np.clip(blur(lz, 0.5 * D) * 1.6 - lz, 0, 1), 0.7)
    h2 = p.pen()        # the turned lower corners, a few strokes each
    hatch(h2, x0 + 1.5, y1 - 1, x0 + 12, y1 - 1, 7, 0.6, -6.5, seed + 70, 0.65)
    hatch(h2, x1 - 1.5, y1 - 1, x1 - 13, y1 - 1, 8, -0.6, -7.5, seed + 71, 0.7)
    p.ink(h2.get() * fm, (0.6 if red else 0.5) * ia)
    finish(p, st); cut(p, kind, "ink/%s%s.png" % (kind, state))

# ---------------------------------------------------------------- iron
def rivet(p, x, y, r, st, seed):
    n = 6; a0 = seed * 0.7; pts = [(x + np.cos(a0 + i * 6.283 / n) * r, y + np.sin(a0 + i * 6.283 / n) * r) for i in range(n)]
    s = p.pen().poly([(a + 0.7, b + 1.1) for a, b in pts]).get(); p.ink(blur(s, 0.6 * D), 0.7)
    m = p.pen().poly(pts).get(); d, fc = rim(m); base = col("6b6f7a") if seed % 3 else col("8a5a3a")
    p.over(np.clip(base[None, None] * (0.85 + 0.45 * np.clip(fc, -1, 1) * np.exp(-d / 1.6) + 0.1)[..., None], 0, 1) * st["k"], m)
    p.ink(p.pen().line(pts, 0.85, seed, 0, 0.2, closed=True).get(), 0.95)

def plate(state):
    st = STATES[state]; A, M, B, H, T, FH = GEO["plate"]; W = A + M + B; seed = 61; h, w = px(H), px(W); p = Pic(W, H); dy = st.get("dy", 0)
    x0, x1, y0, y1 = 2.5, W - 2.5, T + dy, T + FH + dy
    s = rect_pts(x0, y0, x1, y1, 0.32, seed)
    # the corners are cut
    c = 4.5; top, rt, bt, lf = s
    pts = [(x0 + c, y0)] + [q for q in top if x0 + c + 1 < q[0] < x1 - c - 1] + [(x1 - c, y0), (x1, y0 + c)] + rt[3:-3] + [(x1, y1 - c), (x1 - c, y1)] + [q for q in bt if x0 + c + 1 < q[0] < x1 - c - 1] + [(x0 + c, y1), (x0, y1 - c)] + lf[3:-3] + [(x0, y0 + c)]
    m = p.pen().poly(pts).get(); drop(p, m, st, 0.65)
    mat = iron(h, w, seed, "4b4c51", 0.5); yy = np.arange(h)[:, None] / D; t = np.clip((yy - y0) / (y1 - y0), 0, 1)
    p.over(np.clip(mat * (1.12 - 0.30 * t)[..., None] * st["k"], 0, 1), m); d, fc = rim(m)
    bevel(p, m, d, fc, 0.75, 0.5, 1.2, 2.6)
    # a hammered field inside a raised border
    fld = p.pen(); fs = rect_pts(x0 + 5.2, y0 + 5.0, x1 - 5.2, y1 - 5.4, 0.35, seed + 9); fld.poly([q for z in fs for q in z]); fm = fld.get(); d2, f2 = rim(fm)
    p.mul(1 - 0.16 * fm - 0.42 * fm * np.exp(-d2 / 1.7) * np.clip(f2, 0, 1) + 0.30 * fm * np.exp(-d2 / 1.0) * np.clip(-f2, 0, 1))
    if st.get("warm"):    # held near the fire: the lower edge takes its light
        p.rgb = np.clip(p.rgb + np.array([0.34, 0.15, 0.035]) * (m * (0.18 + 0.82 * t ** 2.2) * 0.62)[..., None], 0, 1)
    q = p.pen(); r = np.random.default_rng(seed)
    for i in range(34):   # scratches
        x = r.uniform(12, W - 26); y = r.uniform(y0 + 7, y1 - 9); l = r.uniform(4, 15); a = r.uniform(-0.6, 0.35); q.line([(x, y), (x + l * np.cos(a), y + l * np.sin(a) * 0.6)], 0.4, i, 0.1, 0.3, r.uniform(0.3, 1), taper=True)
    p.over((0.72, 0.74, 0.80), q.get() * fm * (0.30 if not st.get("grey") else 0.12))
    q = p.pen().line(pts, 1.7, seed + 3, 0, 0.4, closed=True); p.ink(q.get(), 0.96)
    p.ink(p.pen().line([z for k in fs for z in k], 0.75, seed + 4, 0, 0.45, closed=True).get(), 0.7)
    hp = p.pen()
    for i in range(6): hatch(hp, 40 + i * 58 + r.uniform(-8, 8), y1 - 6, 58 + i * 58, y1 - 6, 7, 2.2, -6.5, seed + i, 0.6)
    hatch(hp, x1 - 6, y0 + 16, x1 - 6, y1 - 7, 9, -6.5, 1.2, seed + 40, 0.65)
    p.ink(hp.get() * m, 0.5)
    for i, x in enumerate((x0 + 11.5, x1 - 11.5)): rivet(p, x, (y0 + y1) / 2, 3.5, st, 4 + i)
    finish(p, st); cut(p, "plate", "shop/plate%s.png" % state)

# ---------------------------------------------------------------- the paper tag
def tag(state):
    st = STATES[state]; A, M, B, H, T, FH = GEO["tag"]; W = A + M + B; seed = 83; h, w = px(H), px(W); p = Pic(W, H); dy = st.get("dy", 0)
    x0, x1, y0, y1 = 9.0, W - 2.5, T + dy, T + FH + dy; ia = st.get("inka", 1.0); ym = (y0 + y1) / 2
    top, rt, bt, lf = rect_pts(x0, y0, x1, y1, 0.25, seed); c = 11.0
    pts = [(x0 + c, y0)] + [q for q in top if q[0] > x0 + c + 2] + rt[1:-1] + [q for q in bt if q[0] > x0 + c + 2] + [(x0 + c, y1), (x0, y1 - c * 0.95), (x0, y0 + c * 0.95)]
    m = p.pen().poly(pts).get(); hole = p.pen().circle(x0 + 11.5, ym, 2.5).get()
    drop(p, m * (1 - hole), st, 0.42)
    mat = paper(h, w, seed, "eee0bf"); d, fc = rim(m); yy = np.arange(h)[:, None] / D; t = np.clip((yy - y0) / (y1 - y0), 0, 1)
    br = 0.24 * np.exp(-d / 4.5) * (0.8 + 0.5 * np.clip(fbm(h, w, 12 * D, 3, seed + 2), -1, 1))
    p.over(np.clip(mat * (1 - br[..., None] * np.array([0.55, 0.8, 1.1])) * (1.04 - 0.10 * t)[..., None] * st["k"], 0, 1), m); bevel(p, m, d, fc, 0.14, 0.26, 1.1, 2.2)
    # a leather washer glued round the hole
    wa = [(x0 + 11.5 + np.cos(a) * 6.3 * (1 + 0.04 * np.sin(5 * a)), ym + np.sin(a) * 6.3) for a in np.linspace(0, 6.283, 40)]
    wm = p.pen().poly(wa).get() ; d3, f3 = rim(wm); p.over(np.clip(col("8a5a36")[None, None] * (1 + 0.2 * fbm(h, w, 3 * D, 3, 5) + 0.35 * np.exp(-d3 / 1.0) * f3)[..., None] * st["k"], 0, 1), wm)
    p.ink(p.pen().line(wa, 0.95, 7, 0.0, 0.35, closed=True).get(), 0.9 * ia)
    p.a = p.a * (1 - hole); p.over((0.07, 0.05, 0.035), hole * 0.86)
    q = p.pen(); q.line(pts, 1.2, seed + 3, 0, 0.45, closed=True); q.line([z for z in bt if z[0] > x0 + c] , 1.0, seed + 5, 0, 0.4); p.ink(q.get(), 0.93 * ia)
    p.ink(p.pen().line([(x0 + 11.5 + np.cos(a) * 2.6, ym + np.sin(a) * 2.6) for a in np.linspace(0, 6.283, 24)], 0.9, 9, 0, 0.3, closed=True).get(), 0.95 * ia)
    # the twine: doubled through the hole, out over the edge
    for k, (dx, s1) in enumerate(((0, -1), (0, 1))):
        P = [(x0 + 11.5, ym + s1 * 0.6), (x0 + 6, ym + s1 * 2.6), (x0 - 1, ym + s1 * 4.4), (x0 - 7.6, ym + s1 * (6.6 if k else 5.2))]
        a = p.pen().line(P, 2.5, 20 + k, 0.35, 0.2).get(); b = p.pen().line(P, 1.35, 20 + k, 0.35, 0.2).get(); p.ink(a, 0.9 * ia); p.over(col("b7965c") * st["k"], b)
    ln = p.pen().line([(x0 + c + 12, y0 + 3.4), (x1 - 3.4, y0 + 3.4)], 0.5, seed + 30, 0.16, 0.3).line([(x0 + c + 12, y1 - 3.6), (x1 - 3.4, y1 - 3.6)], 0.5, seed + 31, 0.16, 0.3).get()
    p.over(RUB, ln * (0.42 if not st.get("mark") else 0.95) * ia)
    if st.get("mark"):
        p.over(RUB, p.pen().line([(x0 + c + 12, y0 + 5.0), (x1 - 3.4, y0 + 5.0)], 0.5, seed + 33, 0.16, 0.3).line([(x0 + c + 12, y1 - 5.2), (x1 - 3.4, y1 - 5.2)], 0.5, seed + 34, 0.16, 0.3).get() * 0.6)
    hp = p.pen(); r = np.random.default_rng(seed)
    for i in range(5): a = 46 + i * 62 + r.uniform(-10, 10); hatch(hp, a, y1 - 1.2, a + r.uniform(9, 20), y1 - 1.2, 7, 1.6, -4.6, seed + i, 0.55)
    hatch(hp, x1 - 1.4, y0 + 14, x1 - 1.4, y1 - 2, 10, -5, -1.2, seed + 40, 0.6); p.ink(hp.get() * m, 0.42 * ia)
    finish(p, st); cut(p, "tag", "shop/tag%s.png" % state)

# ---------------------------------------------------------------- the slate
def slate_(state):
    st = STATES[state]; A, M, B, H, T, FH = GEO["slate"]; W = A + M + B; seed = 97; h, w = px(H), px(W); p = Pic(W, H); dy = st.get("dy", 0)
    x0, x1, y0, y1 = 2.0, W - 2.0, T + dy, T + FH + dy; fr = 5.2
    o = rect_pts(x0, y0, x1, y1, 0.28, seed); m = p.pen().poly([q for s in o for q in s]).get(); drop(p, m, st, 0.6)
    wd = wood(h, w, seed, "7c5736"); wv = wood(h, w, seed + 5, "7c5736", False); xx = np.arange(w)[None] / D
    side = ((xx < x0 + fr) | (xx > x1 - fr)) * np.ones((h, 1)); p.over(np.clip(np.where(side[..., None] > 0, wv, wd) * st["k"], 0, 1), m)
    d, fc = rim(m); bevel(p, m, d, fc, 0.42, 0.4, 1.2, 2.4)
    i_ = rect_pts(x0 + fr, y0 + fr, x1 - fr, y1 - fr, 0.3, seed + 7); im = p.pen().poly([q for s in i_ for q in s]).get(); d2, f2 = rim(im)
    sl = slate(h, w, seed, "3a4146")
    p.over(np.clip(sl * (1 - 0.55 * np.exp(-d2 / 2.4) * np.clip(f2, 0, 1) + 0.16 * np.exp(-d2 / 1.2) * np.clip(-f2, 0, 1))[..., None] * (st["k"] if not st.get("warm") else 1.18), 0, 1), im)
    r = np.random.default_rng(seed); q = p.pen()
    for i in range(20): x = r.uniform(12, W - 40); y = r.uniform(y0 + 9, y1 - 9); q.line([(x, y), (x + r.uniform(8, 26), y + r.uniform(-1.6, 1.6))], 0.45, i, 0.2, 0.4, r.uniform(0.3, 1), taper=True)
    p.over((0.85, 0.87, 0.86), q.get() * im * 0.16)
    if st.get("mark"): p.over((0.93, 0.92, 0.86), p.pen().line([(x0 + fr + 5, y1 - fr - 4.4), (x1 - fr - 5, y1 - fr - 3.8)], 1.3, 5, 0.35, 0.6).get() * (0.55 + 0.45 * np.clip(grain(h, w, 0.8, 0.8, 3), -1, 1)) * 0.8)
    q = p.pen()
    for s, wt in zip(o, (1.3, 1.6, 2.0, 1.4)): q.line(s, wt, seed + int(wt * 10), 0, 0.4)
    q.line([z for s in i_ for z in s], 1.05, seed + 2, 0, 0.4, closed=True)
    for x, y, a, b in ((x0, y0 + fr, x0 + fr, y0 + fr), (x0, y1 - fr, x0 + fr, y1 - fr), (x1 - fr, y0 + fr, x1, y0 + fr), (x1 - fr, y1 - fr, x1, y1 - fr)): q.line([(x, y), (a, b)], 0.8, 3, 0.1, 0.3)
    for x in (x0 + 2.7, x1 - 2.7):
        for y in (y0 + 2.7, y1 - 2.7): q.circle(x, y, 0.95)
    p.ink(q.get(), 0.95)
    hp = p.pen()
    for i in range(6): a = 24 + i * 52 + r.uniform(-6, 6); hatch(hp, a, y1 - 0.8, a + r.uniform(8, 18), y1 - 0.8, 6, 1.4, -3.4, seed + i, 0.55)
    p.ink(hp.get() * m, 0.5); finish(p, st); cut(p, "slate", "shop/slate%s.png" % state)

def tongue(name, st, on):
    """a leather index tongue: glued under the page at its left, sewn round, thumbed at its end"""
    A, M, B, H, T, FH = GEO["tongue"]; W = A + M + B; p = Pic(W, H); h, w = px(H), px(W); seed = 81 if on else 83; dy = st.get("dy", 0) * 0.6; y0, y1 = T + dy, T + FH + dy; r = FH * 0.42; xe = W - 4.0
    ar = lambda k: [(xe - r + np.sin(a) * (r - k), (y0 + r) - np.cos(a) * (r - k)) for a in np.linspace(0, np.pi / 2, 12)] + [(xe - r + np.cos(a) * (r - k), (y1 - r) + np.sin(a) * (r - k)) for a in np.linspace(0, np.pi / 2, 12)]
    out = [(0, y0 + 1)] + ar(0) + [(0, y1 - 1)]; m = p.pen().poly(out).get(); drop(p, m, st, 0.65)
    mat = leather(h, w, seed, "5e1d14" if on else "4c2c1c"); yy, x = np.mgrid[0:h, 0:w].astype(np.float32) / D; t = np.clip((yy - y0) / (y1 - y0), 0, 1)
    glue = np.clip((21 - x) / 1.5, 0, 1); thumb = np.exp(-((x - xe + 16) / 17) ** 2 - ((yy - (y0 + y1) / 2) / 15) ** 2)
    p.over(np.clip((mat + thumb[..., None] * np.array([0.10, 0.06, 0.035])) * (1.20 - 0.34 * t - 0.42 * glue)[..., None] * st["k"], 0, 1), m); d, fc = rim(m); bevel(p, m * (x > 3), d, fc, 0.55, 0.5, 1.5, 3.0)
    inn = [(24, y0 + 5.6)] + [(a, b) for a, b in ar(5.6)] + [(24, y1 - 5.6)]
    gv = p.pen().line(inn, 1.6, seed, 0.1, 0.3).get(); p.ink(gv, 0.42)                                  # the furrow the stitches lie in
    P = np.array(inn); s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))]); q = p.pen(); L = s[-1]; k = 0
    while k + 5 < L:
        a = [np.interp(k + z, s, P[:, i]) for z in (0.6, 4.4) for i in (0, 1)]; q.line([(a[0], a[1]), (a[2], a[3])], 1.35, int(k), 0.1, 0.2); k += 6.6
    sw = q.get(); p.ink(shift(sw, 0.4 * D, 0.7 * D), 0.6); p.over((col("d8ab58") if on else col("a98d62")) * (1.12 if st.get("warm") else 1.0), sw)
    if on:
        g = p.pen().line([(27, y0 + 10), (xe - r * 0.8, y0 + 10)], 0.9, 5, 0.12, 0.4).line([(27, y1 - 10), (xe - r * 0.8, y1 - 10)], 0.9, 6, 0.12, 0.4).get(); p.over(col("cf9f4c"), g * np.clip(0.65 + 0.5 * fbm(h, w, 7 * D, 3, 9), 0.1, 1))
    p.ink(p.pen().line(out, 1.7, seed + 3, 0.0, 0.4).get(), 0.95); hp = p.pen(); hatch(hp, xe - 5, y1 - 13, xe - 26, y1 - 3, 9, -3.6, -4.8, seed, 0.6); hatch(hp, 60, y1 - 1.5, 84, y1 - 1.5, 8, 1.5, -5, seed + 1, 0.55); p.ink(hp.get() * m, 0.5)
    p.ink(p.pen().line([(21.5, y0 + 1), (21.2, y1 - 1)], 0.9, 4, 0.2, 0.4).get() * m, 0.6); cut(p, "tongue", "ink/%s.png" % name)

def wash(name, tint, a, bar):
    """thin red ink brushed over a line of a list: heavier where the brush was set down, dry where it was lifted"""
    A, M, B, H, T, FH = GEO["wash"]; W = A + M + B; p = Pic(W, H); h, w = px(H), px(W); y, x = np.mgrid[0:h, 0:w].astype(np.float32) / D
    st = grain(h, w, 0.9, 60, 5) * 0.5 + grain(h, w, 0.6, 26, 6) * 0.5            # the hairs of the brush
    lf = 5 + 1.5 * grain(h, w, 1.4, 60, 8)[:, :1]; rt = W - 9 + 6.5 * st[:, px(W / 2):px(W / 2) + 1]
    m = np.clip((x - lf) / 2.2, 0, 1) * np.clip((rt - x) / 9.0, 0, 1)
    top = T + 0.9 * grain(h, w, 60, 9, 9)[:1]; bot = T + FH + 1.1 * grain(h, w, 60, 11, 10)[:1]
    m = m * np.clip((y - top) / 1.0, 0, 1) * np.clip((bot - y) / 1.0, 0, 1)
    dens = 0.80 + 0.16 * st + 0.18 * fbm(h, w, 12 * D, 3, 11) + 0.35 * np.exp(-np.abs(y - bot) / 1.3) + 0.22 * np.exp(-np.abs(y - top) / 1.2) + 0.4 * np.exp(-(x - 5) / 6)
    p.over(col(tint), np.clip(m * dens * a, 0, 1))
    if bar: p.over(RUB, p.pen().line([(3.2, T + 3), (2.7, T + FH / 2), (3.3, T + FH - 3)], 2.6, 3, 0.35, 0.5).get() * 0.95)
    cut(p, "wash", "ink/%s.png" % name)

def groove(kind):
    """a channel ploughed in the sheet and inked round; its fill is red ink standing in it"""
    A, M, B, H, T, FH = GEO[kind]; W = A + M + B; p = Pic(W, H); h, w = px(H), px(W); y0, y1 = T + 0.5, T + FH - 0.5; r = (y1 - y0) / 2; ym = (y0 + y1) / 2
    ends = lambda k: [(1.5 + r - np.sin(a) * (r - k), ym - np.cos(a) * (r - k)) for a in np.linspace(np.pi, 0, 14)] + [(W - 1.5 - r + np.sin(a) * (r - k), ym - np.cos(a) * (r - k)) for a in np.linspace(0, np.pi, 14)]
    if kind == "groove":
        m = p.pen().poly(ends(0)).get(); yy = np.arange(h)[:, None] / D; t = np.clip((yy - y0) / (y1 - y0), 0, 1)
        p.over(np.clip(paper(h, w, 4, "a98f62") * (0.50 + 0.5 * t)[..., None], 0, 1), m); p.over((1.0, 0.95, 0.82), np.clip(shift(m, 0, 0.9 * D) - m, 0, 1) * 0.5)
        p.ink(p.pen().line(ends(0), 1.25, 3, 0.0, 0.4, closed=True).get(), 0.92)
    else:
        m = p.pen().poly(ends(1.5)).get(); d, fc = rim(m); p.over(np.clip(cloth(h, w, 5, "96190f") * (1.05 - 0.4 * np.exp(-d / 1.0) * np.clip(-fc, 0, 1))[..., None], 0, 1), m)
        p.over((1.0, 0.72, 0.62), p.pen().line([(6, ym - 1.3), (W - 6, ym - 1.3)], 0.7, 6, 0.2, 0.8).get() * 0.42)
    cut(p, kind, "mark/%s.png" % kind)

# ---------------------------------------------------------------- the small things on them
def wafer():
    """an ostia: a baked wafer, its cross pressed in, 24 stage px at the most"""
    global D; S = 40; p = Pic(S, S); h = px(S); c = S / 2; pts = [(c + np.cos(a) * 17.2 * (1 + 0.012 * np.sin(7 * a + 1) + 0.01 * np.sin(13 * a)), c + np.sin(a) * 17.2) for a in np.linspace(0, 6.283, 90)]
    m = p.pen().poly(pts).get(); p.over((0.03, 0.02, 0.012), blur(shift(m, 1.0 * D, 1.8 * D), 1.4 * D) * 0.5)
    d, fc = rim(m); p.over(np.clip(paper(h, h, 5, "efe3c4") * (1 + 0.20 * np.exp(-d / 1.4) * np.clip(fc, 0, 1) - 0.34 * np.exp(-d / 3.2) * np.clip(-fc, 0, 1))[..., None], 0, 1), m)
    x = p.pen()
    for a in range(4):
        t = a * np.pi / 2; R = lambda u, v: (c + u * np.cos(t) - v * np.sin(t), c + u * np.sin(t) + v * np.cos(t)); x.poly([R(1.2, -1.5), R(10.6, -4.6), R(9.6, 0), R(10.6, 4.6), R(1.2, 1.5)])
    x.circle(c, c, 2.4); x = x.get(); d2, f2 = rim(x); p.mul(1 - x * (0.20 + 0.45 * np.exp(-d2 / 1.1) * np.clip(f2, 0, 1)) + 0.12 * x * np.exp(-d2 / 1.0) * np.clip(-f2, 0, 1))
    p.mul(np.array([1.0, 0.93, 0.80]) * np.ones((h, h, 1)), x); e = np.clip(blur(x, 0.35 * D) * 2 - 1.0, 0, 1); p.ink(np.clip(blur(x, 0.45 * D) * 1.8, 0, 1) * (1 - x), 0.75, (0.25, 0.16, 0.09))
    p.ink(p.pen().line(pts, 1.7, 3, 0, 0.4, closed=True).get(), 0.95); ring = [(c + np.cos(a) * 13.6, c + np.sin(a) * 13.6) for a in np.linspace(0, 6.283, 80)]
    p.ink(p.pen().line(ring, 0.7, 4, 0.1, 0.4, closed=True).get(), 0.55, (0.3, 0.2, 0.1)); hp = p.pen()
    for i in range(7): a = 0.35 + i * 0.16; hp.line([(c + np.cos(a) * 16, c + np.sin(a) * 16), (c + np.cos(a - 0.05) * 12.8, c + np.sin(a - 0.05) * 12.8)], 0.7, i, 0.1, 0.3, 1, taper=True)
    p.ink(hp.get(), 0.6); p.save("shop/wafer.png")

if __name__ == "__main__":
    F_ = {"scroll_s": lambda s: ribbon("scroll_s", s), "banner": lambda s: ribbon("banner", s), "plate": plate, "tag": tag, "slate": slate_}
    for w in sys.argv[1:] or list(F_) + ["wafer", "groove", "groove_fill", "wash", "tongue"]:
        if w == "wafer": wafer(); continue
        if w == "tongue":
            for s in ("", "_hover", "_down"): tongue("tongue" + s, STATES[s], False)
            tongue("tongue_on", STATES[""], True); tongue("tongue_on_hover", dict(k=1.06, warm=1), True); continue
        if w == "wash":
            for n, t, a, b in (("wash_hover", "8a1f14", 0.13, 0), ("wash_down", "8a1f14", 0.22, 0), ("wash_on", "9a4a16", 0.20, 1), ("wash_on_hover", "9a4216", 0.27, 1), ("wash_on_down", "8a3414", 0.34, 1)): wash(n, t, a, b)
            continue
        if w.startswith("groove"): groove(w); continue
        for s in STATES: F_[w](s)
