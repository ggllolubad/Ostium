"""What lies on Sister Ide's chest and nowhere else (2026-12-24): the fifteen Teeth, each of its own kind and marked by the world it was drawn from, and relics
still under their veils. tooth_00 .. tooth_14 in the order of data/story.json; veil_0 .. veil_5. Made for table_sacristy.py; the relics themselves are rl_* (relics*.py)."""
from kit import *
import kit, table_kit as tk

# half width, crown (length, half thickness), roots [(x at the neck, x at the tip, length, radius)], cusps across, colour of crown and root, what the world left on it
T = [
    (.030, .046, .0190, [(-.014, -.021, .074, .0100), (.013, .012, .066, .0105)], 3, ('#d3ccb0', '#a39a78'), ('#8f9272', '#4f5a44'), 'slime'),        # drowned
    (.026, .040, .0170, [(-.010, -.004, .082, .0100), (.010, .020, .058, .0085)], 2, ('#c2ac7c', '#8a7248'), ('#7c5f36', '#46341c'), 'mud'),          # mire
    (.022, .050, .0140, [(.0, .008, .080, .0125)], 1, ('#dccdbb', '#b39a88'), ('#c79f8c', '#8a5f50'), 'none'),                                          # baths
    (.032, .040, .0200, [(-.017, -.027, .060, .0095), (.0, .0, .074, .0100), (.017, .028, .056, .0090)], 3, ('#b9a27c', '#7c6644'), ('#6a4c34', '#34231a'), 'ember'),   # pits
    (.028, .042, .0190, [(-.012, -.017, .070, .0100), (.013, .021, .070, .0100)], 3, ('#b8b0a0', '#7c756a'), ('#6e6a64', '#3e3b38'), 'iron'),          # foundry
    (.018, .066, .0150, [(.0, -.014, .070, .0130)], 1, ('#ddd6c2', '#aaa186'), ('#b9ac8a', '#7c6f52'), 'barnacle'),                                    # coast
    (.027, .038, .0180, [(-.012, -.010, .080, .0100), (.012, .010, .078, .0100)], 2, ('#cbbd98', '#948460'), ('#4a3c2e', '#221a14'), 'none'),          # fleet
    (.024, .056, .0160, [(-.006, -.012, .072, .0110), (.010, .012, .050, .0080)], 2, ('#d5dde0', '#9fb0ba'), ('#a9b6ba', '#6c7c86'), 'rime'),          # rime
    (.031, .040, .0200, [(-.016, -.012, .066, .0105), (.016, .024, .060, .0100)], 3, ('#b69a6c', '#7e6340'), ('#7a5c3a', '#443020'), 'mud'),          # barrow
    (.020, .058, .0140, [(.0, .016, .076, .0115)], 1, ('#d8b872', '#a07c3a'), ('#a87830', '#66431a'), 'none'),                                         # hive
    (.029, .044, .0185, [(-.013, -.026, .062, .0095), (.013, .008, .080, .0100)], 3, ('#d2ccbc', '#9c9482'), ('#a09478', '#645a44'), 'crack'),         # spire
    (.025, .048, .0165, [(-.009, -.008, .078, .0100), (.010, .014, .072, .0095)], 2, ('#e2dfd4', '#b9b5a6'), ('#cdc8b8', '#8e8a7a'), 'none'),          # silence
    (.030, .042, .0190, [(-.015, -.018, .064, .0100), (.015, .016, .076, .0105)], 3, ('#8c7c68', '#4c4036'), ('#2e2622', '#161211'), 'ember'),        # pyre
    (.021, .054, .0150, [(-.002, -.018, .076, .0120)], 1, ('#d2caa4', '#989066'), ('#87895a', '#4c5230'), 'moss'),                                     # garden
    (.033, .046, .0205, [(-.018, -.020, .070, .0100), (.0, .004, .080, .0105), (.018, .026, .064, .0095)], 4, ('#dcdce0', '#a4a6b4'), ('#a6a8b6', '#666a80'), 'crack'),   # sky
]


def _tooth(k):
    w, h, t, roots, cusps, cr, rt, mark = T[k]
    @model('tooth_%02d' % k, turn=(k * 7) % 11 - 5, size=1.0)
    def _(b):
        """on its back, crown away from us, held at the neck by a gilt collar with two claws"""
        cu = np.linspace(-1, 1, cusps) * (w - .009) if cusps > 1 else A([0.])
        def f(p):
            q = p - (0, t, 0); z = p[..., 2]
            d = s_box(q, (0, 0, h * .47), (w * (.98 if cusps > 1 else .78), t * .92, h * .40), min(w, t) * .82)
            for i, c in enumerate(cu): d = smin(d, s_ell(q, (c, t * .10 * (-1) ** i, h * (.86 + .05 * np.sin(i * 2.3 + k))), (.0125 if cusps > 1 else w * .62, t * .74, h * (.20 if cusps > 1 else .34))), .006)
            if cusps > 1: d = smax(d, -s_ell(q, (0, t * .2, h * 1.12), (w * .55, t * .5, h * .16)), .006)        # the worn hollow between the cusps
            d = smin(d, s_ell(q, (0, 0, .002), (w * .90, t * .86, .016)), .010)
            for a, e, L, r in roots:
                m = A((a + (e - a) * .35 + .004 * np.sin(k + a * 90), t * .02, -L * .52)); d = smin(d, np.minimum(s_cap(q, (a, 0, .004), m, r * 1.15, r * .92), s_cap(q, m, (e, -t * .25, -L), r * .92, r * .34)), .0075)
            return d + .0011 * noise(p * 46, k) + .0005 * noise(p * 140, k + 5) - .0009 * np.exp(-(np.sin(p[..., 0] * 150 + 3 * noise(p * 20, k)) / .3) ** 2) * (z < 0)
        L = max(r[2] for r in roots) + .010; m = surfy(lambda p: smax(f(p), -p[..., 1] + .0003, .002), (-w - .014, -.001, -L), (w + .014, t * 2 + .008, h * 1.12 + .012), .0019)
        A_, B_ = split(m, lambda v: v[:, 2] - .0035 * np.sin(v[:, 0] * 130 + k) - .0015); hi, lo = (A_, B_) if A_.V[:, 2].mean() > B_.V[:, 2].mean() else (B_, A_)
        b.bone(hi, cr, shine=.75, gloss=18); b.bone(lo, rt, shine=.18); r = rng(k + 3); ys = np.linspace(.001, t * 2 + .01, 90)
        def up(x, z): i = np.nonzero(f(np.stack([np.full(90, x), ys, np.full(90, z)], 1)) < 0)[0]; return ys[i[-1]] if len(i) else 0.
        cz = {2: -.012, 5: .006, 8: -.011, 12: .003}.get(k, -.006); a = np.linspace(np.pi + .3, -.3, 26); col = [(np.cos(q) * (w * .93 + .0024), max(up(np.cos(q) * w * .86, cz), .003) + .0010 if np.sin(q) > .2 else .003 + max(np.sin(q), 0) * t * 2.1, cz) for q in a]      # no two collars sit alike
        b.brass(tube(smooth_path(col, 3), .0030, 7), .04, ('#b98d3c', '#6a4c20')); b.brass(tube(smooth_path([(x, y + .0004, z - .0062) for x, y, z in col], 3), .0014, 5), .04, ('#b98d3c', '#6a4c20'))
        for s in (-1, 1): x = s * w * .52; b.brass(tube(smooth_path([(x, up(x, cz + .002) + .002, cz + .002), (x * 1.02, up(x, h * .18) + .0022, h * .18), (x * .9, up(x, h * .34) + .0008, h * .34)], 4), [*np.linspace(.0030, .0012, 9)][:9] if False else .0021, 6), .04, ('#b98d3c', '#6a4c20'))
        if mark == 'weed': b.weed([(-w * .7, up(-w * .7, -.030) + .001, -.030), (0, up(0, -.024) + .002, -.022), (w * .7, up(w * .6, -.034) + .001, -.036)], .008, k)
        elif mark == 'barnacle': [b.barnacles((x, max(up(x, z) - .0015, .001), z), 3, .0062, i + 4) for i, (x, z) in enumerate(((-.006, -.030), (.006, .016)))]
        elif mark in ('moss', 'slime'): b.add(add([ball(.0052 + .003 * r.random(), .0015, .0050, 9, .0012, i).move(x, up(x, z) + .0004, z) for i, (x, z) in enumerate((r.normal() * .010 - .004, -.024 - .034 * r.random()) for _ in range(20)) if up(x, z) > .004]), 'fur', *(('#5d6e34', '#36451f') if mark == 'moss' else ('#3f6a56', '#21433a')), ink=.5)
        elif mark in ('crack', 'ember'):
            for s in range(3 if mark == 'ember' else 2):
                x, z = (r.random() - .5) * w * 1.1, h * (.75 - .1 * s); P = []
                for i in range(8): P.append((x, up(x, z) + .0002, z)); x += r.normal() * .0042; z -= h * .13
                P = [q for q in P if q[1] > .004]
                if len(P) < 3: continue
                if mark == 'ember': b.glow(tube(P, np.linspace(.0013, .0004, len(P)), 5), '#ff7a30', 1.1, ink=.3)
                else: b.paint(tube(P, np.linspace(.0010, .0003, len(P)), 5), '#2c2a34' if k == 10 else '#3e64b0')
        elif mark == 'rime': b.add(surfy(lambda p: np.maximum(f(p) - .0022 - .0016 * noise(p * 90, 7), .004 + .008 * noise(p * 60, 9) - p[..., 0] + p[..., 2] * .3 - .004), (-w - .01, .002, -L), (w + .016, t * 2 + .012, h * 1.2), .0026), 'sheet', '#e2ebf0', '#b0c0cc', (0, 0, 0, .3), shine=.7, gloss=16)
        elif mark == 'mud': b.add(surfy(lambda p: np.maximum(f(p) - .0016 - .0016 * noise(p * 70, 3), p[..., 2] + .028 + .010 * noise(p * 60, 2) + .2 * p[..., 0]), (-w - .01, .001, -L), (w + .01, t * 2 + .01, 0), .0026), 'soot', '#4c3a26', '#2c2016', shine=.04)
        elif mark == 'iron': b.dark(tube([(-w * .2, up(-w * .2, h * .55) + .0002, h * .55), (w * .1, up(w * .1, h * .60) + .0008, h * .60), (w * .3, up(w * .3, h * .5) + .0002, h * .5)], [.0040, .0052, .0034], 8))


for k in range(15): _tooth(k)


# what is under the cloth: solids as heights over the board, (x, z) -> metres
def _box(x, z, a, b, h, r=.010, t=0.): c, s = np.cos(t), np.sin(t); u, v = x * c + z * s, z * c - x * s; return h * np.clip(1.0 - np.maximum(np.maximum(np.abs(u) - a, np.abs(v) - b), 0) / r, 0, 1)
def _ball(x, z, cx, cz, r, h): return h * np.sqrt(np.clip(1 - ((x - cx) ** 2 + (z - cz) ** 2) / r ** 2, 0, 1))
SHAPES = [lambda x, z: np.maximum(_ball(x, z, -.004, .004, .050, .066), _ball(x, z, .034, -.020, .026, .030)),                     # a lump with a handle
          lambda x, z: _box(x, z, .056, .036, .046, .008, .22),                                                                   # a casket
          lambda x, z: np.maximum(_box(x, z, .010, .072, .022, .008, -.5), np.maximum(_box(x, z, .040, .009, .021, .008, -.5), 0)),  # a cross
          lambda x, z: np.maximum(_ball(x, z, .0, .022, .036, .084), _ball(x, z, .002, -.030, .040, .050)),                          # a lamp on its foot
          lambda x, z: np.maximum(_ball(x, z, -.040, .012, .030, .040), np.maximum(_ball(x, z, .030, .020, .034, .046), _ball(x, z, .002, -.032, .032, .034))),
          lambda x, z: np.maximum(_box(x, z, .070, .010, .028, .010, .62), _ball(x, z, .040, .034, .030, .040))]                       # a hammer or a horn
SILK = [('#54415c', '#33263a'), ('#4b3f5e', '#2d2539'), ('#5b4054', '#372433'), ('#50465a', '#302936'), ('#483a58', '#2a2236'), ('#5a4660', '#36293c')]


def _veil(k):
    @model('veil_%d' % k, turn=(0, 14, -10, 6, -18, 9)[k], size=1.0)
    def _(b):
        """a relic as it came home: a square of old silk let fall over it, tied round with cord, a lead seal on the knot. What it is can only be guessed from its shape"""
        g = np.linspace(-.13, .13, 131); X, Z = np.meshgrid(g, g); H = SHAPES[k](X, Z) * 1.45; import cv2
        # cloth lies on the highest of what is near and falls from it steeply, never straight down
        D = H.copy(); st = g[1] - g[0]
        for _i in range(70):
            q = np.maximum.reduce([np.roll(D, 1, 0), np.roll(D, -1, 0), np.roll(D, 1, 1), np.roll(D, -1, 1)]) - st * 3.4; e = np.maximum.reduce([np.roll(np.roll(D, a, 0), c, 1) for a in (-1, 1) for c in (-1, 1)]) - st * 3.4 * 1.414; D = np.maximum(D, np.maximum(q, e))
        D = cv2.GaussianBlur(np.maximum(D, 0), (0, 0), 2.0); an = np.arctan2(Z, X); R = np.hypot(X, Z); fall = np.clip(D / .020, 0, 1) * np.clip(1.5 - D / max(H.max(), .01) * 1.4, 0, 1); nf = 9 + k
        D = D + (.0105 * (1 - 2 * np.abs(np.sin(an * nf * .5 + .8 * np.sin(an * 2 + k) + k)) ** .8) + .0030 * np.sin(an * (nf * 2 + 1) + k * 2)) * np.clip(fall + .45 * np.clip((R - .05) / .03, 0, 1), 0, 1) + .0040 * (fbm(np.stack([X * 22, Z * 22, 0 * X + k], -1), 3 + k, 3))
        D = np.maximum(D, .0008 + .0012 * (1 + np.sin(an * nf)))
        rise = lambda x, z: cv2.remap(D.astype(np.float32), ((np.asarray(x) + .13) / st).astype(np.float32).reshape(-1, 1), ((np.asarray(z) + .13) / st).astype(np.float32).reshape(-1, 1), cv2.INTER_LINEAR).reshape(np.shape(x))
        r = rng(k + 2); q = .098; a = np.radians(8 * k - 14); c, s = np.cos(a), np.sin(a); po = [(x * c - z * s, x * s + z * c) for x, z in ((-q, -q * .92), (0, -q * (.80 + .1 * r.random())), (q, -q), (q * (.84 + .1 * r.random()), 0), (q * .96, q), (.01, q * .84), (-q, q * .96), (-q * .86, -.01))]
        e = tk.ragged(po, .008, .0016, k + 3); b.cloth(tk.sheet(e, 0, .0018, rise, .0044, k, .0012), SILK[k], 520, .22, shine=.16); on_ = lambda P, up=.0016: [(x, float(rise(A([x]), A([z]))[0]) + up, z) for x, z in P]
        b.cord(tube(on_([(x, z) for x, z in np.concatenate([e, e[:1]])[::2] * .955], .0024), .0010, 4), ('#a08546', '#6a5428'), ink=.3)      # a line of gold thread inside the hem
        # the cord, crossed over it and pulled in
        for t, bow in ((.5 + .3 * k, .006), (.5 + .3 * k + 1.75, -.006)):
            u = np.linspace(-1, 1, 40); P = [(np.cos(t) * .088 * v - np.sin(t) * bow * (1 - v * v), np.sin(t) * .088 * v + np.cos(t) * bow * (1 - v * v)) for v in u]; b.cord(rope(on_(P, .0046), .0028, 1), ('#b39a60', '#7c673c'))
        x, z = 0., 0.; y = float(rise(A([x]), A([z]))[0]) + .003; b.stone(ball(.0135, .0042, .0125, 14, .0008, k).move(x, y + .002, z), ('#8b8e96', '#5c5f68'), shine=.5); b.paint(add([rbox(.0150, .0012, .0032, .0004).rot('y', 20 * k).move(x, y + .0062, z), rbox(.0032, .0012, .0150, .0004).rot('y', 20 * k).move(x, y + .0062, z)]), '#3c3e46')
        b.cord(add([tube(smooth_path(on_([(x, z), (x + .016 * s_, z - .016), (x + .024 * s_, z - .038 - .006 * s_)], .003), 5), .0017, 5) for s_ in (-1, 1)]), ('#b39a60', '#7c673c'))


for k in range(6): _veil(k)
