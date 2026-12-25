"""Sister Ide's cope chest (2026-12-24): on its top the relic case lies open, six by three between gilt rims on crimson, the fifteen Teeth in the arcade of its lid; before it the
altar cloth for what goes down with you; at your right what she will part with, at your left the note and your ostia. She is blind: the silver bowl tells her by its ring what was paid.
See table_shop.py for the commands; the places are made by table_sacristy_lay.py."""
import os, sys
from base import *
import props as pr
import hand_shade, table_shop as ts, table_kit as tk, table_folk as fk, room_sacristy as RM
from table_shop import kit, put_in, drop
import sacristy as sc
from render import KIND as KIND_
NAME = 'sacristy'; T = ts.Table(NAME); LAY, TOP, P, at = T.lay, T.top, T.P, T.at
KEEPER = dict(p=(-0.02, -.055, 4.26), ppm=325, flip=False, over=['24_hand_n', '25_forearm_n'], over_t=150); LAMPS = [((-.02, 1.95, 3.60), 1.3), ((0.45, 1.35, 6.6), .7), (RM.LAMP, .35)]
HIDE = ['00_relic_case']           # the case she stands at in the yard's drawing: here it is the one on the chest
X0, X1, Z0_, Z1 = -1.46, 1.42, 2.45, 4.15
SWAP = .68; NO_SHADOW = True; C = LAY['case']; LID = LAY['lid']; GOLD = ('#b08638', '#5e4420'); WAL = ('#4e3222', '#34221a')
_t = np.radians(LID['tilt']); LU, LV, LN = A((1., 0, 0)), A((0, np.sin(_t), np.cos(_t))), A((0, np.cos(_t), -np.sin(_t)))      # along the lid, up it, out of it
def lid(m, u=0., v=0., n=0.): """x along the lid, y up it, z out of it toward us"""; return m.move(u, v, n).place((C['cx'], LID['y'], LID['z']), LU, LV, LN)


def build(over=True, things=True, down=1.0):
    S = ts.room_scene(sys.modules[__name__], T, over)
    drop(S, 1.05, 2.25, -.1, 1.62, 3.3, 4.62); drop(S, -1.6, -.7, -.1, .6, 5.1, 5.7); drop(S, -1.6, 1.6, -.1, .03, 2.3, 4.5)      # the taper table, its wax on the floor and the strongbox stand where she stands
    drop(S, -.5, .25, .7, 1.05, 3.5, 4.0); drop(S, -.5, 1.0, -.1, .05, 5.5, 6.3)      # the shadow of her old case, the striped mat
    S.glows = [g for g in S.glows if not (g[0][0] > 1.4 and abs(g[0][2] - 3.98) < .2)]; S.lamps = [l for l in S.lamps if not (abs(l['p'][0] - 1.62) < .1 and abs(l['p'][2] - 3.98) < .2)]; S.flames = S.flames[:0] if False else [f for f in S.flames if not _wax(f)]
    ts.lamps(S, sys.modules[__name__], T); S.stains += [(-.9, TOP, 2.7, .30, .45, '#17100b'), (.9, TOP, 3.0, .30, .4, '#17100b'), (1.2, TOP, 3.9, .25, .5, '#120d0a')]
    chest(S); case(S); cover(S); cloths(S); odds(S)
    if things:
        for f in [price(i) for i in range(2)] + [palls(1)]: put_in(S, f)
        for f in (dish(5), bowl(1)): ts.coins(S, f, over)
    if os.environ.get('DEMO'): demo(S)
    if over: ide(S, down)
    else:       # her drawn hand lies on the lid's rim: its dark on the wood
        for u, r_, q in ((.39, .035, .7), (.35, .040, .7), (.30, .045, .7), (.24, .040, .55)): v = lid(ball(.001, n=4), u, LID['d'] - .012, .012).V.mean(0); S.stains.append((*v, r_, q, '#0a0604'))
        S.add(add([ball(*r_, 12).place(lid(ball(.001, n=4), u, LID['d'] + v, h).V.mean(0), LU, LN, LV) for u, v, h, r_ in ((.24, -.012, .036, (.034, .016, .030)), (.31, -.014, .030, (.046, .014, .032)), (.38, -.016, .026, (.040, .010, .026)))]), 'plain', see=False)
    return S


def _wax(f):
    try: p = f['p'] if isinstance(f, dict) else f[0]; p = np.asarray(p, float).reshape(-1, 3)[0]; return p[0] > 1.3 and 3.7 < p[2] < 4.2
    except Exception: return False


def chest(S):
    """walnut gone nearly black, five boards, its edge moulded and rubbed; in front, blind arches between iron straps"""
    R = rng(601); r = rng(29); T_ = []; n = 5; w = (Z1 - Z0_) / n
    for k in range(n): T_.append(box(X0 + (R.random() - .5) * .006, X1 + (R.random() - .5) * .006, TOP - .050, TOP + (R.random() - .5) * .0022, Z0_ + k * w + .0014, Z0_ + (k + 1) * w - .0014, .007 if k else .016, (60, 1, 10), .003, int(R.integers(1e6)), 5))
    m = add(T_)
    for k in range(26): c = (r.random() * (X1 - X0) + X0, r.random() * (Z1 - Z0_) + Z0_); d = np.hypot(m.V[:, 0] - c[0], m.V[:, 2] - c[1]); m.V[:, 1] -= .0016 * np.exp(-(d / .013) ** 2) * (m.V[:, 1] > TOP - .02)
    pr.wood(S, m, ('#573a28', '#3c281c'), .34, .9, worn=.09, shine=.03)
    prof = [(0, 0), (.030, 0), (.030, -.014), (.016, -.022), (.022, -.036), (.004, -.052), (0, -.052)]; e = [[X0 - .004, TOP - .046, Z0_ + .004], [X1 + .004, TOP - .046, Z0_ + .004]]; pr.wood(S, box(X0 - .02, X1 + .02, TOP - .085, TOP - .050, Z0_ - .012, Z1, .012, (50, 2, 8), .003, 7), ('#48301f', '#332217'), .3, worn=.3)
    zf = Z0_ + .045; pr.wood(S, add([box(X0 + .02, X1 - .02, .10, TOP - .085, zf, Z1 - .03, .006, (20, 8, 8), .003, 9), box(X0 - .01, X1 + .01, 0, .11, zf - .035, Z1 - .01, .014, (40, 2, 8), .004, 11)]), ('#452d1e', '#302015'), .4)
    A_ = [shell.arch(.150, .56, 'pointed', 12, X0 + .20 + .204 * k, .17) for k in range(13) if k not in (3, 9)]; f = holed([(X0 + .04, .13), (X1 - .04, .13), (X1 - .04, TOP - .105), (X0 + .04, TOP - .105)], A_, .022, 0.0); pr.wood(S, f.move(0, 0, zf - .021), ('#5a3c27', '#3e291b'), .4, worn=.4)
    I = []
    for k in (3, 9): x = X0 + .20 + .204 * k; I += [box(x - .032, x + .032, .02, TOP - .02, zf - .034, zf - .020, .003, (1, 12, 1), .0015, k, long='y')] + [ball(.0095, .0095, .006, 9).move(x + s * .018, y, zf - .036) for y in np.arange(.10, .84, .12) for s in (-1, 1)]
    x = X0 + .20 + .204 * 6; I += [rbox(.13, .15, .016, .008).move(x, .70, zf - .030)] + [ball(.0080, .0080, .006, 8).move(x + a * .052, .70 + b * .062, zf - .041) for a in (-1, 1) for b in (-1, 1)]; pr.iron(S, add(I), .24)
    S.add(add([lathe([(.0001, 0), (.013, 0), (.013, .003), (.0001, .003)], 14).rot('x', 90).move(x, .72, zf - .0385), box(x - .0055, x + .0055, .672, .715, zf - .0415, zf - .0380, .001)]), 'plain', '#07060a', ink=.2)
    for x in (X0 + .06, X1 - .06): pr.iron(S, rbox(.075, .0055, .085, .003, (3, 1, 3), .001, 7).move(x, TOP + .0015, Z0_ + .045), .3, ink=.7)


def velvet(m, S, c=('#3a1016', '#1e080e'), **k): S.add(m, 'cloth', *c, (0, 640, 0, .14), **{'shine': .10, 'gloss': 5, **k})
def gilt(S, m, t=.10, **k): S.add(m, 'brass', *GOLD, (t,), **{'shine': .75, 'gloss': 16, **k})


def case(S):
    """the case: a shallow frame of walnut and gilt, crimson velvet laid in it, padded in every compartment and pressed where a thing has lain for years"""
    cx, w, zb, zf, F, r_, d_ = C['cx'], C['w'], C['zb'], C['zf'], C['floor'], C['rim'], C['div']; x0, x1 = cx - w / 2, cx + w / 2; H = TOP + .050; h = F + .021
    B = [box(x0 - .012, x1 + .012, TOP + .001, H, z0, z1, .006, (40, 3, 1), .002, i + 3) for i, (z0, z1) in enumerate(((zf - .012, zf + r_), (zb - r_, zb + .010)))] + [box(a, b, TOP + .001, H, zf, zb, .006, (1, 3, 20), .002, i + 7, long='z') for i, (a, b) in enumerate(((x0 - .012, x0 + r_), (x1 - r_, x1 + .012)))]
    pr.wood(S, add(B), WAL, .3, worn=.35, shine=.14); G = [tube([(x0 + .008, H + .001, zf + .006), (x1 - .008, H + .001, zf + .006), (x1 - .008, H + .001, zb - .008), (x0 + .008, H + .001, zb - .008)], .0042, 7, closed=True)]
    G += [tube([(x0 + r_ - .002, H - .003, zf + r_ - .002), (x1 - r_ + .002, H - .003, zf + r_ - .002), (x1 - r_ + .002, H - .003, zb - r_ + .002), (x0 + r_ - .002, H - .003, zb - r_ + .002)], .0026, 6, closed=True)]
    for sx in (-1, 1):            # corners shod with gilt leaves, a stud in each
        for z, s in ((zf, 1), (zb, -1)): X = x0 if sx < 0 else x1; G += [plate([(0, 0), (.060, 0), (.052, .014), (.030, .017), (.017, .030), (.014, .052), (0, .060)][:: 1], .003, .001).rot('x', 90).scale(-sx, 1, 1).move(0, 0, 0)] if False else [rbox(.052, .0030, .024, .0012).move(X - sx * .014, H + .0012, z + s * .002), rbox(.024, .0030, .052, .0012).move(X - sx * .002, H + .0012, z + s * .016), ball(.0075, .0055, .0075, 10).move(X - sx * .001, H + .003, z + s * .002)]
    gilt(S, add(G), .12)
    # the dividers: a slat with a velvet jacket and a gilt cord along its top
    D, K = [], []
    for k in range(1, 6): x = x0 + r_ + C['cw'] * k; D.append(box(x - d_ / 2, x + d_ / 2, F - .004, h, zf + r_, zb - r_, .003, (1, 2, 20), .0012, k, long='z')); K.append(tube([(x, h + .0008, zf + r_), (x, h + .0008, zb - r_)], .0022, 6))
    for k in range(1, 3): z = zf + r_ + C['cd'] * k; D.append(box(x0 + r_, x1 - r_, F - .004, h, z - d_ / 2, z + d_ / 2, .003, (40, 2, 1), .0012, k + 9)); K.append(tube([(x0 + r_, h + .0010, z), (x1 - r_, h + .0010, z)], .0022, 6))
    velvet(add(D), S, ('#3e1117', '#230910')); gilt(S, add(K), .15, ink=.5)
    q = rng(77); L = []
    for r in range(3):
        for c in range(6):
            a, z = x0 + r_ + C['cw'] * c + d_ / 2, zb - r_ - C['cd'] * (r + 1) + d_ / 2; ww, dd = C['cw'] - d_, C['cd'] - d_; s = int(q.integers(1e5)); dx, dz = (q.random(2) - .5) * .14
            L.append(grid(lambda u, v, a=a, z=z, s=s, dx=dx, dz=dz: (a + ww * u, F - .0015 + .0105 * np.clip(np.maximum(np.abs(u - .5), np.abs(v - .5)) * 2 - .62, 0, .38) ** 1.4 / .38 ** 1.4 * .8 - .0030 * np.exp(-((u - .5 - dx) ** 2 / .05 + (v - .55 - dz) ** 2 / .05)) + .0036 * geo.fbm(np.stack([u * 4, v * 4, 0 * u + s], -1), 3, 3), z + dd * v), 26, 26))
    velvet(add(L), S)


def cover(S):
    """its lid, thrown back and held by two stays: under an arcade of fifteen pointed arches, on blue, a place for every Tooth, its number cut in brass at the back of it"""
    w, d, nw = LID['w'], LID['d'], LID['nw']; hw = w / 2; q = lambda *a, **k: lid(box(*a, **k))
    pr.wood(S, add([q(-hw - .012, hw + .012, -.006, .024, -.020, .026, .005, (40, 2, 2), .002, 3), q(-hw - .012, hw + .012, d - .026, d + .006, -.020, .026, .006, (40, 2, 2), .002, 4), q(-hw - .012, -hw + .026, .0, d, -.020, .026, .006, (2, 12, 2), .002, 5, long='y'), q(hw - .026, hw + .012, .0, d, -.020, .026, .006, (2, 12, 2), .002, 6, long='y'), q(-hw, hw, 0, d, -.030, -.018, .004, (40, 6, 1), .002, 8)]), WAL, .3, worn=.35, shine=.14)
    S.add(lid(grid(lambda u, v: (-hw + .02 + (w - .04) * u, .02 + (d - .04) * v, .0015 + .0016 * geo.fbm(np.stack([u * 40, v * 8, 0 * u], -1), 5, 2)), 160, 20)), 'cloth', '#262b4e', '#171a34', (0, 640, 0, .14), shine=.08)
    ar = [shell.arch(nw - .020, d - .066, 'pointed', 14, -hw + .030 + nw * (i + .5), .033) for i in range(15)]; pl = holed([(-hw + .022, .020), (hw - .022, .020), (hw - .022, d - .022), (-hw + .022, d - .022)], ar, .008, 0.0); gilt(S, lid(pl.scale(1, 1, -1), 0, 0, .020), .16, shine=.5)
    M = [lid(tube(np.c_[a_, np.full(len(a_), .0205)], .0022, 5, closed=True)) for a_ in ar]      # a bead round every arch
    for i in range(16): x = -hw + .030 + nw * i; M += [lid(tube([(x, .040, .0205), (x, d - .110, .0205)], .0034, 7)), lid(ball(.0062, .0050, .0045, 9), x, .040, .021), lid(ball(.0062, .0050, .0045, 9), x, d - .110, .021)] + ([lid(ball(.0068, .0068, .0040, 10), x, d - .046, .021)] if 0 < i < 15 else [])
    M += [lid(tube([(-hw + .004, .006, .0268), (hw - .004, .006, .0268), (hw - .004, d - .010, .0268), (-hw + .004, d - .010, .0268)], .0040, 7, closed=True))]; gilt(S, add(M), .08)
    N = []
    for i in range(15): m = letters(pr_roman(i + 1), .027, .0016); k = min(1., .060 / max(np.ptp(m.V[:, 0]), 1e-6)); N.append(lid(m.scale(k, 1, -1), -hw + .030 + nw * (i + .5), .046, .0042))
    S.add(add(N), 'brass', '#dcb866', '#a8843e', (0.,), shine=.2, ink=.12)
    x = hw + .004; G = []           # the stays, and the hinges on the rim between lid and case
    for s in (-1, 1): a, b = lid(ball(.001, n=4), s * x, d * .62, .010).V.mean(0), A((C['cx'] + s * x, TOP + .046, C['zb'] - .20)); G += [tube([a, (a + b) / 2 + (0, -.004, 0), b], .0036, 7), ball(.0075, .0060, .0075, 10).move(*a), ball(.0075, .0060, .0075, 10).move(*b)]
    for u in (-.52, 0, .52): G += [tube([(C['cx'] + u - .045, TOP + .054, C['zb'] + .006), (C['cx'] + u + .045, TOP + .054, C['zb'] + .006)], .0072, 9), rbox(.085, .0030, .030, .0012).move(C['cx'] + u, TOP + .0515, C['zb'] - .008)]
    gilt(S, add(G), .2)


def pr_roman(n): return ''.join(s * (n // v % (10 if v > 9 else 99) if False else 0) for v, s in ()) or ('I II III IV V VI VII VIII IX X XI XII XIII XIV XV'.split()[n - 1])


def cloths(S):
    # the altar cloth: fair linen, creased from the press, a cross in red thread at each end and drawn-thread work along its hem, a fringe toward us
    x, y, w, h = LAY['cloth']['rect']; q = P((x + 10, y), (x + w - 10, y), (x + w + 8, y + h), (x - 8, y + h)); fo = lambda a, b: .0011 * (1 + geo.fbm(np.stack([a * 5, b * 5, 0 * a], -1), 61, 2)) + .0022 * (np.exp(-((a + .02) / .006) ** 2) + np.exp(-((a - .44) / .006) ** 2) + np.exp(-((a + .48) / .006) ** 2))
    S.add(tk.sheet(tk.ragged(q, .02, .0018, 33), TOP + .001, .0022, fo, .012, 5, .002), 'cloth', '#a59b84', '#7c725e', (0, 460, 0, .20), shine=.02); xa, xb, zf, zb = q[3, 0], q[2, 0], q[2, 1], q[0, 1]; ins = lambda k: np.array([[xa + (q[0, 0] - xa) * .9 + k, zb - k], [xb - (xb - q[1, 0]) * .9 - k, zb - k], [xb - .006 - k, zf + k], [xa + .006 + k, zf + k]])
    c = lambda k, r_, col, ink=.35: S.add(tube(np.stack([ins(k)[:, 0], 0 * ins(k)[:, 0] + TOP + .0066, ins(k)[:, 1]], 1), r_, 5, closed=True), 'straw', *col, ink=ink)
    c(.016, .0016, ('#8c2a26', '#5a1816')); c(.022, .0010, ('#a07a34', '#6a4e20')); S.add(tk.stitches(np.concatenate([ins(.030), ins(.030)[:1]]), TOP + .0058, .010, .007, .0010), 'straw', '#6c6450', '#4c4638', ink=.2)
    for s in (-1, 1): X = (xa if s < 0 else xb) - s * .052; Z = (zf + zb) / 2; S.add(add([rbox(.0050, .0016, .040, .0006).move(X, TOP + .0066, Z), rbox(.040, .0016, .0050, .0006).move(X, TOP + .0066, Z)] + [rbox(.013, .0016, .0042, .0006).rot('y', a).move(X + dx, TOP + .0066, Z + dz) for dx, dz, a in ((0, .020, 0), (0, -.020, 0), (.020, 0, 90), (-.020, 0, 90))]), 'straw', '#8c2a26', '#5a1816', ink=.3)
    r = rng(12); F = []
    for t in np.linspace(.004, .996, 118): X = xa + (xb - xa) * t; l = .017 + .007 * r.random(); s_ = (r.random() - .5) * .008; F.append(tube([(X, TOP + .005, zf + .003), (X + s_ * .4, TOP + .0045, zf - l * .5), (X + s_, TOP + .002, zf - l)], .0014, 4))
    S.add(add(F), 'straw', '#a2977c', '#746a54', ink=.35)
    # what she parts with: green silk, a chasuble's back once, with a strip of its orphrey left along the top
    x, y, w, h = LAY['sale']['rect']; q = P((x + 2, y), (x + w - 14, y + 3), (x + w + 6, y + h), (x - 4, y + h + 2)); S.add(tk.sheet(tk.ragged(q, .02, .004, 47), TOP + .001, .003, lambda a, b: .0026 * (1 + geo.fbm(np.stack([a * 5, b * 8, 0 * a], -1), 57, 2)), .016, 9, .003), 'cloth', '#2b3f33', '#1a2920', (0, 560, 0, .2), shine=.10)
    b = lambda yy, dx: P((x + 6 + dx, yy), (x + w - 12 - dx, yy + 3)); a_, e_ = b(y + h - 18, -4), b(y + h - 30, -4)
    for yy in (y + 40, y + h - 16): p = b(yy, 2 if yy < y + 99 else -4); S.add(tube([(p[0, 0], TOP + .0095, p[0, 1]), ((p[0, 0] + p[1, 0]) / 2, TOP + .0100, (p[0, 1] + p[1, 1]) / 2), (p[1, 0], TOP + .0095, p[1, 1])], .0026, 6), 'straw', '#a88440', '#6c5226', ink=.4)


def odds(S):
    x, y, w, h = LAY['note']; o = tk.ragged(P((x + 8, y), (x + w - 2, y + 2), (x + w, y + h), (x, y + h - 3)), .010, .0022, 51); f = lambda a, b: .0016 * (1 + geo.fbm(np.stack([a * 9, b * 9, 0 * a], -1), 23, 2)); S.add(tk.sheet(o, TOP + .001, .0012, f, .011, 6, .010), 'hide', '#b09a6c', '#8a744c', shine=.06)
    p = LAY['light']['lamps'][1][0]; b = kit.B(); ts.candle(b, (p[0], p[2]), TOP + .002, .118, .0165); put_in(S, b)
    # a key left on the note's corner, the snuffer; the incense boat with its spoon
    c = at(x + w - 26, y + h - 14); a = np.linspace(0, 6.283, 25)[:-1]; k = add([tube([(np.cos(q) * .015, 0, np.sin(q) * .013) for q in a], .0032, 6, closed=True), tube([(0, 0, -.013), (0, 0, -.074)], .0040, 7), rbox(.020, .0035, .0060, .001).move(.011, 0, -.070), rbox(.015, .0035, .0050, .001).move(.009, 0, -.060)]).rot('y', 62).move(c[0], TOP + .0075, c[1]); pr.iron(S, k, .12)
    c = at(174, 575); g = GOLD; S.add(lathe([(.0001, .004), (.034, .004), (.036, 0), (.040, .003), (.030, .010), (.014, .018), (.012, .030), (.024, .038), (.050, .050), (.062, .066), (.066, .080), (.063, .080), (.058, .066), (.044, .055), (.0001, .046)], 44, wear=.0008, seed=3).scale(1.35, 1, .82).move(c[0], TOP + .001, c[1]), 'brass', *g, (.08,), shine=.9, gloss=18)
    r = rng(5); S.add(add([ball(.0052 + .004 * r.random(), .0045, .0050, 7, .0012, i).move(c[0] + r.normal() * .026, TOP + .066 + .008 * np.exp(-(r.random() * 2) ** 2), c[1] + r.normal() * .015) for i in range(60)]), 'food', '#c2923e', '#7c5420', (.1, .8), shine=.7, ink=.5)
    S.add(add([tube(smooth_path([(c[0] - .010, TOP + .078, c[1] + .004), (c[0] + .040, TOP + .096, c[1] - .012), (c[0] + .112, TOP + .098, c[1] - .036)], 5), .0032, 7), ball(.0125, .0040, .0090, 12).move(c[0] - .016, TOP + .075, c[1] + .006)]), 'brass', '#a4a8b0', '#5c5a58', (.05,), shine=1.0, gloss=20)
    for i in range(5): S.add(ball(.0042, .0034, .0040, 7, .001, i).move(c[0] + (.11, .13, -.10, .02, .07)[i], TOP + .003, c[1] + (-.07, -.05, -.06, -.085, -.075)[i]), 'food', '#c2923e', '#7c5420', (.1, .8), shine=.7, ink=.5)
    # her bell, set down by the lid
    c = at(1322, 206); S.add(lathe([(.040, 0), (.043, .003), (.040, .012), (.031, .030), (.027, .052), (.022, .064), (.008, .071), (.0001, .072)], 40, wear=.0005, seed=4).move(c[0], TOP + .001, c[1]), 'brass', '#a87c34', '#6a4a20', (.06,), shine=.9, gloss=18); S.add(add([tube([(np.cos(q) * r_, y_, np.sin(q) * r_) for q in np.linspace(0, 6.283, 33)[:-1]], .0014, 5, closed=True).move(c[0], TOP + .001, c[1]) for r_, y_ in ((.0405, .013), (.0315, .030))]), 'brass', '#c09a4c', '#6a4a20', (.06,), shine=.9)
    pr.wood(S, lathe([(.006, .070), (.0085, .078), (.0070, .090), (.0105, .108), (.0110, .122), (.0070, .134), (.0001, .137)], 18).move(c[0], TOP + .001, c[1]), ('#3c2618', '#241610'), 2.0, shine=.4)


def price(i):
    """a slip tied to what she parts with"""
    b = kit.B(); G = LAY['sale']; x, y = G['at'][i]; t = G['tag']; ts.tag(b, T, x + t[0], y + t[1], t[2], t[3], (x - 12, y + 16, .030), i + 1, .007, nail=False); return b


def palls(n):
    """one square of stiffened linen, edged and with a cross on it, for every relic the company may carry"""
    b = kit.B(); G = LAY['cloth']
    for k in range(n):
        sx = G['at'][k][0]; c = at(sx, G['at'][k][1] + 3); s = .0935; r = rng(k * 3 + 2); a = np.radians(r.normal() * 1.6); R_ = lambda x, z: (c[0] + x * np.cos(a) - z * np.sin(a), c[1] + x * np.sin(a) + z * np.cos(a)); q = A([R_(*p) for p in ((-s, -s * .92), (s, -s * .92), (s, s * .92), (-s, s * .92))])
        b.add(tk.sheet(tk.ragged(q, .014, .0006, 5 + k), TOP + .0045, .0040, lambda x, z: .0030 * np.exp(-(((x - c[0]) ** 2 + (z - c[1]) ** 2) / .0050)) * -1 + .0030, .010, 3 + k, .0010), 'cloth', '#2a3052', '#181b34', (0, 640, 0, .12), shine=.12)
        u = A([R_(*p) for p in ((-s + .008, -s * .92 + .008), (s - .008, -s * .92 + .008), (s - .008, s * .92 - .008), (-s + .008, s * .92 - .008))]); b.brass(tube(np.stack([u[:, 0], 0 * u[:, 0] + TOP + .0122, u[:, 1]], 1), .0019, 5, closed=True), .1, ('#b08638', '#5e4420'), ink=.4)
        b.cord(add([ball(.0056, .0050, .0056, 9, .0008, i).move(c[0] + (p[0] - c[0]) * .97, TOP + .0085, c[1] + (p[1] - c[1]) * .97) for i, p in enumerate(q)] + [tube([(c[0] + (p[0] - c[0]) * .93, TOP + .0085, c[1] + (p[1] - c[1]) * .93), (c[0] + (p[0] - c[0]) * 1.10, TOP + .0055, c[1] + (p[1] - c[1]) * 1.10)], [.0026, .0056], 7) for p in q]), ('#b08a40', '#705424'))
    return b


HEAPS = (0, 3, 8, 16, 27, 40, 56, 76, 104)
def dish(level):
    """a pewter plate at your left hand, and your ostia on it"""
    b = kit.B(); q = at(*LAY['dish']); y = TOP + .003; b.add(lathe([(.0001, .003), (.062, .003), (.074, .009), (.080, .013), (.102, .016), (.104, .0145), (.080, .009), (.068, .0005), (.0001, 0)], 52, wear=.0009, seed=8).move(q[0], y, q[1]), 'brass', '#80848c', '#4e5058', (.10,), shine=.5, gloss=12); b.add(tube([(q[0] + np.cos(a) * .099, y + .0165, q[1] + np.sin(a) * .099) for a in np.linspace(0, 6.283, 49)[:-1]], .0016, 5, closed=True), 'brass', '#8c9098', '#54565e', (.1,), shine=.5, ink=.3); tk.heap(b, q[0], y + .004, q[1], HEAPS[level], .054 + .012 * min(1, level / 8), 7, .0185, .008); return b


def bowl(level):
    """her silver bowl, thin as a leaf: she counts by the ring of it"""
    b = kit.B(); q = at(*LAY['till']); y = TOP + .002; V = lathe([(.030, 0), (.032, .004), (.028, .008), (.050, .018), (.074, .036), (.088, .058), (.092, .066), (.090, .067), (.085, .058), (.070, .038), (.046, .022), (.0001, .016)], 60); a = np.arctan2(V.V[:, 2], V.V[:, 0]); f = 1 + .022 * np.cos(a * 12) * np.clip((V.V[:, 1] - .016) / .04, 0, 1); V.V[:, 0] *= f; V.V[:, 2] *= f
    b.add(V.move(q[0], y, q[1]), 'brass', '#7d838e', '#3e4048', (.04,), shine=1.5, gloss=30); b.brass(tube([(q[0] + np.cos(t) * .0925 * (1 + .022 * np.cos(t * 12)), y + .0668, q[1] + np.sin(t) * .0925 * (1 + .022 * np.cos(t * 12))) for t in np.linspace(0, 6.283, 97)[:-1]], .0024, 6, closed=True), .05, ('#c09a4c', '#6a4a20')); tk.heap(b, q[0], y + .021, q[1], (0, 1, 3, 6, 11, 18, 27, 38, 52)[level], .046 + .014 * min(1, level / 8), 9, .0180, .012); return b


THINGS = {**{'price_%d' % i: (lambda i=i: price(i)) for i in range(2)}, **{'palls_%d' % n: (lambda n=n: palls(n)) for n in range(1, 6)}, **{'dish_%d' % i: (lambda i=i: dish(i)) for i in range(9)}, **{'till_%d' % i: (lambda i=i: bowl(i)) for i in range(9)}}


def demo(S):
    """some of everything laid out, to judge the places by"""
    import shoot
    pl = LAY['places']['relic']; pt = LAY['places']['tooth']
    def put(i, p, y=None): y = pl['y'] if y is None else y; c = at(*p, h=y); shoot.lay(S, i, (c[0], 0, c[1]), y, pl['m'] * (1.12 if i.startswith('veil') else 1))
    ids = 'rl_saints_finger rl_drowned_lantern rl_salt_crown veil_0 rl_kraken_beak rl_reliquary rl_hourglass rl_mourning_veil veil_1 rl_barbed_rosary rl_tithe_box rl_canary_cage rl_weathervane veil_3 rl_rearguard_horn rl_scrying_bowl'.split()
    for i, c in zip(ids, LAY['cells']): put(i, c[:2])
    for i, p in zip(('rl_wreckers_lantern', 'rl_thurible'), LAY['sale']['at']): put(i, p, TOP + .008)
    for i, p in zip(('rl_bell_clapper', 'rl_whetstone_psalter'), LAY['cloth']['at']): put(i, p, TOP + .012)
    for i in range(int(os.environ.get('TEETH', 9))): k = i if i < 8 else 12; c = T.table.at(*LAY['niche'][k], pt['y']); shoot.lay(S, 'tooth_%02d' % k, c, pt['y'], pt['m'], tilt=pt['tilt'])


SK = ('#a98676', '#7c5a50'); COLD = ('#8d97a2', '#5b6470'); GLV = ('#8d8677', '#5e574b'); HAB = ('#6f6759', '#4a443a'); SCAP = ('#1f1e26', '#131219')
_palms = ts.palms
def palms(S, M, im, k=.92):
    """her hands lie on the lid's rim, a hand's breadth over the chest: the dark under them is measured from there"""
    m = type('rim', (), dict(TOP=YH[0], X0=X0, X1=X1, Z0_=Z0_, Z1=Z1)); return _palms(S, m, im, k)
ts.palms = palms; YH = [1.07]


def ide(S, down):
    """thin old hands: the right, bare, its finger ends gone grey with cold, on the rim of the lid, the left gloved in linen by her bell. Between them the black scapular, keys and cord ends"""
    lift = A((0, .34, .20)) * (1 - down) ** 1.5; cx = KEEPER['p'][0]; n0 = len(S.obj); top = lid(ball(.001, n=4), 0, LID['d'] - .010, .026).V.mean(0); yh = float(top[1]) + .002; YH[0] = yh
    for j, (q, fwd, left, cu, sp, sk) in enumerate(((T.at(*LAY['hands'][0], h=yh), (.10, -1), False, .42, 1.0, SK), (T.at(*LAY['hands'][1], h=yh), (-.10, -1), True, .38, .55, GLV))):
        s = 1 if left else -1; o = (q[0], q[1] + lift[2]); y = yh + lift[1]; w = fk.hand(S, o, fwd, left, y, sk, 1.0, curl=cu, spread=sp, bony=.95 if not left else 0, fat=.88 if not left else 1.34, nails=('#7f8a96', '#56606c') if not left else GLV)
        if left: S.meshes.pop()          # no nails on a glove
        else: i_ = S.meshes[-2][1]; q_ = S.obj[i_]; S.obj[i_] = (KIND_['plaster'], q_[1], q_[2], (-9., -9., 0, 0), *q_[4:])      # the pen lays no stain on 'skin': plaster that never flakes takes the cold
        hand_shade.under(S, o, fwd, left, yh, 1.0, cu, sp, .9, 1.0, .62 * down ** 2)
        e = (cx + s * .43, yh + .27 + lift[1] * .8, q[1] + .30 + lift[2] * .8); d = A(e) - w; d /= np.linalg.norm(d); w2 = w + d * .085; fk.sleeve(S, w2, e, (cx + s * .27, yh + .60, Z1 + .60), HAB, 5 + s, r=(.072, .098, .115), turnback=('#7d7566', '#544d42'))
        # an under-sleeve bound tight at the wrist
        L = []; up = np.cross(np.cross(d, (0, 1, 0)), d); up /= np.linalg.norm(up); si = np.cross(d, up)
        for k in range(9): c = w + d * (-.004 + .013 * k); a = np.linspace(0, 6.283, 25)[:-1]; L.append(tube([c + (up * np.cos(t) * .030 + si * np.sin(t) * .034) + d * (.006 * np.sin(t + k * 1.9)) for t in a], .0085 + .0012 * (k % 3), 8, closed=True))
        if left: S.add(add([tube([w * 0 + A((o[0], y, o[1])) + np.cross((0, 1, 0), A((fwd[0], 0, fwd[1])) / np.hypot(*fwd)) * -x + A((fwd[0], 0, fwd[1])) / np.hypot(*fwd) * z + (0, .0345 - .02 * abs(z - .045) , 0) for z in np.linspace(.030, .078, 7)], .0011, 4) for x in (-.020, .0, .020)]), 'plain', '#5e574b', ink=0)      # the three seams on the back of a glove
        if left:      # the glove's hem, drawn over the wraps, and the seam along its thumb
            H_ = [[w + d * (.006 + .0085 * j) + (up * np.cos(t) * .0425 + si * np.sin(t) * .0465) for t in np.linspace(0, 6.283, 25)[:-1]] for j in range(2)]; S.add(add([tube(q_, .0062, 8, closed=True) for q_ in H_]), 'cloth', '#7c7565', '#4e483c', (0, 420, 0, .1), shine=.03)
        S.add(add(L), 'cloth', '#57525a', '#38343c', (0, 420, 0, .2), shine=.03)
        if not left:       # the cold in her finger ends: grey-blue over the skin, fading at the knuckles
            F = A((fwd[0], 0, fwd[1])); F /= np.linalg.norm(F); X = np.cross((0, 1, 0), F); _, J, T_ = fk.hand_f(cu, sp, .95, .88)
            for b_, m_, n_, e_, r_, dd in J:
                for p, rr, g in ((e_, .034, .92), (n_, .028, .75), (m_, .022, .40)): v = A(o + () if False else (o[0], y, o[1])) + X * p[0] + A((0, 1., 0)) * p[1] + F * p[2]; S.stains.append((*v, rr, g, '#7793b0'))
            for p, rr, g in ((T_[3], .032, .9), (T_[2], .024, .5)): v = A((o[0], y, o[1])) + X * p[0] + A((0, 1., 0)) * p[1] + F * p[2]; S.stains.append((*v, rr, g, '#7793b0'))
    S.moves = (n0, len(S.obj))
    zf = lambda x, y: Z1 + .52 - np.sqrt(max(0, 1 - ((x - cx) / np.interp(y, [.2, .9, 1.6], [.36, .29, .25])) ** 2)) * np.interp(y, [.2, .9, 1.6], [.27, .21, .18])
    def body(a, v_): t = (a - .5) * 3.3; r_ = np.interp(v_, [0, .45, 1], [.25, .29, .37]) * (1 + .040 * np.sin(a * 40 + 2 * np.sin(v_ * 3)) * np.clip(v_ * 1.8 - .4, 0, 1)); return cx + np.sin(t) * r_, 1.62 - 1.4 * v_, Z1 + .52 - np.cos(t) * r_ * .74
    S.add(thick(grid(body, 130, 56), .006), 'cloth', *HAB, (0, 260, 0, .2), shine=.03)
    def scap(a, v_): t = (a - .5) * 1.05; r_ = np.interp(v_, [0, .45, 1], [.25, .29, .37]) * (1 + .022 * np.sin(a * 17) * np.clip(v_ * 1.8 - .3, 0, 1)) + .014; return cx + np.sin(t) * r_, 1.62 - 1.36 * v_, Z1 + .52 - np.cos(t) * r_ * .74
    S.add(thick(grid(scap, 50, 56), .006), 'cloth', *SCAP, (0, 360, 0, .15), shine=.03); S.add(add([rope([(cx + np.sin(a) * .316, 1.13 + .010 * np.cos(a * 2), Z1 + .52 - np.cos(a) * .316 * .76) for a in np.linspace(-1.5, 1.5, 24)], .0115, 2)] + [rope(smooth_path([(cx - .165, 1.12, zf(cx - .165, 1.1) - .03), (cx - .160 + .014 * k, .92, zf(cx - .16, .92) - .030), (cx - .165 + .026 * k, .70 - .06 * k, zf(cx - .16, .7) - .034)], 6), .0090, 2) for k in (0, 1)]), 'straw', '#a59878', '#74684c')
    # her keys on their iron ring at the other hip, and the badge of the order
    a = np.linspace(0, 6.283, 29)[:-1]; kx, ky = cx + .185, .93; kz = zf(kx, ky) - .040; S.add(tube(np.stack([kx + np.cos(a) * .040, ky + np.sin(a) * .040, kz + 0 * a], 1), .0042, 6, closed=True), 'brass', '#9aa0aa', '#5c5e66', (.05,), shine=.9); pr.iron(S, add([add([tube([(0, 0, 0), (0, -.090, 0)], .0046, 6), rbox(.022, .006, .005, .001).move(.010, -.084, 0), rbox(.018, .006, .005, .001).move(.009, -.070, 0), tube([(np.cos(t) * .012, .010 + np.sin(t) * .012, 0) for t in a], .0034, 5, closed=True)]).rot('z', d_).move(kx + d_ * .0012, ky - .040, kz - .004) for d_ in (-15, -5, 4, 12)]), .05, ('#4a4d57', '#4e3426'), .3)


if __name__ == '__main__': ts.main(sys.modules[__name__], sys.argv[1:])
