"""Things found in more than one of the abbey's rooms, as solids. Each maker puts its object in the scene standing at (x, y, z)."""
import numpy as np
from geo import *
import geo, shell

WOOD = ('#5e452d', '#4a4038')
OAK = ('#4e3823', '#3c342e')
PALE = ('#8a6c46', '#6e5c44')
IRON = ('#52545e', '#5e3a28')
STEEL = ('#8e94a0', '#54463c')


def wood(S, m, c=WOOD, sp=0.35, gs=1.0, grey=0.0, worn=0.0, **k):
    k.setdefault('shine', 0.17)
    S.add(m, 'wood', c[0], c[1], (gs, grey, sp, worn), **k)


def iron(S, m, rust=0.0, c=IRON, bright=0.0, hs=26, shine=0.32, gloss=10, **k):
    S.add(m, 'iron', c[0], c[1], (rust, hs, bright), shine=shine, gloss=gloss, **k)


def place(m, x=0, y=0, z=0, ry=0, rx=0, rz=0):
    if rx: m.rot('x', rx)
    if rz: m.rot('z', rz)
    if ry: m.rot('y', ry)
    return m.move(x, y, z)


# ---- light
def flame(S, p, h=0.045, c='#ffd890', k=7.0):
    m = lathe([(0.0001, 0), (0.16, 0.10), (0.21, 0.26), (0.17, 0.5), (0.085, 0.78), (0.0001, 1.0)], 12, crease=-1).scale(h * 1.05, h, h * 1.05)
    m.V[:, 0] += 0.06 * h * np.sin(m.V[:, 1] / h * 3)
    S.add(m.move(*p), 'emit', c, p=(k,), shadow=False, ink=0)


def candle(S, x, y, z, h=0.14, r=0.013, lit=True, seed=1, k=0.0, wax='#cfc09a', dish=None, tag=''):
    """a tallow candle burnt down unevenly, its runs down one side; dish: 'iron', 'wood' or None. Returns the flame's place"""
    R = rng(seed)
    n = 14
    m = lathe([(r * 1.12, 0), (r * 1.05, h * 0.1), (r, h * 0.4), (r * 0.97, h * 0.86), (r * 0.9, h * 0.985), (r * 0.62, h), (r * 0.3, h * 0.965)], n, wear=r * 0.10, seed=seed)
    ms = [m]
    for i in range(3):
        a = R.random() * 6.28
        l = h * (0.25 + 0.5 * R.random())
        ms.append(tube([(np.cos(a) * r * 0.92, h * 0.99, np.sin(a) * r * 0.92), (np.cos(a) * r * 1.08, h * 0.93 - l * 0.3, np.sin(a) * r * 1.08), (np.cos(a) * r * 1.1, h - l, np.sin(a) * r * 1.1)], [r * 0.16, r * 0.17, r * 0.26], 6))
    m = add(ms)
    m.T[:, 0] = m.V[:, 1]
    S.add(m.move(x, y, z), 'wax', wax, p=(h, 0.55 if lit else 0.0), shadow=False, ink=0.8, tag=tag)
    S.add(tube([(0, h * 0.96, 0), (0.001, h + r * 0.7, 0)], r * 0.11, 5).move(x, y, z), 'plain', '#181210', shadow=False, ink=0.5)
    if dish == 'iron':
        iron(S, lathe([(0.02, -0.002), (0.05, 0.0), (0.056, 0.012), (0.05, 0.010), (0.018, 0.006), (0.018, 0.03), (r * 1.05, 0.03)], 20).move(x, y, z), tag=tag)
    if lit:
        flame(S, (x, y + h + r * 0.35, z), max(0.034, r * 2.9))
        p = (x, y + h + r * 2.2, z)
        if k:
            S.lamp(p, '#ffbc78', k, 0.012, 4)
        S.glows.append((p, 0.30, '#ffb05a', 0.20))
        return p


def lantern(S, p, top, k=1.6, s=1.0, ry=12, seed=1, r=0.03):
    """an iron lantern with horn panes on a chain from (its x, top, its z)"""
    x, y, z = p
    w, h = 0.088 * s, 0.21 * s
    P = []
    for a in (-1, 1):
        for b in (-1, 1):
            P.append(beam((a * w, -h * 0.62, b * w), (a * w, h * 0.38, b * w), 0.013 * s, 0.013 * s, 0.003, 0.001))
    for yy, hh in ((-h * 0.62, 0.02), (-h * 0.12, 0.009), (h * 0.38, 0.016)):
        for a in (-1, 1):
            P += [beam((-w, yy, a * w), (w, yy, a * w), 0.011 * s, hh * s, 0.003, 0.001), beam((a * w, yy, -w), (a * w, yy, w), 0.011 * s, hh * s, 0.003, 0.001)]
    P.append(rbox(2.5 * w, 0.012, 2.5 * w, 0.004).move(0, -h * 0.70, 0))
    P.append(rbox(1.9 * w, 0.02, 1.9 * w, 0.004).move(0, -h * 0.66, 0))
    e = w * 1.38
    cap = lathe([(e * 1.36, h * 0.40), (e * 1.42, h * 0.43), (e * 0.9, h * 0.62), (e * 0.42, h * 0.76), (e * 0.36, h * 0.86), (e * 0.44, h * 0.88), (e * 0.1, h * 1.0)], 4, crease=0.9).rot('y', 45)
    P.append(cap)
    P.append(tube([(np.cos(a) * 0.026 * s, h * 1.10 + np.sin(a) * 0.026 * s, 0) for a in np.linspace(0, 2 * np.pi, 13)[:-1]], 0.0045 * s, 6, closed=True))
    iron(S, place(add(P), x, y, z, ry), 0.05)
    pan = []
    for a in range(4):
        q = plate([(-w * 0.94, -h * 0.60), (w * 0.94, -h * 0.60), (w * 0.94, h * 0.36), (-w * 0.94, h * 0.36)], 0.002).move(0, 0, -w * 0.97)
        pan.append(q.rot('y', 90 * a))
    S.add(place(add(pan), x, y, z, ry), 'glass', '#e8a048', p=(1.5 * min(k, 1.6),), shadow=False, ink=0.7)
    iron(S, chain((x, top, z), (x, y + h * 1.12, z), 0.045, 0.0045), 0.1, ink=0.6)
    S.lamp((x, y - 0.02, z), '#ffc284', k, r, 8)
    S.glows.append(((x, y - 0.02, z), 0.95, '#ffa850', 0.26))


# ---- vessels
def tub(x, y, z, r=0.17, h=0.32, taper=0.86, n=11, seed=1, th=0.022):
    """staves -> (staves, hoops, inside radius at the top)"""
    R = rng(seed)
    st, a = [], 0
    ws = R.random(n) * 0.5 + 0.75
    ws = ws / ws.sum() * 360
    for w in ws:
        m = rbox(1, h * (1 + 0.04 * (R.random() - 0.3)), th, 0.006, (3, 4, 1), 0.0015, int(R.integers(1e6)), 8)
        u = m.V[:, 0]     # -0.5..0.5 across the stave
        an = np.radians(a + w * (0.5 + u * 0.985))
        t = m.V[:, 1] / h + 0.5
        rr = r * (taper + (1 - taper) * t) + m.V[:, 2] * np.sign(1)
        T = np.stack([m.V[:, 1], u * r * np.radians(w), m.V[:, 2]], 1) + R.random(3) * 20
        m = Mesh(np.stack([np.cos(an) * rr, m.V[:, 1] + h / 2, np.sin(an) * rr], 1), m.F, T, m.P, 0.75)
        st.append(m)
        a += w
    hp = []
    for t in (0.16, 0.74):
        rr = r * (taper + (1 - taper) * t) + th / 2
        hp.append(lathe([(rr, h * t), (rr + 0.006, h * t + 0.002), (rr + 0.007, h * t + 0.03), (rr + 0.002, h * t + 0.032)], 28, cap=False))
        hp.append(rbox(0.05, 0.034, 0.008, 0.003).rot('y', 0).move(0, h * t + 0.016, -rr - 0.008))
    return add(st).move(x, y, z), add(hp).move(x, y, z), r - th / 2


def barrel(S, x, y, z, r=0.3, h=0.8, seed=1, lie=None, c=WOOD, head=True, rust=0.1, tag=''):
    """a coopered cask standing (or lying along an axis: lie = 'x' or 'z'), hoops of iron, its head set down inside the chime"""
    R = rng(seed)
    n = 14
    bul = lambda t: 0.84 + 0.16 * (1 - (2 * t - 1) ** 2)
    ws = R.random(n) * 0.5 + 0.75
    ws = ws / ws.sum() * 360
    st, a = [], R.random() * 90
    for w in ws:
        m = rbox(1, h, 0.026, 0.006, (3, 10, 1), 0.0015, int(R.integers(1e6)), 8)
        u, t = m.V[:, 0], m.V[:, 1] / h + 0.5
        an = np.radians(a + w * (0.5 + u * 0.985))
        rr = r * bul(t) + m.V[:, 2]
        T = np.stack([m.V[:, 1], u * r * np.radians(w), m.V[:, 2]], 1) + R.random(3) * 20
        st.append(Mesh(np.stack([np.cos(an) * rr, m.V[:, 1] + h / 2, np.sin(an) * rr], 1), m.F, T, m.P, 0.75))
        a += w
    hp = []
    for t in (0.035, 0.17, 0.30, 0.70, 0.83, 0.965):
        q = np.linspace(-0.022, 0.022, 4) / h * (1.0)
        pr = [(r * bul(t + d) + 0.014 + (0.004 if 0 < i < 3 else 0), (t + d) * h) for i, d in enumerate(q)]
        hp.append(lathe(pr, 34, cap=False))
        g = ball(0.007, n=8).move(0, t * h, -(r * bul(t) + 0.019))
        hp += [g, g.fresh().rot('y', 9)]
    hd = []
    if head:
        for yy in (h - 0.035, 0.035):
            b, _ = shell.boards(2 * r, 2 * r, 0.13, seed + 3, 0.02, 0.003, 0.001, 0.001, one=True, nails=0)
            b.V[:, :2] -= r
            l = np.hypot(b.V[:, 0], b.V[:, 1])
            k = np.minimum(1, r * 0.845 / np.maximum(l, 1e-6))
            b.V[:, :2] *= k[:, None]
            hd.append(b.rot('x', -90).move(0, yy + (0.0 if yy > h / 2 else 0.02), 0))
    parts = [add(st), add(hp), add(hd)]
    for m in parts:
        if lie:
            m.move(0, -h / 2, 0)
            m.rot('x', 90) if lie == 'z' else m.rot('z', 90)
            m.move(0, r, 0)
        m.move(x, y, z)
    wood(S, parts[0], c, 0.5, tag=tag)
    iron(S, parts[1], rust, tag=tag)
    if head:
        wood(S, parts[2], c, 0.4, tag=tag)


def bucket(S, x, y, z, r=0.16, h=0.27, seed=1, fill='water', c=WOOD, bail=True, tag=''):
    a, b, ri = tub(x, y, z, r, h, 0.84, 11, seed)
    wood(S, a, c, 0.5, tag=tag)
    iron(S, b, 0.15, tag=tag)
    if fill:
        S.add(lathe([(ri * 0.985, 0), (0.0001, 0.0)], 20, cap=False).move(x, y + h * 0.8, z), fill, '#141a20' if fill == 'water' else '#8a7a50', '#3a3a38', shine=1.0, gloss=30, ink=0.8, tag=tag)
    if bail:
        q = np.linspace(0, np.pi, 11)
        iron(S, tube([(np.cos(t) * r * 1.03, h * 0.93 + np.sin(t) * r * 0.42, np.sin(t) * -r * 0.95) for t in q], 0.006, 6).rot('y', 25).move(x, y, z), 0.1, tag=tag)


def sack(S, x, y, z, h=0.55, w=0.24, seed=1, ry=0, c=('#8a7654', '#5e4e36'), tied=True, open_fill=None, tag='', slump=0.0):
    """a full sack slumped on its own weight, folds running to the tie; open_fill: (kind, colour) heaped in an open mouth"""
    R = rng(seed)
    ph = R.random(6) * 6.28
    top = h * (0.80 if tied else 0.94)
    def f(u, v):
        a = u * 2 * np.pi
        t = v
        # half width up the height: a spread foot, full belly, drawn in to the neck
        k = np.interp(t, [0, 0.04, 0.16, 0.42, 0.68, 0.82, 0.90, 0.95, 1.0], [0.70, 0.92, 1.06, 1.08, 0.90, 0.60, 0.22, 0.24, 0.40] if tied else [0.70, 0.92, 1.06, 1.06, 0.98, 0.94, 0.95, 1.0, 1.03])
        fold = (0.5 + 0.5 * np.cos(a * 9 + ph[0] + 1.2 * np.sin(a * 2 + ph[1]))) ** 2 * np.clip((t - 0.45) * 2.2, 0, 1) * (0.20 if tied else 0.07)
        lump = 0.055 * np.sin(a * 2 + ph[2] + t * 4) + 0.045 * np.sin(a * 3 + ph[3] - t * 7) + 0.03 * np.sin(a * 5 + ph[4] + t * 9)
        crease = -0.05 * np.exp(-((t - 0.20 - 0.05 * np.sin(a * 2 + ph[5])) / 0.035) ** 2) - 0.04 * np.exp(-((t - 0.52 + 0.06 * np.sin(a * 3 + ph[1])) / 0.03) ** 2)
        rr = w * k * (1 - fold + lump + crease)
        yy = np.interp(t, [0, 0.04, 1.0], [0, 0.0, h])
        lean = slump * h * t * t
        return np.cos(a) * rr + lean, yy + 0.012 * np.sin(a * 4 + ph[2]) * (t > 0.9), np.sin(a) * rr * 0.86
    m = grid(f, 65, 44, T=lambda u, v: (v * h * 1.2, u * 2 * np.pi * w, 0 * u))
    if not tied:
        m = thick(m, 0.012)
    S.add(place(m, x, y, z, ry), 'cloth', c[0], c[1], (0, 210, 0.2, 0.16), tag=tag)
    if tied:
        t = tube([(np.cos(a) * w * 0.25 + slump * h * 0.81, h * 0.90 + 0.01 * np.sin(a * 2), np.sin(a) * w * 0.215) for a in np.linspace(0, 6.28, 14)[:-1]], 0.011, 6, closed=True)
        t = add([t, tube([(w * 0.2, h * 0.90, -w * 0.14), (w * 0.32, h * 0.84, -w * 0.26), (w * 0.36, h * 0.74, -w * 0.34)], [0.007, 0.006, 0.005], 6, smooth=4).move(slump * h * 0.8)])
        S.add(place(t, x, y, z, ry), 'straw', '#a08a58', '#6a5838', tag=tag)
    if open_fill:
        q = grid(lambda u, v: (np.cos(u * 6.2832) * v * w * 0.93, h * 0.90 + h * 0.10 * (1 - v ** 2) + 0.012 * noise(np.stack([np.cos(u * 6.2832) * v * 9, np.sin(u * 6.2832) * v * 9, 0 * u], -1), seed), np.sin(u * 6.2832) * v * w * 0.93 * 0.86), 40, 10)
        S.add(place(q, x, y, z, ry), open_fill[0], open_fill[1], open_fill[2] if len(open_fill) > 2 else None, open_fill[3] if len(open_fill) > 3 else (0, 0, 0, 0), tag=tag)


def basket(S, x, y, z, r=0.2, h=0.24, seed=1, c=('#7e6038', '#4e3a22'), rod=0.016, tag='', handle=True, ry=0):
    pr = [(r * 0.72, 0.0), (r * 0.80, 0.01), (r * 0.92, h * 0.35), (r * 0.99, h * 0.75), (r, h), (r * 0.93, h), (r * 0.90, h * 0.7), (r * 0.7, 0.03), (0.0001, 0.03)]
    m = lathe(pr, 40, cap=False)
    m.T[:, 0] -= m.T[:, 0].min()
    S.add(place(m, x, y, z, ry), 'basket', c[0], c[1], (rod,), tag=tag)
    a = np.linspace(0, 6.2832, 40)[:-1]
    ri = [rope(np.stack([np.cos(a) * r, h + 0.006 + 0 * a, np.sin(a) * r], 1)[list(range(39)) + [0]], 0.012, 0)]
    if handle:
        q = np.linspace(0, np.pi, 12)
        ri.append(rope(np.stack([np.cos(q) * r * 0.99, h * 0.9 + np.sin(q) * r * 0.95, 0 * q], 1), 0.011, 2))
    S.add(place(add(ri), x, y, z, ry), 'straw', c[0], c[1], tag=tag)


JARS = {'crock': [(0.62, 0), (0.86, 0.08), (1.0, 0.34), (0.98, 0.6), (0.78, 0.82), (0.60, 0.90), (0.66, 0.97), (0.62, 1.0), (0.52, 0.98), (0.5, 0.86)],
        'jug': [(0.6, 0), (0.8, 0.06), (1.0, 0.30), (0.94, 0.52), (0.6, 0.72), (0.40, 0.82), (0.42, 0.94), (0.50, 1.0), (0.40, 0.99), (0.33, 0.84)],
        'bottle': [(0.8, 0), (0.98, 0.05), (1.0, 0.45), (0.82, 0.60), (0.38, 0.72), (0.30, 0.88), (0.38, 0.92), (0.36, 1.0), (0.24, 1.0)],
        'flask': [(0.45, 0), (0.85, 0.08), (1.0, 0.27), (0.86, 0.46), (0.42, 0.60), (0.26, 0.72), (0.25, 0.94), (0.36, 1.0), (0.24, 1.0)],
        'bowl': [(0.42, 0), (0.44, 0.10), (0.74, 0.42), (0.95, 0.85), (1.0, 1.0), (0.93, 0.98), (0.66, 0.45), (0.0001, 0.22)],
        'albarello': [(0.86, 0), (0.92, 0.05), (0.80, 0.22), (0.76, 0.5), (0.80, 0.78), (0.94, 0.88), (0.80, 0.93), (0.84, 1.0), (0.70, 1.0)]}


def jar(S, x, y, z, kind='crock', r=0.06, h=0.16, c='#6a5a3e', c2=None, seed=1, lid=None, glaze=None, ry=0, tag='', kindm=None, ink=1.0, glow=0):
    """thrown pots and blown glass; lid: 'cloth', 'cork', 'wood'; glaze: a second colour run down from the lip"""
    R = rng(seed)
    pr = A(JARS[kind]) * (r, h)
    q = smooth_path(np.c_[pr, np.zeros(len(pr))], 3)[:, :2]
    q[:, 0] = np.maximum(q[:, 0], 1e-4)
    m = lathe(q, 22, wear=r * 0.03, seed=seed, cap=True, crease=0.3)
    ms = [m]
    if kind == 'jug':
        ms.append(tube([(r * 0.38, h * 0.93, 0), (r * 0.95, h * 0.93, 0), (r * 1.25, h * 0.72, 0), (r * 0.98, h * 0.44, 0)], [r * 0.12, r * 0.11, r * 0.11, r * 0.15], 7, smooth=5))
    if kind == 'albarello' or kind == 'crock':
        pass
    m = place(add(ms), x, y, z, ry)
    glass = kindm == 'glass'
    S.add(m, kindm or 'food', c, c2, ((glow,) if glass else (0.16, 0.9)), shine=0.5 if not glass else 0.9, gloss=22, tag=tag, ink=ink)
    if glaze:
        g = lathe([(a * 1.012 + 0.0006, b) for a, b in q if b > h * 0.55 and b < h * 0.995] , 22, wear=r * 0.03, seed=seed, cap=False, crease=0.3)
        g.V[:, 1] = np.where(g.V[:, 1] < h * 0.62, g.V[:, 1] - h * 0.13 * (0.5 + 0.5 * np.sin(np.arctan2(g.V[:, 2], g.V[:, 0]) * 5 + seed)), g.V[:, 1])
        S.add(place(g, x, y, z, ry), 'food', glaze, None, (0.12, 1.6), shine=0.7, gloss=26, tag=tag, ink=0.5)
    top = pr[:, 1].max()
    rt = pr[-3, 0] if kind != 'bowl' else r
    if lid == 'cork':
        S.add(lathe([(rt * 0.72, h * 0.9), (rt * 0.80, h * 1.07), (rt * 0.7, h * 1.08)], 10).move(x, y, z), 'wood', '#8a6a44', p=(3, 0, 0.3), tag=tag)
    if lid == 'wood':
        S.add(lathe([(rt * 1.12, h * 0.99), (rt * 1.14, h * 1.04), (rt * 0.9, h * 1.05), (rt * 0.22, h * 1.055), (rt * 0.20, h * 1.12), (rt * 0.3, h * 1.15), (0.0001, h * 1.17)], 18).move(x, y, z), 'wood', '#6a4c30', p=(2, 0, 0.3), tag=tag)
    if lid == 'cloth':
        a0 = R.random() * 6
        q = grid(lambda u, v: (np.cos(u * 6.2832) * rt * np.interp(v, [0, .45, .7, .8, 1], [0, 1.02, 1.10, 1.06, 1.42 + 0.0]) * (1 + 0.10 * np.cos(u * 6.2832 * 7 + a0) * np.clip(v - 0.75, 0, 1) * 4), h * np.interp(v, [0, .45, .7, .8, 1], [1.035, 1.015, 0.96, 0.90, 0.84]), np.sin(u * 6.2832) * rt * np.interp(v, [0, .45, .7, .8, 1], [0, 1.02, 1.10, 1.06, 1.42]) * (1 + 0.10 * np.cos(u * 6.2832 * 7 + a0) * np.clip(v - 0.75, 0, 1) * 4)), 43, 12)
        S.add(q.move(x, y, z), 'cloth', ['#8a7a58', '#7a3a2a', '#6a6a58', '#9a8a68'][seed % 4], p=(0, 300, 0.2, 0.1), tag=tag, ink=0.8)
        S.add(tube([(np.cos(a) * rt * 1.09, h * 0.905, np.sin(a) * rt * 1.09) for a in np.linspace(0, 6.2832, 14)[:-1]], max(0.002, r * 0.05), 5, closed=True).move(x, y, z), 'straw', '#a08c60', tag=tag, ink=0.5)


# ---- furniture
def stool(S, x, y, z, r=0.17, h=0.44, seed=1, legs=3, tag='', c=WOOD):
    R = rng(seed)
    t = lathe([(r * 0.93, h - 0.045), (r, h - 0.03), (r * 1.01, h - 0.012), (r * 0.95, h), (r * 0.5, h - 0.006), (0.0001, h - 0.008)], 24, wear=0.004, seed=seed)
    t.T = t.V.copy() + R.random(3) * 9
    L = []
    a0 = R.random() * 6
    for k in range(legs):
        a = a0 + k * 2 * np.pi / legs
        L.append(tube([(np.cos(a) * r * 0.5, h - 0.03, np.sin(a) * r * 0.5), (np.cos(a) * r * 0.75, h * 0.5, np.sin(a) * r * 0.75), (np.cos(a) * r * 1.05, 0, np.sin(a) * r * 1.05)], [0.018, 0.022, 0.017], 8, smooth=2))
    wood(S, add([t] + L).move(x, y, z), c, 0.4, worn=0.5, tag=tag)


def table(S, x0, x1, z0, z1, h=0.8, th=0.055, seed=1, planks=3, c=WOOD, leg=0.075, inset=0.1, rail=True, stretcher=True, tag='', overhang=0.0, worn=0.6):
    """a board top of planks on four stout legs, rails under it, pegs through the joints"""
    R = rng(seed)
    P = []
    w = (z1 - z0) / planks
    for k in range(planks):
        P.append(box(x0 + (R.random() - 0.5) * 0.02, x1 + (R.random() - 0.5) * 0.02, h - th, h + (R.random() - 0.5) * 0.004, z0 + k * w + 0.002, z0 + (k + 1) * w - 0.002, 0.007, (10, 1, 3), 0.004, int(R.integers(1e6)), 5))
    wood(S, add(P), c, 0.35, worn=worn, tag=tag)
    L = []
    lx, lz = (x0 + inset, x1 - inset), (z0 + inset, z1 - inset)
    for a in lx:
        for b in lz:
            L.append(beam((a, 0, b), (a + (R.random() - 0.5) * 0.01, h - th, b), leg, leg, 0.010, 0.004, int(R.integers(1e6))))
    if rail:
        for b in lz:
            L.append(beam((lx[0], h - th - 0.06, b), (lx[1], h - th - 0.06, b), leg * 0.45, 0.11, 0.006, 0.003, int(R.integers(1e6))))
        for a in lx:
            L.append(beam((a, h - th - 0.06, lz[0]), (a, h - th - 0.06, lz[1]), leg * 0.45, 0.11, 0.006, 0.003, int(R.integers(1e6))))
    if stretcher:
        for a in lx:
            L.append(beam((a, 0.13, lz[0]), (a, 0.13, lz[1]), leg * 0.5, 0.06, 0.006, 0.004, int(R.integers(1e6))))
        L.append(beam((lx[0], 0.14, (z0 + z1) / 2), (lx[1], 0.14, (z0 + z1) / 2), 0.05, 0.06, 0.006, 0.004, int(R.integers(1e6))))
    for a in lx:
        for b in lz:
            for q in (0.04, 0.085):
                L.append(lathe([(0.008, 0), (0.008, 0.008), (0.004, 0.011)], 7).rot('x', -90).move(a, h - th - q, b - leg / 2))
    wood(S, add(L), c, 0.35, tag=tag)


def book(S, o, w=0.15, h=0.22, t=0.04, c='#5a2a22', ux=(1, 0, 0), uy=(0, 1, 0), seed=1, clasp=True, tag='', gilt=0):
    """a bound book in its own frame: x across the cover from the spine, y up it, z its thickness; o the foot of the spine"""
    R = rng(seed)
    ux, uy = A(ux, float), A(uy, float)
    uz = np.cross(ux, uy)
    fr = lambda m: m.place(o, ux, uy, uz)
    b = 0.004
    cov = [box(0, w, 0, h, 0, 0.005, 0.002, (1, 4, 1), 0.0006, seed), box(0, w, 0, h, t - 0.005, t, 0.002, (1, 4, 1), 0.0006, seed + 1)]
    sp = grid(lambda u, v: (-0.006 * np.sin(u * np.pi) - 0.0 * u, v * h, u * t), 7, 2)
    sp.T = np.stack([sp.V[:, 1], sp.V[:, 2], 0 * sp.V[:, 0]], 1)
    bands = [tube([(0.001, q * h, 0.001), (-0.0085, q * h, t * 0.3), (-0.0085, q * h, t * 0.7), (0.001, q * h, t - 0.001)], 0.0028, 5) for q in (0.14, 0.38, 0.62, 0.86)]
    m = add(cov + [sp] + bands)
    m.one()
    S.add(fr(m), 'book', c, None, (0,), shine=0.25, tag=tag)
    S.add(fr(box(0.002, w - b, b, h - b, 0.004, t - 0.004, 0.001)), 'straw', '#b8a880', '#8a7a58', tag=tag, ink=0.7)
    if clasp and w > 0.1:
        S.add(fr(add([box(w - 0.03, w + 0.003, q * h - 0.006, q * h + 0.006, -0.002, t + 0.002, 0.001) for q in (0.25, 0.75)])), 'brass', '#8a6a34', '#3e3020', (0.1,), tag=tag)


def shield(S, kind, c1, c2, dev, r, o, n, up=(0, 1, 0), seed=1, wear=0.0, boss=True, tag='', rim='iron', ry=0):
    """a board shield hung face out: kind round, kite or heater; dished planks painted, hide or iron rim, a domed boss"""
    n = A(n, float) / np.linalg.norm(n)
    up = A(up, float) - n * np.dot(up, n)
    up /= np.linalg.norm(up)
    if ry:
        a = np.radians(ry)
        up = up * np.cos(a) + np.cross(n, up) * np.sin(a)
    ux = np.cross(up, n)
    if kind == 'round':
        ol = lambda a: 1.0 + 0 * a
    else:
        lo = 1.75 if kind == 'kite' else 1.22
        def ol(a):    # the outline's reach at each angle (y up)
            c, s = np.cos(a), np.sin(a)
            up_ = 1 / np.maximum(np.abs(c), np.abs(s) / 0.72) if kind == 'heater' else 1.0 + 0 * a
            t = np.clip(-s, 0, 1)
            k = 1 / (np.abs(c) ** 1.5 + (t / lo) ** 1.5 + 1e-9) ** (1 / 1.5)
            return np.where(s >= 0, up_ if kind != 'heater' else np.minimum(up_, 1.25), k)
    dish = 0.16 * r
    f = lambda u, v, z0: (np.cos(u * 6.2832) * v * r * ol(u * 6.2832), np.sin(u * 6.2832) * v * r * ol(u * 6.2832), z0 + dish * (1 - (v * np.cos(u * 6.2832)) ** 2 * 1.0 - (v * np.sin(u * 6.2832)) ** 2 * (0.25 if kind != 'round' else 1.0)))
    m = grid(lambda u, v: f(u, v, 0.0), 73, 14, T=lambda u, v: (np.cos(u * 6.2832) * v * ol(u * 6.2832), np.sin(u * 6.2832) * v * ol(u * 6.2832), 0 * u))
    pl = lambda m: m.place(o, ux, up, n)
    S.add(pl(m), 'painted', c1, c2, (dev, wear, r), shine=0.25, tag=tag)
    a = np.linspace(0, 1, 73)[:-1]
    R1 = np.stack(f(a, 1.0 + 0 * a, 0.0), 1)
    rm = sweep(R1, circle(8, 1.0), np.full((72, 2), 0.012 * (r / 0.36)) * (1.0, 1.3), closed=True)
    if rim == 'iron':
        iron(S, pl(rm), 0.1, tag=tag)
    else:
        S.add(pl(rm), 'leather', '#6a4a2e', '#3e2a1a', tag=tag)
    st = []
    for q in np.linspace(0, 1, 15)[:-1]:
        st.append(ball(0.008, n=8).move(*A(f(A(q + 0.01), A(0.93), 0.004))))
    if boss:
        st.append(lathe([(0.105, 0), (0.107, 0.006), (0.078, 0.010), (0.070, 0.026), (0.05, 0.050), (0.02, 0.064), (0.0001, 0.066)], 24).scale(r / 0.36).rot('x', 90).move(0, 0, dish - 0.006))
        for q in np.linspace(0, 6.28, 7)[:-1]:
            st.append(ball(0.007, n=7).move(np.cos(q) * 0.092 * r / 0.36, np.sin(q) * 0.092 * r / 0.36, dish + 0.002))
    iron(S, pl(add(st)), 0.05, ('#5a5c66', '#54392a'), 0.4, tag=tag)


# ---- soft life
def cat(S, x, y, z, ry=0, s=1.0, c=('#2e2824', '#1a1614'), seed=1, tag=''):
    """asleep, curled, the head laid on the paws with the tail drawn round"""
    hd = A((-0.150, 0.078, -0.098))
    def f(p):
        d = s_ell(p, (0.015, 0.078, 0.01), (0.165, 0.092, 0.120))
        d = smin(d, s_ell(p, (0.105, 0.080, -0.045), (0.082, 0.078, 0.080)), 0.03)        # haunch
        h = s_ell(p, hd, (0.060, 0.052, 0.056))                                           # head
        h = smin(h, s_ell(p, hd + (-0.012, -0.016, -0.046), (0.030, 0.021, 0.024)), 0.014)
        for e in (-1, 1):
            h = smin(h, s_cap(p, hd + (e * 0.034, 0.030, 0.006), hd + (e * 0.047, 0.083, 0.012), 0.020, 0.003), 0.006)
        d = smin(d, h, 0.007)
        tl = [(0.17, 0.035, -0.03), (0.13, 0.03, -0.135), (0.03, 0.027, -0.172), (-0.06, 0.024, -0.165), (-0.105, 0.022, -0.150)]
        t = np.full(p.shape[:-1], 9.0)
        for a, b in zip(tl, tl[1:]):
            t = smin(t, s_cap(p, a, b, 0.024, 0.022), 0.012)
        d = smin(d, t, 0.006)
        d = smin(d, s_cap(p, (-0.07, 0.024, -0.12), (-0.175, 0.020, -0.165), 0.023, 0.018), 0.008)
        return np.maximum(d, -p[..., 1])
    m = sdf(f, (-0.25, -0.02, -0.23), (0.22, 0.20, 0.16), 0.0075)
    m.T = np.stack([np.arctan2(m.V[:, 2], m.V[:, 0]) * 0.12, m.V[:, 1], np.hypot(m.V[:, 0], m.V[:, 2])], 1)
    S.add(place(m.scale(s), x, y, z, ry), 'fur', c[0], c[1], tag=tag, ink=0.9)
    # shut eyes, a nose, set on the face where it is
    G = []
    zf = lambda px, py: -0.098 - 0.056 * np.sqrt(max(0.0, 1 - ((px - hd[0]) / 0.060) ** 2 - ((py - hd[1]) / 0.052) ** 2)) - 0.001
    for e in (-1, 1):
        G.append(tube([(hd[0] + e * 0.026 + 0.012 * t, 0.088 - 0.005 * (1 - t * t), zf(hd[0] + e * 0.026 + 0.012 * t, 0.088)) for t in np.linspace(-1, 1, 6)], 0.0023, 4))
    G.append(ball(0.0065, 0.0045, 0.005, 7).move(hd[0] - 0.012, 0.070, -0.167))
    S.add(place(add(G).scale(s), x, y, z, ry), 'plain', '#120d0b', tag=tag, ink=0.2)


def herbs(S, x, y, z, L=0.4, seed=1, c=('#5a6238', '#3c4428'), tie='#a08a58', n=26, spread=0.10, kind='leaf', tag=''):
    """a bunch hung head down from its tied stalks at (x, y, z)"""
    R = rng(seed)
    st, lv = [], []
    for k in range(n):
        a, q = R.random() * 6.28, R.random() ** 0.6
        l = L * (0.72 + 0.35 * R.random())
        e = A([np.cos(a) * spread * q, -l, np.sin(a) * spread * q])
        P = smooth_path([(np.cos(a) * 0.008, 0.05, np.sin(a) * 0.008), (np.cos(a) * 0.006, -0.03, np.sin(a) * 0.006), e * (0.55, 0.55, 0.55), e], 4)
        st.append(tube(P, 0.0022, 4))
        for t in np.arange(0.35, 1.0, 0.055 if kind == 'leaf' else 0.035):
            p = P[int(t * (len(P) - 1))]
            b = R.random() * 6.28
            ll = (0.032 + 0.025 * R.random()) if kind == 'leaf' else 0.012
            d = A([np.cos(b) * 0.8, -0.75, np.sin(b) * 0.8]) * ll
            sd = np.cross(d, R.normal(size=3))
            sd = sd / max(np.linalg.norm(sd), 1e-9) * ll * (0.24 if kind == 'leaf' else 0.45)
            i = len(lv)
            lv.append(Mesh([p, p + d * 0.45 + sd, p + d, p + d * 0.45 - sd], [[0, 1, 2], [0, 2, 3]], crease=-1))
    P_ = newpid()
    sm, lm = add(st), add(lv)
    # a few pieces only, so the bunch is inked as sprays rather than leaf by leaf
    lm.P = lm.P % 7 + P_ * 8
    S.add(sm.one().move(x, y, z), 'straw', c[1], c[0], tag=tag, ink=0.5)
    S.add(lm.move(x, y, z), 'plain', c[0], c[1], (0, 0, 0.7), tag=tag, ink=0.55)
    S.add(rope([(np.cos(a) * 0.016, 0.0 + a * 0.0015, np.sin(a) * 0.016) for a in np.linspace(0, 19, 20)], 0.005, 2).move(x, y, z), 'straw', tie, tag=tag, ink=0.6)


# ---- stock for shelves and tables
def openbook(S, x, y, z, w=0.17, h=0.25, ry=0, seed=1, tilt=0, c='#4a2a1e', lines=0.011, initial=1, tag='', ribbon='#7a1e1c', th=0.03, page='#cbbd98'):
    """a book lying open: boards, the swell of its leaves, writing on both; its foot toward -z before turning"""
    R = rng(seed)
    def pg(s):
        def f(u, v):
            a = u
            yy = 0.008 + th * (np.sin(np.clip(a * 1.15 + 0.12, 0, 1) * np.pi) ** 0.55 * 0.55 + 0.42 * (1 - a))
            return s * (0.002 + a * w), yy + 0.0015 * np.sin(v * 9 + seed), (v - 0.5) * h
        return f
    m, e = [], []
    fr = lambda m: place(m, x, y, z, ry, tilt)
    for s in (-1, 1):
        q = grid(pg(s), 20, 6, T=lambda u, v, s=s: (s * (0.0 + u * w) - s * w * 0.52, (v - 0.5) * h, 0 * u))
        q.T[:, 0] = q.T[:, 0] * 1.0
        S.add(fr(q), 'paper', page, '#7a1e18' if s > 0 else '#2c4a6a', (lines, w * 0.40, h * 0.40, initial if s < 0 or R.random() < 0.4 else 0), tag=tag, shine=0.05)
        # the block of leaves under the page: its edges
        for v0 in (0, 1):
            e.append(grid(lambda u, v, s=s, v0=v0: (pg(s)(u, 0 * v + v0)[0], pg(s)(u, 0 * v + v0)[1] * v + 0.004 * (1 - v), 0 * u + (v0 - 0.5) * h), 20, 2, T=lambda u, v: (u * w, v * th, 0 * u)))
        e.append(grid(lambda u, v, s=s: (0 * u + s * (0.002 + w), pg(s)(0 * u + 1, v)[1] * u + 0.004 * (1 - u), (v - 0.5) * h), 2, 6, T=lambda u, v: (v * h, u * th, 0 * u)))
        m.append(box(min(0, s * (w + 0.008)), max(0, s * (w + 0.008)), 0, 0.006, -h / 2 - 0.006, h / 2 + 0.006, 0.002, (3, 1, 4), 0.0006, seed + s))
    S.add(fr(add(e)), 'straw', '#b0a078', '#8a7a58', tag=tag, ink=0.7)
    S.add(fr(add(m)), 'leather', c, None, tag=tag)
    if ribbon:
        S.add(fr(tube([(0.004, 0.022, h * 0.4), (0.004, 0.020, 0), (0.006, 0.018, -h * 0.5), (0.012, 0.002, -h * 0.58), (0.02, 0.0015, -h * 0.72)], 0.0022, 5, smooth=3)), 'cloth', ribbon, tag=tag, ink=0.4)


def cheese(S, x, y, z, r=0.10, h=0.07, seed=1, cut=True, c=('#a8823e', '#7e5c2c'), tag=''):
    R = rng(seed)
    pr = [(r * 0.93, 0), (r, h * 0.2), (r * 1.01, h * 0.5), (r * 0.99, h * 0.82), (r * 0.92, h), (0.0001, h * 1.0)]
    a0 = 60 * R.random() + 200
    arc = (a0 + 48, a0 + 360) if cut else None
    m = lathe(pr, 30, wear=0.0016, seed=seed, cap=False, arc=arc)
    S.add(m.move(x, y, z), 'food', c[0], c[1], (0.2, 0.8), tag=tag)
    if cut:
        w = []
        for a in arc:
            an = np.radians(a)
            P = A([(0, 0, 0)] + [(np.cos(an) * q, b, np.sin(an) * q) for q, b in pr[:-1]] + [(0, h, 0)])
            w.append(Mesh(P, [[0, k, k + 1] for k in range(1, len(P) - 1)]))
        S.add(add(w).move(x, y, z), 'food', '#cdb272', '#b09050', (0.10, 0.5), tag=tag)


def loaf(S, x, y, z, r=0.085, seed=1, ry=0, long=1.5, c=('#8e5e30', '#553318'), tag=''):
    R = rng(seed)
    n = 3 if long > 1.2 else 2
    def f(p):
        d = s_ell(p, (0, r * 0.42, 0), (r * long, r * 0.60, r))
        for k in range(n):
            t = (k - (n - 1) / 2) * r * 0.75
            d = smax(d, -s_cap(p, (t - r * 0.15, r * 1.06, -r * 0.6), (t + r * 0.15, r * 1.06, r * 0.6), r * 0.13), 0.012)
        return smax(d, -p[..., 1], 0.012)
    m = sdf(f, (-r * long * 1.1, -0.01, -r * 1.1), (r * long * 1.1, r * 1.15, r * 1.1), r * 0.085)
    S.add(place(m, x, y, z, ry), 'food', c[0], c[1], (0.3, 0.5), tag=tag)


def bandage(S, x, y, z, r=0.028, L=0.09, ry=0, seed=1, tag='', c='#b8ac92'):
    m = lathe([(r * 0.2, 0), (r * 0.5, 0.001), (r * 0.9, 0.0), (r, 0.003), (r * 1.01, L * 0.5), (r, L - 0.003), (r * 0.9, L), (0.0001, L)], 16, wear=0.001, seed=seed).rot('z', 90).rot('y', 90)
    t = thick(grid(lambda u, v: (r * np.sin(-0.5 - u * 0.2) * 1.02 + u * 0.05 - 0.0, r * 0.0 - r + 0.002 + 0.002 * np.sin(u * 8) + (1 - np.minimum(u * 4, 1)) ** 2 * r * 0.6, (v - 0.0) * L), 12, 3), 0.0012)
    S.add(place(add([m.move(0, 0, 0), t]), x, y + r, z, ry), 'sheet', c, '#8a7c60', (0, 0, 0.2, 0.3), tag=tag)


def candles_tied(S, x, y, z, n=7, L=0.22, seed=1, ry=0, tag=''):
    """a bundle of tapers standing in a pot's place, tied with cord"""
    R = rng(seed)
    ms = []
    for k in range(n):
        a, q = k * 2.4, 0.011 * np.sqrt(k)
        l = L * (0.9 + 0.12 * R.random())
        t = lathe([(0.0085, 0), (0.0083, l * 0.7), (0.0068, l * 0.95), (0.003, l), (0.0014, l + 0.004), (0.0014, l + 0.018), (0.0001, l + 0.019)], 9)
        ms.append(t.rot('z', (R.random() - 0.5) * 5).move(np.cos(a) * q, 0, np.sin(a) * q))
    S.add(add(ms).move(x, y, z), 'food', '#c2b48c', '#a08e64', (0.06, 0.8), tag=tag)
    S.add(tube([(np.cos(a) * 0.036, L * 0.42 + 0.004 * np.sin(a), np.sin(a) * 0.036) for a in np.linspace(0, 6.2832, 14)[:-1]], 0.0035, 5, closed=True).move(x, y, z), 'straw', '#8a7448', tag=tag, ink=0.6)


def folded(S, x, y, z, w=0.26, d=0.2, n=3, seed=1, ry=0, cs=('#6a6456', '#5a4a38', '#7a705a', '#4a4e58'), tag=''):
    """blankets folded in a pile, each fold's roll toward us"""
    R = rng(seed)
    yy = y
    for k in range(n):
        h = 0.042 + 0.02 * R.random()
        ww, dd = w * (0.92 + 0.12 * R.random()), d * (0.92 + 0.1 * R.random())
        m = rbox(ww, h, dd, h * 0.46, (8, 1, 6), 0.006, int(R.integers(1e6)), 7, crease=0.2)
        lines = [tube([(-ww / 2 + 0.008, h * t, -dd / 2 - 0.0008 + 0.004 * abs(t)), (0, h * t - 0.003, -dd / 2 - 0.0035), (ww / 2 - 0.008, h * t, -dd / 2 - 0.0008 + 0.004 * abs(t))], 0.0012, 4, smooth=4) for t in (-0.2, 0.12)]
        c = cs[int(R.integers(len(cs)))]
        q = add([m] + lines)
        q.T = q.V + R.random(3) * 9
        S.add(place(q, x + (R.random() - 0.5) * 0.02, yy + h / 2, z, ry + (R.random() - 0.5) * 6), 'cloth', c, None, (0.07 if R.random() < 0.35 else 0, 220, 0.2, 0.05), tag=tag)
        yy += h * 0.94


def goods(S, x0, x1, y, z, seed, along='x', kinds=None, tag='', deep=0.12):
    """a shelf's stock, each thing its own; the gaps where things have gone out are left"""
    R = rng(seed)
    kinds = kinds or ['crock', 'crock', 'jug', 'bottle', 'flask', 'cheese', 'tapers', 'rolls', 'loaf', 'albarello', 'fold', 'bowls', 'box', 'gap']
    x, last = x0, ''
    while x < x1 - 0.06:
        k = kinds[int(R.integers(len(kinds)))]
        if k == last:
            continue
        last = k
        zz = z + (R.random() - 0.5) * deep
        P = lambda a, b: (a, b) if along == 'x' else (b, a)
        sd = int(R.integers(1, 1e6))
        ry = (0 if along == 'x' else 90)
        if k == 'gap':
            x += 0.10 + 0.12 * R.random()
            continue
        if k in ('crock', 'albarello', 'jug'):
            r = (0.05 + 0.03 * R.random())
            h = r * (2.0 + 0.8 * R.random())
            cs = [('#7a6242', '#4a3424'), ('#5a5a44', '#3a3e30'), ('#8a7a5e', '#5c4a34'), ('#6a4632', '#3e2a1e'), ('#5a666a', '#3a4448')][sd % 5]
            a, b = P(x + r, zz)
            jar(S, a, y, b, k, r, h, cs[0], cs[1], sd, lid=['cloth', 'cork', 'wood', None][int(R.integers(4))] if k != 'jug' else None, glaze=['#3e4a2e', '#4a2a1a', '#2e4048', None][int(R.integers(4))], ry=R.random() * 360, tag=tag)
            x += 2 * r + 0.012
        elif k in ('bottle', 'flask'):
            n = 1 + int(R.integers(3))
            for _ in range(n):
                r = 0.030 + 0.020 * R.random()
                if x + 2 * r > x1:
                    break
                a, b = P(x + r, z + (R.random() - 0.5) * deep)
                g = ['#3c5a40', '#2e4a5e', '#5a4a26', '#5e2a22', '#44545a'][int(R.integers(5))]
                jar(S, a, y, b, k, r, r * (4.6 + 1.4 * R.random()), g, None, sd + _, lid='cork', kindm='glass', glow=0.03, tag=tag)
                x += 2 * r + 0.008
        elif k == 'cheese':
            r = 0.075 + 0.03 * R.random()
            a, b = P(x + r, z)
            cheese(S, a, y, b, r, r * 0.7, sd, True, tag=tag)
            if R.random() < 0.5:
                cheese(S, a + 0.01, y + r * 0.7, b, r * 0.8, r * 0.6, sd + 1, False, ('#8e7a56', '#5e4c34'), tag=tag)
            x += 2 * r + 0.015
        elif k == 'tapers':
            a, b = P(x + 0.045, zz)
            candles_tied(S, a, y, b, 9, 0.17 + 0.06 * R.random(), sd, tag=tag)
            x += 0.10
        elif k == 'rolls':
            for i, (dx, dy) in enumerate(((0, 0), (0.062, 0), (0.124, 0), (0.031, 0.05), (0.093, 0.05))):
                if R.random() < 0.85 or i < 3:
                    a, b = P(x + 0.03 + dx, z - 0.05)
                    bandage(S, a, y + dy, b, 0.029, 0.10, ry, sd + i, tag=tag)
            x += 0.20
        elif k == 'loaf':
            a, b = P(x + 0.12, zz)
            loaf(S, a, y, b, 0.07 + 0.015 * R.random(), sd, ry + (R.random() - 0.5) * 30, tag=tag)
            x += 0.24
        elif k == 'fold':
            a, b = P(x + 0.14, z)
            folded(S, a, y, b, 0.26, 0.2, 2 + int(R.integers(3)), sd, ry, tag=tag)
            x += 0.29
        elif k == 'bowls':
            a, b = P(x + 0.07, zz)
            for i in range(2 + int(R.integers(3))):
                jar(S, a, y + i * 0.021, b, 'bowl', 0.068, 0.05, '#6e5236', '#4a3624', sd + i, tag=tag)
            x += 0.15
        elif k == 'box':
            w, h, d = 0.13 + 0.07 * R.random(), 0.08 + 0.04 * R.random(), 0.15
            a, b = P(x + w / 2, z)
            m = add([rbox(w, h, d, 0.005, (3, 1, 3), 0.002, sd).move(0, h / 2, 0), rbox(w * 1.05, 0.014, d * 1.05, 0.004, (3, 1, 3), 0.001, sd + 1).move(0, h + 0.006, 0)])
            wood(S, place(m, a, y, b, ry + (R.random() - 0.5) * 8), WOOD, 0.5, tag=tag)
            iron(S, place(add([rbox(0.012, h * 0.9, 0.004, 0.001).move(s * w * 0.3, h * 0.55, -d / 2 - 0.002) for s in (-1, 1)]), a, y, b, ry), 0.2, tag=tag)
            x += w + 0.02
        x += 0.01 + 0.03 * R.random()


def onion(r, seed, c=None):
    return lathe([(0.0001, -r * 0.95), (r * 0.35, -r * 0.88), (r * 0.82, -r * 0.45), (r, 0), (r * 0.80, r * 0.50), (r * 0.35, r * 0.88), (r * 0.12, r * 1.2), (r * 0.09, r * 1.8), (0.0001, r * 1.9)], 14, wear=r * 0.05, seed=seed, cap=False, crease=-1)


def onions(S, x, y, z, n=9, seed=1, c=('#9a5a2a', '#6a3018'), r=0.036, tag=''):
    """a plait of them hung from (x, y, z)"""
    R = rng(seed)
    S.add(rope([(x, y, z), (x + 0.005, y - 0.2, z), (x, y - 0.05 - n * r * 1.15, z)], 0.010, 3), 'straw', '#8a7a4a', '#5a4e30', tag=tag, ink=0.6)
    for k in range(n):
        a = k * 2.3 + R.random() * 0.5
        rr = r * (0.8 + 0.35 * R.random())
        m = onion(rr, seed + k).rot('x', 18 * np.sin(a)).rot('z', -28 * np.cos(a))
        S.add(m.move(x + np.cos(a) * rr * 0.95, y - 0.10 - k * r * 1.18, z + np.sin(a) * rr * 0.95), 'food', c[0], c[1], (0.18, 1.3), shine=0.5, gloss=18, tag=tag)


def ham(S, x, y, z, h=0.42, seed=1, net=True, c=('#7a4432', '#4c2a20'), tag=''):
    f = lambda p: smin(smin(s_ell(p, (0, -h * 0.66, 0), (h * 0.27, h * 0.33, h * 0.20)), s_cap(p, (0.0, -h * 0.42, 0), (0.012, -h * 0.14, 0), h * 0.13, h * 0.055), 0.09), s_cap(p, (0.012, -h * 0.13, 0), (0.014, -h * 0.05, 0), 0.022, 0.026), 0.02)
    m = sdf(f, (-h * 0.34, -h * 1.05, -h * 0.28), (h * 0.34, 0.01, h * 0.28), h * 0.027)
    S.add(m.copy().rot('y', seed * 40).move(x, y - 0.12, z), 'food', c[0], c[1], (0.25, 0.9), shine=0.45, tag=tag)
    S.add(tube([(x, y, z), (x + 0.004, y - 0.12, z), (x, y - 0.17, z)], 0.0045, 5), 'straw', '#8a7a52', tag=tag)
    if net:
        N = []
        for k in range(9):
            for d in (-1, 1):
                P = []
                for t in np.linspace(0, 1, 16):
                    a = k / 9 * 6.2832 + d * t * 2.4
                    yy = -h * (0.12 + 0.86 * t)
                    r0 = h * np.interp(t, [0, .2, .45, .72, .92, 1], [.055, .10, .20, .275, .19, .05])
                    P.append((np.cos(a) * r0, yy, np.sin(a) * r0 * 0.78))
                N.append(tube(P, 0.0028, 4))
        S.add(add(N).rot('y', seed * 40).move(x, y - 0.12, z), 'straw', '#9a885c', '#6e5e3e', tag=tag, ink=0.35)


def sausages(S, x, y, z, n=4, L=0.13, seed=1, tag='', c=('#6e3426', '#42201a')):
    R = rng(seed)
    p = A((x, y, z), float)
    out = []
    for k in range(n * 2):
        s = -1 if k < n else 1
        i = k if k < n else 2 * n - 1 - k
        a = A((x + s * 0.045 * np.sin((i + 0.3) / n * 2.6), y - 0.02 - i * L * 0.98, z + 0.012 * s))
        b = A((x + s * 0.045 * np.sin((i + 1.1) / n * 2.6), y - 0.02 - (i + 0.93) * L * 0.98, z + 0.012 * s))
        m = (a + b) / 2 + (s * 0.012, 0, 0)
        out.append(tube([a, a + (m - a) * 0.15, m, b + (m - b) * 0.15, b], [0.003, 0.014, 0.0185, 0.014, 0.003], 9, smooth=4))
    S.add(add(out), 'food', c[0], c[1], (0.3, 1.2), shine=0.5, gloss=18, tag=tag)


def shelf(S, x0, x1, y, z0, z1, seed=1, th=0.036, c=WOOD, brackets=None, tag=''):
    """a board shelf; brackets: list of x where a wooden knee holds it to the wall at z1"""
    R = rng(seed)
    wood(S, box(x0, x1, y - th, y, z0, z1, 0.006, (12, 1, 3), 0.004, seed, 4), c, 0.4, worn=0.3, tag=tag)
    if brackets:
        B = []
        for x in brackets:
            q = plate([(0, 0), (z1 - z0 - 0.04, 0), (z1 - z0 - 0.05, -0.035), (0.10, -0.09), (0.045, -0.22), (0, -0.24)], 0.04, 0.005)
            B.append(q.rot('y', 90).move(x - 0.02, y - th, z1))
        wood(S, add(B), OAK, 0.3, tag=tag)


def curtain(S, x0, x1, y0, y1, z, folds=7, depth=0.035, c='#5a2420', c2=None, seed=1, p=(0, 240, 0.2, 0.12), side='z', tag='', rod=True, gather=0.0, hem=True):
    """cloth hung on rings from an iron rod; side 'z': it hangs across the view (x0..x1); 'x': along a wall (x is then z)"""
    R = rng(seed)
    ph = R.random(5) * 6
    H = y1 - y0
    def f(u, v):
        t = u * folds * 2 * np.pi
        a = depth * (0.55 + 0.45 * np.sin(u * 5 + ph[0])) * (0.55 + 0.6 * v)
        d = a * np.sin(t + 0.6 * np.sin(v * 2.5 + ph[1])) + 0.3 * a * np.sin(t * 2.1 + ph[2] + v * 1.5)
        xx = x0 + (x1 - x0) * u + 0.012 * np.sin(t * 2 + ph[3]) * v + gather * (u - 0.5) * (np.cos(v * np.pi) * 0.5 - 0.5) * (x1 - x0)
        yy = y1 - v * H - 0.012 * (1 - np.cos(t)) * (v < 0.02) + 0.012 * np.sin(t + ph[4]) * v
        return (xx, yy, z + d) if side == 'z' else (z + d, yy, xx)
    n = int(folds * 16)
    m = grid(f, n, 26, T=lambda u, v: (v * H, u * (x1 - x0) * 1.5, 0 * u))
    S.add(thick(m, 0.004), 'cloth', c, c2, p, tag=tag, shine=0.1)
    if rod:
        P = lambda a, b, cc: (a, b, cc) if side == 'z' else (cc, b, a)
        rr = [tube([P(x0 - 0.06, y1 + 0.022, z), P(x1 + 0.06, y1 + 0.022, z)], 0.009, 7), ball(0.016, n=8).move(*P(x0 - 0.06, y1 + 0.022, z)), ball(0.016, n=8).move(*P(x1 + 0.06, y1 + 0.022, z))]
        for k in range(int(folds) + 1):
            c0 = x0 + (x1 - x0) * k / folds
            rr.append(tube([P(c0 + 0.0, y1 + 0.018 + np.sin(a) * 0.017, z + np.cos(a) * 0.017) for a in np.linspace(0, 6.2832, 11)[:-1]], 0.003, 5, closed=True))
        iron(S, add(rr), 0.1, tag=tag, ink=0.7)


# ---- people lying down: a head as a solid, lids shut
def head(kind=0, seed=1, res=0.0062):
    """upright, face to -z, about its own middle -> [(mesh, material name)]: skin, hair, coif, beard, bandage, lash"""
    R = rng(seed)
    w, nl, jw = 0.072 + 0.006 * R.random(), 0.010 + 0.007 * R.random(), 0.046 + 0.010 * R.random()
    old = kind in (1, 3)
    def f(p):
        d = s_ell(p, (0, 0.032, 0.012), (w, 0.092, 0.090))
        d = smin(d, s_ell(p, (0, -0.045, -0.020), (jw, 0.056, 0.058)), 0.045)
        d = smin(d, s_ell(p, (0, 0.026, -0.066), (0.050, 0.014, 0.018)), 0.02)                      # brow
        for s in (-1, 1):
            d = smax(d, -s_ell(p, (s * 0.030, 0.006, -0.094), (0.017, 0.012, 0.016)), 0.010)
            d = smin(d, s_ell(p, (s * 0.030, 0.003, -0.076), (0.0145, 0.0095, 0.0105)), 0.004)       # the lid
            d = smin(d, s_ell(p, (s * 0.041, -0.022, -0.062), (0.018, 0.016, 0.016)), 0.022 if not old else 0.012)
            d = smin(d, s_ell(p, (s * (w + 0.002), -0.004, 0.012), (0.009, 0.028, 0.017)), 0.008)
        d = smin(d, s_cap(p, (0, 0.016, -0.080), (0, -0.018, -0.092 - nl), 0.0085, 0.0125), 0.010)
        for s in (-1, 1):
            d = smin(d, s_ell(p, (s * 0.011, -0.022, -0.090), (0.008, 0.007, 0.009)), 0.006)
        d = smin(d, s_ell(p, (0, -0.052, -0.074), (0.022, 0.011, 0.012)), 0.010)
        d = smax(d, -s_box(p, (0, -0.051, -0.090), (0.019, 0.0016, 0.012)), 0.0035)
        d = smin(d, s_ell(p, (0, -0.082, -0.058), (0.019, 0.015, 0.016)), 0.018)
        d = smin(d, s_cap(p, (0, -0.06, 0.012), (0, -0.17, 0.028), 0.045, 0.052), 0.03)
        return d
    out = [(sdf(f, (-0.10, -0.19, -0.135), (0.10, 0.14, 0.115), res), 'skin')]
    L = []
    for s in (-1, 1):
        L.append(tube([(s * (0.030 + 0.0145 * t), 0.0008 - 0.0042 * (1 - t * t), -0.0835 + 0.0035 * t * t) for t in np.linspace(-1, 1, 7)], 0.0016, 4))
        L.append(tube([(s * (0.030 + 0.018 * t), 0.024 + 0.003 * (1 - t * t), -0.0835 + 0.007 * t * t) for t in np.linspace(-1, 1, 7)], 0.0026, 4))
    out.append((add(L), 'lash'))
    if kind in (0, 1, 2):
        def g(p):
            d = s_ell(p, (0, 0.036, 0.016), (w + 0.010, 0.099, 0.094)) + 0.003 * noise(p * 70, seed)
            return smax(d, -(p[..., 2] + 0.050 - np.clip(p[..., 1], 0, 1) * 0.45 + (0.02 if kind == 1 else 0)), 0.012)
        out.append((sdf(g, (-0.11, -0.10, -0.10), (0.11, 0.16, 0.13), res), 'hair'))
    if kind == 3:
        def g(p):
            d = np.abs(s_ell(p, (0, 0.028, 0.012), (w + 0.012, 0.106, 0.098))) - 0.004
            return smax(d, -(p[..., 2] + 0.046), 0.006)
        out.append((sdf(g, (-0.11, -0.12, -0.12), (0.11, 0.16, 0.13), res), 'coif'))
    if kind in (1, 4):
        def g(p):
            d = smin(s_ell(p, (0, -0.080, -0.048), (jw + 0.006, 0.050, 0.042)), s_ell(p, (0, -0.041, -0.080), (0.026, 0.010, 0.012)), 0.012) + 0.004 * noise(p * 60, seed)
            return smax(d, -s_box(p, (0, -0.052, -0.09), (0.017, 0.006, 0.03)), 0.004)
        out.append((sdf(g, (-0.09, -0.15, -0.115), (0.09, -0.02, 0.02), res), 'hair'))
    if kind in (4, 5):
        B = []
        for k, (y, t) in enumerate(((0.050, 8), (0.066, -6), (0.036, -3), (0.082, 4))):
            a = np.linspace(0, 6.2832, 33)[:-1]
            q = np.sqrt(np.maximum(0.05, 1 - ((y - 0.032) / 0.096) ** 2))
            B.append(sweep(np.stack([np.cos(a) * (w + 0.004) * q, y + np.sin(a) * t * 0.0022, 0.012 + np.sin(a) * 0.094 * q], 1), [(-0.0015, -0.011), (0.004, -0.009), (0.004, 0.009), (-0.0015, 0.011)], closed=True, up=(0, 1, 0)))
        out.append((add(B), 'linen'))
    return out


def lay_head(S, parts, o, ux, uy, uz, skin, hair, tag=''):
    for m, n in parts:
        m = m.place(o, ux, uy, uz)
        if n == 'skin':
            S.add(m, 'skin', skin, tag=tag, shine=0.15, ink=0.8)
        elif n == 'hair':
            S.add(m, 'fur', hair, tag=tag, ink=0.8)
        elif n == 'lash':
            S.add(m, 'plain', '#2a1a14', tag=tag, ink=0.3)
        else:
            S.add(m, 'sheet', '#b4aa94', '#8a7c66', (0, 0, 0, 0.3), tag=tag, ink=0.8)


def bed(S, o, ux, uz, seed=1, sleeper=None, blanket='#6a3a2c', stripe=None, L=1.92, W=0.86, tag='', skin='#b08468', hair='#4a3828', turn=0, arm=False, patch=None, made=True, posts=1.15):
    """a bedstead with a straw tick, sheet, pillow and blanket; its own x runs from the head (at o) to the foot, z across.
    sleeper: a kind for head(), lying under the blanket that takes the shape of their body"""
    R = rng(seed)
    uy = (0, 1, 0)
    P = lambda m: m.place(o, ux, uy, uz)
    hw = W / 2
    # ---- the frame: four posts, boards between, rails pegged through
    F = []
    def post(x, z, h, k):
        n = lathe([(0.030, h - 0.02), (0.040, h), (0.044, h + 0.018), (0.036, h + 0.038), (0.012, h + 0.05), (0.0001, h + 0.051)], 14)
        return [box(x - 0.036, x + 0.036, 0, h, z - 0.036, z + 0.036, 0.009, (1, 8, 1), 0.004, k, long='y'), n.move(x, 0, z)]
    for z in (-hw, hw):
        F += post(0.03, z, posts, int(R.integers(1e6))) + post(L, z, 0.80, int(R.integers(1e6)))
        F.append(box(0.05, L - 0.03, 0.25, 0.37, z - 0.018, z + 0.018, 0.007, (12, 2, 1), 0.004, int(R.integers(1e6))))
    k = 5
    for i in range(k):
        z0 = -hw + 0.036 + i * (W - 0.072) / k
        F.append(box(0.018, 0.042, 0.42, posts - 0.12 + 0.05 * np.sin((i + .5) / k * np.pi), z0 + .002, z0 + (W - 0.072) / k - .002, 0.005, (1, 6, 2), 0.003, int(R.integers(1e6)), long='y'))
        F.append(box(L - 0.012, L + 0.012, 0.26, 0.66 + 0.04 * np.sin((i + .5) / k * np.pi), z0 + .002, z0 + (W - 0.072) / k - .002, 0.005, (1, 5, 2), 0.003, int(R.integers(1e6)), long='y'))
    for x, y in ((0.03, 0.40), (0.03, posts - 0.10), (L, 0.28), (L, 0.70)):
        F.append(box(x - 0.022, x + 0.022, y - 0.03, y + 0.03, -hw + 0.02, hw - 0.02, 0.008, (1, 1, 8), 0.004, int(R.integers(1e6)), long='z'))
    wood(S, P(add(F)), OAK, 0.4, tag=tag)
    # ---- the tick, lumpy with straw, its ticking striped
    m = rbox(L - 0.10, 0.17, W - 0.06, 0.065, (16, 2, 8), 0.016, seed, 5, crease=0.2)
    m.T = m.V.copy()
    S.add(P(m.move(L / 2, 0.44, 0)), 'cloth', '#a4967a', '#5c6470', (0.085, 200, 0.1, 0.15), tag=tag)
    top = 0.525
    # ---- the pillow, dented by the head
    hx = 0.27
    def pil(p):
        d = s_box(p, (0.23, top + 0.055, 0), (0.155, 0.055, 0.29), 0.05)
        if sleeper is not None:
            d = smin(d, s_box(p, (0.13, top + 0.135, 0.02), (0.085, 0.055, 0.25), 0.05), 0.03)       # a bolster behind it
            d = smax(d, -s_ell(p, (hx - 0.01, top + 0.255, 0), (0.15, 0.13, 0.13)), 0.05)
        return d + 0.012 * noise(p * 9, seed)
    S.add(P(sdf(pil, (0.03, top - 0.03, -0.34), (0.43, top + 0.24, 0.34), 0.018)), 'sheet', '#c4bba6', '#98896e', (0, 0, 0.1, 0.35), tag=tag, ink=0.9)
    # ---- the sleeper and the covers over them
    lie = 0.02 * np.sin(seed)
    bx = [0.30, 0.42, 0.55, 0.75, 0.95, 1.15, 1.45, 1.72, 1.80, 1.86, 1.95]
    by = [0.12, 0.17, 0.165, 0.15, 0.17, 0.12, 0.10, 0.115, 0.16, 0.05, 0.0]
    side = seed % 3 == 0 and sleeper is not None       # on their side, knees drawn up
    if side:
        by = [0.14, 0.23, 0.21, 0.17, 0.22, 0.17, 0.15, 0.09, 0.05, 0.02, 0.0]
    def tp(x, z):
        if sleeper is None:
            return top + 0.012 + 0.008 * np.sin(x * 9 + seed) * np.cos(z * 7)
        b = np.interp(x, bx, by)
        zc = lie + (0.10 * np.sin((x - 0.4) * 2.2) if side else 0)
        wd = np.interp(x, [0.3, 0.5, 0.95, 1.5, 1.9], [0.20, 0.235, 0.20, 0.15, 0.13])
        return top + 0.010 + b * np.exp(-np.abs((z - zc) / wd) ** 2.6)
    hang = 0.30
    def cover(x0, x1, up, hg, sd):
        def f(u, v):
            x = x0 + (x1 - x0) * u
            s = (v - 0.5) * 2 * (hw + 0.03 + hg)
            a = np.abs(s)
            e = hw + 0.03
            z = np.sign(s) * np.minimum(a, e)
            y = tp(x, z) + up
            rnd_ = 0.05
            t = np.clip((a - (e - rnd_)) / rnd_, 0, 1)
            y = np.where(a < e, y - rnd_ * 0.5 * t ** 2, y - rnd_ * 0.5 - (a - e))
            fo = 0.034 * (0.6 + 0.4 * np.sin(x * 7 + sd)) * np.sin(x * 19 + sd + 2 * np.sin(x * 5)) * np.clip((a - e) / 0.2, 0, 1)
            z = z + np.sign(s) * (fo + (0.012 + up) * np.clip((a - e) / 0.05, 0, 1))      # what lies over another hangs outside it, or it pokes through
            wr = geo.fbm(np.stack([x * 5.5 + z * 3, z * 6, 0 * x], -1), seed + 3, 3) * 0.020 + 0.010 * np.sin(x * 17 - z * 9 + sd) * np.exp(-((z - lie) / 0.3) ** 2)
            q = x * 1.9 - np.abs(z - lie) * 3.1 + 0.5 * geo.fbm(np.stack([x * 2.2, z * 2.2, 0 * x + 5], -1), seed + 8, 2)      # pulls: from the body out and down to the rails
            wr = wr + 0.022 * (1 - np.abs(np.sin(q * 3.1))) ** 3 * np.clip(np.abs(z - lie) / 0.16, 0, 1)
            y = y + np.where(a < e, wr, wr * 0.3) + np.where(v < 0.01, 0.014 * np.sin(x * 13 + sd), 0) + np.where(v > 0.99, 0.014 * np.sin(x * 11 + sd), 0)
            return x, y, z
        return grid(f, max(8, int((x1 - x0) * 46)), 56, T=lambda u, v: (v * 1.6, x0 + (x1 - x0) * u, 0 * u))
    x0 = 0.44 if sleeper is not None else 0.52
    m = cover(x0, L - 0.035, 0.012, hang, seed)
    covers = [m.copy()]
    S.add(P(thick(m, 0.012)), 'cloth', blanket, stripe, (0.42 if stripe else 0, 150, 0.1, 0.10), tag=tag, shine=0.06)
    covers.append(cover(x0 - 0.10, x0 + 0.10, 0.030, hang * 0.72, seed)); S.add(P(thick(covers[1].copy(), 0.010)), 'sheet', '#c8c0ac', '#9c8e74', (0, 0, 0.1, 0.3), tag=tag, ink=0.9)
    if patch:
        q = grid(lambda u, v: (1.15 + u * 0.17, tp(1.15 + u * 0.17, 0.20 + v * 0.17) + 0.030 + 0.004 * np.sin(u * 7), 0.20 + v * 0.17), 8, 8)
        S.add(P(q), 'cloth', patch, None, (0, 180, 0, 0.1), tag=tag, ink=0.7)
    if sleeper is not None:
        a = np.radians(turn if not side else np.sign(turn or 1) * 72)
        # up of the head toward the wall (-x), the face up, turned about the neck by `turn`
        X, U, Z = A(ux, float), A((0, 1, 0), float), A(uz, float)
        pt = np.radians(26)                         # propped on the bolster
        hu = -X * np.cos(pt) + U * np.sin(pt)
        fc = (U * np.cos(pt) + X * np.sin(pt)) * np.cos(a) + Z * np.sin(a)          # where the face looks
        c = A(o, float) + X * (hx + 0.01) + U * (top + 0.185) + Z * lie
        lay_head(S, head(sleeper, seed), c, np.cross(hu, -fc), hu, -fc, skin, hair, tag)
    if arm:                       # an arm out of the covers across the chest: it comes out at the neck, lies on the blanket its whole length, and the hand lies at its end
        lies = np.concatenate([q.V for q in covers])
        def y(x, z, up=0.0):       # the blanket's own height there, its folds with it
            near = lies[(np.abs(lies[:, 0] - x) < 0.035) & (np.abs(lies[:, 2] - z) < 0.035)]
            return float(np.percentile(near[:, 1], 80)) + 0.012 + up if len(near) else float(tp(A(x), A(z))) + 0.03 + up
        J = [(0.34, y(.46, -.13) - 0.050, -0.150), (0.43, y(.46, -.19, .026), -0.200), (0.53, y(.53, -.235, .036), -0.240), (0.585, y(.585, -.235, .034), -0.238), (0.625, y(.625, -.19, .034), -0.195), (0.665, y(.665, -.11, .030), -0.110), (0.70, y(.70, -.035, .026), -0.035)]      # down to the elbow, a bend, and back over the breast
        up_, lo_ = [J[0], J[1], J[2], J[3]], [J[3], J[4], J[5], J[6]]; el = A(J[3], float) + (0.012, 0.006, -0.016)      # upper arm and forearm each by itself, the point of the elbow between them: one hose has no elbow
        S.add(P(sdf(lambda p: smin(smin(smin(s_cap(p, A(up_[0]), A(up_[1]), .050, .053), s_cap(p, A(up_[1]), A(up_[3]), .053, .041), .02), smin(s_cap(p, A(lo_[0]), A(lo_[1]), .042, .046), s_cap(p, A(lo_[1]), A(lo_[3]), .045, .034), .02), .006), s_cap(p, A(lo_[0]), el, .036, .022), .010) + .0035 * noise(p * 22, seed), np.min(J, 0) - .08, np.max(J, 0) + .08, .009)), 'sheet', '#c0b8a4', '#98896e', (0, 0, 0, 0.3), tag=tag)
        d = A(J[-1], float) - A(J[-2], float); an = np.degrees(np.arctan2(d[2], d[0])); f = lambda k: (J[-1][0] + np.cos(np.radians(an)) * k, J[-1][2] + np.sin(np.radians(an)) * k)
        a, b = f(-0.035), f(0.060); S.add(P(tube([(a[0], J[-1][1], a[1]), (b[0], y(*b, .016), b[1])], [0.024, 0.020], 10)), 'skin', skin, tag=tag, ink=0.8)      # the wrist, out of its cuff
        c = f(0.085)
        def fing(k, l, sp):        # four fingers a little bent, their ends on the wool
            q = lambda u, v: (lambda w: (w[0], w[1]))((c[0] + np.cos(np.radians(an)) * u - np.sin(np.radians(an)) * v, c[1] + np.sin(np.radians(an)) * u + np.cos(np.radians(an)) * v))
            r_ = [q(0.020, sp), q(0.052, sp * 1.12), q(0.052 + l, sp * 1.2)]; return tube([(e[0], y(*e, h), e[1]) for e, h in zip(r_, (.020, .019, .007))], [0.0100, 0.0092, 0.0075], 8, smooth=3)
        palm = ball(0.043, 0.0165, 0.034, 14).rot('y', -an).move(c[0], y(*c, .013), c[1])
        S.add(P(add([palm] + [fing(k, (.026, .032, .029, .019)[k], (-0.024, -0.008, 0.008, 0.023)[k]) for k in range(4)] + [fing(0, -0.012, -0.040)])), 'skin', skin, tag=tag, ink=0.8)

def truss(S, RX, RH, RR, zs, seed=1, c=OAK, tie=(0.24, 0.26), purl=(0.36, 0.70), RZ=12.0, boards_=True, z0=-0.4):
    """an open roof: tie-beams, king posts with their struts, principals, purlins, rafters, boards on them"""
    R = rng(seed)
    P = []
    y = RH - tie[1] / 2
    for z in zs:
        P.append(beam((-RX, y, z), (RX, y, z), tie[0], tie[1], 0.022, 0.012, int(R.integers(1e6)), seg=30, freq=3, bow=0.03))
        P.append(beam((0, RH - 0.02, z), (0, RR - 0.10, z), 0.17, 0.17, 0.018, 0.008, int(R.integers(1e6)), up=(0, 0, 1)))
        for s in (-1, 1):
            t = 0.52
            P.append(beam((s * 0.05, RH + 0.16, z), (s * RX * (1 - t), RH + (RR - RH) * t - 0.14, z), 0.10, 0.12, 0.014, 0.008, int(R.integers(1e6)), bow=0.05))
            P.append(beam((s * RX, RH + 0.02, z), (0, RR - 0.02, z), 0.15, 0.19, 0.016, 0.009, int(R.integers(1e6)), seg=18))
    for t in purl:
        for s in (-1, 1):
            P.append(beam((s * RX * (1 - t), RH + (RR - RH) * t - 0.03, z0), (s * RX * (1 - t), RH + (RR - RH) * t - 0.03, RZ), 0.13, 0.15, 0.014, 0.008, int(R.integers(1e6)), seg=30))
    P.append(beam((0, RR - 0.06, z0), (0, RR - 0.06, RZ), 0.12, 0.2, 0.014, 0.008, 5, seg=30))
    L = np.hypot(RX, RR - RH)
    for s in (-1, 1):
        n = (-s * (RR - RH) / L, -RX / L, 0)
        for z in np.arange(z0 + 0.3, RZ, 0.52):
            a, b = A((s * RX, RH, z)) + A(n) * 0.02, A((0, RR, z)) + A(n) * 0.02
            P.append(beam(a, b, 0.075, 0.10, 0.010, 0.006, int(R.integers(1e6)), seg=14))
        if boards_:
            b, _ = shell.boards(RZ - z0, L + 0.05, 0.22, seed + s + 3, nails=0)
            wood(S, b.place((s * RX, RH, z0) - A(n) * 0.035, (0, 0, 1), (-s * RX / L, (RR - RH) / L, 0), n), ('#5a4632', '#43382c'), 0.5)
        q = plate([(z0 - .5, -.5), (RZ + .8, -.5), (RZ + .8, L + .3), (z0 - .5, L + .3)], 0.1)
        S.add(q.place((s * RX, RH, 0) - A(n) * 0.09, (0, 0, 1), (-s * RX / L, (RR - RH) / L, 0), -A(n)), 'plain', '#0e0b0a')
    wood(S, add(P), c, 0.35)


def brazier(S, x, z, h=0.80, r=0.27, seed=1, heat=0.75):
    """an iron basket of coals on three legs"""
    I = []
    for a in np.radians((80, 200, 320)):
        I.append(tube([(x + np.cos(a) * r * 1.05, h + 0.06, z + np.sin(a) * r * 1.05), (x + np.cos(a) * r * 0.80, h - 0.18, z + np.sin(a) * r * 0.80), (x + np.cos(a) * r * 0.72, 0.30, z + np.sin(a) * r * 0.72), (x + np.cos(a) * r * 1.05, 0.0, z + np.sin(a) * r * 1.05), (x + np.cos(a) * r * 1.2, 0.012, z + np.sin(a) * r * 1.2)], [0.013, 0.014, 0.014, 0.013, 0.015], 7, smooth=4))
    I.append(tube([(x + np.cos(a) * r * 0.74, 0.32, z + np.sin(a) * r * 0.74) for a in np.linspace(0, 6.2832, 25)[:-1]], 0.009, 6, closed=True))
    I.append(lathe([(0.0001, h - 0.18), (r * 0.62, h - 0.17), (r * 0.86, h - 0.08), (r, h + 0.03), (r * 1.06, h + 0.035), (r * 1.06, h + 0.055), (r * 0.96, h + 0.05), (r * 0.80, h - 0.07), (0.0001, h - 0.13)], 32, cap=False).move(x, 0, z))
    for k in range(10):
        a = k / 10 * 6.2832
        I.append(tube([(x + np.cos(a) * r * 1.05, h + 0.04, z + np.sin(a) * r * 1.05), (x + np.cos(a) * r * 1.10, h + 0.13, z + np.sin(a) * r * 1.10)], 0.007, 6))
    I.append(tube([(x + np.cos(a) * r * 1.10, h + 0.13, z + np.sin(a) * r * 1.10) for a in np.linspace(0, 6.2832, 33)[:-1]], 0.009, 6, closed=True))
    iron(S, add(I), 0.15)
    R = rng(seed)
    C = {0: [], 1: [], 2: []}
    for k in range(90):
        a, q = R.random() * 6.28, R.random() ** 0.6 * r * 0.88
        rr = 0.028 + 0.024 * R.random()
        m = ball(rr, rr * 0.8, rr, 8, rr * 0.4, int(R.integers(1e6)))
        m.crease = 0.9
        C[int(min(2, 3 * (1 - q / r) * (0.5 + R.random())))].append(m.move(x + np.cos(a) * q, h - 0.02 + 0.09 * (1 - (q / r) ** 2) + 0.02 * R.random(), z + np.sin(a) * q))
    for k in C:
        if C[k]:
            S.add(add(C[k]), 'ember', '#171214', '#6a645c', (heat - 0.75 + 0.42 * k,), ink=0.7)


# ---- libraries
BINDS = ('#5e2620', '#34402a', '#4e3f28', '#283848', '#6e4e2a', '#42283a', '#7e6e50', '#4a2a1c', '#2c2a24', '#6a5a40', '#3a2c20', '#745034')


def spine(w, h, d, R):
    """a book standing with its back to us (-z): rounded back, raised cords, boards standing proud of the leaves"""
    b = rbox(w, h, d, min(0.005, w * 0.2), (4, 5, 1), 0.0008, int(R.integers(1e6)), 9)
    b.V[:, 2] -= np.where(b.V[:, 2] < 0, 0.30 * w * np.sqrt(np.clip(1 - (b.V[:, 0] / (w / 2)) ** 2, 0, 1)), 0)
    ms = [b]
    n = 3 + int(R.integers(3))
    for k in range(n):
        y = -h / 2 + h * (0.14 + 0.72 * k / (n - 1))
        t = np.linspace(-1, 1, 7)
        ms.append(tube(np.stack([t * w * 0.5, 0 * t + y, -d / 2 - 0.30 * w * np.sqrt(np.clip(1 - t * t, 0, 1)) - 0.0012], 1), 0.0030, 5))
    m = add(ms).one()
    m.T = np.stack([m.V[:, 1], m.V[:, 0], m.V[:, 2]], 1) + R.random(3) * 9
    return m.move(0, h / 2, 0)


class Books:
    """a library's worth, gathered by the colour of their leather so the scene stays light"""
    def __init__(s, S, seed=1):
        s.S, s.R, s.by, s.gilt, s.lv, s.lab = S, rng(seed), {}, [], [], []

    def one(s, x, y, z, w, h, d, ry=0, lean=0, place_=None):
        R = s.R
        m = spine(w, h, d, R)
        c = int(R.integers(len(BINDS)))
        lf = box(-w / 2 + 0.005, w / 2 - 0.005, h - 0.002, h + 0.001, -d / 2 + 0.01, d / 2 - 0.004, 0.0005)
        g = []
        if R.random() < 0.30 and w > 0.03:
            q = h * (0.60 + 0.12 * R.random())
            t = np.linspace(-.8, .8, 6)
            for yy in (q, q + 0.035):
                g.append(tube(np.stack([t * w * 0.5, 0 * t + yy, -d / 2 - 0.30 * w * np.sqrt(np.clip(1 - t * t, 0, 1)) - 0.0010], 1), 0.0014, 4))
        for a, L in ((m, s.by.setdefault(c, [])), (lf, s.lv), *((q_, s.gilt) for q_ in g)):
            if lean:
                a.rot('z', lean)
            if ry:
                a.rot('y', ry)
            L.append(place_(a.move(x, y, z)) if place_ else a.move(x, y, z))

    def row(s, x0, x1, y, z, hmax=0.42, d=0.2, full=0.92, place_=None):
        R = s.R
        x = x0 + 0.01
        big = 0.6 + 0.4 * R.random()
        while x < x1 - 0.02:
            if R.random() < 0.05 * (2 - full):
                if R.random() < 0.6 and x + hmax * 0.8 < x1:       # some lie flat on the empty stretch
                    yy = y
                    for _ in range(1 + int(R.integers(3))):
                        w, h = 0.035 + 0.035 * R.random(), hmax * (0.55 + 0.2 * R.random())
                        m = spine(w, h, d * 0.9, R)
                        m.move(0, -h / 2, 0).rot('z', 90).move(x + hmax * 0.4, yy + w / 2, z)
                        s.by.setdefault(int(R.integers(len(BINDS))), []).append(place_(m) if place_ else m)
                        yy += w + 0.002
                    x += hmax * 0.8
                else:
                    x += 0.05 + 0.10 * R.random()
                continue
            w = 0.022 + 0.050 * R.random() ** 1.5
            if x + w > x1:
                break
            h = hmax * (0.60 + 0.38 * R.random()) * (big if R.random() < 0.7 else 1)
            le = -(6 + 8 * R.random()) if R.random() < 0.06 else 0
            s.one(x + w / 2 + (0.02 if le else 0), y, z + 0.02 * (R.random() - .5), w, h, d * (0.85 + 0.15 * R.random()), 0, le, place_)
            x += w + 0.0015 + (0.03 if le else 0)

    def done(s, tag=''):
        for c, L in s.by.items():
            s.S.add(add(L), 'book', BINDS[c], None, (0,), shine=0.22, tag=tag, ink=0.8)
        if s.lv:
            s.S.add(add(s.lv), 'straw', '#a89a78', '#7e7050', tag=tag, ink=0.5)
        if s.gilt:
            s.S.add(add(s.gilt), 'brass', '#a5833e', '#5e4422', (0.1,), shine=0.5, tag=tag, ink=0.3)


def scroll(S, a, b, r=0.022, seed=1, c='#b0a07a', seal=False, tag=''):
    a, b = A(a, float), A(b, float)
    u = (b - a) / np.linalg.norm(b - a)
    v = np.cross(u, (0.1, 1, 0.2))
    v /= np.linalg.norm(v)
    w = np.cross(u, v)
    def f(s, t):
        q = s * 6.2832 * 2.4
        rr = r * (0.42 + 0.58 * s)
        P = a[:, None, None] + u[:, None, None] * (t * np.linalg.norm(b - a) + 0.006 * np.sin(q) * (t > .98) - 0.006 * np.sin(q) * (t < .02)) + v[:, None, None] * np.cos(q) * rr + w[:, None, None] * np.sin(q) * rr
        return P[0], P[1], P[2]
    S.add(grid(f, 46, 5), 'hide', c, '#7e6e4c', tag=tag, ink=0.8)
    if seal:
        m = (a + b) / 2
        S.add(tube([m + (v * np.cos(q) + w * np.sin(q)) * r * 1.03 for q in np.linspace(0, 6.2832, 15)[:-1]], 0.0025, 5, closed=True), 'cloth', '#6e1e1a', tag=tag, ink=0.4)


def quill(S, p, d=(0.25, 1, 0.1), L=0.22, seed=1, tag=''):
    p, d = A(p, float), A(d, float)
    d /= np.linalg.norm(d)
    s = np.cross(d, (0, 0, 1.0))
    s /= np.linalg.norm(s)
    q = lambda t: p + d * L * t + s * 0.02 * t * t
    S.add(tube([q(0), q(.5), q(1)], [0.0024, 0.002, 0.0008], 5, smooth=4), 'straw', '#b0a684', tag=tag, ink=0.4)
    S.add(thick(grid(lambda u, v: tuple((p[k] + d[k] * L * (0.30 + 0.70 * u) + s[k] * (0.02 * (0.3 + .7 * u) ** 2 + (v - .5) * 0.040 * np.sin(np.pi * np.clip(u * 0.94 + 0.05, 0, 1)) ** 0.6)) for k in range(3)), 14, 5), 0.0008), 'sheet', '#c0baa8', '#8e8674', (0, 0, 0, 0.4), tag=tag, ink=0.6)


def ring_of_lights(S, c, r, top, n=8, seed=1, k=1.5, band=0.05, h=0.13):
    """a corona: iron hoop, prickets, candles, chains to the beam at height top"""
    x, y, z = c
    R = rng(seed)
    I = [grid(lambda u, v, q=q: (x + np.cos(u * 6.2832) * (r + q), y + v * band, z + np.sin(u * 6.2832) * (r + q)), 90, 3) for q in (0.0, 0.010)]
    I += [tube([(x + np.cos(a) * (r + .005), y + q, z + np.sin(a) * (r + .005)) for a in np.linspace(0, 6.2832, 61)[:-1]], 0.008, 6, closed=True) for q in (0, band)]
    for i in range(n):
        a = i / n * 6.2832 + 0.25
        px, pz = x + np.cos(a) * (r + .005), z + np.sin(a) * (r + .005)
        I += [lathe([(0.012, y - 0.03), (0.02, y - 0.015), (0.012, y), (0.012, y + band + 0.01), (0.036, y + band + 0.022), (0.038, y + band + 0.032), (0.0001, y + band + 0.028)], 12).move(px, 0, pz)]
        candle(S, px, y + band + 0.03, pz, h * (0.55 + 0.6 * R.random()), 0.0145, lit=i != 2, seed=seed + i)
    for i in range(3):
        a = i * 2.0944 + 0.6
        I.append(chain((x + np.cos(a) * r, y + band, z + np.sin(a) * r), (x, y + 0.75, z), 0.045, 0.0045))
    I += [ball(0.03, n=10).move(x, y + 0.76, z), chain((x, y + 0.78, z), (x, top, z), 0.055, 0.0055)]
    iron(S, add(I), 0.12, ink=0.8)
    S.lamp((x, y + 0.16, z), '#ffc284', k, r * 0.7, 8)
    S.glows.append(((x, y + 0.15, z), 1.5, '#ffb060', 0.18))
