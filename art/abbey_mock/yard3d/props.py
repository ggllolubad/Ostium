"""The yard's loose things and its beasts, each modelled in the round. Every call takes a frame (or Sub) and a spot on it."""
from kit import *
from PIL import Image, ImageDraw, ImageFont
import os
HERE = os.path.dirname(os.path.abspath(__file__)); FONT = os.path.join(HERE, '../../../assets/fonts/IMFeENsc28P.ttf')
OAK = '#54402d'; OAK2 = '#6b5238'; DARKOAK = '#3a2b1e'; PALEOAK = '#80684a'

def barrel(b, p, seed=1, h=.92, r=.30, lying=None, open_=None, col=None):
    """staves swelling to the bilge, four iron hoops, a sunk head with its chime"""
    q = Sub(b, p, yaw=seed * 77) if lying is None else Sub(b, (p[0], p[1] + r * 1.16, p[2]), yaw=lying, pitch=90); y0 = 0 if lying is None else -h / 2; rr = rng(seed); col = col or ['#6d5138', '#5e4631', '#7a5c3e', '#584434'][seed % 4]
    R = lambda t: r * (.82 + .34 * math.sin(math.pi * (.13 + .74 * t))) / 1.0
    ys = np.linspace(0, 1, 15); n = 14; a = np.linspace(0, 2 * math.pi, n + 1)
    for i in range(n):
        T = []; U = []; pid = S.part('TIMBER', 1, tuple(np.array(hexc(col)) * (.8 + .4 * rr.random())), seed=int(rr.integers(9999))); g = .012; k = 1 + .012 * rr.random()
        for j in range(len(ys) - 1):
            pt = lambda t, an: (R(t) * k * math.cos(an), y0 + t * h, R(t) * k * math.sin(an)); q0, q1, q2, q3 = pt(ys[j], a[i] + g), pt(ys[j], a[i + 1] - g), pt(ys[j + 1], a[i + 1] - g), pt(ys[j + 1], a[i] + g); w = r * 2 * math.pi / n; T += [(q0, q1, q2), (q0, q2, q3)]; U += [((ys[j] * h, 0), (ys[j] * h, w), (ys[j + 1] * h, w)), ((ys[j] * h, 0), (ys[j + 1] * h, w), (ys[j + 1] * h, 0))]
        q.add(pid, T, U, L=None)
    lathe(q, (0, y0 + .02, 0), [(R(0) * .97, 0), (R(.5) * .955, h * .5), (R(1) * .97, h - .04)], 'DARK', '#120d09', line=0, n=20)
    for t, w in ((.045, .05), (.25, .042), (.75, .042), (.955, .05)): lathe(q, (0, y0 + t * h - w / 2, 0), [(R(t - .02) * 1.005, 0), (R(t - .02) * 1.035, .004), (R(t + .02) * 1.035, w - .004), (R(t + .02) * 1.005, w)], 'IRON', n=22, line=2, seed=seed)
    for yy in ((h - .05,) if lying is None else (.05, h - .05)):
        c = [(R(.95) * .95 * math.cos(x), y0 + yy, R(.95) * .95 * math.sin(x)) for x in a]; m = S.part('PLANK' if open_ is None else open_, 2, '#6a5038' if open_ is None else (1, 1, 1), .11, seed=seed)
        q.add(m, [[(0, y0 + yy, 0), c[i], c[i + 1]] for i in range(n)], [[(0, 0), (c[i][0], c[i][2]), (c[i + 1][0], c[i + 1][2])] for i in range(n)], L=None)
def sack(b, p, seed=1, h=.62, r=.24, open_=None, slump=1.0, col='#8f7c5a'):
    """a full sack settled under its own weight, its neck tied with cord, or rolled back to show what it holds"""
    rr = rng(seed); f = rr.random(9) * 6.3; sq = .10 + .08 * rr.random(); tw = rr.random() * 6
    def w(P):
        x, y, z = P[..., 0], P[..., 1], P[..., 2]; a = np.arctan2(z, x); t = np.clip(y / h, 0, 1); k = 1 + sq * np.cos(2 * a + f[0]) * (1 - t) + .05 * np.sin(5 * a + f[1] + t * 4) + .07 * np.sin(9 * a + f[2]) * t ** 2 * 1.4; o = np.sin(t * 3) * .05 * slump
        return np.stack([x * k + o * math.cos(f[3]), y - .03 * np.sin(3 * a + f[4]) * (t > .2) * t, z * k + o * math.sin(f[3])], -1)
    pr = [(r * .86, .0), (r * 1.10, h * .08), (r * 1.16, h * .22), (r * 1.10, h * .42), (r * .98, h * .60), (r * .78, h * .75)]
    q = Sub(b, p, yaw=seed * 53)
    if open_:
        pr += [(r * .82, h * .82), (r * .97, h * .86), (r * .95, h * .80)]; lathe(q, (0, 0, 0), pr, 'SACK', col, n=22, seed=seed, warp=w); heap(q, (0, h * .77, 0), r * .74, open_, seed)
    else:
        pr += [(r * .42, h * .86), (r * .17, h * .92), (r * .22, h * .97), (r * .36, h * 1.05), (r * .30, h * 1.06), (.01, h * .98)]; lathe(q, (0, 0, 0), pr, 'SACK', col, n=24, seed=seed, warp=w); lathe(q, (0, h * .905, 0), [(r * .19, 0), (r * .235, .012), (r * .19, .03)], 'SACK', '#b0935c', n=12, line=1)
FOODS = {'apple': ('#8c2f24', .036), 'loaf': ('#9a6a34', .075), 'onion': ('#8a4a3a', .034), 'turnip': ('#a89a84', .045), 'egg': ('#c8baa0', .024), 'pear': ('#7a8434', .036), 'coal': ('#1c1a1c', .045), 'cabbage': ('#4c6a36', .085)}
def heap(b, c, r, kind, seed):
    rr = rng(seed + 5); col, s = FOODS[kind]; n = int(min(70, 2.2 * (r / s) ** 2)); lathe(b, c, [(r, -.02), (r * .7, r * .18), (.01, r * .28)], 'DARK', '#17110c', line=0, n=14)
    for i in range(n):
        q = math.sqrt((i + .5) / n) * r * .92; a = i * 2.4 + rr.random() * .5; y = c[1] + (r * .30) * (1 - (q / r) ** 2) + s * .3 * rr.random(); k = .85 + .3 * rr.random(); cc = tuple(np.clip(np.array(hexc(col)) * (.75 + .5 * rr.random()), 0, 1)); lathe(b, (c[0] + q * math.cos(a), y - s * .6, c[2] + q * math.sin(a)), [(s * .2 * k, 0), (s * .85 * k, s * .3), (s * k, s * .9), (s * .75 * k, s * 1.5), (s * .1, s * 1.72)], 'FOOD', cc, n=8, line=1)
def basket(b, p, seed=1, r=.24, h=.24, fill='apple', handle=True):
    q = Sub(b, p, yaw=seed * 41, roll=(seed % 3 - 1) * 2); lathe(q, (0, 0, 0), [(r * .78, 0), (r * .90, h * .35), (r, h * .9), (r * 1.06, h), (r * .98, h * 1.02), (r * .9, h * .85)], 'WICKER', '#94713f', n=22, seed=seed)
    tube(q, [(r * 1.03 * math.cos(a), h, r * 1.03 * math.sin(a)) for a in np.linspace(0, 6.283, 22)], .017, 'WICKER', '#a5814c', 1, 6, caps=False)
    if handle: tube(q, [(r * math.cos(a), h + math.sin(a) * r * 1.15, 0) for a in np.linspace(0, math.pi, 13)], .013, 'TIMBER', '#7a5a34', 2, 6)
    if fill: heap(q, (0, h * .72, 0), r * .9, fill, seed)
def crate(b, p, sx=.62, sy=.5, sz=.5, yaw=0, seed=1, lid=True, fill=None):
    q = Sub(b, p, yaw=yaw); rr = rng(seed); col = [OAK, OAK2, '#5e4a36', PALEOAK][seed % 4]; c = lambda: tuple(np.array(hexc(col)) * (.72 + .5 * rr.random())); n = max(2, round(sy / .15)); t = .024
    for k in range(n):
        y0, y1 = k * sy / n + .004, (k + 1) * sy / n - .004
        if rr.random() < .06: continue
        box(q, None, (-sx / 2, y0, -sz / 2), (sx / 2, y1, -sz / 2 + t), c(), 'TIMBER', 2, .006); box(q, None, (-sx / 2, y0, sz / 2 - t), (sx / 2, y1, sz / 2), c(), 'TIMBER', 2, .006); box(q, None, (-sx / 2, y0, -sz / 2), (-sx / 2 + t, y1, sz / 2), c(), 'TIMBER', 2, .006); box(q, None, (sx / 2 - t, y0, -sz / 2), (sx / 2, y1, sz / 2), c(), 'TIMBER', 2, .006)
    for x in (-1, 1): box(q, None, (x * (sx / 2 - .03) - .035, -.0, -sz / 2 - .02), (x * (sx / 2 - .03) + .035, sy, -sz / 2 + .002), c(), 'TIMBER', 2, .006)
    beam(q, (-sx / 2 + .06, .05, -sz / 2 - .012), (sx / 2 - .06, sy - .05, -sz / 2 - .012), .02, .06, col, up=(0, 1, 0), line=2)
    if lid:
        m = max(2, round(sz / .16))
        for k in range(m): box(q, None, (-sx / 2 - .01, sy, -sz / 2 + k * sz / m + .004), (sx / 2 + .01, sy + .022, -sz / 2 + (k + 1) * sz / m - .004), c(), 'TIMBER', 2, .006)
    else: box(q, None, (-sx / 2 + t, .03, -sz / 2 + t), (sx / 2 - t, sy * .55, sz / 2 - t), '#1a130d', 'DARK', 0)
    if fill: heap(q, (0, sy * .74, 0), min(sx, sz) * .42, fill, seed)
def candle(b, p, h=.14, r=.022, k=.7, reach=2.4, seed=1, drip=True, kind=3, lamp=True):
    rr = rng(seed); f = rr.random(4) * 6
    w = lambda P: np.stack([P[..., 0] * (1 + .10 * np.sin(np.arctan2(P[..., 2], P[..., 0]) * 3 + f[0] + P[..., 1] * 30)), P[..., 1] - (.012 * np.sin(np.arctan2(P[..., 2], P[..., 0]) * 2 + f[1]) * (P[..., 1] > h * .9)), P[..., 2]], -1)
    lathe(b, p, [(r * 1.9, 0), (r * 1.5, r * .5), (r * 1.08, r * 1.2), (r, h * .6), (r * 1.02, h * .93), (r * .8, h), (r * .1, h - .004)] if drip else [(r, 0), (r, h), (.001, h)], 'WAX', n=10, line=1 if r < .021 else 2, seed=seed, warp=w)
    y = p[1] + h; tube(b, [(p[0], y - .005, p[2]), (p[0] + .002, y + .015, p[2])], .0025, 'DARK', '#1a1410', 0, 5); H = .075 * (.8 + .5 * rr.random()) * min(1.6, r / .02) ** .5; n = 8; pr = [(.001, .0), (.0095, .012), (.0115, .022), (.0075, .038), (.001, .055)]; a = np.linspace(0, 6.283, n + 1); T = []; U = []; s = H / .055
    for i in range(4):
        for j in range(n): g = lambda q, an: (p[0] + pr[q][0] * s * math.cos(an), y + .008 + pr[q][1] * s, p[2] + pr[q][0] * s * math.sin(an)); T += [(g(i, a[j]), g(i, a[j + 1]), g(i + 1, a[j + 1])), (g(i, a[j]), g(i + 1, a[j + 1]), g(i + 1, a[j]))]; U += [((0, i / 4), (0, i / 4), (0, (i + 1) / 4)), ((0, i / 4), (0, (i + 1) / 4), (0, (i + 1) / 4))]
    b.add(S.part('FLAME', 0), T, U, L=None, warp=True)
    if lamp: b.lamp((p[0], y + .03 * s, p[2]), '#ffae58', reach, k, kind, .035)
def lanternbox(b, c, s=.13, h=.26, k=1.5, reach=6.5, kind=1, hang=None):
    """an iron lantern with horn panes, a pierced cap and a ring, a candle burning in it"""
    q = Sub(b, c, yaw=20); y0, y1 = -h / 2, h / 2
    for x in (-1, 1):
        for z in (-1, 1): tube(q, [(x * s, y0, z * s), (x * s * .92, y1, z * s * .92)], .011, 'IRON', line=2, n=5)
    for y, r in ((y0, 1.12), (y1, 1.06)): box(q, None, (-s * r, y - .014, -s * r), (s * r, y + .014, s * r), mat='IRON', line=2)
    for x, z, ax in ((0, -1, 0), (0, 1, 0), (-1, 0, 1), (1, 0, 1)): g = S.part('GLASS', 1, '#ffcf86', 3, .1, 1.05); e = s * .93; quad(q, g, (x * e - (e if ax == 0 else 0), y0, z * e - (e if ax else 0)), (x * e + (e if ax == 0 else 0), y0, z * e + (e if ax else 0)), (x * e + (e if ax == 0 else 0), y1, z * e + (e if ax else 0)), (x * e - (e if ax == 0 else 0), y1, z * e - (e if ax else 0)), L=None)
    a = [(-s * 1.2, y1 + .01, -s * 1.2), (s * 1.2, y1 + .01, -s * 1.2), (s * 1.2, y1 + .01, s * 1.2), (-s * 1.2, y1 + .01, s * 1.2)]; ap = (0, y1 + s * 1.1, 0); q.add(S.part('IRON', 2), [[a[i], a[(i + 1) % 4], ap] for i in range(4)], None, L=None); tube(q, [(.0 + .03 * math.cos(t), y1 + s * 1.1 + .03 + .03 * math.sin(t), 0) for t in np.linspace(0, 6.283, 10)], .006, 'IRON', line=1, n=5, caps=False)
    lathe(q, (0, y0 + .014, 0), [(.024, 0), (.022, h * .3), (.001, h * .3)], 'EMIT', '#e8b870', n=8, line=0, p0=.9); lathe(q, (0, y0 + .02 + h * .3, 0), [(.001, 0), (.020, h * .10), (.014, h * .22), (.001, h * .40)], 'EMIT', '#fff0b8', n=8, line=0, p0=1.1); b.lamp(c, '#ffb05a', reach, k, kind, s * 2.1)
    if hang: tube(b, [(c[0], c[1] + h / 2 + s * 1.1 + .05, c[2]), hang], .006, 'IRON', line=1, n=5)
def post(b, p, seed=1, h=2.62, arm=-1, k=1.55, reach=6.8):
    """a lantern post: an oak stem in a stone foot, an iron arm hammered into a curl, the lantern hung from it"""
    x, _, z = p; rr = rng(seed); lx = x; mast = x - arm * .36; box(b, None, (mast - .17, -.05, z - .17), (mast + .17, .20, z + .17), '#8c8576', ch=.03, seed=seed, p1=.8); beam(b, (mast, .1, z), (mast + .02, h + .12, z), .11, .11, DARKOAK, up=(0, 0, 1), seed=seed); lathe(b, (mast + .02, h + .12, z), [(.075, 0), (.08, .03), (.02, .10), (.001, .12)], 'IRON', n=8)
    t = np.linspace(0, 1, 12); arm_ = [(mast + (lx - mast) * a, h - .02 + .07 * math.sin(a * 3.1), z) for a in t]; cu = [(lx + .0 + arm * .07 * (1 - math.cos(a)) , h - .02 + .05 * math.sin(a), z) for a in np.linspace(0, 4.4, 9)]; tube(b, arm_ + [(lx + arm * .05 * math.sin(a) * (1 - a / 7), h + .02 + .05 * (1 - math.cos(a)) * (1 - a / 8), z) for a in np.linspace(.3, 5, 9)], .015, 'IRON', n=6); tube(b, [(mast, h - .48, z), (mast + (lx - mast) * .45, h - .30, z), (mast + (lx - mast) * .82, h - .02, z)], .012, 'IRON', n=6)
    for y in (h - .5, h - .03): lathe(b, (mast + .015, y, z), [(.085, 0), (.09, .01), (.09, .05), (.085, .06)], 'IRON', n=8, line=2)
    lanternbox(b, (lx, h - .36, z), .115, .25, k, reach, hang=(lx, h - .03, z))
def bench(b, x0, x1, z0, z1, h=.46, seed=1, col=OAK2):
    box(b, None, (x0, h - .06, z0), (x1, h, z1), col, 'TIMBER', ch=.012, seed=seed)
    for x in (x0 + .16, x1 - .16):
        for z in (z0 + .06, z1 - .06): beam(b, (x + (.05 if x > (x0 + x1) / 2 else -.05), 0, z), (x, h - .05, z), .05, .05, col, up=(0, 0, 1), line=2)
def bracket_sign(b, x, y, em, side=1, z=-.02, w=.52, h=.6, reachz=.8, seed=1):
    """the trade's sign on a wrought bracket standing out from the wall, so it is seen from the side as you come round the yard"""
    zz = z - reachz; tube(b, [(x, y + h + .22, z), (x, y + h + .24, zz * .5), (x, y + h + .22, zz)], .016, 'IRON', n=6); tube(b, [(x, y + h - .18, z), (x, y + h - .02, z - reachz * .35), (x, y + h + .2, z - reachz * .72)], .012, 'IRON', n=6); tube(b, [(x, y + h + .22 + .06 * math.sin(a), zz - .05 * (1 - math.cos(a))) for a in np.linspace(0, 5, 10)], .011, 'IRON', n=5)
    q = Sub(b, (x, y, z - reachz * .55), yaw=90, roll=1.5); t = tex(emblem_board(em)); f = S.part('TEX', 2, p0=t); box(q, None, (-w / 2 - .03, -.03, -.022), (w / 2 + .03, h + .03, .022), DARKOAK, 'TIMBER')
    for zf, fl in ((-.0235, 1), (.0235, -1)): quad(q, f, (-w / 2, 0, zf), (w / 2, 0, zf), (w / 2, h, zf), (-w / 2, h, zf), [(0, 0), (1, 0), (1, 1), (0, 1)] if fl > 0 else [(1, 0), (0, 0), (0, 1), (1, 1)], L=None)
    for u in (-w * .36, w * .36): tube(q, [(u, h + .03, 0), (u, h + .20, 0)], .007, 'IRON', line=1, n=5)
_tex = {}
def tex(im, key=None):
    if key in _tex: return _tex[key]
    S.tex.append(np.asarray(im.convert('RGBA'))); i = len(S.tex) - 1
    if key: _tex[key] = i
    return i
def oakpanel(W, H, seed, col=(46, 32, 22), scale=1.0):
    r = np.random.default_rng(seed); y = np.arange(H)[:, None]; x = np.arange(W)[None]; from scipy.ndimage import gaussian_filter; g = gaussian_filter(r.random((H, W)), (1.2 * scale, 60 * scale)); g = (g - g.min()) / (np.ptp(g) + 1e-9); g2 = gaussian_filter(r.random((H, W)), 22 * scale); g2 = (g2 - g2.min()) / (np.ptp(g2) + 1e-9); a = np.array(col)[None, None] * (.55 + .75 * g[..., None]) * (.8 + .4 * g2[..., None]); return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), g2
def draw_emblem(d, em, cx, cy, r, gold, ink):
    P = lambda pts: [(cx + x * r, cy + y * r) for x, y in pts]; o = max(1, int(r * .05)); poly = lambda pts, f=gold: d.polygon(P(pts), fill=f, outline=ink, width=o); ln = lambda pts, w=.10, f=gold: (d.line(P(pts), fill=ink, width=int(r * w + o * 2), joint='curve'), d.line(P(pts), fill=f, width=max(1, int(r * w)), joint='curve')); E = lambda x0, y0, x1, y1, f=gold: d.ellipse([cx + x0 * r, cy + y0 * r, cx + x1 * r, cy + y1 * r], fill=f, outline=ink, width=o)
    if em == 'cross': poly([(-.13, -.85), (.13, -.85), (.13, -.35), (.52, -.35), (.52, -.09), (.13, -.09), (.13, .85), (-.13, .85), (-.13, -.09), (-.52, -.09), (-.52, -.35), (-.13, -.35)])
    if em == 'quill': poly([(-.62, .78), (-.50, .30), (-.18, -.28), (.30, -.74), (.70, -.86), (.62, -.40), (.22, .08), (.04, .02), (.08, .20), (-.22, .46), (-.44, .48), (-.54, .82)]); ln([(-.6, .8), (.5, -.66)], .05, ink)
    if em == 'relic': poly([(-.62, .74), (-.62, -.10), (0, -.78), (.62, -.10), (.62, .74)]); poly([(-.30, .74), (-.30, .10), (0, -.26), (.30, .10), (.30, .74)], ink); ln([(0, -.78), (0, -1.0)], .08); ln([(-.66, .02), (.66, .02)], .07)
    if em == 'seal': E(-.72, -.86, .72, .58); E(-.50, -.64, .50, .36, ink); poly([(-.07, -.52), (.07, -.52), (.07, -.24), (.32, -.24), (.32, -.08), (.07, -.08), (.07, .26), (-.07, .26), (-.07, -.08), (-.32, -.08), (-.32, -.24), (-.07, -.24)]); poly([(-.40, .46), (-.12, .56), (-.30, .96), (-.40, .80), (-.58, .88)]); poly([(.40, .46), (.12, .56), (.30, .96), (.40, .80), (.58, .88)])
    if em == 'bed': poly([(-.88, .58), (-.88, -.52), (-.70, -.52), (-.70, .06), (.70, .06), (.70, -.14), (.88, -.14), (.88, .58), (.70, .58), (.70, .34), (-.70, .34), (-.70, .58)]); poly([(-.62, .02), (-.62, -.20), (-.20, -.26), (-.12, .02)])
    if em == 'mortar': poly([(-.62, -.10), (.62, -.10), (.44, .50), (.24, .62), (.38, .80), (-.38, .80), (-.24, .62), (-.44, .50)]); ln([(-.06, -.14), (.44, -.88)], .17); poly([(-.72, -.22), (.72, -.22), (.72, -.06), (-.72, -.06)])
    if em == 'anvil': poly([(-.94, -.40), (-.52, -.52), (.70, -.52), (.70, -.24), (.32, -.12), (.22, .20), (.46, .40), (.46, .62), (-.40, .62), (-.40, .40), (-.16, .20), (-.24, -.10), (-.60, -.20)])
    if em == 'purse': poly([(-.30, -.44), (.30, -.44), (.62, .10), (.60, .60), (.30, .82), (-.30, .82), (-.60, .60), (-.62, .10)]); poly([(-.36, -.80), (-.10, -.62), (.12, -.82), (.38, -.66), (.26, -.42), (-.26, -.42)]); ln([(-.34, -.44), (.34, -.44)], .10); E(-.17, .10, .17, .44, ink)
    if em == 'barrel': poly([(-.42, -.80), (.42, -.80), (.62, -.30), (.62, .30), (.42, .80), (-.42, .80), (-.62, .30), (-.62, -.30)]); [ln([(-w, y), (w, y)], .09, ink) for y, w in ((-.52, .52), (.52, .52), (-.14, .62), (.14, .62))]
def emblem_board(em, N=512):
    H = int(N * .6 / .52); im, g = oakpanel(N, H, len(em) * 7 + ord(em[0]), (52, 38, 27), 1.4); d = ImageDraw.Draw(im); d.rectangle([18, 18, N - 19, H - 19], outline=(120, 92, 52), width=8); d.rectangle([32, 32, N - 33, H - 33], outline=(30, 20, 14), width=5); draw_emblem(d, em, N / 2, H * .5, N * .36, (196, 158, 92), (20, 13, 9)); return worn(im, g)
def worn(im, g):
    a = np.asarray(im.convert('RGB')).astype(float); r = np.random.default_rng(5); from scipy.ndimage import gaussian_filter; n = gaussian_filter(r.random(a.shape[:2]), 1.6); n = (n - n.mean()) / n.std(); k = np.clip((n - 1.5) * 1.5 + (g - .62) * 2.2, 0, .55); return Image.fromarray(np.clip(a * (1 - k[..., None]) + np.array([40, 29, 21]) * k[..., None], 0, 255).astype(np.uint8))
def nameboard(b, u0, v0, w, h, z, title, em, plane=None, lamp=True):
    """the house's name: a long oak board in a moulded frame on iron dogs, its trade in a roundel, the letters cut and gilded"""
    N = 760; W = int(N * w); H = int(N * h); im, g = oakpanel(W, H, len(title) * 13, (40, 27, 19), 1.6); d = ImageDraw.Draw(im); gold = (222, 184, 108); lo = (120, 84, 40); ink = (13, 8, 6); m = int(H * .085); d.rectangle([m, m, W - m, H - m], outline=(112, 82, 44), width=max(2, H // 90))
    r = H * .34; cx = m * 1.9 + r; d.ellipse([cx - r - 8, H / 2 - r - 8, cx + r + 8, H / 2 + r + 8], fill=(26, 17, 12), outline=ink, width=6); d.ellipse([cx - r, H / 2 - r, cx + r, H / 2 + r], fill=(66, 45, 30), outline=gold, width=max(3, H // 60)); draw_emblem(d, em, cx, H / 2, r * .66, gold, ink)
    x0 = cx + r + m * 1.2; x1 = W - m * 1.9; fs = int(H * .74); f = ImageFont.truetype(FONT, fs)
    while f.getlength(title) > (x1 - x0) and fs > 20: fs -= 4; f = ImageFont.truetype(FONT, fs)
    tw = f.getlength(title); bb = f.getbbox(title); tx = x0 + (x1 - x0 - tw) / 2; ty = H / 2 - (bb[1] + bb[3]) / 2; q = max(2, fs // 40); d.text((tx + q, ty + q * 1.4), title, font=f, fill=ink, stroke_width=q * 2, stroke_fill=ink); d.text((tx, ty), title, font=f, fill=lo, stroke_width=q, stroke_fill=ink); d.text((tx - q * .35, ty - q * .5), title, font=f, fill=gold)
    a = np.asarray(im).astype(float); a = a * (.93 + .14 * g[..., None]); im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); t = tex(im); f_ = S.part('TEX', 3, p0=t, p1=.16)
    x0, x1 = u0 - w / 2, u0 + w / 2; box(b, None, (x0, v0, z - .05), (x1, v0 + h, z), DARKOAK, 'TIMBER'); quad(b, f_, (x0, v0, z - .053), (x1, v0, z - .053), (x1, v0 + h, z - .053), (x0, v0 + h, z - .053), [(0, 0), (1, 0), (1, 1), (0, 1)], L=.3)
    for y in (v0, v0 + h): beam(b, (x0 - .05, y, z - .055), (x1 + .05, y, z - .055), .06, .055, '#6a4c2e', bow=.004)
    for x in (x0, x1): beam(b, (x, v0, z - .055), (x, v0 + h, z - .055), .06, .055, '#6a4c2e', up=(1, 0, 0), bow=.003)
    for x in (x0 + w * .16, x1 - w * .16): tube(b, [(x, v0 + h + .04, z + .02), (x, v0 + h + .06, z - .10), (x, v0 + h - .06, z - .115)], .013, 'IRON', n=5)
def banner(b, pl, u, vt, w, L, col='#8e282a', em='cross', off=.10, seed=1):
    """wool on a pole, its folds hanging true, a device stitched on, the tails swallow-cut and frayed"""
    rr = rng(seed); n, m = 12, 26; us = np.linspace(-w / 2, w / 2, n + 1); vs = np.linspace(0, 1, m + 1); f = rr.random(4) * 6
    def P(i, j): x = us[i]; t = vs[j]; tail = w * .42 * (1 - abs(x) / (w / 2)) if True else 0; y = vt - t * (L - tail * 1.0) if t < 1 else vt - (L - tail); y = vt - t * L + tail * t ** 6; o = off + .035 * math.sin(x / w * 9 + f[0]) * (.25 + t) + .02 * math.sin(x / w * 17 + f[1] + t * 3) * t; return pl.P(u + x * (1 - .06 * t), y, o)
    T = []; U = []; pid = S.part('CLOTH', 2, col, seed=seed)
    for i in range(n):
        for j in range(m): a, e, g, h = P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1); ua, ub, va, vb = us[i], us[i + 1], vs[j] * L, vs[j + 1] * L; T += [(a, e, g), (a, g, h)]; U += [((ua, va), (ub, va), (ub, vb)), ((ua, va), (ub, vb), (ua, vb))]
    b.add(pid, T, U, L=None); tube(b, [pl.P(u - w * .62, vt, off), pl.P(u + w * .62, vt + .01, off)], .022, 'TIMBER', '#6a5030', n=7)
    for s in (-1, 1): lathe(b, pl.P(u + s * w * .62, vt - .03, off), [(.001, 0), (.034, .03), (.001, .065)], 'GOLD', n=8); tube(b, [pl.P(u + s * w * .4, vt, off), pl.P(u + s * w * .4, vt + .05, -.02)], .011, 'IRON', n=5)
    g = S.part('CLOTH', 2, '#c39c56', seed=seed + 1); y = vt - L * .40; s = w * .30; q = lambda x, yy: tuple(np.array(pl.P(u + x, y + yy, off + .008)) + (np.array(pl.n) * (.035 * math.sin(x / w * 9 + f[0]) * (.25 + (vt - y - yy) / L)))); 
    for (x0, x1, y0, y1) in ((-.16, .16, -1.25, 1.0), (-.85, .85, -.02, .30)): quad(b, g, q(x0 * s, y0 * s), q(x1 * s, y0 * s), q(x1 * s, y1 * s), q(x0 * s, y1 * s), L=.05)
    e = S.part('CLOTH', 1, '#b48c48', seed=seed + 2); quad(b, e, P(0, 0), P(n, 0), pl.P(u + w / 2, vt - .05, off + .012), pl.P(u - w / 2, vt - .05, off + .012), L=.1)
def rope(b, pts, r=.012, col='#9c8454'): tube(b, pts, r, 'SACK', col, 2, 6)
def leafclump(b, c, r, n, seed, col='#3f5a34', size=.09, flat_=1.0, d=(0, .5, 0)):
    rr = rng(seed); v = rr.normal(size=(n, 3)); v /= np.linalg.norm(v, axis=1, keepdims=True); q = np.array(c) + v * r * (rr.random((n, 1)) ** .4) * np.array([1, flat_, 1]); a = unit(np.array(d) * .5) if d is not None else A(0, 0, 0); a1 = rr.normal(size=(n, 3)); a1 -= v * (a1 * v).sum(1, keepdims=True); a1 /= np.linalg.norm(a1, axis=1, keepdims=True); a2 = np.cross(v, a1); s = size * (.6 + .8 * rr.random((n, 1))); p0 = q - a1 * s * .32; p1 = q + a1 * s * .32; h = (a2 * .8 + v * .3) * s; T = np.stack([np.stack([p0, p1, p1 + h], 1), np.stack([p0, p1 + h, p0 + h], 1)], 1).reshape(-1, 3, 3); u = np.tile(np.array([[(0, 0), (1, 0), (1, 1)], [(0, 0), (1, 1), (0, 1)]], float), (n, 1, 1)); wd = b.D(a) if hasattr(b, 'D') else a
    pid = [S.part('LEAF', 1, tuple(np.array(hexc(col)) * (.7 + .6 * rr.random())), *(wd * .45), seed=int(rr.integers(9999))) for _ in range(5)]; b.add(np.repeat(np.array(pid)[rr.integers(0, 5, n)], 2), T, u, L=None)
def herb(b, p, seed=1, kind=None):
    rr = rng(seed); k = kind if kind is not None else seed % 4; col = ['#5a6a3c', '#6d7e5e', '#476034', '#7d8a68'][k]
    for i in range(9):
        a = rr.random() * 6.28; r = .02 + .06 * rr.random(); h = .16 + .22 * rr.random(); e = (p[0] + math.cos(a) * r * 2.6, p[1] + h, p[2] + math.sin(a) * r * 2.6); tube(b, [(p[0] + math.cos(a) * r * .4, p[1] - .02, p[2] + math.sin(a) * r * .4), (p[0] + math.cos(a) * r * 1.2, p[1] + h * .5, p[2] + math.sin(a) * r * 1.2), e], [.006, .005, .003], 'BLADE', col, 1, 4)
        if k in (1, 3): lathe(b, (e[0], e[1] - .02, e[2]), [(.004, 0), (.015, .02), (.012, .06), (.001, .09)], 'FOOD', '#8a7cae' if k == 1 else '#c9b85e', n=6, line=1)
    leafclump(b, (p[0], p[1] + .13, p[2]), .13, 34, seed, col, .07)
def onions(b, p, n=9, seed=1, L=.5, col='#96603c'):
    rr = rng(seed); rope(b, [p, (p[0] + .01, p[1] - L, p[2])], .008, '#a8905c')
    for i in range(n): y = p[1] - .08 - i * (L - .06) / n; a = i * 2.3; r = .032 + .012 * rr.random(); lathe(b, (p[0] + .035 * math.cos(a), y - r, p[2] + .035 * math.sin(a)), [(.004, -.006), (r * .7, r * .25), (r, r * .9), (r * .55, r * 1.6), (.006, r * 2.3)], 'FOOD', tuple(np.array(hexc(col)) * (.8 + .4 * rr.random())), n=9, line=2)
def broom(b, p, top):
    beam(b, p, top, .03, .03, '#7a6040', line=2); d = unit(A(*p) - A(*top)); q = A(*p); rr = rng(4)
    for i in range(26): e = q + d * .0 + A(rr.normal() * .07, -.0, rr.normal() * .05); s0 = q - d * .34 + A(rr.normal() * .015, 0, rr.normal() * .015); e = q + A(rr.normal() * .08, .005, rr.normal() * .06); tube(b, [s0, (s0 + e) / 2 + A(rr.normal() * .02, 0, 0), e], .005, 'STRAW', line=1, n=4)
def wheel(b, c, r=.55, yaw=0, tilt=0, seed=1, n=10, col='#6a4e34'):
    q = Sub(b, c, yaw=yaw, pitch=tilt); a = np.linspace(0, 2 * math.pi, 41)
    def ring(r0, r1, w, mat, col, ln):
        P = []; T = []; U = []; pid = S.part(mat, ln, col, seed=seed)
        for x in a: P.append([(r0 * math.cos(x), r0 * math.sin(x), -w), (r1 * math.cos(x), r1 * math.sin(x), -w), (r1 * math.cos(x), r1 * math.sin(x), w), (r0 * math.cos(x), r0 * math.sin(x), w)])
        for i in range(40):
            for k in range(4): A0, A1, B0, B1 = P[i][k], P[i][(k + 1) % 4], P[i + 1][k], P[i + 1][(k + 1) % 4]; u0, u1 = a[i] * r1, a[i + 1] * r1; T += [(A0, A1, B1), (A0, B1, B0)]; U += [((u0, k * .06), (u0, k * .06 + .05), (u1, k * .06 + .05)), ((u0, k * .06), (u1, k * .06 + .05), (u1, k * .06))]
        q.add(pid, T, U, L=None)
    ring(r * .80, r * .955, .035, 'TIMBER', col, 3); ring(r * .955, r, .03, 'IRON', (1, 1, 1), 2)
    for k in range(n): t = k / n * 2 * math.pi + .2; beam(q, (r * .14 * math.cos(t), r * .14 * math.sin(t), 0), (r * .82 * math.cos(t), r * .82 * math.sin(t), 0), .036, .05, col, up=(0, 0, 1), line=2, bow=.003)
    h = Sub(q, (0, 0, 0), pitch=90); lathe(h, (0, -.13, 0), [(.05, 0), (.075, .02), (.10, .09), (.105, .16), (.08, .24), (.05, .26)], 'TIMBER', col, n=14); [lathe(h, (0, y, 0), [(.098, 0), (.108, .005), (.108, .03), (.098, .035)], 'IRON', n=14, line=2) for y in (-.06, .03)]
def pot(b, p, r=.14, h=.2, col='#7a4a34', seed=1): lathe(b, p, [(r * .6, 0), (r * .95, h * .25), (r, h * .5), (r * .74, h * .85), (r * .82, h), (r * .72, h), (r * .6, h * .8)], 'PAINT', col, n=18, seed=seed)
def bucket(b, p, r=.15, h=.26, seed=1, water=True):
    lathe(b, p, [(r * .8, 0), (r, h), (r * .93, h), (r * .8, .06)], 'PLANK', OAK2, n=16, p0=.07, seed=seed)
    for t in (.15, .8): lathe(b, (p[0], p[1] + h * t, p[2]), [(r * (.8 + .2 * t) * 1.02, 0), (r * (.8 + .2 * t) * 1.05, .003), (r * (.83 + .2 * t) * 1.05, .028), (r * (.83 + .2 * t) * 1.01, .03)], 'IRON', n=16, line=2)
    if water: c = p[1] + h * .82; b.add(S.part('WATER', 1), [[(p[0], c, p[2]), (p[0] + r * .92 * math.cos(x), c, p[2] + r * .92 * math.sin(x)), (p[0] + r * .92 * math.cos(x + .4), c, p[2] + r * .92 * math.sin(x + .4))] for x in np.arange(0, 6.28, .4)], None, L=None)
    tube(b, [(p[0] + r * math.cos(a), p[1] + h - .02 + r * .75 * math.sin(a) * .6, p[2] + r * .5 * math.sin(a)) for a in np.linspace(0, math.pi, 10)], .007, 'IRON', line=1, n=5)
def ladder(b, p0, p1, w=.36, n=9):
    p0, p1 = A(*p0), A(*p1); d = p1 - p0; s = unit(np.cross(d, A(0, 0, 1))) * w / 2
    for g in (-1, 1): beam(b, p0 + s * g, p1 + s * g * .86, .045, .06, '#7c6446', up=(0, 0, 1), line=2)
    for i in range(1, n): t = i / n; beam(b, p0 + d * t - s, p0 + d * t + s, .03, .03, '#7c6446', line=2)

# ---- beasts
def V(p): return np.asarray(p, float)
def hen(b, p, yaw=0, seed=1, col='#8a5c36', peck=False):
    """a yard hen: full breast, the back dipping to a cocked tail of separate feathers, small red-combed head on a ruffed neck"""
    q = Sub(b, p, yaw=yaw, sc=1.08); H = A(.185, .115, 0) if peck else A(.135, .385, 0); c = np.array(hexc(col)); hk = tuple(np.clip(c * 1.35 + .05, 0, 1))
    def f(P): e = smin(cap3(P * np.array([1, 1, 1.06]), (-.075, .205, 0), (.055, .195, 0), .082, .092), cap3(P, (.05, .185, 0), (.095, .225, 0), .078, .060), .05); return smin(e, cap3(P * np.array([1, 1, 1.35]), (-.10, .225, 0), (-.165, .30, 0), .058, .030), .05)
    uv = lambda v: np.stack([v[:, 0] + .4 * v[:, 2], v[:, 1] + .3 * v[:, 0]], 1); sdf(q, f, (-.26, .08, -.13), (.20, .36, .13), .012, 'FEATHER', col, 2, seed=seed, uv=uv)
    sdf(q, lambda P: smin(cap3(P, (.085, .235, 0), H - A(.012, .02, 0), .062, .032), ell(P, H, (.037, .032, .029)), .02), (-.02, .04, -.09), (.26, .45, .09), .010, 'FEATHER', hk, 2, seed=seed + 1, uv=uv)
    for s in (-1, 1): sdf(q, lambda P: ell(P - A(0, -.12, 0) * 0, (-.035, .215, s * .088), (.112, .060, .020)), (-.16, .13, s * .088 - .035), (.09, .30, s * .088 + .035), .011, 'FEATHER', tuple(c * .80), 1, seed=seed + 3, uv=uv)
    for i, (a, L, z) in enumerate(((2.05, .19, 0), (2.25, .20, .018), (2.25, .20, -.018), (2.5, .185, .03), (2.5, .185, -.03), (2.75, .16, .036))): d = A(math.cos(a), math.sin(a), z * 2); s0 = A(-.135, .255, z); m = s0 + d * L * .6 + A(-.012, 0, 0); e = s0 + d * L + A(-.045, -.02, 0); n = unit(np.cross(d, A(0, 0, 1))) * .017; q.add(S.part('FEATHER', 1, tuple(c * (.62 + .08 * i)), seed=seed + i), [[s0 - n, s0 + n, m + n], [s0 - n, m + n, m - n], [m - n, m + n, e]], [[(0, 0), (.03, 0), (.03, .1)], [(0, 0), (.03, .1), (0, .1)], [(0, .1), (.03, .1), (.015, .2)]], L=None)
    f0 = unit(A(.55, -1, 0)) if peck else unit(A(1, -.16, 0)); u = unit(np.cross(A(0, 0, 1), f0)); bk = H + f0 * .026; q.add(S.part('PAINT', 1, '#d0a04c'), [[bk + u * .010 + A(0, 0, .010), bk + u * .010 - A(0, 0, .010), bk + f0 * .044], [bk - u * .010, bk + u * .010 + A(0, 0, .010), bk + f0 * .044], [bk - u * .010, bk + u * .010 - A(0, 0, .010), bk + f0 * .044]], None, L=None)
    cm = S.part('PAINT', 1, '#b03426'); [tube(q, [H - f0 * (.022 - .017 * k) + u * .026, H - f0 * (.026 - .017 * k) + u * (.052 + .006 * (k == 1))], [.0105, .006], pid=cm, n=6) for k in range(4)]; tube(q, [H + f0 * .022 - u * .020, H + f0 * .020 - u * .050], [.010, .008], pid=cm, n=6)
    for s in (-1, 1):
        x = s * .034; k = .022 * s; tube(q, [(k, .125, x), (.014 + k, .062, x), (k, .010, x)], [.015, .0085, .0075], 'PAINT', '#c49444', 1, 6); [tube(q, [(k, .008, x), (k + .05 * math.cos(a), .004, x + .05 * math.sin(a))], [.007, .004], 'PAINT', '#c49444', 1, 4) for a in (-.6, 0, .6, 3.14)]; lathe(q, H + f0 * .008 + u * .006 + A(0, 0, s * .028), [(.001, -.006), (.0065, 0), (.001, .006)], 'DARK', '#0a0806', n=6, line=0)
def cat(b, p, yaw=0, seed=1, col='#3a3634', pose='sit'):
    q = Sub(b, p, yaw=yaw)
    if pose == 'sit':
        H = A(.10, .345, 0)
        def f(P): e = smin(cap3(P, (-.055, .09, 0), (.045, .22, 0), .098, .068), cap3(P, (.045, .22, 0), H - A(.02, .03, 0), .058, .042), .05); e = smin(e, ell(P, H, (.060, .050, .052)), .02); e = smin(e, ell(P, H + A(.046, -.012, 0), (.026, .022, .026)), .015); [e := smin(e, cap3(P, (.045, .19, s * .034), (.088, .012, s * .036), .026, .018), .02) for s in (-1, 1)]; [e := smin(e, ell(P, (-.035, .065, s * .075), (.085, .062, .034)), .02) for s in (-1, 1)]; [e := smin(e, cap3(P, H + A(-.006, .035, s * .026), H + A(-.010, .082, s * .034), .019, .003), .008) for s in (-1, 1)]; return e
        sdf(q, f, (-.2, -.01, -.14), (.2, .46, .14), .012, 'FUR', col, seed=seed); tube(q, [(-.13, .03, .02), (-.17, .025, .08), (-.10, .022, .145), (0, .02, .15), (.06, .02, .12)], [.024, .022, .020, .018, .008], 'FUR', col, 2, 7)
        e = [H + A(.050, .010, s * .024) for s in (-1, 1)]
    else:   # curled asleep
        def f(P): e = cap3(P, (-.10, .075, .0), (.06, .085, .05), .085, .078); e = smin(e, ell(P, (.115, .07, -.03), (.058, .046, .050)), .03); e = smin(e, cap3(P, (-.16, .035, -.02), (.05, .028, -.12), .034, .024), .02); [e := smin(e, cap3(P, (.12, .10, -.03 + s * .026), (.12, .145, -.03 + s * .034), .018, .003), .008) for s in (-1, 1)]; return e
        sdf(q, f, (-.26, -.01, -.2), (.22, .2, .18), .012, 'FUR', col, seed=seed)
def crow(b, p, yaw=0, seed=1):
    q = Sub(b, p, yaw=yaw); H = A(.085, .20, 0)
    def f(P): e = smin(cap3(P, (-.05, .105, 0), (.045, .13, 0), .048, .055), cap3(P, (.045, .14, 0), H, .043, .032), .03); e = smin(e, cap3(P * np.array([1, 1, 1.3]), (-.08, .10, 0), (-.20, .055, 0), .036, .018), .03); return e
    sdf(q, f, (-.26, .02, -.1), (.16, .27, .1), .010, 'FEATHER', '#20222c', seed=seed); q.add(S.part('PAINT', 2, '#26262c'), [[H + A(.022, .012, .010), H + A(.022, .012, -.010), H + A(.088, -.010, 0)], [H + A(.022, -.012, 0), H + A(.022, .012, .010), H + A(.088, -.010, 0)], [H + A(.022, -.012, 0), H + A(.022, .012, -.010), H + A(.088, -.010, 0)]], None, L=None); [tube(q, [(.0, .06, s * .02), (.01, .0, s * .022)], .005, 'PAINT', '#26262c', 1, 4) for s in (-1, 1)]
def mule(b, p, yaw=0, seed=1, col='#5e4c3c'):
    """standing in the shafts asleep on its feet: head low, ears slack, one hind hoof tipped; pack collar, straps and a feed bag slung"""
    q = Sub(b, p, yaw=yaw); H = A(.98, 1.02, .02); M_ = A(1.20, .70, .03); W_ = A(.52, 1.16, 0)
    def f(P):
        e = cap3(P, (-.52, .93, 0), (.36, .90, 0), .255, .25); e = smin(e, ell(P, (-.05, .80, 0), (.50, .27, .27)), .12); e = smin(e, ell(P, (-.58, .96, 0), (.24, .27, .24)), .1); e = smin(e, ell(P, (.42, .92, 0), (.22, .30, .22)), .1); e = smin(e, cap3(P, (.44, 1.04, 0), (.88, 1.10, .01), .20, .125), .09); e = smin(e, cap3(P, H + A(-.06, .03, 0), M_, .118, .066), .05); e = smin(e, ell(P, M_ + A(-.01, -.01, 0), (.078, .072, .066)), .03); e = smin(e, ell(P, H + A(.0, -.02, 0), (.12, .11, .085)), .04)
        for (x, z, k) in ((.42, .13, 0), (.36, -.13, 0), (-.60, .14, 1), (-.56, -.14, 1)):
            if k: kn = A(x + .02, .62, z); hk = A(x - .10, .42, z); ft = A(x - .03, .06, z); e = smin(e, cap3(P, (x + .02, .82, z), kn, .15, .10), .06); e = smin(e, cap3(P, kn, hk, .088, .048), .03); e = smin(e, cap3(P, hk, ft, .042, .034), .02)
            else: kn = A(x + .02, .44, z); ft = A(x + .01, .06, z); e = smin(e, cap3(P, (x, .80, z), kn, .105, .052), .06); e = smin(e, cap3(P, kn, ft, .046, .032), .02)
            e = smin(e, cap3(P, ft + A(0, .03, 0), ft + A(.025, -.02, 0), .038, .050), .02)
        for s in (-1, 1): e = smin(e, cap3(P * np.array([1, 1, 1.0]), H + A(-.09, .10, s * .055), H + A(-.27, .20, s * .16), .040, .012), .015); e = smin(e, cap3(P, H + A(-.18, .155, s * .11), H + A(-.24, .185, s * .14), .046, .024), .02)
        return e
    sdf(q, f, (-.95, -.01, -.42), (1.38, 1.42, .42), .026, 'FUR', col, seed=seed)
    for (x, z) in ((.435, .13), (.375, -.13), (-.625, .14), (-.585, -.14)): lathe(q, (x + .015, 0, z), [(.062, 0), (.052, .055), (.040, .075)], 'PAINT', '#2a2420', n=12)
    r = rng(3)
    for i in range(46): t = i / 46; c = A(.52 + .40 * t, 1.22 + .02 * t, .0); tube(q, [c, c + A(.0, .07, (r.random() - .5) * .05), c + A(.02, .05, .10 + .04 * r.random())], [.008, .006, .003], 'PAINT', '#241d18', 1, 4)
    tube(q, [(-.80, 1.02, 0), (-.90, .92, .02), (-.93, .70, .03), (-.90, .46, .02)], [.030, .032, .040, .012], 'FUR', '#2a211a', 2, 7)
    for a, e, w in (((.40, 1.16, -.24), (.33, .62, -.24), .03),): pass
    th = np.linspace(0, 6.283, 26); tube(q, [(.50 + .04 * math.sin(t), .92 + .33 * math.sin(t), .275 * math.cos(t)) for t in th], .052, 'SACK', '#6a4a30', 3, 8, caps=False); [tube(q, [(.18 + dx, .92 + .285 * math.sin(t), .288 * math.cos(t)) for t in th], .016, 'PAINT', '#3a271a', 2, 6, caps=False) for dx in (0, .06)]
    tube(q, [(1.105 + .02 * math.cos(t), .845 + .078 * math.sin(t), .02 + .085 * math.cos(t)) for t in th], .010, 'PAINT', '#3a271a', 2, 5, caps=False)
    for s in (-1, 1): tube(q, [H + A(.10, -.17, s * .075), H + A(-.02, .04, s * .10), H + A(-.09, .12, s * .05)], .009, 'PAINT', '#3a271a', 1, 5); lathe(q, H + A(.055, .0, s * .083), [(.001, -.010), (.013, 0), (.001, .010)], 'DARK', '#0c0906', n=7, line=0)
