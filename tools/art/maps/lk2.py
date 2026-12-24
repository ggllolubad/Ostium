"""lk2: more bold signs, for the eleven maps after the first four. Stage units, foot at (x, y), size s."""
from lk import *
class LP:
    """the old chart's small signs drawn with a heavier pen"""
    def __init__(s, l, k=1.7): s.l, s.k, s.r = l, k, l.P.r
    def line(s, p, w=1, k=.8, *a, **q): s.l.P.line(p, w * s.k, min(1, k * 1.1), *a, **q)
    def __getattr__(s, n): return getattr(s.l.P, n)
def dead(l, x, y, s, k=1.): G.dead(LP(l, 1.4 + s / 90), x, y, s, k)
def fir(l, x, y, s, k=.95): G.fir(LP(l, 1.8), x, y, s, k)
def tuft(l, x, y, h=26, n=6, k=1., head=True):
    for i in range(n):
        b = A(x + (i - n / 2) * h * .2, y + 2 * np.sin(i * 2.1)); q = h * (1 + .3 * np.sin(i * 2.3 + x)); d = (i - n / 2) * h * .06; l.cv([b, b + (d * .3, -q * .6), b + (d, -q)], 1.7, k)
        if head and i % 2 == 0: l.ln([b + (d, -q), b + (d * 1.1, -q - h * .3)], 4.2, k, .1, .4)
def ripple(l, x, y, w, k=.8, n=3, ww=1.6):
    for i in range(n): u = w * (1 - .22 * i) * (1 if i % 2 == 0 else .8); o = (l.r.uniform(-.1, .1)) * w; l.cv([(x - u / 2 + o, y + i * 9), (x - u * .2 + o, y + 2.5 + i * 9), (x + u * .15 + o, y - 2 + i * 9), (x + u / 2 + o, y + 1 + i * 9)], ww, k)
def pond(l, x, y, w, k=.8):
    t = np.linspace(0, 6.283, 22)[:-1]; p = np.c_[x + w * .5 * np.cos(t) * (1 + .10 * np.sin(t * 3 + x)), y + w * .17 * np.sin(t) * (1 + .1 * np.cos(t * 2 + x))]; l.form(spline(p, 4, True), 2.2, .5, k=k); [l.cv([(x - w * .28 + i * 9, y - 3 + i * 5), (x + w * .02 + i * 6, y - 1 + i * 5), (x + w * .22, y - 4 + i * 5)], 1.4, k * .9) for i in range(2)]
def pile_house(l, x, y, q, long_=1., door=True, piles=6):
    """a fen house on piles; y the water"""
    w = q * long_; hh = q * .40; fl = y - q * .42
    for u in np.linspace(-.92, .92, piles): j = l.r.uniform(-.04, .04) * q; l.ln([(x + u * w * .5, fl), (x + u * w * .54 + j, y + q * .07)], q * .038 + .8)
    for u in (-.5, .2): l.ln([(x + u * w * .5, y - q * .04), (x + (u + .34) * w * .5, fl)], 1.6)
    l.form([(x - w * .54, fl), (x - w * .52, fl - hh), (x + w * .52, fl - hh), (x + w * .54, fl)], 2.2, .5); l.hat([(x + w * .20, fl), (x + w * .20, fl - hh), (x + w * .52, fl - hh), (x + w * .54, fl)], 84, 3.4, 1.1)
    rf = spline([(x - w * .66, fl - hh * .84), (x - w * .5, fl - hh * 1.5), (x - w * .38, fl - hh * 2.2), (x, fl - hh * 2.36), (x + w * .38, fl - hh * 2.2), (x + w * .5, fl - hh * 1.5), (x + w * .68, fl - hh * .84), (x, fl - hh * .98)], 5, True); l.form(rf, 2.5, .5); l.hat(rf, 76, 4.2, 1.4); l.cv([(x - w * .38, fl - hh * 2.2), (x, fl - hh * 2.36), (x + w * .38, fl - hh * 2.2)], 3.6)
    if door: l.blk([(x - q * .07, fl), (x - q * .07, fl - hh * .72), (x + q * .09, fl - hh * .72), (x + q * .09, fl)])
    for u in np.arange(-.36, .4, .24):
        if abs(u) > .12 and long_ > 1.1: l.blk([(x + u * w - q * .04, fl - hh * .32), (x + u * w - q * .04, fl - hh * .66), (x + u * w + q * .04, fl - hh * .66), (x + u * w + q * .04, fl - hh * .32)])
def punt(l, x, y, s, fx=1):
    f = lambda p: tr(p, x, y, s, 0, fx); l.form(f(spline([(-.6, -.16), (-.42, .0), (.42, .02), (.66, -.18), (.4, -.07), (-.36, -.07)], 5, True)), 2.4, .6); man(l, x - s * .06 * fx, y - 1, s * .4, False); l.ln(f([(.06, -.62), (.22, .22)]), 2.2)
def eel(l, x, y, w, s, k=1., a=15, fx=1):
    t = np.linspace(0, 1, 60); c = np.c_[x + w * t * fx, y - a * np.sin(t * 10.5)]; d = np.gradient(c, axis=0); d /= np.hypot(*d.T)[:, None]; n = np.c_[-d[:, 1], d[:, 0]] * fx; v = s * np.sin(np.clip(t * .94 + .06, 0, 1) * np.pi) ** .5 * (1 - .35 * t); o = np.vstack([c + n * v[:, None], (c - n * v[:, None])[::-1]]); l.form(o, 2.6, .6, k=k); l.hat(np.vstack([c + n * v[:, None], c[::-1]]), 70, 4.4, 1.2, k); [l.ln([c[i] - n[i] * v[i], c[i] - n[i] * (v[i] + s * .5) + d[i] * 4], 1.5, k) for i in range(8, 56, 2)]; h = c[1] - n[1] * s * .2; l.ln([h, h + d[1] * 4], 3.4, k, .1, .1)
def dome(l, x, y, w, h, tone=.5, steam=True, arches=5):
    b = y - h * .46; l.form([(x - w, y), (x - w, b), (x + w, b), (x + w, y)], 4.5, tone); l.form(G.arc(x, b, w * .60, h * .46, 180, 360, 26), 4.5, tone); l.ln([(x, b - h * .46), (x, b - h * .56)], 5)
    for i in range(arches): q = x - w * .78 + i * w * 1.56 / (arches - 1); r_ = w * .60 / arches; l.blk(np.vstack([[(q - r_, y)], G.arc(q, y - h * .20, r_, h * .11, 180, 360, 9), [(q + r_, y)]]))
    if steam: [l.cv([(x + i * w * .28, b - h * .54), (x + i * w * .32 - 10, b - h * .64), (x + i * w * .36 + 8, b - h * .76)], 7) for i in (-1, 1)]
def aqueduct(l, x0, x1, y, h, n):
    l.form([(x0, y), (x0, y - h), (x1, y - h), (x1, y)], 4.2, .5); st = (x1 - x0) / n
    for i in range(n): q = x0 + st * (i + .5); r_ = st * .34; p = np.vstack([[(q - r_, y + 1)], G.arc(q, y - h * .58, r_, h * .22, 180, 360, 11), [(q + r_, y + 1)]]); l.wipe(p); l.ln(p, 3.2)
    l.ln([(x0 - 4, y - h), (x1 + 4, y - h)], 6)
def dolphin(l, x, y, s, fx=1):
    f = lambda p: tr(p, x, y, s, 0, fx); b = f(spline([(-.62, .06), (-.50, -.06), (-.30, -.24), (0, -.30), (.24, -.20), (.42, .02), (.52, .20), (.60, .12), (.76, .14), (.60, .26), (.66, .42), (.50, .32), (.40, .20), (.22, .04), (0, -.02), (-.24, .02), (-.42, .08)], 5, True)); l.form(b, 3.6, .8); l.blk(f([(-.08, -.28), (.04, -.46), (.12, -.26)]))
def cauldron(l, x, y, s, tone=.5):
    f = lambda p: tr(p, x, y, s); [l.ln(f([(u, -.12), (u * 1.25, .06)]), 6) for u in (-.3, .3)]
    l.form(f(spline([(-.50, -.66), (-.56, -.40), (-.44, -.16), (-.2, -.03), (.2, -.03), (.44, -.16), (.56, -.40), (.50, -.66)], 6)), 5, tone); l.form(f(G.arc(0, -.67, .56, .10, 0, 360, 30)), 4.5, 0, black=.95); [l.form(f(G.arc(u, -.44, .07, .11, 0, 360, 14)), 4, 0) for u in (-.58, .58)]
    [l.cv(f([(u, -.80), (u - .08, -.96), (u + .06, -1.10), (u, -1.24)]), 7) for u in (-.24, .06, .32)]
def headframe(l, x, y, s, fx=1):
    f = lambda p: tr(p, x, y, s, 0, fx); [l.ln(f([(a * .52, .02), (a * .07, -.90)]), 3.2) for a in (-1, 1)]; l.ln(f([(-.32, -.36), (.32, -.36)]), 2.4); l.ln(f([(-.2, -.62), (.2, -.62)]), 2.2); l.ln(f([(-.32, -.36), (.16, -.7)]), 1.8); l.ln(f([(.32, -.36), (-.16, -.7)]), 1.8); l.ln(f([(.12, -.88), (1.2, -.02)]), 2.6); c = f([(0, -.90)])[0]; l.ln(G.arc(*c, s * .2, s * .2, 0, 360, 24), 2.8, 1, .3, .1, True); [l.ln([c, c + s * .19 * A(np.cos(a), np.sin(a))], 1.5) for a in np.arange(0, 6.2, 1.05)]
    h = f([(1.2, 0), (1.2, -.34), (1.52, -.5), (1.84, -.34), (1.84, 0)]); l.form(h, 2.4, 0); l.hat(h, 78 * fx, 4, 1.1)
def cone(l, x, y, w, h, tone=.8, smoke=True):
    p = [(x - w, y), (x - w * .60, y - h * .34), (x - w * .22, y - h), (x - w * .1, y - h * .90), (x + w * .05, y - h * .96), (x + w * .2, y - h * .86), (x + w * .26, y - h * .98), (x + w * .62, y - h * .30), (x + w, y)]; l.form(p, 2.8, tone); l.hat([(x + w * .12, y), (x + w * .1, y - h * .9), (x + w * .26, y - h * .98), (x + w * .62, y - h * .3), (x + w, y)], 66, 5, 1.6, cut=.3)
    if smoke: plume(l, x + w * .03, y - h * .93, h * .72, w * .6, w * .3, w * .62, tone, int(x), 3)
def gallery(l, a, b, y, h=17, dy=0, k=1.):
    l.ln([(a, y), (b, y + dy)], 2.4, k); l.ln([(a, y + h), (b, y + dy + h)], 2.4, k)
    for q in np.arange(a + 12, b - 6, 24): e = dy * (q - a) / (b - a); l.ln([(q, y + e + h - 1), (q + 1, y + e + 1)], 2.2, k)
def tub(l, x, y, s, fx=1):
    f = lambda p: tr(p, x, y, s, 0, fx); l.form(f([(-.5, -.5), (.5, -.5), (.36, -.14), (-.36, -.14)]), 2.4, .4); l.blk(f(spline([(-.44, -.5), (-.2, -.72), (.1, -.66), (.42, -.5)], 4))); [l.form(f(G.arc(u, -.08, .11, .11, 0, 360, 12)), 2, 0) for u in (-.24, .24)]
def chimney(l, x, y, w, h, sd=1, lean=26, smoke=True):
    p = [(x - w / 2, y), (x - w * .34, y - h), (x + w * .34, y - h), (x + w / 2, y)]
    if smoke: plume(l, x, y - h, h * .34 + 12, lean, w * .4, w * 1.1, .6, sd, 2)
    l.form(p, 2.6, .5); l.hat([(x + w * .06, y), (x + w * .04, y - h), (x + w * .34, y - h), (x + w / 2, y)], 84, 3, 1.3); l.ln([(x - w * .46, y - h + 6), (x + w * .46, y - h + 6)], 2.6); l.ln([(x - w * .44, y - h * .5), (x + w * .44, y - h * .5)], 1.6)
def works(l, x0, x1, y, h, n):
    """the long shed: saw-toothed roof, a row of furnace mouths"""
    st = (x1 - x0) / n; l.form([(x0, y), (x0, y - h * .6), (x1, y - h * .6), (x1, y)], 2.6, .5)
    for i in range(n): a = x0 + st * i; r = [(a, y - h * .6), (a + st * .22, y - h), (a + st, y - h * .6)]; l.form(r, 2.5, .5); l.hat(r, 70, 4, 1.3); q = a + st * .5; l.blk(np.vstack([[(q - st * .22, y)], G.arc(q, y - h * .24, st * .22, h * .16, 180, 360, 9), [(q + st * .22, y)]]))
def rod(l, x, y, h, k=1.): l.ln([(x, y), (x, y - h)], 2.8, k, .2, .2); l.ln(G.arc(x, y - h - 5, 4.6, 4.6, 0, 360, 14), 2.3, k, .1, .1, True); l.ln([(x - 8, y), (x + 9, y)], 3, k); [l.ln([(x, y - h * .72), (x + a * h * .26, y)], 1.3, k) for a in (-1, 1)]
def anvil(l, x, y, s):
    f = lambda p: tr(p, x, y, s); l.form(f([(-.34, 0), (-.34, -.34), (.34, -.34), (.36, 0)]), 3, .4); [l.ln(f([(-.34, -u), (.35, -u)]), 1.8) for u in (.1, .22)]
    b = f(spline([(-.30, -.36), (-.26, -.42), (-.12, -.52), (-.12, -.62), (-.40, -.70), (-.78, -.86), (-.40, -.88), (.46, -.88), (.46, -.70), (.14, -.62), (.14, -.52), (.28, -.42), (.32, -.36)], 3)); l.form(b, 3.4, .5, black=.85); l.ln(f([(-.42, -.84), (.44, -.84)]), 1.4, 0)
def lighthouse(l, x, y, h):
    w = h * .15; l.form([(x - w, y), (x - w * .62, y - h * .76), (x + w * .62, y - h * .76), (x + w, y + 1)], 2.8, 0); l.blk([(x + w * .16, y), (x + w * .1, y - h * .75), (x + w * .62, y - h * .75), (x + w, y)]); l.ln([(x - w * .95, y - h * .77), (x + w * .95, y - h * .77)], 4); l.form([(x - w * .6, y - h * .78), (x - w * .6, y - h * .92), (x, y - h * 1.04), (x + w * .6, y - h * .92), (x + w * .6, y - h * .78)], 2.6, 0)
    return (x - w * .5, y - h * .91, x + w * .5, y - h * .79)
def cliff(l, x0, x1, y, h, sd=1):
    r = rng(sd); e = outline([(x1, y - h), (x1 + h * .16, y - h * .66), (x1 - h * .04, y - h * .44), (x1 + h * .20, y)], 3, 9, sd, False); t = outline([(x0, y - h), (x1, y - h)], 3, 14, sd + 1, False); p = np.vstack([t, e, [(x0, y)]]); l.wipe(p); l.ln(t, 3); l.ln(e, 3.2)
    for i in range(5): q = x1 - h * (.10 + .24 * i); l.hat([(q, y - h + 4), (q + h * .12, y - h + 4), (q + h * .16, y - 4), (q - h * .02, y - 4)], 80, 4.4, 1.7, .95 - .13 * i, cut=.2 + .13 * i)
def wreck(l, x, y, s, a=16, fx=1):
    f = lambda p: tr(p, x, y, s, a * fx, fx); [l.ln(f([(u, -.22), (u + .03, -b)]), 3.2) for u, b in ((-.2, .86), (.18, .60))]; l.ln(f([(-.42, -.70), (.06, -.66)]), 2.6); l.cv(f([(-.40, -.69), (-.34, -.46), (-.22, -.52), (-.06, -.40), (.04, -.66)]), 2.2); l.form(f([(-.54, -.28), (-.42, .02), (.40, .02), (.60, -.38), (.22, -.24), (-.3, -.24)]), 3.2, 0, black=.92); [l.ln(f([(-.2 + e, -.24), (-.18, -.8)]), 1.3) for e in (-.24, .2)]
def ribs(l, x, y, s):
    """what is left of a hull on the sand: the keel, the stem, bent ribs on both sides, two planks still holding"""
    f = lambda p: tr(p, x, y, s); l.cv(f([(-.86, -.02), (-.4, .08), (.4, .06), (.72, -.10), (.88, -.52), (.98, -.66)]), 6)
    for i in range(7): u = -.66 + i * .205; h = .56 - .22 * abs(u + .05); l.cv(f([(u + .10, .02), (u + .20, -h * .5), (u + .12, -h * .92)]), 2.6, .8); l.cv(f([(u, .06), (u - .15, -h * .30), (u - .12, -h * .78), (u + .03, -h * 1.12)]), 4.6)
    for v, a, b in ((-.16, -.80, .16), (-.30, -.46, .44)): l.cv(f([(a, v), ((a + b) / 2, v + .05), (b, v - .02)]), 3)
def ship(l, x, y, s, a=0, fx=1):
    f = lambda p: tr(p, x, y, s, a, fx)
    for m, h in ((-.30, .92), (.04, 1.12), (.34, .84)): l.ln(f([(m, -.2), (m, -h)]), 1.6 + s * .016); [l.ln(f([(m - w, -h * k), (m + w, -h * k)]), 1.2 + s * .013) for k, w in ((.86, .12), (.64, .17))]; [l.ln(f([(m, -h * .96), (m + e, -.24)]), 1.3) for e in (-.16, .16, .24)]
    l.ln(f([(.60, -.30), (.94, -.52)]), 3); l.blk(f([(-.62, -.34), (-.52, -.02), (-.30, .02), (.42, .02), (.60, -.22), (.72, -.36), (.44, -.24), (-.36, -.22)]))
def floe(l, x, y, r_, k=.9): p = outline([(x + r_ * np.cos(a), y + r_ * .42 * np.sin(a)) for a in np.arange(0, 6.2, .9)], 3, 9, int(x)); l.ln(p, 2.2, k, .3, .2, True); m = p[:, 1] > y; l.ln(p[m][::1] + (2, 5), 1.4, k * .8) if m.sum() > 3 else 0
def whale(l, x, y, s, fx=1):
    f = lambda p: tr(p, x, y, s, 0, fx); l.blk(f(spline([(-.95, .02), (-.90, -.16), (-.66, -.27), (-.30, -.30), (.10, -.22), (.42, -.09), (.62, -.04), (.80, -.17), (.98, -.24), (.90, -.05), (.98, .13), (.78, .08), (.58, .05), (.30, .12), (-.10, .20), (-.5, .20), (-.82, .14)], 5, True)), .9); l.blk(f([(-.36, .14), (-.20, .40), (-.08, .36), (-.14, .16)]), .9); [l.ln(f([(-.88 + i * .02, .04 + i * .03), (-.54, .06 + i * .04)]), 1.6, 0) for i in range(3)]
def barrow(l, x, y, w, stones=False):
    c = np.c_[x + w * np.linspace(-1, 1, 26), y - w * .62 * np.cos(np.linspace(-1.5, 1.5, 26)) ** .75]; l.form(c, 3, .4); [l.ln([c[i], c[i] + (-3, w * .10 + w * .15 * abs(np.sin(i)))], 1.5) for i in range(14, 25)]; d = w * .15; q = [(x - d, y), (x - d, y - d * 1.9), (x + d, y - d * 1.9), (x + d, y)]; l.wipe(q); l.doors = getattr(l, 'doors', []) + [q]
    l.form([(x - d * 1.7, y - d * 1.9), (x - d * 1.6, y - d * 2.6), (x + d * 1.6, y - d * 2.6), (x + d * 1.7, y - d * 1.9)], 2.2, .3); [l.form([(x + s_ * d * 1.15, y), (x + s_ * d * 1.1, y - d * 1.9), (x + s_ * d * 1.65, y - d * 1.9), (x + s_ * d * 1.7, y)], 2, .3) for s_ in (-1, 1)]
    if stones: [stone(l, x + u * w, y + 6, w * .3) for u in (-1.0, -.62, .62, 1.0)]
def observatory(l, x, y, s, slit=1):
    tower(l, x, y, s * .56, s * .82, 1, .5, cross=False); b = y - s * .82; l.form(G.arc(x, b, s * .40, s * .40, 180, 360, 22), 2.8, .5); l.blk([(x + s * .05 * slit, b), (x + s * .19 * slit, b - s * .37), (x + s * .30 * slit, b - s * .28), (x + s * .17 * slit, b)]); l.ln([(x + s * .12 * slit, b - s * .22), (x + s * .66 * slit, b - s * .62)], 5); l.ln([(x - s * .43, b), (x + s * .43, b)], 3.2)
def star(l, x, y, q, k=1.): [l.ln([(x - q * np.cos(a), y - q * np.sin(a)), (x + q * np.cos(a), y + q * np.sin(a))], 1.7, k, .05, .95) for a in (0, 1.571, .785, 2.356)[: 4 if q > 6 else 2]]
def const(l, P, k=.9, q=(4, 8)):
    P = np.array(P, float); l.ln(P, 1.4, k * .8, .2, .2); [star(l, x, y, l.r.uniform(*q), k) for x, y in P]
def dial(l, x, y, r_, tone=.5):
    """the great clock, stopped: rings, hours, two hands"""
    p = G.arc(x, y, r_, r_, 0, 360, 60); l.form(p, 3.2, tone); [l.ln(G.arc(x, y, r_ * k, r_ * k, 0, 360, 50), w, 1, .2, .1, True) for k, w in ((.90, 1.5), (.66, 1.8))]
    for i in range(60): a = i * .10472; l.ln([(x + r_ * .90 * np.cos(a), y + r_ * .90 * np.sin(a)), (x + r_ * .98 * np.cos(a), y + r_ * .98 * np.sin(a))], 1.2)
    for i in range(12):
        a = i * .5236 - 1.571; u, v = A(np.cos(a), np.sin(a)), A(-np.sin(a), np.cos(a))
        for j in range((1, 2, 3, 2, 1, 2, 3, 3, 2, 1, 2, 2)[i - 1]): o = v * (j - ((1, 2, 3, 2, 1, 2, 3, 3, 2, 1, 2, 2)[i - 1] - 1) / 2) * r_ * .055; l.ln([A(x, y) + u * r_ * .70 + o, A(x, y) + u * r_ * .85 + o], 2.4, 1, .1, .1)
    for a, L_, w in ((-2.05, .50, 5), (-.62, .80, 3.4)): u = A(np.cos(a), np.sin(a)); l.ln([A(x, y) - u * r_ * .16, A(x, y) + u * r_ * L_], w, 1, .1, .8)
def orbit(l, x, y, rx, ry, a0, a1, k=.7, w=1.6): t = np.radians(np.linspace(a0, a1, 90)); l.ln(np.c_[x + rx * np.cos(t), y + ry * np.sin(t)], w, k, .3)
def toad(l, x, y, q):
    """a mushroom, taller than a man"""
    l.form(spline([(x - q * .10, y), (x - q * .06, y - q * .5), (x - q * .10, y - q * .75), (x + q * .10, y - q * .75), (x + q * .08, y - q * .5), (x + q * .14, y)], 4), 2.2, .3); l.cv([(x - q * .15, y - q * .5), (x, y - q * .44), (x + q * .15, y - q * .5)], 2); c = spline([(x - q * .46, y - q * .62), (x - q * .40, y - q * .92), (x, y - q * 1.14), (x + q * .40, y - q * .94), (x + q * .46, y - q * .62), (x, y - q * .70)], 6, True); l.form(c, 2.8, .5); l.hat([(x + q * .12, y - q * .66), (x + q * .12, y - q * 1.1), (x + q * .40, y - q * .94), (x + q * .46, y - q * .62)], 80, 4, 1.2, cut=.3); [l.blk(spline(np.array(G.arc(x + u * q, y - v * q, q * .05, q * .034, 0, 330, 7)), 2, True)) for u, v in ((-.2, .8), (-.05, .97), (-.02, .78))]
def hedge(l, x0, x1, y, h, sd=1):
    t = outline([(x0, y), (x0 + 1, y - h * .9), (x0 + h * .2, y - h), (x1 - h * .2, y - h), (x1, y - h * .9), (x1, y)], h * .06, 7, sd, False, .9); l.form(t, 2.6, .5); r = rng(sd)
    for _ in range(int((x1 - x0) * h / 260)): u, v = r.uniform(x0 + 6, x1 - 6), y - r.uniform(.12, .86) * h; l.cv([(u - 5, v), (u - 2, v - 4), (u + 2, v - 3), (u + 5, v + 1)], 1.4, .9)
def gate(l, x, y, w, h):
    a = G.arc(x, y - h * .62, w * .62, h * .40, 180, 360, 24); b = G.arc(x, y - h * .62, w * .44, h * .29, 360, 180, 24); l.wipe(np.vstack([[(x - w * .62, y)], a, [(x + w * .62, y)]])); [l.ln([(x + u * w, y), (x + u * w, y - h * (.90 - abs(u) * .42))], 1.9) for u in (-.3, -.15, 0, .15, .3)]; l.ln([(x - w * .44, y - h * .5), (x + w * .44, y - h * .5)], 1.7); l.form(np.vstack([[(x - w * .62, y)], a, [(x + w * .62, y), (x + w * .44, y)], b, [(x - w * .44, y)]]), 2.8, .4, wipe=False); [l.ln([(x + w * .44 * np.cos(q), y - h * .62 + h * .29 * np.sin(q)), (x + w * .62 * np.cos(q), y - h * .62 + h * .40 * np.sin(q))], 1.8) for q in np.arange(3.3, 6.2, .32)]
def bloom(l, x, y, q, k=1.):
    l.cv([(x, y), (x + q * .06, y - q * .4), (x, y - q * .7)], 2.2, k); [l.form(tr(spline([(0, 0), (.11, .16), (0, .38), (-.11, .16)], 4, True), x, y - q * .78, q, a), 1.8, .4, k=k) for a in range(0, 360, 60)]; l.form(tr(spline([(0, 0), (.16, -.08), (.34, -.03), (.16, .05)], 4, True), x + 1, y - q * .3, q), 1.7, .3, k=k); l.blk(tr(spline(np.array(G.arc(0, 0, .09, .08, 0, 320, 7)), 2, True), x, y - q * .78, q), k)
def orchard(l, x, y, q, k=1.):
    p = LP(l, 1.8); G.tree(p, x, y, q, k); [l.blk(G.arc(x + u * q, y - v * q, q * .035, q * .035, 0, 330, 7), k) for u, v in ((-.1, .44), (.08, .52), (.02, .36))]
def isle(l, x, y, w, sd=1, k=1.):
    t = outline([(x - w, y), (x - w * .3, y - 5), (x + w * .5, y + 3), (x + w, y)], 2, 9, sd, False); b = outline([(x + w * .8, y + w * .20), (x + w * .35, y + w * .34), (x + w * .1, y + w * .72), (x - w * .2, y + w * .42), (x - w * .7, y + w * .24)], 3, 9, sd + 1, False, .8); p = np.vstack([t, b]); l.form(p, 3, .5, k=k); l.hat(p, 74, 5, 1.8, k, .25, cut=.3)
def arcade(l, x, y, n, w=26, h=60, broken=True):
    for i in range(n): l.form(np.vstack([G.arc(x + i * w + w / 2, y - h, w * .69, w * .77, 180, 360, 16), G.arc(x + i * w + w / 2, y - h, w * .31, w * .38, 360, 180, 12)]), 2.4, .2)
    for i in range(n + 1 + (1 if broken else 0)): hh = h * (.55 if i > n else 1); l.form([(x + i * w - w * .19, y), (x + i * w - w * .19, y - hh), (x + i * w + w * .19, y - hh), (x + i * w + w * .19, y)], 2.6, .2)
def stair(l, x, y, n, dx=11, dy=-4): [l.ln([(x + i * dx, y + i * dy), (x + i * dx + dx * 1.1, y + i * dy)], 4, 1, .2, .1) for i in range(n)]
def cloud(l, x, y, w, k=.9):
    p = [(x - w, y)]; 
    for u, h in ((-.72, .30), (-.34, .52), (.10, .62), (.48, .42), (.80, .22)): p += [(x + (u - .16) * w, y - h * w * .62), (x + u * w, y - h * w), (x + (u + .16) * w, y - h * w * .66)]
    q = np.vstack([spline(p + [(x + w, y)], 5)]); l.form(q, 2.4, .3, k=k); l.cv([(x - w * .5, y + 6), (x, y + 8), (x + w * .6, y + 5)], 1.6, k)
def wheel(l, x, y, r_, tone=.4):
    """the broken wheel of the heavens"""
    for a0, a1 in ((20, 160), (176, 292), (306, 366)): t = np.radians(np.linspace(a0, a1, 30)); o = np.c_[x + r_ * np.cos(t), y + r_ * .9 * np.sin(t)]; i = np.c_[x + r_ * .84 * np.cos(t[::-1]), y + r_ * .9 * .84 * np.sin(t[::-1])]; l.form(np.vstack([o, i]), 2.8, tone)
    for k in range(12):
        a = k * .5236 + .2; L_ = .84 if k not in (4, 9) else .5; u = A(np.cos(a), .9 * np.sin(a)); l.ln([A(x, y) + u * r_ * .20, A(x, y) + u * r_ * L_], 3)
    l.form(np.c_[x + r_ * .20 * np.cos(q := np.linspace(0, 6.283, 9)[:-1]), y + r_ * .18 * np.sin(q)], 2.8, tone)
def coffin(l, x, y, s): p = tr([(-.5, -.10), (-.26, -.22), (.5, -.14), (.5, .06), (-.26, .12)], x, y, s); l.form(p, 2.4, .4); l.ln(tr([(-.46, 0), (.48, -.03)], x, y, s), 1.5); l.ln(tr([(-.22, -.12), (-.22, .06)], x, y, s), 1.5)
def grave(l, x, y, h, k=1.): p = spline([(x - h * .30, y), (x - h * .30, y - h * .62), (x - h * .16, y - h * .94), (x + h * .16, y - h * .94), (x + h * .30, y - h * .62), (x + h * .32, y)], 4); l.form(p, 2.2, .3, k=k); l.hat([(x + h * .08, y), (x + h * .08, y - h * .9), (x + h * .3, y - h * .62), (x + h * .32, y)], 80, 3, 1.2, k); [l.ln([(x - h * .16, y - h * v), (x + h * .04, y - h * v)], 1.3, k) for v in (.62, .46)]
def ruin(l, x, y, s, k=1., fx=1):
    """a burnt house: two walls, a gable, rafters open"""
    f = lambda p: tr(p, x, y, s, 0, fx); l.form(f([(-.5, 0), (-.5, -.36), (-.28, -.70), (-.2, -.56), (-.06, -.34), (-.06, 0)]), 2.2, .3, k=k); l.form(f([(-.06, 0), (-.06, -.34), (.12, -.30), (.2, -.38), (.34, -.2), (.52, -.24), (.56, 0)]), 2.2, .3, k=k); l.hat(f([(-.06, 0), (-.06, -.34), (.12, -.30), (.2, -.38), (.34, -.2), (.52, -.24), (.56, 0)]), 78 * fx, 4, 1.2, k); l.ln(f([(-.27, -.68), (.16, -.60)]), 2.4, k); [l.ln(f([(u, -.62), (u + .16, -.30)]), 2, k) for u in (-.1, .06)]; l.blk(f([(-.36, 0), (-.36, -.24), (-.22, -.24), (-.22, 0)]), k)
def snag(l, x, y, s, k=1.):
    """a burnt tree: a black trunk, broken limbs"""
    l.blk([(x - s * .10, y), (x - s * .05, y - s * .5), (x - s * .06, y - s * .92), (x, y - s * .78), (x + s * .03, y - s), (x + s * .05, y - s * .5), (x + s * .12, y)], k); [l.ln([(x, y - s * v), (x + d * s * .16, y - s * (v + .14)), (x + d * s * e, y - s * (v + .22))], 2.6, k) for v, d, e in ((.44, -1, .34), (.58, 1, .30), (.72, -1, .20))]
