"""room3/ink.py: draws a marched room (march.h, main.h) in the house style.

    python3 ink.py <prefix> <out.png> <scale> <group 0|1|2> <look.json> [x0 y0]

In: <prefix>.g (what the camera sees), .r (what the water mirrors), .s (lit air). Out: one layer as a picture.
The rules of the look, the same for every room:
  outline   where one thing stands in front of another: heavy where the step in depth is big, light where it is small
  crease    where a surface folds inward: a thin line. Where it folds outward and faces the light: a pale worn edge, no line
  tone      light is cut into a few steps with firm, slightly ragged edges (cel), a little of the smooth light kept underneath
  hatch     strokes in the half-dark, crossed in the dark; they turn with the surface (top, side, left, right)
  air       far things lose contrast and lean to the air's colour; shafts of light are laid over
Every width is in room units, so the picture is the same at any scale.
INK_SS=2 INK_RS=<rays per unit>: the pen draws at twice the scale and the picture is brought down at the end (smooth edges); the facts are brought up tile by tile (up.c)."""
import ctypes, json, os, subprocess, sys, tempfile
import numpy as np, cv2
cv2.setNumThreads(int(os.environ.get("OMP_NUM_THREADS", "1")))
NCH = 24
LOOK = dict(
    ink="#0b0a0c", shadow="#101a24", air="#22343c", airz=[9, 30], airk=.5, sun="#dfeeea", sunk=1.5, lampk=1.25, fill="#6b7c88", fillk=.2, amb="#33424e", ambk=.42,
    bounce=1., kin=.38,   # unite.h: how strongly the middle things and the near frame take the colours round them
    steps=5, soft=.24, smooth=.22, gamma=.62, shaft="#cfe4e2", shaftk=2.6, hatch=[2.3, .32], hatchat=[.42, .2], line=[.55, 1.15], edge=.5,
    water="#060b10", mirror=.75, vig=.35, quiet=[235, 430, .0], sat=1.0, sheen=.5, forek=.6, thin=0,   # how much of the mist and shafts before the middle things is taken away, where they drown in it
    foretop=0,   # 0: measured from the far picture
   
    mirrorsky="#9fb4b6", sky_id=-1, skyair=0,   # rooms1: what the water shows of open sky; the sky's own id (it takes no air)
    skin=0, ground=[],   # rooms1: ids that lie into one another (flags, silt, a skin of water): no outline is drawn between them
    emline=1.0, bloom=None, streaks=None,   # rooms3: how black the pen is on what glows; light in the air, rain and sparks: see fx.py
    skyink=1.0,   # rooms2: how strong the pen is on clouds and far things that carry s.sky (0..1)
    glow=1.0, volk=1.0, volcel=.5)   # glow: light from inside things; volk, volcel: how thick lit steam lies, how much it is cut into tones


def rgb(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def read(f):
    if not os.path.exists(f): return None
    h = np.fromfile(f, "<i4", 3)
    return np.memmap(f, "<f4", "r", 12, (h[1], h[0], h[2]))


def _lib():
    here = os.path.dirname(os.path.abspath(__file__)); so = os.path.join(tempfile.gettempdir(), f"room3_up_{int(os.path.getmtime(os.path.join(here, 'up.c')))}.so")
    if not os.path.exists(so): subprocess.run(["gcc", "-O3", "-march=native", "-ffast-math", "-fopenmp", "-shared", "-fPIC", "-o", so + str(os.getpid()), os.path.join(here, "up.c"), "-lm"], check=True); os.replace(so + str(os.getpid()), so)
    return ctypes.CDLL(so)


class Up:
    """facts marched at rs rays per unit, read as if they had been marched at the pen's own scale: G[y0:y1, x0:x1] and G[y0:y1, x0:x1, c]"""
    def __init__(s, raw, rs, S, X0, Y0):
        s.raw, s.rs, s.o = raw, rs, (X0, Y0); s.shape = (int(round(raw.shape[0] * S / rs)), int(round(raw.shape[1] * S / rs)), raw.shape[2]); s.lib = _lib()

    def __getitem__(s, k):
        y, x = k[0], k[1]; y0, y1, _ = y.indices(s.shape[0]); x0, x1, _ = x.indices(s.shape[1]); H, W, n = s.shape; h, w = s.raw.shape[:2]
        a, b = max(0, int(y0 * h / H) - 3), min(h, int(y1 * h / H) + 4); R = np.ascontiguousarray(s.raw[a:b]); out = np.empty((y1 - y0, x1 - x0, n), np.float32); f = ctypes.c_float
        # the rows a..b only: the tile's own place is moved up by a rays (a whole number of rays, so the sampling is the same)
        s.lib.up(R.ctypes.data_as(ctypes.c_void_p), w, b - a, n, W, ctypes.c_int(H), x0, y0, x1 - x0, y1 - y0, f(s.rs), f(s.o[0]), f(s.o[1]), out.ctypes.data_as(ctypes.c_void_p), h, a)
        return out if len(k) < 3 else out[..., k[2]]


_N = {}
def noise(shape, x0, y0, cell, seed):
    """smooth noise -1..1, the same at the same place of the picture whatever tile is being drawn; cell in pixels"""
    k = (seed, 401)
    if k not in _N: _N[k] = np.random.default_rng(seed).random((401, 401), np.float32) * 2 - 1
    h, w = shape
    xs = ((np.arange(w, dtype=np.float32) + x0) / cell) % 400; ys = ((np.arange(h, dtype=np.float32) + y0) / cell) % 400
    mx, my = np.meshgrid(xs.astype(np.float32), ys.astype(np.float32))
    return cv2.remap(_N[k], mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_WRAP)


def sh(a, dx, dy):
    return cv2.warpAffine(a, np.float32([[1, 0, dx], [0, 1, dy]]), (a.shape[1], a.shape[0]), flags=cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE)


def near(mask):
    """distance in pixels to the nearest marked pixel"""
    if not mask.any(): return np.full(mask.shape, 1e4, np.float32)
    return cv2.distanceTransform((~mask).astype(np.uint8), cv2.DIST_L2, 5)


def tone(G, L, S, x0, y0, mirror=False):
    """colour of every point, before lines"""
    sh_ = G.shape[:2]; Z = G[..., 0]; ao = G[..., 13]; al = G[..., 5:8]
    un = G.shape[-1] > 26 and L["bounce"] > 0
    if un:   # unite.h: a thing in the room (not the room itself) is coloured and modelled by what stands round it
        bo = np.clip(G[..., 24:27], 0, 3); bl = bo @ np.float32([.3, .59, .11]); th = (bl > 0).astype(np.float32); hue = np.clip(bo / np.maximum(bl, 1e-3)[..., None], .45, 1.9) ** .75; bo = bl[..., None] * hue
        g_ = (al @ np.float32([.3, .59, .11]))[..., None]; k = (L["kin"] * th)[..., None] * (1 - .7 * ss(.34, .62, g_)); al = al * (1 - k) + g_ * hue * k   # pulled toward the colour of the light round it, never past it
    wob = noise(sh_, x0, y0, 5 * S, 3) * .5 + noise(sh_, x0, y0, 1.7 * S, 4) * .35
    lum = L["sunk"] * G[..., 8] + L["lampk"] * G[..., 9]
    if un: lum = lum + th * bl * L["bounce"] * .5
    lit = np.clip(lum + L["fillk"] * G[..., 19] * (.35 + .65 * ao), 0, 4) * (.45 + .55 * ao)
    t = np.clip(lit, 0, 1.25) ** L["gamma"]
    N = L["steps"]; q = t * N + wob * .3; f = q - np.floor(q)
    cel = (np.floor(q) + ss(.5 - L["soft"], .5 + L["soft"], f)) / N
    t2 = np.clip(cel * (1 - L["smooth"]) + t * L["smooth"], 0, 1.3)
    # the light's own colour: sun and lamps by their share, the weak fill for the rest
    w = np.stack([L["sunk"] * G[..., 8], L["lampk"] * G[..., 9], np.full(sh_, .05, np.float32)] + ([th * bl * L["bounce"] * .5] if un else []), -1); w /= w.sum(-1, keepdims=True)
    col = w[..., :1] * rgb(L["sun"]) + w[..., 1:2] * G[..., 10:13] + w[..., 2:3] * rgb(L["fill"])
    if un: col = col + w[..., 3:4] * (.5 + .5 * hue)
    am = rgb(L["amb"]) * L["ambk"]; am = am * (1 - .55 * th[..., None]) + bo * (L["bounce"] * .24 * th)[..., None] if un else am   # its dark side holds the room's own colours, not one flat dark
    out = al * (am * (.35 + .65 * ao[..., None]) + col * t2[..., None] * 1.55)
    out = out + (rgb(L["shadow"]) * .30) * (1 - np.clip(t2, 0, 1))[..., None] ** 2 * (al.mean(-1, keepdims=True) > .02)
    sp = G[..., 14] * np.maximum(G[..., 17], 0); sp = ss(.10, .22, sp + wob * .05) * .55 + ss(.35, .5, sp + wob * .06) * .6
    out = out + sp[..., None] * L["sheen"] * col
    if G.shape[-1] > 20 and (gv := np.clip(G[..., 20:23], 0, 4) * L["glow"]).any():
        m = gv.max(-1); q = m * 9 + wob * .3; f = q - np.floor(q); q = (np.floor(q) + ss(.5 - L["soft"], .5 + L["soft"], f)) / 9; out = out + gv * ((.55 * q + .45 * m) / np.maximum(m, 1e-4))[..., None]; t2 = np.clip(t2 + m * .8, 0, 1.3)
    out = np.where(G[..., 18:19] > 0, al * (1 + G[..., 18:19]), out)
    return out, (t2 * (1 - .5 * w[..., 3] * th) if un else t2)   # the light thrown back does not wash the pen strokes away


def hatch(G, t, L, S, x0, y0):
    """pen strokes in the half-dark, turned with the surface"""
    h, w = t.shape; X, Y = np.meshgrid(np.arange(w, dtype=np.float32) + x0, np.arange(h, dtype=np.float32) + y0)
    gap = L["hatch"][0] * S; jit = noise(t.shape, x0, y0, 9 * S, 11) * .55 + noise(t.shape, x0, y0, 40 * S, 12) * 1.2
    nx, ny = G[..., 1], G[..., 2]
    def st(ang, k=1.0):
        p = (X * np.cos(ang) + Y * np.sin(ang)) / (gap * k) + jit; f = np.abs(p - np.floor(p) - .5) * 2   # 1 at a stroke's middle
        return ss(1 - .62, 1 - .30, f)
    top = ny > .72; left = ~top & (nx > .35); right = ~top & (nx < -.35)
    a = np.where(top, st(1.45), np.where(left, st(.95), np.where(right, st(2.2), st(.78)))); b = np.where(top, st(1.05), np.where(left, st(2.3), np.where(right, st(.85), st(2.36))))
    fade = noise(t.shape, x0, y0, 14 * S, 13) * .10
    k1, k2 = L["hatchat"]; H = a * ss(k1 + .08, k1 - .10, t + fade) * .8; H = np.maximum(H, b * ss(k2 + .06, k2 - .08, t + fade))
    return H * L["hatch"][1]


def lines(G, L, S, x0, y0):
    """ink (0..1) and pale worn edges (0..1)"""
    Z = np.where(G[..., 4] > 0, G[..., 0], 60).astype(np.float32); iz = 1 / Z; n = G[..., 1:4]; id_ = G[..., 4]
    if L["ground"]: id_ = np.where(np.isin(id_, L["ground"]), L["ground"][0], id_)
    h = max(1, int(round(.3 * S))); J = np.zeros(Z.shape, np.float32); cvx = np.zeros(Z.shape, np.float32); cnc = np.zeros(Z.shape, np.float32)
    for dx, dy in ((h, 0), (0, h)):
        a, b = sh(iz, dx, dy), sh(iz, -dx, -dy); J = np.maximum(J, np.abs(a + b - 2 * iz) * Z)
        na, nb = sh(n, dx, dy), sh(n, -dx, -dy); d = (nb - na); ang = 1 - (na * nb).sum(-1)      # nb is the surface on the right (or below)
        s = d[..., 0] if dx else -d[..., 1]                                                      # normals opening outward: an outer edge
        cvx = np.maximum(cvx, np.where(s > 0, ang, 0)); cnc = np.maximum(cnc, np.where(s <= 0, ang, 0))
    if L["ground"]:   # floor lying in floor: its small steps are drawn by their joints, not by outlines
        fl = cv2.erode(((id_ == L["ground"][0]) & (n[..., 1] > .3)).astype(np.uint8), np.ones((3, 3))) > 0; J = np.where(fl, J * .12, J)
    idj = np.zeros(Z.shape, bool)
    for dx, dy in ((1, 0), (0, 1)): idj |= sh(id_, dx, dy) != id_
    zf = np.clip(7.5 / cv2.erode(Z, np.ones((3, 3))), .62, 1.7)
    # a thing's outline is drawn by where it ends, and heavier the bigger the drop behind it
    e1 = (J > .012) | idj; e2 = J > .055; e3 = J > .22
    wv = 1 + .38 * noise(Z.shape, x0, y0, 7 * S, 21) + .3 * noise(Z.shape, x0, y0, 26 * S, 22)
    lo, hi = L["line"]; ink = np.zeros(Z.shape, np.float32)
    for m, wd, op in ((e1, lo, .8), (e2, (lo + hi) / 2, .95), (e3, hi, 1)):
        d = near(m); wpx = np.maximum(wd * S * zf * wv * .5, .55); ink = np.maximum(ink, op * np.clip(wpx + .5 - d, 0, 1))
    c = (cnc > .10) & (J <= .055); d = near(cv2.erode(c.astype(np.uint8), np.ones((2, 2))) > 0) if S > 2 else near(c)
    ink = np.maximum(ink, .62 * np.clip(np.maximum(lo * .55 * S * zf * wv * .5, .4) + .5 - d, 0, 1) * ss(-.9, -.1, noise(Z.shape, x0, y0, 20 * S, 23)))
    ink = np.maximum(ink, G[..., 16] * .85)
    pale = ss(.10, .5, cvx) * (J < .2); pale = cv2.GaussianBlur(pale, (0, 0), max(.3, .22 * S)) * ss(-.7, .3, noise(Z.shape, x0, y0, 12 * S, 24))
    return ink, np.clip(pale * 1.3, 0, 1) * np.clip(46 / Z, 0, 1) ** 2   # worn edges fade far off: on distant steps they were white noise


def voids(c, G, V, L, S, x0, y0):
    """the holes the void leaves (surf() gave them wet -1), drawn as party/worlds/unmade.js does on the figures: the thickness of what is left, seen on the side away from
    the light, black behind it, a broken violet glint on the inner lip, the stone round it bruised, a few cracks. Never a pale ring: that reads as an eye."""
    Z = G[..., 0]; m = int(26 * S); yy, xx = np.nonzero(V.any(1))[0], np.nonzero(V.any(0))[0]; h, w = V.shape
    a, b, l, r = max(0, yy[0] - m), min(h, yy[-1] + m), max(0, xx[0] - m), min(w, xx[-1] + m); s = (slice(a, b), slice(l, r)); v, z, o = V[s], Z[s], c[s].copy(); sh_ = v.shape
    X, Y = np.meshgrid(np.arange(sh_[1], dtype=np.float32), np.arange(sh_[0], dtype=np.float32)); px, py = x0 + l, y0 + a
    n1 = noise(sh_, px, py, 9 * S, 61); n2 = noise(sh_, px, py, 3 * S, 62)
    zv = cv2.dilate(np.where(v, z, 0).astype(np.float32), np.ones((2 * int(3 * S) + 1,) * 2)); beside = lambda q, zz: (~q[0]) & (q[1] > zz * .80 - .4) & (q[1] < zz * 1.1 + .4)   # the thing the hole is in, not something standing before it
    W = np.clip(.085 * 652 / np.maximum(np.where(v, z, zv), .5), 2.6, 9) * S * (1 + .45 * n1 + .2 * n2)
    at = lambda k: (cv2.remap(v.astype(np.uint8), X - W * k * .75, Y + W * k * .66, cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE) > 0, cv2.remap(z, X - W * k * .75, Y + W * k * .66, cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE))
    q = at(1.0); lip = v & beside(q, z); src = cv2.remap(o, X - W * 1.5, Y + W * 1.3, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); q2 = at(.45); outer = v & beside(q2, z)
    k = np.where(outer, 1.18, .66)[..., None]; o = np.where(lip[..., None], src * k + rgb("#2a2036") * .22, np.where(v[..., None], np.where(o.max(-1, keepdims=True) < .10, o * .35, o), o))
    q3 = at(3.1); deep = v & ~lip & beside(q3, z); thr = np.abs(noise(sh_, px, py, 7 * S, 64) + .3 * n2)   # a second, darker step behind the first, and threads of what was there still hanging in it
    o = np.where(deep[..., None], rgb("#2b2138") * (.62 + .5 * np.clip(n1, -1, 1))[..., None], o); tk = v & ~lip & ~deep; o = np.where(tk[..., None], o * .5 + rgb("#1c1430") * (.26 * ss(.10, .0, thr))[..., None], o)
    d = near(~(v & ~lip)); inner = v & ~lip; e = np.clip(.45 * S + .5 - near(inner), 0, 1) * lip; o = o * (1 - e[..., None]) + rgb(L["ink"]) * e[..., None]                       # the lip's inner edge
    g = np.clip(.42 * S + .5 - np.abs(near(inner) - .95 * S), 0, 1) * lip * ss(-.02, .15, n1); o = o * (1 - .8 * g[..., None]) + rgb("#8f66c4") * .8 * g[..., None]                 # the glint, broken
    dv = near(v); out = (~v) & (z > zv * .80 - .4) & (zv > 0); br = out * ss(2.6, .2, dv / np.maximum(W, 1)) * .5; o = o * (1 - br[..., None]) + o * rgb("#6a5a80") * br[..., None]
    ck = np.abs(noise(sh_, px, py, 6.5 * S, 63) + .25 * n2); cr = out * ss(.10, .03, ck) * ss(4.2, 1.2, dv / np.maximum(W, 1)) * (n1 > -.15); o = o * (1 - .75 * cr[..., None]) + rgb(L["ink"]) * .75 * cr[..., None]
    c = c.copy(); c[s] = np.where((v | out)[..., None], o, c[s]); return c


def draw(G, L, S, x0, y0):
    G = np.array(G, np.float32); G[..., 4] = np.rint(G[..., 4])
    if G.shape[-1] < NCH: G = np.pad(G, ((0, 0), (0, 0), (0, NCH - G.shape[-1])))
    col, t = tone(G, L, S, x0, y0); H = hatch(G, t, L, S, x0, y0) * (G[..., 18] <= 0); ink, pale = lines(G, L, S, x0, y0); I = rgb(L["ink"])
    if L["skyink"] < 1: k = np.clip(G[..., 23], 0, 1) * (1 - L["skyink"]); H = H * (1 - k); pale = pale * (1 - k)
    grit = noise(t.shape, x0, y0, max(1, .34 * S), 31) * .5 + noise(t.shape, x0, y0, max(1, .9 * S), 32) * .5
    col = col * (1 + .10 * grit[..., None])
    col = col + pale[..., None] * L["edge"] * (.05 + col * .9) * (.35 + t[..., None])
    col = col * (1 - H[..., None]) + I * H[..., None]
    z0, z1 = L["airz"]; k = np.clip((G[..., 0] - z0) / (z1 - z0), 0, 1) ** .8 * L["airk"]; k = np.where(G[..., 4] == L["sky_id"], L["skyair"], k) * (1 - np.clip(G[..., 23], 0, 1))
    if (fire := G[..., 23] > 1.5).any(): ink = ink * (1 - .92 * cv2.dilate(fire.astype(np.float32), np.ones((3, 3))))   # no pen on flames
    if L["skyink"] < 1: ink = ink * (1 - (1 - L["skyink"]) * np.clip(G[..., 23], 0, 1))
    ink = ink * (1 - k * .75)
    if L["emline"] < 1: ink = np.where(G[..., 18] > 0, ink * L["emline"], ink)
    col = col * (1 - ink[..., None]) + I * ink[..., None]
    col = col * (1 - k[..., None]) + rgb(L["air"]) * k[..., None]
    if (V := G[..., 17] < -.4).any(): col = voids(col, G, V, L, S, x0, y0)
    return col


def main():
    pre, out, S, grp, look = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
    X0, Y0 = (float(sys.argv[6]), float(sys.argv[7])) if len(sys.argv) > 7 else (0, 0)
    L = dict(LOOK, **json.load(open(look))); G, R, A = read(pre + ".g"), read(pre + ".r") if grp == 0 else None, read(pre + ".s") if grp == 0 else None
    Vl = read(pre + ".v") if grp == 0 else None
    SS = int(os.environ.get("INK_SS", "1")); RS = float(os.environ.get("INK_RS", S)); raw = G; OS = S
    if SS > 1 or RS != S: S = S * SS; G = Up(raw, RS, S, X0, Y0); R = Up(R, RS, S, X0, Y0) if R is not None else None
    if grp == 2 and not L["foretop"]:   # how light the room behind is: the near frame's lights stay under that
        f = os.environ.get("INK_FAR") or sys.argv[2].replace(".i2.", ".i0."); q = cv2.imread(f) if os.path.exists(f) else None
        L["foretop"] = .2 if q is None else float(np.clip(np.percentile(cv2.resize(q, (148, 48), interpolation=cv2.INTER_AREA)[:, :, ::-1] @ np.float32([.3, .59, .11]) / 255, 80), .14, .6)); print("foretop", round(L["foretop"], 3))
    H, W = G.shape[:2]; img = np.zeros((H, W, 4 if grp else 3), np.uint8); T, M = 1100 if SS < 2 else 1400, int(24 * S); ox, oy = int(X0 * S), int(Y0 * S)
    if A is not None:
        A = cv2.GaussianBlur(np.array(A[..., 0]), (0, 0), 1.6)
    if Vl is not None:
        VQ = Vl.shape[1] / (W / S); Vl = cv2.GaussianBlur(np.array(Vl), (0, 0), 1.7)
    wid = L.get("water_id", 2); BL = SG = None
    if L["bloom"] or L["streaks"]:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import fx
        if L["streaks"]: SG = fx.segs(L)
        bf = os.path.splitext(pre)[0] + ".bloom.npy"
        if L["bloom"] and grp == 0:
            BL = fx.bloom(raw, RS, L)
            for o in "12":
                g2 = read(pre[:-1] + o + ".g")
                if g2 is not None and g2.shape == raw.shape: BL = (BL[0] + fx.bloom(g2, RS, L)[0], BL[1])
            np.save(bf, BL[0])
        elif L["bloom"] and os.path.exists(bf): BL = (np.load(bf), max(1, int(round(RS / .5))))
        if BL is not None: BL = (BL[0], BL[1] * S / RS)
    for ty0 in range(0, H, T):
        for tx0 in range(0, W, T):
            ty, tx, ty2, tx2 = ty0, tx0, min(H, ty0 + T), min(W, tx0 + T)
            if grp:   # only the part of the tile where this layer has something, and its outline
                ow = np.floor(np.rint(np.array(G[ty:ty2, tx:tx2, 4])) / 1000) == grp; e_ = int(4 * S) + 2
                if not ow.any(): continue
                rr, cc = np.nonzero(ow.any(1))[0], np.nonzero(ow.any(0))[0]; ty, ty2, tx, tx2 = max(ty, ty + rr[0] - e_), min(ty2, ty + rr[-1] + e_), max(tx, tx + cc[0] - e_), min(tx2, tx + cc[-1] + e_)
            ty, ty2, tx, tx2 = int(ty), int(ty2), int(tx), int(tx2)
            y0, y1, x0, x1 = max(0, ty - M), min(H, ty2 + M), max(0, tx - M), min(W, tx2 + M); g = np.array(G[y0:y1, x0:x1]); g[..., 4] = np.rint(g[..., 4])   # the ids must be whole: rooms_fast.py brings them up from fewer rays, and 2.9999998 beside 3 drew a grid of lines
            if grp and not (np.floor(g[..., 4] / 1000) == grp).any(): continue
            px, py = x0 + ox, y0 + oy; c = draw(g, L, S, px, py)
            Yu = (np.arange(y0, y1, dtype=np.float32)[:, None] + oy) / S; Xu = (np.arange(x0, x1, dtype=np.float32)[None] + ox) / S
            if R is not None and (g[..., 4] == wid).any():
                w = g[..., 4] == wid; wr, wc_ = np.nonzero(w.any(1))[0], np.nonzero(w.any(0))[0]; wa, wb, wl, wm = max(0, wr[0] - int(6 * S)), wr[-1] + int(6 * S), max(0, wc_[0] - int(6 * S)), wc_[-1] + int(6 * S); r = np.zeros(w.shape + (3,), np.float32)   # only where there is water
                r[wa:wb, wl:wm] = draw(np.array(R[y0:y1, x0:x1][wa:wb, wl:wm]), dict(L, line=[L["line"][0] * .8, L["line"][1] * .7], hatch=[L["hatch"][0], L["hatch"][1] * .6]), S, px + wl, py + wa)
                r = np.where(R[y0:y1, x0:x1, 4:5] > 0, r, rgb(L["mirrorsky"])); gr = np.clip(-g[..., 1:2] * 0 + 1 - np.abs(g[..., 2:3]) * 0, 0, 1)
                Zw = g[..., 0]; gz = 1.4 / np.hypot(Zw, 1.4); fres = .10 + .90 * (1 - gz) ** 2.2
                # the mirrored light breaks into flat strokes: contrast up, darks fall to black
                r = np.clip((r - .035) * 1.25, 0, 1); wc = rgb(L["water"]) + r * (fres * L["mirror"])[..., None]
                if L["skin"]: ks = np.clip(1 - g[..., 17:18], 0, 1); wc = wc * (1 - ks) + c * ks   # frost and cracks in clear ice: surf() says with wet how much of the mirror is left
                crest = noise(w.shape, px, py / 1.0, 6 * S, 51)
                c = np.where(w[..., None], wc, c); d = near(w) if False else None
                e = np.zeros(w.shape, bool); e |= (sh(g[..., 4], 0, 1) != g[..., 4]) & w; dl = near(e); c = np.where((w & (dl < .9 * S))[..., None], c * .4 + rgb("#7f979a") * .28 * ss(-.4, .5, crest)[..., None], c)
            c_void = c
            if Vl is not None:   # steam and smoke, cut into a few tones
                mx, my = np.meshgrid((np.arange(x0, x1, dtype=np.float32) + .5) / S * VQ - .5, (np.arange(y0, y1, dtype=np.float32) + .5) / S * VQ - .5); vv = cv2.remap(Vl, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
                a = np.clip(vv[..., 3], 1e-4, 1); vc = np.clip(vv[..., :3], 0, 4) / a[..., None]; q = a * 7 + noise(a.shape, px, py, 5 * S, 42) * .22; a2 = (np.floor(q) + ss(.32, .68, q - np.floor(q))) / 7; a = np.clip((L["volcel"] * a2 + (1 - L["volcel"]) * a) * L["volk"], 0, 1); c = c * (1 - a[..., None]) + vc * a[..., None]
            if A is not None:
                mx, my = np.meshgrid((np.arange(x0, x1, dtype=np.float32) + .5) / S * .5 - .5, (np.arange(y0, y1, dtype=np.float32) + .5) / S * .5 - .5); a = cv2.remap(A, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
                a = np.clip(a * L["shaftk"], 0, 1); q = a * 6 + noise(a.shape, px, py, 5 * S, 41) * .25; a2 = (np.floor(q) + ss(.3, .7, q - np.floor(q))) / 6; a = .55 * a2 + .45 * a
                if L['thin']: a = a * (1 - L['thin'] * (g[..., 4] >= 1000))
                c = c + (rgb(L["shaft"]) - c * .4) * a[..., None]
            if BL is not None: c = fx.add_bloom(c, BL, x0, y0, S)
            if (vd := g[..., 17] < -.4).any(): c = np.where(vd[..., None], c * .10 + c_void * .9, c)   # no light falls across the void
            if SG and grp < 2: c = fx.streaks(c, np.where(g[..., 4] > 0, g[..., 0], 99), SG, px, py, S)
            if grp == 0:
                v = 1 - L["vig"] * (np.abs(Xu / 1480 - .5) * 2) ** 2.6; c = c * v[..., None]; qa, qb, qk = L["quiet"]; c = c * (1 - qk * ss(qa - 30, qa + 30, Yu) * ss(qb + 60, qb, Yu))[..., None]
            if grp == 2 and g.shape[-1] > 26:   # the near frame lies in the same dark edges of the picture as the room behind it
                c = c * (1 - L["vig"] * .6 * (np.abs(Xu / 1480 - .5) * 2) ** 2.6)[..., None]
            if grp == 2 and g.shape[-1] > 26:   # it stands before the picture and must not outshine it: its lights are held under `foretop`
                q = c * L['forek']; u = (q @ np.float32([.3, .59, .11]))[..., None]; m = L['foretop']; c = np.where(g[..., 18:19] > .004, c, c * np.where(u > m, (m + (u - m) * .6) / np.maximum(u, 1e-4), 1))
            if grp == 2: c = c * np.where(g[..., 18:19] > .004, .96, L['forek'])   # the near frame is dimmed, but not a flame or a lit pane in it
            m = np.mean(c, -1, keepdims=True); c = np.clip(m + (c - m) * L["sat"], 0, 1)
            sy, sx = slice(ty - y0, ty2 - y0), slice(tx - x0, tx2 - x0); img[ty:ty2, tx:tx2, :3] = (c[sy, sx][..., ::-1] * 255 + .5).astype(np.uint8)
            if grp:
                own = (np.floor(g[..., 4] / 1000) == grp); al = np.clip(1.2 - near(own) / (.5 * S * L["line"][1]), 0, 1); al = np.where(own, 1, al)
                img[ty:ty2, tx:tx2, 3] = (al[sy, sx] * 255).astype(np.uint8)
    if SS > 1:   # down to the picture's own size: colours weighed by how solid each point is
        w, h = int(round(W / SS)), int(round(H / SS))
        if grp:
            a = cv2.resize(img[..., 3].astype(np.float32), (w, h), interpolation=cv2.INTER_AREA); q = np.zeros((h, w, 4), np.uint8); q[..., 3] = (a + .5).astype(np.uint8)
            for c in range(3): q[..., c] = np.clip(cv2.resize(img[..., c].astype(np.float32) * img[..., 3], (w, h), interpolation=cv2.INTER_AREA) / np.maximum(a, 1e-3) + .5, 0, 255) * (a > .4)
            img = q
        else: img = cv2.resize(img, (w, h), interpolation=cv2.INTER_AREA)
        W, H = w, h
    cv2.imwrite(out, img, [cv2.IMWRITE_PNG_COMPRESSION, 3]); print("inked", out, W, H)


main()
