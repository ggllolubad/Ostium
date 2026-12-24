"""What the seated folk do with the table, as solids (2026-12-24): their hands, what they hold, and the limbs that throw their shadows.
The bodies are drawn (folk/<name>/, art/party/worlds/keeper_seated2.js); the plan both follow is seats.py. A drawn hand on a modelled table never touched it."""
import os
from base import *
import props as pr, seats, table_folk as fk

DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'folk')
# how far before its own middle each layer lies: the legs may be hidden by the table, the far sleeve by what stands before it, the near forearm by nothing
BIAS = dict(legs=.06, far=-.13, body=.05, near=.36)


FIT = dict(legs=('hip', 'kneeN', 'kneeF', 'footN', 'footF'), far=('shF', 'elF', 'wrF'), body=('hip', 'shN', 'shF', 'neck', 'head', 'elN'), near=('elN', 'wrN'))


def layers(S, who, light, bias=None):
    """the drawn body, each layer at its own depth. Every layer is laid by its joints: where the camera sees shoulder, elbow and wrist in the room, there
    the drawn ones go. From the door that is the plain figure; on the way down to a table (the camera tilts) the body stays with its hands"""
    d = os.path.join(DIR, who); P = seats.P[who]; J = dict(P['J']); B = dict(BIAS, **(bias or {})); o = seats.foot(who)
    for s in 'NF':
        if 'knee' + s in J: J['foot' + s] = (J['knee' + s][0] - .02, .04, J['knee' + s][2])
    for f in sorted(os.listdir(d)): S.sprites.append(_layer(os.path.join(d, f), who, [J[n] for n in FIT[f.split('_', 1)[1].split('.')[0]] if n in J], o, tuple(v * dict(legs=.55, far=.80).get(f.split('_', 1)[1].split('.')[0], 1.0) for v in light), B[f.split('_', 1)[1].split('.')[0]]))


def _layer(path, who, q, o, light, bias):
    from PIL import Image
    import cv2
    q = A(q, float); src = np.atleast_2d(seats.canvas(who, q)); w3 = seats.at(who, q)
    def f(S, out):
        x0, y0, sc, W, H = S.view; dst = (S.stage(w3) - (x0, y0)) * sc; a, b = src, dst
        if len(a) == 2: n = lambda p, s_: np.vstack([p, p[0] + (A([[0, -s_], [s_, 0]]) @ (p[1] - p[0]))]); a, b = n(src, 1), n(dst, -1 if seats.P[who]['flip'] else 1)
        M = np.linalg.lstsq(np.c_[a, np.ones(len(a))], b, rcond=None)[0].T; im = Image.open(path).convert('RGBA'); k = np.sqrt(abs(np.linalg.det(M[:, :2]))); w = min(im.width, max(8, round(600 * k * 1.15))); h = round(w * 820 / 600)
        im = np.asarray(im.resize((w, h), Image.LANCZOS), np.float32) / 255; im[..., :3] *= im[..., 3:]; M = M.copy(); M[:, :2] *= 600 / w; c = np.array([[0, 0, 1], [w, 0, 1], [w, h, 1], [0, h, 1]]) @ M.T
        i0, j0 = np.maximum(np.floor(c.min(0)).astype(int) - 1, 0); i1, j1 = np.minimum(np.ceil(c.max(0)).astype(int) + 1, (W, H))
        if i1 - i0 < 2 or j1 - j0 < 2: return
        M[:, 2] -= (i0, j0); M[:, 2] += M[:, :2] @ (.5, .5) - .5; im = cv2.warpAffine(im, M.astype(np.float64), (int(i1 - i0), int(j1 - j0)), flags=cv2.INTER_CUBIC, borderValue=0).clip(0, 1); z = float(S.toC((o[0], w3[:, 1].mean(), o[2]))[2]) - bias
        al = im[..., 3] * (S.Z[j0:j1, i0:i1] > z - .02); c = np.clip(im[..., :3] / np.maximum(im[..., 3:], 1e-3), 0, 1) ** 2.2 * A(light) * .85; u = out[j0:j1, i0:i1]; u *= (1 - al)[..., None]; u += c * al[..., None]; S.Z[j0:j1, i0:i1][al > .5] = z
    return f


def shade(S, who, wide=1.0):
    """trunk, arms, thighs and head, unseen: only their shadow stands in the room"""
    J = {k: seats.at(who, v) for k, v in seats.P[who]['J'].items()}; g = lambda *n: [tuple(J[i]) for i in n]; mid = (J['shN'] + J['shF']) / 2 - (0, .05, 0)
    up = lambda n, h: tuple(J[n] + (0, h, 0))
    m = [tube([tuple(J['hip']), tuple((J['hip'] + mid) / 2), tuple(mid)], [.135 * wide, .125 * wide, .135 * wide], 12), ball(.085, .11, .09, 12).move(*J['head'])]
    for s in 'NF':
        m += [tube([tuple(J['sh' + s]), up('el' + s, .006)], [.055, .046], 9), tube([up('el' + s, -.002), up('wr' + s, -.008)], [.043, .030], 9)]
        if 'knee' + s in J: m += [tube([tuple(J['hip'] + (0, -.03, (J['knee' + s] - J['hip'])[2])), tuple(J['knee' + s])], [.075, .058], 9), tube([tuple(J['knee' + s]), tuple(J['knee' + s] * (1, 0, 1) + (0, .04, 0))], [.055, .040], 8)]
    S.add(add(m), 'plain', see=False)
    for s in ('N', 'F'):        # where cloth lies on wood no light gets in: a dark seam under the forearm, darkest at the elbow
        a, b = J['el' + s], J['wr' + s]
        if seats.P[who]['room'] == 'scriptorium':
            for t in np.linspace(0, 1.0, 9): q = a + (b - a) * t; S.stains.append((q[0], seats.slope((seats.P[who]['J']['el' + s][0] * (1 - t) + seats.P[who]['J']['wr' + s][0] * t)), q[2] - .03, .070 - .015 * t, .5, '#0a0705'))
            continue
        if b[1] - a[1] > .1: S.stains.append((a[0], seats.TH, a[2] - .030, .085, .85, '#0a0705')); continue
        for t in np.linspace(0, 1.0, 9): q = a + (b - a) * t; S.stains.append((q[0], seats.TH, q[2] - .034, .070 - .020 * t, .55, '#0a0705'))


def lap(S, who, coat, cloak, y=.456, seed=1):
    """what his clothes do on the bench: the skirt of the coat and the fall of the cloak lie over it in folds, so that he sits IN them on the wood and is not cut off along it"""
    s = -1 if seats.P[who]['flip'] else 1; o = seats.foot(who); n = 90
    def pile(cx, rx, rz, h, c, sd):
        def f(u, v):
            a = u * 2 * np.pi; k = 1 + .10 * np.sin(a * 5 + sd) + .06 * np.sin(a * 11 + sd * 2.3); q = np.sin(v * np.pi / 2); fold = 1 + .28 * np.sin(a * 9 + sd + 1.5 * v) * v
            return o[0] + s * cx + np.cos(a) * rx * k * q, y + h * (1 - q) ** .75 * fold + .004, o[2] - .03 + np.sin(a) * rz * k * q
        S.add(grid(f, n, 12), 'cloth', c, None, (0, 220, .05, .15), ink=.9)
    pile(.06, .20, .165, .042, coat, seed); pile(-.12, .10, .19, .046, cloak, seed + 2)


def flat(S, who, side, skin, **k):
    """a hand laid on the wood: side 'N' or 'F'"""
    P = seats.P[who]; w, h = seats.at(who, P['J']['wr' + side]), seats.at(who, P['J']['ha' + side]); left = (side == 'F') != bool(P['flip'])
    return fk.hand(S, (w[0], w[2]), (h[0] - w[0], h[2] - w[2]), left, k.pop('y', seats.TH + .001), skin, **k)


def on_slope(S, who, side, skin, over=.020, **k):
    """the same on a carrel's slope, or on the book that lies on it (over: how thick)"""
    e = seats.P[who]['J']['wr' + side][0]; return flat(S, who, side, skin, y=seats.slope(e) + over, tilt=-float(np.degrees(np.arctan(seats.UP))), **k)


def grip(S, wrist, c, R, y0, skin, back, turn=1, k=1.0, nails=('#a5826a', '#6a4a3a'), open_=0.0, bony=.6, res=.0021, arm=None):
    """a hand round an upright thing. wrist (x, y, z); c (x, z) its axis; R its radius; y0 the height of the little finger; back: the way the knuckles
    face from the axis (degrees, 0 = +x, 90 = +z); turn: +1 the fingers run round toward larger angles, -1 the other way"""
    w = A(wrist, float); q = lambda a, r, y: A((c[0] + np.cos(np.radians(a)) * r, y, c[1] + np.sin(np.radians(a)) * r)); F_ = []; r0 = .0092 * k
    for i, l in enumerate((.80, .98, 1.04, .94)):           # little finger below, first finger on top
        y = y0 + .0175 * k * i; r = r0 * (.90 if i == 0 else 1.0); rr = R + r * .92; deg = np.degrees(.082 * k * l / rr) * (1 - .3 * open_); a0 = back
        F_.append([q(a0 - turn * 6, R + r * 1.75, y + .001), q(a0 + turn * deg * .42, rr + .0035 * k, y + .001), q(a0 + turn * deg * .74, rr, y), q(a0 + turn * deg, rr - .001, y - .001)] + [r])
    top = y0 + .0175 * 3 * k; T = [q(back - turn * 38, R + .020 * k, top - .012 * k), q(back - turn * 62, R + .0125 * k, top + .004 * k), q(back - turn * 98, R + .0098 * k, top + .010 * k)]; heel = q(back - turn * 34, R + .021 * k, y0 + .008 * k)
    ax = A(arm, float) - w if arm is not None else w - q(back, R, y0 + .03); ax /= np.linalg.norm(ax)
    def f(p):
        d = s_cap(p, w + ax * .075, w - ax * .004, .0250 * k, .0225 * k)
        for a, b, m, n, r in F_: d = smin(d, s_cap(p, w * .82 + a * .18, a, .0150 * k, .0112 * k), .012)
        d = smin(d, s_cap(p, w, heel, .0175 * k, .0165 * k), .012); d = smin(d, smin(s_cap(p, w * .6 + T[0] * .4, T[0], .0150 * k, .0130 * k), smin(s_cap(p, T[0], T[1], .0125 * k, .0108 * k), s_cap(p, T[1], T[2], .0106 * k, .0088 * k), .003), .008), .009)
        for a, b, m, n, r in F_:
            g = smin(smin(s_cap(p, a, b, r * 1.06, r), s_cap(p, b, m, r, r * .92), .002), s_cap(p, m, n, r * .92, r * .78), .002); g = smin(g, s_ell(p, a, (r * 1.25, r * 1.15, r * 1.25)), .004); g = smin(g, s_ell(p, b, (r * 1.10, r * 1.06, r * 1.10)), .003); d = smin(d, g, .0032)
        u = p - (c[0], 0, c[1]); return np.maximum(d, (R - .0010) - np.hypot(u[..., 0], u[..., 2]))      # never through what it holds
    pts = np.array([w + ax * .08, w, heel] + T + [x for g in F_ for x in g[:4]]); m = sdf(f, pts.min(0) - .03, pts.max(0) + .03, res); S.add(m, 'skin', *skin, shine=.18, ink=.9); N = []
    for a, b, m_, n, r in F_ + [[None, T[0], T[1], T[2], .0105 * k]]:
        v = n - m_; v /= np.linalg.norm(v); u = n - (c[0], n[1], c[1]); u -= v * (u @ v); u /= np.linalg.norm(u); N.append(ball(r * .60, .0013, r * .74, 12).place(n + u * r * .64 + v * r * .2, np.cross(u, v), u, v))
    S.add(add(N), 'skin', *nails, shine=.5, ink=.8)


def beaker(S, c, y, r=.034, h=.085, col=('#7a6444', '#4e3a26'), full='#5a3018', seed=1):
    pr.wood(S, lathe([(.0001, .004), (r * .80, .000), (r * .86, .004), (r * .92, h * .3), (r, h), (r * .90, h + .001), (r * .84, h * .86), (.0001, h * .84)], 28, wear=.0012, seed=seed, cap=False).move(c[0], y, c[1]), col, .5, 2)
    S.add(add([tube([(c[0] + np.cos(a) * r * t, y + h * v, c[1] + np.sin(a) * r * t) for a in np.linspace(0, 6.283, 25)[:-1]], .0011, 5, closed=True) for v, t in ((.22, .925), (.80, .985))]), 'plain', '#2a1a10', ink=.4)
    S.add(lathe([(r * .86, h * .88), (.0001, h * .885)], 18, cap=False).move(c[0], y, c[1]), 'food', full, None, (.3, .8), shine=.8, ink=.5)


SKIN = dict(soldier=('#a87854', '#6e4a38'), woman=('#a88a74', '#745646'), pilgrim=('#a68c78', '#745a4c'), boy=('#c4957a', '#8a6450'))
def supper(S, light):
    """the four at the guesthouse's long table: what each does with what stands before him"""
    TH = seats.TH; at = lambda w, *q: seats.at(w, q)
    for w in ('woman', 'pilgrim', 'soldier', 'boy'): shade(S, w, 1.1 if w == 'soldier' else 1.0); layers(S, w, light[w])
    lap(S, 'soldier', '#8e9088', '#8a4a3c', seed=3); lap(S, 'boy', '#8a7c66', '#626c86', seed=5)
    # the soldier: his arm round the bowl, a heel of bread in the near fist, set down on the wood
    b = at('soldier', .372, TH, -.105); fl = lambda p: smax(s_ell(p, (.006, .046, 0), (.041, .058, .036)) + .0022 * noise(p * 70, 3), p[..., 1] - .088 - .3 * p[..., 0] - .005 * noise(p * 120, 6), .002); m = sdf(fl, (-.045, -.002, -.045), (.06, .115, .045), .0028); m.V[:, 1] = np.maximum(m.V[:, 1], .0008); m.V += b; q = m.V[m.F].mean(1) - b; cr = q[:, 1] > .082 + .3 * q[:, 0] - .004
    for k_, c in ((~cr, ('#7a5028', '#4a2e18')), (cr, ('#d0b684', '#a68a5a'))): g = Mesh(m.V.copy(), m.F[k_], crease=-1); g.T = m.T.copy(); S.add(g, 'food', *c, (.25, 1.6), shine=.04, ink=.7)
    grip(S, at('soldier', *seats.P['soldier']['J']['wrN']) - (0, .008, 0), (b[0], b[2]), .031, TH + .010, SKIN['soldier'], -112, 1, 1.08, arm=at('soldier', *seats.P['soldier']['J']['elN']))
    flat(S, 'soldier', 'F', SKIN['soldier'], k=1.05, curl=.55, spread=.8, bony=.7, fat=1.1)
    # the woman: elbow planted, the beaker at her mouth; the other hand flat beside her bowl
    c = at('woman', .205, 1.055, -.075); beaker(S, (c[0], c[2]), 1.050, .031, .080, ('#6e5a3e', '#46341f'), seed=2)
    grip(S, at('woman', *seats.P['woman']['J']['wrN']), (c[0], c[2]), .030, 1.062, SKIN['woman'], -125, 1, .92, arm=at('woman', *seats.P['woman']['J']['elN']))
    flat(S, 'woman', 'F', SKIN['woman'], k=.92, curl=.30, spread=1.0, bony=.6, fat=.9)
    # the old pilgrim: both hands round a beaker that stands on the wood
    c = at('pilgrim', .345, TH, 0); beaker(S, (c[0], c[2]), TH + .001, .035, .090, ('#7e6a48', '#523e28'), seed=3)
    for s_, bk, tr in (('N', -68, -1), ('F', 68, 1)): grip(S, at('pilgrim', *seats.P['pilgrim']['J']['wr' + s_]), (c[0], c[2]), .034, TH + .014, SKIN['pilgrim'], bk, tr, .96, arm=at('pilgrim', *seats.P['pilgrim']['J']['el' + s_]))
    # the boy: both hands gone slack on the wood
    flat(S, 'boy', 'N', SKIN['boy'], k=.96, curl=.50, spread=.7, bony=.4, fat=1.0); flat(S, 'boy', 'F', SKIN['boy'], k=.96, curl=.42, spread=1.1, bony=.4, fat=1.0)


def brothers(S, light):
    """the two at their carrels: one reads with his finger, one writes; each hand on the leaf"""
    for w in ('writer', 'reader'): shade(S, w, 1.05); layers(S, w, light[w], dict(legs=.24, body=.25))
    R_, W_ = ('#9c8a7e', '#6c5a52'), ('#a89080', '#765e54')
    on_slope(S, 'reader', 'N', R_, .024, k=1.0, curl=.42, spread=.8, bony=.95, fat=.95); on_slope(S, 'reader', 'F', R_, .024, k=1.0, curl=.22, spread=1.1, bony=.95, fat=.95)
    on_slope(S, 'writer', 'N', W_, .024, k=.96, curl=.85, spread=.5, bony=.5); on_slope(S, 'writer', 'F', W_, .024, k=.96, curl=.25, spread=1.0, bony=.5)
    e = .235; n = A((e, seats.slope(e) + .026, -.085)); t = n + (-.115, .165, -.030); a, b = seats.at('writer', n), seats.at('writer', t); d = b - a; L = np.linalg.norm(d); d /= L; u = np.cross(d, (0, 0, 1.)); u /= np.linalg.norm(u)
    S.add(tube([tuple(a), tuple(a + d * L * .5), tuple(b)], [.0012, .0030, .0016], 6), 'food', '#d8caa4', '#a8946a', ink=.5)
    f = lambda q, v: tuple((a + d * (L * (.40 + .62 * q))[..., None] + u * ((v - .5) * .034 * np.sin(np.clip(q, 0, 1) ** .6 * np.pi) ** .6)[..., None])[..., j] for j in range(3)); S.add(thick(grid(f, 14, 4), .0012), 'cloth', '#cfc6b0', '#8a8270', (0, 260, 0, .1), ink=.7)
