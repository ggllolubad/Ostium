"""What every room starts from: its box of walls, floor and roof, its windows, the keeper's shadow."""
import json, os
import numpy as np
from render import *
from geo import *
import geo, shell, props as pr, air

HERE = os.path.dirname(os.path.abspath(__file__))
Z0 = -0.6
STONES = {'rubble': (('#6e6456', '#565452'), '#51493c'), 'ashlar': (('#958c78', '#847c70'), '#5c5648'), 'sand': (('#94764e', '#7c6040'), '#574632'), 'red': (('#6e4b3e', '#5e443e'), '#46382f'),
          'granite': (('#585a60', '#4a4844'), '#3c3a36'), 'grey': (('#64625e', '#565450'), '#46423a'), 'brick': (('#8a5a44', '#6e4e40'), '#6a6052')}
FRAME = {'back': lambda RX, RZ: ((-RX, 0, RZ), (1, 0, 0), (0, 0, -1), 2 * RX), 'left': lambda RX, RZ: ((-RX, 0, Z0), (0, 0, 1), (1, 0, 0), RZ - Z0), 'right': lambda RX, RZ: ((RX, 0, Z0), (0, 0, 1), (-1, 0, 0), RZ - Z0)}


def wall(S, side, RX, RZ, H, kind='rubble', seed=1, holes=(), c=None, bed=None, tool=0.5, y0=0.0, tag='', skip=None, vary=(), **k):
    """vary: ((share, c1, c2), ...) some stones, and some whole courses, from another bed.   holes: outlines in the wall's own x (left and right walls: metres from the camera's end, so z - Z0), y"""
    o, ux, n, L = FRAME[side](RX, RZ)
    a, b = STONES[kind]
    a = c or a
    st, bd = shell.masonry(L, H - y0, kind, seed, holes=[A(h) - (0, y0) for h in holes], skip=(lambda x, y: skip(x, y + y0)) if skip else None, **k)
    o = (o[0], y0, o[2])
    if vary:
        r_ = np.random.default_rng(seed + 5)
        pa = np.unique(st.P)
        yc = {p: st.V[st.F[st.P == p]].mean((0, 1))[1] for p in pa}
        crs = {}
        pick = np.zeros(int(pa.max()) + 1, int)
        for p in pa:
            c_ = int(yc[p] / 0.33)
            if c_ not in crs:
                crs[c_] = r_.random()
            u = r_.random() * 0.72 + crs[c_] * 0.28 if crs[c_] > 0.16 else crs[c_] * 0.9 * (r_.random() < 0.8) + 0.9 * (r_.random() < 0.2)
            for i, (q, _, _) in enumerate(vary):
                if u < q:
                    pick[p] = i + 1
                    break
                u -= q
        for i, (_, c1, c2) in enumerate(vary):
            k_ = pick[st.P] == i + 1
            if k_.any():
                m = Mesh(st.V.copy(), st.F[k_], st.T.copy(), st.P[k_], crease=st.crease)
                S.add(shell.on(m, o, ux, (0, 1, 0), n), 'stone', c1, c2, (tool, 0.5, 0.8), tag=tag)
        k_ = pick[st.P] == 0
        st.F, st.P = st.F[k_], st.P[k_]
    S.add(shell.on(st, o, ux, (0, 1, 0), n), 'stone', a[0], a[1], (tool, 0.5, 0.8), tag=tag)
    S.add(shell.on(bd, o, ux, (0, 1, 0), n), 'mortar', bed or b, tag=tag, ink=0.6)


def plaster(S, side, RX, RZ, H, y0=0.0, holes=(), c=('#a89c84', '#6e5a40'), decay=0.1, damp=0.8, seed=1, tag=''):
    o, ux, n, L = FRAME[side](RX, RZ)
    if holes:
        m = holed([(0, y0), (L, y0), (L, H), (0, H)], holes, 0.55)
        m.V[:, 2] *= -1
        m.T = m.V.copy()
    else:
        m = grid(lambda u, v: (u * L, y0 + v * (H - y0), 0.012 * geo.fbm(np.stack([u * L * 1.2, v * H * 1.2, 0 * u], -1), seed)), int(L * 6), int(H * 6))
    m.T += rng(seed).random(3) * 30
    S.add(shell.on(m, o, ux, (0, 1, 0), n), 'plaster', c[0], c[1], (decay, damp), tag=tag)


def onwall(side, RX, RZ):
    """-> f(mesh drawn in x along, y up, z out of the wall) that hangs it on that wall; x is measured as z (side walls) or x (back)"""
    o, ux, n, L = FRAME[side](RX, RZ)
    if side == 'back':
        o = (0, 0, RZ)
    else:
        o = (o[0], 0, 0)
    return lambda m: m.place(o, ux, (0, 1, 0), n)


def floor(S, RX, RZ, kind='flags', seed=1, c=('#5a544a', '#4c4a4a'), bed='#27221c', z0=0.2, dish=None, **k):
    st, bd = shell.masonry(2 * RX, RZ - z0, kind, seed, dish=dish, **k)
    f = lambda m: m.place((-RX, 0, z0), (1, 0, 0), (0, 0, 1), (0, 1, 0))
    S.add(f(st), 'stone', c[0], c[1], (0, 0.4, 0.5))
    if dish:
        bd = grid(lambda u, v: (u * 2 * RX, v * (RZ - z0), dish(u * 2 * RX, v * (RZ - z0)) - 0.002), 60, 60)
    S.add(f(bd), 'mortar', bed, ink=0.5)
    S.add(box(-RX - 1, RX + 1, -0.3, -0.02, Z0 - 1, RZ + 1), 'plain', '#14110e')


def planks(S, RX, RZ, w=0.21, seed=1, c=pr.WOOD, z0=0.2, along='z', worn=0.3, sp=0.45):
    if along == 'z':
        b, n = shell.boards(2 * RX, RZ - z0, w, seed)
        f = lambda m: m.place((-RX, 0, z0), (1, 0, 0), (0, 0, 1), (0, 1, 0))
    else:
        b, n = shell.boards(RZ - z0, 2 * RX, w, seed)
        f = lambda m: m.place((-RX, 0, z0), (0, 0, 1), (1, 0, 0), (0, 1, 0))
    pr.wood(S, f(b), c, sp, worn=worn)
    pr.iron(S, f(n), 0.2, ink=0.4)
    S.add(box(-RX - 1, RX + 1, -0.3, -0.045, Z0 - 1, RZ + 1), 'plain', '#0c0a08')


def shut(S, RX, RZ, RH, walls=True):
    """the room closed behind us and over the roof, so no light comes in where it should not"""
    S.add(box(-RX - 1, RX + 1, -0.3, RH + 1, Z0 - 0.5, Z0), 'plain', '#2a2622')
    S.add(box(-RX - 1, RX + 1, RH + 0.12, RH + 0.4, Z0 - 1, RZ + 1), 'plain', '#0e0b0a')
    S.add(box(-RX - 1, RX + 1, -0.3, RH + 1, RZ + 0.56, RZ + 0.8), 'plain', '#141210')


def joists(S, RX, RZ, RH, zs, big=(0.28, 0.32), small=0.62, seed=1, c=pr.OAK, sm=(0.10, 0.14), corbel=None, bow=-0.03):
    """tie-beams across at zs, joists over them from front to back, boards over those"""
    R = rng(seed)
    h, H = sm[1], big[1]
    b, n = shell.boards(2 * RX, RZ + 0.4, 0.2, seed + 1, one=False, nails=0)
    pr.wood(S, b.place((-RX, RH, -0.4), (1, 0, 0), (0, 0, 1), (0, -1, 0)), c, 0.5)
    J = []
    for x in np.arange(-RX + small / 2, RX, small):
        x += (R.random() - 0.5) * 0.06
        J.append(beam((x, RH - 0.03 - h / 2, -0.4), (x + (R.random() - 0.5) * 0.05, RH - 0.03 - h / 2, RZ), sm[0], h, 0.012, 0.006, int(R.integers(1e6)), seg=26))
    pr.wood(S, add(J), c, 0.4)
    B = []
    y = RH - 0.03 - h - H / 2
    for z in zs:
        B.append(beam((-RX, y, z), (RX, y, z), big[0], H, 0.022, 0.012, int(R.integers(1e6)), seg=30, freq=3, bow=bow))
        if corbel:
            for s in (-1, 1):
                q = plate([(0, 0), (0.30, 0), (0.30, -0.06), (0.24, -0.13), (0.16, -0.17), (0.12, -0.25), (0, -0.30)], big[0] * 0.95, 0.012)
                roughen(q, 0.004, 8, seed)
                q.T = q.V.copy()
                S.add(q.place((s * RX, y - H / 2, z - s * big[0] * 0.47), (-s, 0, 0), (0, 1, 0), (0, 0, s)), 'stone', *STONES[corbel][0], (0.5, 0.5, 0.4))
    pr.wood(S, add(B), c, 0.3)
    return y - H / 2


def pane(S, side, RX, RZ, ho, c='#7d93c4', k=0.55, depth=0.42, bars=(1, 2), lead=None, seed=1):
    """the night in a window: the moonlit cloud outside it, iron bars set in the stone; lead: 'diamond' or 'square' quarries"""
    W = onwall(side, RX, RZ)
    P = A(ho, float)
    if side != 'back':
        P = P + (Z0, 0)
    else:
        P = P - (RX, 0)
    x0, x1, y0, y1 = P[:, 0].min(), P[:, 0].max(), P[:, 1].min(), P[:, 1].max()
    mx = .1 if side == 'back' else 3.5      # seen aslant, the night must reach well past the jamb
    q = plate([(x0 - mx, y0 - .6), (x1 + mx, y0 - .6), (x1 + mx, y1 + .6), (x0 - mx, y1 + .6)], 0.01).move(0, 0, -depth - 0.5)
    S.add(W(q), 'sky', c, p=(k,), shadow=False, ink=0)
    B = []
    for i in range(1, bars[0] + 1):
        x = x0 + (x1 - x0) * i / (bars[0] + 1)
        B.append(tube([(x, y0 - .02, -depth), (x, y1 + .02, -depth)], 0.011, 7))
    for i in range(1, bars[1] + 1):
        y = y0 + (y1 - y0) * i / (bars[1] + 1)
        B.append(tube([(x0 - .02, y, -depth), (x1 + .02, y, -depth)], 0.009, 7))
    if B:
        pr.iron(S, W(add(B)), 0.2)
    if lead:
        G = []
        s = 0.115
        if lead == 'diamond':
            n = int((x1 - x0 + y1 - y0) / s) + 2
            for i in range(-n, n):
                for d in (1, -1):
                    a, b = A([x0 + i * s, y0]), A([x0 + i * s + d * (y1 - y0) * 0.62, y1])
                    G.append(tube([(*a, -depth - 0.02), (*b, -depth - 0.02)], 0.0035, 4))
        else:
            for x in np.arange(x0 + s, x1, s):
                G.append(tube([(x, y0, -depth - 0.02), (x, y1, -depth - 0.02)], 0.0035, 4))
            for y in np.arange(y0 + s * 1.3, y1, s * 1.3):
                G.append(tube([(x0, y, -depth - 0.02), (x1, y, -depth - 0.02)], 0.0035, 4))
        S.add(W(add(G)), 'iron', '#24262c', ink=0.35)


def rag(S, side, RX, RZ, p, w, h, c, seed=1):
    pass


def keeper_shadow(S, p, h=1.72, w=0.24, off=(0, 0, 0)):
    """the keeper is drawn live by the game: here only their shadow stands in the room"""
    x, y, z = A(p, float) + off
    # two feet, and the gown clear of the floor above them: light gets in under the hem, so the shadow is soft and has no black heart
    m = add([ball(0.055, 0.045, 0.12, 10).move(q * w * 0.42, 0.045, -0.03) for q in (-1, 1)] + [tube([(q * w * 0.40, 0.06, 0.02), (q * w * 0.36, 0.42, 0.0)], 0.045, 8) for q in (-1, 1)] +
            [lathe([(0.001, 0.36), (w * 0.62, 0.36), (w * 0.78, h * 0.42), (w * 0.72, h * 0.55), (w * 0.92, h * 0.76), (w * 0.45, h * 0.83), (0.001, h * 0.86)], 16).scale(1, 1, 0.66), ball(0.1, 0.13, 0.11, 12).move(0, h - 0.12, 0)])
    S.add(m.move(x, y, z), 'plain', see=False)


LIVE = {'almonry': 'fenn_counter', 'smithy': 'hild_room', 'cellarium': 'godric_room', 'infirmarium': 'wenna_room', 'guesthouse': 'hosteller_room', 'scriptorium': 'lucan_room', 'sacristy': 'ide_room', 'chapter': 'aldric_room'}


def look(mod, args):
    """python3 room_x.py out.jpg [scale] [x0 y0 x1 y1]: a look at the room, the keeper standing in it"""
    import time
    from PIL import Image
    f, sc = args[0], float(args[1]) if len(args) > 1 else 0.5
    win = tuple(float(v) for v in args[2:6]) if len(args) > 5 else None
    S = mod.build()
    im = S.shot(sc, win, spp=float(os.environ.get('INK3_SPP', 0.45 if sc < 0.8 else 0.8)))
    im = Image.fromarray((im * 255 + .5).astype(np.uint8))
    k = getattr(mod, 'KEEPER', None)
    if k:
        import bake
        im = bake.with_keeper(S, im, mod)
    im.save(f, quality=93)
    print(f, im.size)
