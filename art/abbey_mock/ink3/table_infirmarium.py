"""Sister Wenna's treatment table (2026-12-24): two scrubbed elm boards, a gutter cut round them, straps at the sides. In the middle the patient's sheet with the Wound Man on it; before it, on boiled
linen, her three remedies; at your left her patients' slips on their pegs, at your right the instruments and her daybook. She is paid into an old mortar.
See table_shop.py for the commands; the places are made by table_infirmarium_lay.py, the bones by table_bones.py."""
import os, sys
from base import *
import base, props as pr
import table_shop as ts, table_kit as tk, table_folk as fk, room_infirmarium as RM, table_bones as tb
from table_shop import kit, put_in, drop
import kit as kit_, supplies as su, ward, hands      # hands: what each calling carries; a patient's own thing lies by their slip, and on the sheet of the one that is chosen
for k_ in ('hand_alchemist', 'hand_vessel'): kit_.MODELS[k_]['lean'] = 5      # here one looks down on them: upright, their shoulders and rims are seen
NAME = 'infirmarium'; T = ts.Table(NAME); LAY, TOP, P, at = T.lay, T.top, T.P, T.at
base.LIVE[NAME] = 'wenna_table'      # drawn for this table: keeper_wenna.js draw('table')
KEEPER = dict(p=(-.22, 0, 4.30), ppm=325, flip=False, over=['hand_f', 'hand_n', 'forearm_n', 'forearm_f'], over_z=3.44); LAMPS = [((-.02, 1.92, 3.60), 1.3), (RM.BRAZ, 1.2), ((-2.4, 2.2, 2.2), .6)]
X0, X1, Z0_, Z1 = -1.36, 1.33, 2.46, 4.12
KEEPER.update(room=T.room, edge=(KEEPER['p'][0], TOP, Z1))
SWAP = .68; NO_SHADOW = True; BLOOD = '#3a100c'


def build(over=True, things=True, down=1.0):
    tk.SETTLE = not over
    S = ts.room_scene(sys.modules[__name__], T, over)
    drop(S, .75, 1.42, -.1, .95, 2.8, 3.4); drop(S, -1.4, -.75, -.1, .25, 3.4, 4.05); drop(S, -.5, .5, .75, .95, 3.2, 3.8); drop(S, .1, .75, 1.6, 3.4, 3.2, 4.0); drop(S, -1.6, 1.7, 2.2, 3.3, 1.6, 4.15); drop(S, -1.35, 1.35, -.1, .03, 2.3, 4.6)      # stool, basin and lantern where the table goes, the herbs in the camera's way, rushes under it
    drop(S, -.62, .62, 3.1, 4.5, RM.RZ - .3, RM.RZ + .3)      # the round window: from this door only two blue slivers of it show between the beams, a pair of eyes
    away = lambda p: (abs(p[0] - 1.2) < .3 and abs(p[2] - 3.06) < .3) or (abs(p[0] - .42) < .15 and abs(p[2] - 3.62) < .2); S.glows = [g for g in S.glows if not away(g[0])]; S.lamps = [l for l in S.lamps if not away(l['p'])]
    ts.lamps(S, sys.modules[__name__], T); S.stains += [(-.3, TOP, 2.75, .34, .5, '#17100b'), (.75, TOP, 2.9, .30, .4, '#17100b'), (.95, TOP, 3.55, .16, .42, BLOOD), (1.02, TOP, 3.62, .07, .7, BLOOD), (-.55, TOP, 3.92, .14, .42, BLOOD), (.42, TOP, 4.0, .10, .5, BLOOD), (-1.12, TOP, 2.66, .13, .35, BLOOD), (.18, TOP, 2.56, .07, .5, BLOOD), (.24, TOP, 2.52, .03, .6, BLOOD)]
    board(S); cloths(S); sheet(S); pegs(S); odds(S)
    if things:
        for f in [ease(), dread(), mend()]: put_in(S, f)
        for f in (dish(5), mortar(1)): ts.coins(S, f, over)
    if os.environ.get('DEMO'): demo(S)
    if over: wenna(S, down)
    return S


def board(S):
    """elm, scoured with sand till the grain stands up; a gutter all round with a spout at the foot; iron cramps where the boards have parted; two straps for those who will not lie still"""
    R = rng(701); r = rng(9); T_ = []; Z = [Z0_, 3.02, 3.60, Z1]
    for k in range(3): T_.append(box(X0 + (R.random() - .5) * .02, X1 + (R.random() - .5) * .02, TOP - .060, TOP + (R.random() - .5) * .002, Z[k] + .0018, Z[k + 1] - .0018, .012, (90, 1, 22), .0035, int(R.integers(1e6)), 5))
    m = add(T_); V = m.V; up = V[:, 1] > TOP - .02
    gx = np.minimum(np.abs(V[:, 0] - X0 - .045), np.abs(V[:, 0] - X1 + .045)); gz = np.minimum(np.abs(V[:, 2] - Z0_ - .040), np.abs(V[:, 2] - Z1 + .040)); V[:, 1] -= .009 * np.exp(-(np.minimum(gx, gz) / .010) ** 2) * up
    for k in range(44): c = (r.random() * (X1 - X0) + X0, r.random() * (Z1 - Z0_) + Z0_); d = np.hypot(V[:, 0] - c[0], V[:, 2] - c[1]); V[:, 1] -= .0024 * np.exp(-(d / .017) ** 2) * up
    pr.wood(S, m, ('#6b543e', '#4b3a2b'), .40, 1.0, worn=.08, shine=.03)
    for s in (-1, 1): x = X0 + .045 if s < 0 else X1 - .045; S.add(tube([(x, TOP - .0045, Z0_ + .04), (x, TOP - .0045, Z1 - .04)], .0060, 6), 'wood', '#2c2019', '#1d1511', (.4, 0, .1, 0), ink=.35)
    for z in (Z0_ + .040, Z1 - .040): S.add(tube([(X0 + .045, TOP - .0045, z), (X1 - .045, TOP - .0045, z)], .0060, 6), 'wood', '#2c2019', '#1d1511', (.4, 0, .1, 0), ink=.35)
    pr.wood(S, box(X0 + .02, X1 - .02, TOP - .16, TOP - .062, Z0_ + .05, Z0_ + .095, .008, (50, 2, 1), .004, 3), ('#584330', '#3f3024'), .3)
    I = []
    for x, z in ((-.92, 3.02), (.98, 3.02), (-.70, 3.60), (1.12, 3.60)): I += [rbox(.012, .0050, .085, .002, (1, 1, 4), .001, 3).move(x, TOP + .0015, z)] + [ball(.0060, .0035, .0060, 8).move(x, TOP + .0035, z + s * .034) for s in (-1, 1)]
    pr.iron(S, add(I), .3)
    # its trestles
    L = []
    for x in (X0 + .30, X1 - .30):
        L += [beam((x - .02, TOP - .065, Z0_ + .10), (x + .02, TOP - .065, Z1 - .10), .09, .07, .008, .004, 3)]
        for z0, z1 in ((Z0_ + .20, Z0_ + .06), (Z1 - .20, Z1 - .06)): L += [beam((x - .05, TOP - .10, z0), (x - .13, 0, z1), .062, .058, .008, .004, 5), beam((x + .05, TOP - .10, z0), (x + .13, 0, z1), .062, .058, .008, .004, 6)]
        L += [beam((x, .30, Z0_ + .10), (x, .30, Z1 - .10), .05, .045, .006, .003, 7)]
    L += [beam((X0 + .30, .30, Z0_ + .13), (X1 - .30, .30, Z0_ + .13), .055, .05, .006, .003, 8)]; pr.wood(S, add(L), ('#5e4833', '#423223'), .4, worn=.3)
    for x, l, k in ((X0 + .20, .30, 1), (X1 - .13, .24, -1)):      # straps nailed under, thrown over the edge
        Q = [(x, TOP - .24, Z0_ - .012), (x, TOP - .05, Z0_ - .014), (x + .002 * k, TOP + .006, Z0_ - .002), (x + .006 * k, TOP + .0065, Z0_ + .07), (x + .018 * k, TOP + .006, Z0_ + l * .6), (x + .036 * k, TOP + .006, Z0_ + l)]; S.add(sweep(smooth_path(Q, 8), [(-1, -.09), (1, -.09), (1, .09), (-1, .09)], .0215, up=(0, .7, -.7)), 'leather', '#5a3826', '#372015', shine=.2)
        c = A(Q[-1]); pr.iron(S, tube([(c[0] + a * .030, TOP + .011, c[2] + b) for a, b in ((-1, -.014), (1, -.014), (1, .022), (-1, .022))], .0040, 7, closed=True), .2); pr.iron(S, tube([(c[0], TOP + .012, c[2] - .014), (c[0], TOP + .016, c[2] + .022)], .0030, 6), .2)


def cloths(S):
    x, y, w, h = LAY['cloth']; q = P((x + 14, y + 1), (x + w - 10, y - 2), (x + w + 10, y + h), (x - 10, y + h + 2)); fo = lambda a, b: .0016 * (1 + geo.fbm(np.stack([a * 5, b * 5, 0 * a], -1), 71, 2)) + .0032 * (np.exp(-((a + .27) / .006) ** 2) + np.exp(-((a - .26) / .006) ** 2)) + .0026 * np.exp(-((b - q[2, 1] - .15) / .006) ** 2)
    S.add(tk.sheet(tk.ragged(q, .02, .0032, 73), TOP + .001, .0028, fo, .012, 5, .003), 'cloth', '#8e866f', '#665f4d', (0, 380, 0, .24), shine=.02); linen = len(S.obj) - 1; xa, xb, zf, zb = q[3, 0], q[2, 0], q[2, 1], q[0, 1]
    # boiled a hundred times and never white again: old brown tide-marks, a wine-dark one that will not go, drops beside them (the pen stains wood and stone only: these are the same weave, dyed)
    rr = rng(41); BR, BL, OC = ('#7b6a4f', '#584a36'), ('#6b5240', '#4a382b'), ('#83744f', '#5e5239')
    def mark(sx, sy, r_, c, rim=None, sq=.8):
        o = at(sx, sy); a = np.linspace(0, 6.283, 29)[:-1]; w1, w2, w3 = rr.random(3) * 6.28; k = 1 + .16 * np.sin(2 * a + w1) + .11 * np.sin(3 * a + w2) + .07 * np.sin(5 * a + w3)
        for m_, col_, up in ((1.0, rim or c, .0), (.90, c, .0005)) if rim else ((1.0, c, .0),): S.add(tk.sheet(tk.ragged([(o[0] + np.cos(t) * r_ * m_ * u, o[1] + np.sin(t) * r_ * m_ * u * sq) for t, u in zip(a, k)], .010, .0016, 5), TOP + .0036 + up, .0006, fo, .010, 5, .0004), 'cloth', *col_, (0, 380, 0, .24), ink=0, shine=.02, shadow=False); S.grp[len(S.obj) - 1] = 1
    import shoot; shoot._now[0] = S; S.grp = {linen: 1}      # one body with the linen: no line round a stain
    mark(364, 880, .050, BR, ('#6e5a42', '#4c3e2d')); mark(404, 902, .011, BR); mark(1262, 874, .058, BL, ('#5f4535', '#412f24'), .7); mark(1218, 896, .013, BL); mark(1236, 838, .008, BL); mark(1206, 884, .006, BL); mark(652, 716, .036, OC, ('#75653f', '#52472d')); mark(958, 716, .028, BL, ('#5f4535', '#412f24')); mark(986, 734, .007, BL); mark(640, 888, .026, OC, ('#75653f', '#52472d')); mark(962, 884, .018, BR)
    r = rng(12); F = []
    for t in np.linspace(.004, .996, 80): X = xa + (xb - xa) * t; l = .010 + .012 * r.random(); F.append(tube([(X, TOP + .005, zf + .003), (X + (r.random() - .5) * .010, TOP + .002, zf - l)], .0011, 4))
    S.add(add(F), 'straw', '#8a8068', '#625a46', ink=.3)
    # the roll her instruments live in, opened: soft hide with a loop for each
    x, y, w, h = LAY['roll']; q = P((x + 6, y), (x + w - 14, y + 3), (x + w - 2, y + h), (x, y + h - 2)); S.add(tk.sheet(tk.ragged(q, .02, .003, 77), TOP + .001, .0040, lambda a, b: .0022 * (1 + geo.fbm(np.stack([a * 6, b * 6, 0 * a], -1), 23, 2)), .014, 7, .004), 'leather', '#573a28', '#38241a', shine=.12); S.add(tk.stitches(np.concatenate([tk.ragged(P((x + 14, y + 8), (x + w - 22, y + 11), (x + w - 11, y + h - 8), (x + 8, y + h - 10)), .02, .001, 7)]), TOP + .0098), 'straw', '#a08a5a', '#6e5c38', ink=.2)


def sheet(S):
    """the patient's sheet: a whole calf's skin of vellum, held down by a pebble, a pestle and two lancets; on it the bones, a ruled box round them, and room to write"""
    x, y, w, h = LAY['sheet']['rect']; o = tk.ragged(P((x + 10, y + 1), (x + w * .5, y - 2), (x + w - 12, y), (x + w - 1, y + h * .5), (x + w + 6, y + h - 2), (x + w * .5, y + h + 1), (x - 4, y + h)), .012, .0022, 81); fo = P((x + 30, y + 246), (x + w * .5, y))
    S.add(tk.sheet(o, TOP + .001, .0014, lambda a, b: .0011 * (1 + geo.fbm(np.stack([a * 7, b * 7, 0 * a], -1), 83, 2)) + .0014 * np.exp(-((b - fo[0, 1]) / .005) ** 2) + .0012 * np.exp(-((a - fo[1, 0]) / .005) ** 2), .011, 6, .007), 'hide', '#b8a477', '#92804f', shine=.05); S.stains += [(at(x + 60, y + h - 30)[0], TOP + .004, at(x + 60, y + h - 30)[1], .050, .35, '#6a4a2a'), (at(x + w - 90, y + h - 14)[0], TOP + .004, at(x + w - 90, y + h - 14)[1], .030, .5, '#5c2018')]
    M = LAY['man']; k = M['k']; Y = TOP + .0062; s = k / 612 * .20      # pressed to a fifth of a fifth of his thickness: a drawing, not a relief
    def press(m, up=0.0):
        q = P(*np.stack([M['x'] + m.V[:, 0] * k, M['y'] + m.V[:, 1] * k], 1)); y_ = Y + up - m.V[:, 2] * s; m = m.copy(); m.V = np.stack([q[:, 0], y_, q[:, 1]], 1); n = m.V[m.F]; m.F = m.F[:, ::-1]; m.T = np.stack([q[:, 0], q[:, 1], 0 * q[:, 0]], 1); return m
    C = {'bone': ('#c9b98f', '#a08d62'), 'dim': ('#a28f64', '#7a6844'), 'gristle': ('#b19c6c', '#84714a'), 'hole': ('#3a2618', '#2a1a10'), 'tooth': ('#d2c49c', '#a89668')}
    for i, (m, c, ink) in enumerate(tb.man()): S.add(press(m, .0004 if c == 'hole' else 0), 'plain' if c != 'bone' else 'plain', *C[c], (0, 0, .25), ink=ink * .62, shine=0, shadow=False)
    L = []
    for q, w_ in tb.strokes():
        p = P(*[(M['x'] + a * k, M['y'] + b * k) for a, b in q]); L.append(tube(np.stack([p[:, 0], 0 * p[:, 0] + Y + .0022, p[:, 1]], 1), .00062 + .0014 * w_, 4))
    S.add(add(L), 'plain', '#5e3f26', ink=0, shine=0, shadow=False)
    # the measures down the margin, the rule under the name
    for i in range(9): c = at(M['x'] - 84 * k, M['y'] + i * 45 * k + 3); m = letters(str(i), .0105, .0006).rot('x', 90); m.V[:, 1] = 0; S.add(m.move(c[0], Y, c[1]), 'plain', '#5e3f26', ink=0, shadow=False)
    N = LAY['sheet']; q = P(*[(N['line'][0] - 2 + 196 * t, N['line'][1] + 27 + 1.2 * np.sin(t * 7)) for t in np.linspace(0, 1, 16)]); S.add(tk.rule(q, Y, .0009), 'plain', '#7a2018', ink=0, shadow=False)
    # what holds it down
    c = at(x + 18, y + 12); m = ball(.017, .010, .014, 14, .002, 3); m.V[:, 1] = np.maximum(m.V[:, 1] + .008, 0); S.add(m.move(c[0], TOP + .004, c[1]), 'stone', '#6e6f74', '#4c4d52', (0, .7, 0), shine=.15); c = at(x + w - 24, y + 14); m = ball(.015, .010, .017, 14, .002, 5); m.V[:, 1] = np.maximum(m.V[:, 1] + .008, 0); S.add(m.move(c[0], TOP + .004, c[1]), 'stone', '#75706a', '#54504a', (0, .7, 0), shine=.15)
    lancet(S, at(x + 30, y + h - 16), 24); lancet(S, at(x + w - 40, y + h - 10), 158)


def lancet(S, c, an, k=1.0):
    pl = lambda m: m.scale(k).rot('y', an).move(c[0], TOP + .0085, c[1]); S.add(pl(plate([(-.004, -.0042), (.030, -.0050), (.052, .0), (.030, .0050), (-.004, .0042)], .0016, .0006).rot('x', 90)), 'iron', '#a4aab6', '#5a5c64', (-.4, 4, .3), shine=1.1, gloss=20); S.add(pl(tube([(-.066, 0, 0), (-.040, .001, 0), (-.004, 0, 0)], [.0052, .0064, .0050], 9)), 'hide', '#8a7a5c', '#5e5038', shine=.3)


def pegs(S):
    """a slab of limewood with seven pegs: her patients' slips hang there, and by each lies what they had on them when they were carried in"""
    x, y, w, h = LAY['board']['rect']; q = P((x + 14, y), (x + w, y), (x + w + 2, y + h), (x - 2, y + h)); B = LAY['board']; xa, za, zb = None, q[2, 1], q[0, 1]
    m = tk.sheet(tk.ragged(q, .02, .0016, 91), TOP + .001, .0085, None, .02, 5); m.T = np.stack([m.V[:, 2] * 1.0, m.V[:, 1], m.V[:, 0]], 1); pr.wood(S, m, ('#7e6545', '#5a462e'), .9, worn=.2, shine=.03); W_, I = [], []
    for i in range(B['rows']): c = at(B['x'] - 106 + i * -1.2, B['y'] + 4 + i * B['row']); W_.append(lathe([(.0070, 0), (.0062, .012), (.0088, .017), (.0085, .024), (.0001, .027)], 14).rot('z', 8).move(c[0], TOP + .008, c[1]))
    pr.wood(S, add(W_), ('#5e4630', '#3e2d1e'), 1.4, shine=.2)


def odds(S):
    p = LAY['light']['lamps'][1][0]; b = kit.B(); ts.candle(b, (p[0], p[2]), TOP + .002, .118, .0165); put_in(S, b)
    x, y, w, h = LAY['roll']; pl = lambda m, sx, sy, a: (lambda c: m.rot('y', a).move(c[0], TOP + .013, c[1]))(at(sx, sy))
    ST = ('iron', '#9aa0ac', '#5c5e68', (-.4, 5, .3)); ir = lambda m: S.add(m, *ST, shine=1.0, gloss=18); lea = lambda m: S.add(m, 'leather', '#40281b', '#281710', shine=.2)
    # side by side, handles toward her hand's side: the long knife, a hook, the cautery with its burnt end, the forceps, the saw; one strap over them, sewn down between
    bone_ = ('#a8966e', '#766440'); hw = ('#6b4529', '#432a18'); X_ = [x + 48, x + 104, x + 158, x + 216, x + 292]; yc = y + 98; an = (91, 86, 93, 89, 87); pl = lambda m, sx, sy, a: (lambda c: m.scale(1.2).rot('y', a).move(c[0], TOP + .0145, c[1]))(at(sx, sy))
    def grip(k, l=.092, r_=.0118, bone=False):
        m = lathe([(.0001, 0), (r_ * .80, .002), (r_ * 1.05, l * .16), (r_ * .82, l * .42), (r_ * 1.0, l * .72), (r_ * .70, l * .97), (.0001, l)], 16, wear=.0008, seed=k).rot('z', 90).move(-.012, 0, 0); m = pl(m, X_[k], yc, an[k]); (S.add(m, 'hide', *bone_, shine=.35) if bone else pr.wood(S, m, hw, 2., shine=.3)); ir(pl(tube([(-.018, 0, 0), (-.008, 0, 0)], r_ * .86, 12), X_[k], yc, an[k]))
    grip(0); ir(pl(plate([(-.010, -.0070), (.060, -.0115), (.105, -.0090), (.134, .0060), (.120, .0120), (.080, .0105), (-.010, .0070)], .0030, .0010).rot('x', 90), X_[0], yc, an[0]))
    grip(1, bone=True); ir(pl(tube(smooth_path([(-.012, 0, 0), (.070, 0, 0), (.104, .001, -.002), (.122, .002, .010), (.116, .003, .026), (.100, .002, .028)], 6), np.linspace(.0062, .0030, 31), 9), X_[1], yc, an[1]))
    grip(2); ir(pl(tube([(-.012, 0, 0), (.084, 0, 0)], .0062, 9), X_[2], yc, an[2])); S.add(pl(rbox(.040, .012, .026, .004, (2, 1, 2), .001, 3).move(.100, 0, 0), X_[2], yc, an[2]), 'iron', '#34353e', '#6a3420', (.35, 6, .3), shine=.4)
    for s in (-1, 1): ir(pl(tube(smooth_path([(-.092, 0, s * .020), (-.050, 0, s * .016), (.020, .002 * s, s * .004), (.044, .002 * s, -s * .009), (.090, 0, -s * .008), (.112, 0, -s * .001)], 6), np.linspace(.0062, .0046, 31), 9), X_[3], yc, an[3])); ir(pl(tube([(-.104 - .013 * np.cos(a), 0, s * .026 + .012 * np.sin(a)) for a in np.linspace(0, 6.283, 17)[:-1]], .0046, 7, closed=True), X_[3], yc, an[3]))
    ir(pl(ball(.0085, .0072, .0085, 10).move(.026, .002, 0), X_[3], yc, an[3]))
    bl = [(-.006 + .128 * i / 20, -.0190 - .0050 * (i % 2)) for i in range(21)]; ir(pl(plate(bl + [(.122, -.0040), (-.006, -.0040)], .0026, .0008).rot('x', 90), X_[4], yc, an[4])); ir(pl(tube(smooth_path([(-.010, 0, .012), (-.012, .002, -.024), (.000, .003, -.040), (.112, .003, -.040), (.126, .002, -.026), (.124, 0, .012)], 5), .0058, 9), X_[4], yc, an[4])); grip(4, .086, .0135)
    q0, q1 = at(x + 14, yc + 14), at(x + w - 14, yc + 10); bz = lambda a: q0[1] + (q1[1] - q0[1]) * (a - q0[0]) / (q1[0] - q0[0]); cx_ = [at(v, yc + 12)[0] for v in X_]; wd = (.020, .017, .018, .036, .031)
    lift = lambda a, b: .0235 * np.max([np.exp(-(np.abs(a - c) / k) ** 3.2) for c, k in zip(cx_, wd)], 0); q = [(q0[0], q0[1] + .012), (q1[0], q1[1] + .012), (q1[0], q1[1] - .012), (q0[0], q0[1] - .012)]
    S.add(tk.sheet(tk.ragged(q, .008, .0005, 3), TOP + .0085, .0030, lift, .006, 3), 'leather', '#40281b', '#281710', shine=.2); mid = [q0[0] + .010] + [(a + b) / 2 for a, b in zip(cx_, cx_[1:])] + [q1[0] - .010]
    S.add(add([tube([(m - .0045, TOP + .0125, bz(m) - s * .009), (m + .0045, TOP + .0125, bz(m) - s * .004)], .0013, 5) for m in mid for s in (-1, 1)]), 'straw', '#a08a5a', '#6e5c38', ink=.4)
    # her basin of vinegar and water, a rag over its rim; the daybook is a gathering of rough leaves
    c = at(1282, 196); m = lathe([(.0001, .004), (.060, .004), (.092, .020), (.112, .046), (.118, .048), (.116, .040), (.096, .014), (.064, 0), (.0001, 0)], 48, wear=.0014, seed=6); S.add(m.move(c[0], TOP + .001, c[1]), 'brass', '#7e828a', '#4a4c54', (.12,), shine=.7, gloss=14); S.add(lathe([(.0001, .030), (.098, .030)], 40, cap=False).move(c[0], TOP + .001, c[1]), 'water', '#5c4232', '#35241a', shine=1.0, gloss=30, ink=.5)
    a_ = lambda u, v: (c[0] + .082 + .070 * v * np.cos(.5) - (u - .5) * .066 * np.sin(.5), TOP + .002 + np.maximum(.050 * np.clip(1 - np.abs(v - .32) / .30, 0, 1) ** .6 * (v < .75), .001) + .0035 * np.sin(u * 14 + v * 5), c[1] - .050 - .070 * v * np.sin(.9) * .7 + (u - .5) * -.066 * np.cos(.5)); S.add(thick(grid(a_, 16, 22), .003), 'cloth', '#958c76', '#6a6250', (0, 380, 0, .3), shine=.02)
    x, y, w, h = LAY['book']
    for i in range(3): S.add(tk.sheet(tk.ragged(P((x + 7 + i * 2, y + i), (x + w - 4 - i * 3, y - i), (x + w + 2 - i, y + h - i * 2), (x - 1 + i, y + h + 1 - i * 2)), .012, .0014, 95 + i), TOP + .001 + .0022 * i, .0012, lambda a, b: .0010 * (1 + geo.fbm(np.stack([a * 9, b * 9, 0 * a + i], -1), 29, 2)), .012, 6 + i, .003), 'hide', '#ab9a72', '#85754e', shine=.05)
    q = P(*[(x + 12, y + 8 + t * (h - 16)) for t in np.linspace(0, 1, 8)]); S.add(tk.stitches(q, TOP + .0092, .014, .010, .0012), 'straw', '#6a2a20', '#40160f', ink=.3)
    # at the corner: a jar of leeches under its cloth, two rolled bandages, a sprig of wormwood
    c = at(1400, 812); pr.jar(S, c[0], TOP + .001, c[1], 'albarello', .046, .110, '#7c8a86', '#54605c', 4, lid='cloth'); pr.bandage(S, at(1496, 770)[0], TOP + .001, at(1496, 770)[1], .026, .085, 24, 1); pr.bandage(S, at(1508, 826)[0], TOP + .001, at(1508, 826)[1], .023, .080, -12, 2); r = rng(14); c = at(1448, 884); L, G = [], []
    for i in range(7):
        a = 2.9 + (i - 3) * .11 + r.normal() * .03; l = .10 + .04 * r.random(); Q = [A((c[0] + .06, TOP + .006, c[1])) + A((np.cos(a) * l * t, .003 + .004 * np.sin(t * 3 + i), np.sin(a) * l * t * .8)) for t in np.linspace(0, 1, 7)]; L.append(tube(Q, np.linspace(.0016, .0007, 7), 5))
        for t in range(1, 7):
            for s in (-1, 1): d = a + s * .7; G.append(ball(.0085, .0014, .0032, 7, .0006, i * 9 + t).rot('y', -np.degrees(d)).move(*(Q[t] + (np.cos(d) * .007, .001, np.sin(d) * .007))))
    S.add(add(L), 'straw', '#6e6a42', '#4a462c', ink=.4); S.add(add(G), 'leaf' if 'leaf' in render_kinds() else 'fur', '#7a8264', '#4e553e', ink=.5)


def render_kinds():
    import render; return render.KIND


def slip(b, k):
    c = at(*LAY['services'][k]['at']); G = 1.15          # built at true size, laid out a little larger: they are what is chosen here
    for m, *_ in b.parts: m.V = (m.V - (c[0], TOP, c[1])) * G + (c[0], TOP, c[1])
    t = LAY['services'][k]['tag']; ts.tag(b, T, t[0], t[1], t[2], t[3], (t[0] + 20, t[1] - 10, .01), dict(ease=1, dread=2, mend=3)[k], .004); return b


def ease():
    """vinegar and smoke: a green flask of vinegar, and an earthen pan in which wormwood smoulders on a few coals"""
    b = kit.B(); x, y = LAY['services']['ease']['at']; c = at(x - 58, y); su.bottle(b, (c[0], TOP + .004, c[1]), .136, .0330, '#5c6a24', .60, glass='#6f8a5a', seed=3, tag=False); c = at(x + 36, y + 6); Y = TOP + .003
    b.stone(lathe([(.0001, .006), (.040, .006), (.060, .014), (.078, .034), (.082, .035), (.080, .026), (.064, .006), (.044, 0), (.0001, 0)], 44, wear=.0016, seed=5).move(c[0], Y, c[1]), ('#8a5232', '#58331f'), shine=.25); b.stone(tube(smooth_path([(c[0] + .076, Y + .030, c[1]), (c[0] + .104, Y + .034, c[1] - .008), (c[0] + .124, Y + .030, c[1] - .014)], 5), [.0100, .0100, .0098, .0096, .0094, .0092, .0090, .0092, .0096, .0100, .0098], 9) if False else tube([(c[0] + .076, Y + .030, c[1]), (c[0] + .104, Y + .034, c[1] - .008), (c[0] + .126, Y + .030, c[1] - .014)], [.0105, .0090, .0105], 9), ('#8a5232', '#58331f'), shine=.25)
    r = rng(6); K = [ball(.0125 + .004 * r.random(), .0095, .0115, 8, .0028, i).rot('y', r.random() * 180).move(c[0] + np.cos(a) * q, Y + .016 + .004 * r.random(), c[1] + np.sin(a) * q * .8) for i, (a, q) in enumerate((r.random() * 6.28, .050 * np.sqrt(r.random())) for _ in range(20))]
    for m in K: m.crease = .9
    b.add(add(K), 'ember', '#1a1416', '#6a645c', (.42,), ink=.7); L, G = [], []
    for i in range(6):
        a = .5 + (i - 2.5) * .16; Q = [A((c[0] - .046, Y + .030, c[1] - .022)) + A((np.cos(a) * .088 * t, .010 * np.sin(t * 3), np.sin(a) * .062 * t)) for t in np.linspace(0, 1, 7)]; L.append(tube(Q, .0013, 5))
        for t in range(2, 7):
            for s in (-1, 1): d = a + s * .8; G.append(ball(.0080, .0015, .0032, 7, .0006, i * 7 + t).rot('y', -np.degrees(d)).move(*(Q[t] + (np.cos(d) * .006, .001, np.sin(d) * .006))))
    b.cord(add(L), ('#7a7448', '#4c482c')); b.add(add(G), 'fur', '#80886a', '#525a40', ink=.5); b.cord(add([ringy_((c[0] - .036, Y + .032, c[1] - .018), .010)]), ('#a08a58', '#6c5a36')); b.glow(add([ball(.0030, .0016, .0026, 6).move(c[0] + .030 + .010 * r.normal(), Y + .034, c[1] + .030 + .008 * r.normal()) for _ in range(9)]), '#ff7a30', 1.2, ink=0)
    return slip(b, 'ease')


def ringy_(c, r): return tube([(c[0] + np.cos(a) * r * .5, c[1] + np.sin(a) * r * .8, c[2] - np.cos(a) * r) for a in np.linspace(0, 6.283, 17)[:-1]], .0020, 5, closed=True)


def dread():
    """to lift the Dread: three cupping glasses, the lancet box, and in a stoppered phial what she drew last, black and not quite still"""
    b = kit.B(); x, y = LAY['services']['dread']['at']; Y = TOP + .004
    cup = lambda sx, sy, k, lie: (lambda c, m: b.glass((m.rot('z', 90).rot('y', lie).move(c[0], Y + .026 * k, c[1]) if lie is not None else m.move(c[0], Y, c[1])), '#7f9c98', .30))(at(sx, sy), lathe([(.0245, 0), (.0270, .003), (.0262, .016), (.0245, .034), (.0170, .050), (.0065, .058), (.0070, .064), (.0001, .067), (.0001, .061), (.0145, .047), (.0215, .033), (.0232, .016), (.0230, .003)], 30).scale(k))
    cup(x - 86, y - 14, 1.12, None); cup(x - 38, y + 14, 1.0, None); cup(x - 96, y + 30, .95, 160)
    c = at(x + 18, y - 4); su.bottle(b, (c[0], Y, c[1]), .124, .0290, '#07050c', .92, glass='#3c3c4a', wax='#2a2630', seed=9, tag=False, own=.02)
    c = at(x + 84, y + 10); bx = lambda m: m.rot('y', -14).move(c[0], Y, c[1]); b.wood(bx(add([box(-.046, .046, 0, .005, -.030, .030, .002, (6, 1, 4), .001, 3)] + [box(-.046, .046, .003, .022, z - .003, z + .003, .0015, (6, 1, 1), .001, 4) for z in (-.028, .028)] + [box(a - .003, a + .003, .003, .022, -.030, .030, .0015, (1, 1, 4), .001, 5, long='z') for a in (-.044, .044)])), ('#6a4630', '#432a1b'), 2.0, .4); b.cloth(bx(rbox(.080, .010, .050, .003).move(0, .009, 0)), ('#5a1c1c', '#371010'), 500, .1)
    for i in range(4): b.steel(bx(plate([(-.034, -.0022), (.006, -.0030), (.018, 0), (.006, .0030), (-.034, .0022)], .0014, .0005).rot('x', 90).move(.004, .0168, -.017 + .0112 * i)), .05); b.bone(bx(tube([(-.036, .0165, -.017 + .0112 * i), (-.012, .0168, -.017 + .0112 * i)], .0036, 8)), ('#a5946c', '#75653f'))
    return slip(b, 'dread')


def mend():
    """to mend the Shattered: two splints bound over with linen, a roll of it, the curved needle on its gut"""
    b = kit.B(); x, y = LAY['services']['mend']['at']; Y = TOP + .004; c = at(x - 34, y - 2); g = lambda m, a=-16: m.rot('y', a).move(c[0], Y, c[1])
    for s, l in ((-1, .118), (1, .108)): m = box(-l, l, 0, .0095, s * .021 - .0125, s * .021 + .0125, .003, (16, 1, 2), .0012, 7 + s); b.wood(g(m), ('#a88a5a', '#7a6040'), 1.6, .3)
    for u in (-.068, .0, .066):
        for j in range(2): a = np.linspace(0, 6.283, 41)[:-1]; b.cloth(g(sweep(np.stack([0 * a + u + (j - .5) * .013 + .005 * np.sin(a + j * 2), .0050 + np.sin(a) * (.0092 + .0016 * j), np.cos(a) * (.0385 + .0012 * j)], 1), [(-.10, -1), (.10, -1), (.10, 1), (-.10, 1)], .0125, closed=True, up=(1, 0, 0))), ('#b8ad93', '#8c826b'), 380, .15)
    b.cloth(g(add([tube(smooth_path([(-.004, .016, 0), (.008 * s, .020, s * .014), (.020 * s, .013, s * .026), (.034 * s, .010, s * .020)], 5), .0036, 6) for s in (-1, 1)])), ('#b3a88e', '#857b64'), 380, .15)      # the knot
    c2 = at(x + 78, y - 16); a = np.linspace(0, 6.283 * 4.2, 110); rr = .0100 + .0042 * a / 6.283; b.cloth(sweep(np.stack([c2[0] + np.cos(a) * rr, 0 * a + Y + .024, c2[1] + np.sin(a) * rr], 1), [(-.09, -1), (.09, -1), (.09, 1), (-.09, 1)], .0220, up=(0, 1, 0)), ('#b8ad93', '#887e67'), 380, .1); b.cloth(sweep(smooth_path([(c2[0] + .008, Y + .0012, c2[1] + .020), (c2[0] + .036, Y + .0016, c2[1] + .030), (c2[0] + .058, Y + .0085, c2[1] + .022), (c2[0] + .074, Y + .0020, c2[1] + .010), (c2[0] + .092, Y + .0014, c2[1] - .008)], 6), [(-1, -.08), (1, -.08), (1, .08), (-1, .08)], .0125, up=(0, 1, 0)), ('#b8ad93', '#887e67'), 380, .1)      # its end, run off the roll
    c3 = at(x + 66, y + 36); b.steel(tube([(c3[0] + np.cos(t) * .024, Y + .003, c3[1] + np.sin(t) * .018) for t in np.linspace(.2, 3.5, 18)], np.linspace(.0007, .0020, 18), 7), 0); b.cord(tube(smooth_path([(c3[0] - .023, Y + .0035, c3[1] - .006), (c3[0] - .044, Y + .003, c3[1] - .020), (c3[0] - .066, Y + .003, c3[1] + .000), (c3[0] - .086, Y + .003, c3[1] - .016), (c3[0] - .060, Y + .003, c3[1] - .030), (c3[0] - .030, Y + .003, c3[1] - .034)], 7), .0011, 5), ('#c2a878', '#8a7348'))
    return slip(b, 'mend')


def treat(i):
    """a slip on the sheet, in the margin by the hurt"""
    b = kit.B(); t = list(LAY['slots'].values())[i]['tag']; ts.tag(b, T, *t, (t[0] + 20, t[1] - 10, .01), i + 4, .004); return b


HEAPS = (0, 3, 8, 16, 27, 40, 56, 76, 104)
def dish(level):
    """a turned ash bowl at your left hand, and your ostia in it"""
    b = kit.B(); q = at(*LAY['dish']); y = TOP + .003; m = lathe([(.0001, .005), (.056, .005), (.078, .012), (.096, .024), (.101, .023), (.096, .011), (.074, .001), (.0001, 0)], 48, wear=.0012, seed=8); b.wood(m.move(q[0], y, q[1]), ('#8a6a44', '#5e462c'), 1.6, .3); tk.heap(b, q[0], y + .006, q[1], HEAPS[level], .054 + .012 * min(1, level / 8), 7, .0185, .008); return b


def mortar(level):
    """an old mortar of grey stone, its lip chipped: too stained to pound in, good enough for money. The pestle lies by it"""
    b = kit.B(); q = at(*LAY['till']); y = TOP + .002; b.stone(lathe([(.050, 0), (.054, .006), (.052, .014), (.066, .030), (.078, .056), (.082, .064), (.079, .069), (.070, .068), (.062, .050), (.046, .030), (.0001, .024)], 44, wear=.0020, seed=9).move(q[0], y, q[1]), ('#75767c', '#4e4f56'), shine=.15)
    b.stone(add([rbox(.030, .016, .034, .005, (2, 1, 2), .002, i).move(np.cos(a) * .083, .056, np.sin(a) * .083) for i, a in enumerate((.5, 2.2, 3.8, 5.4))]).move(q[0], y, q[1]), ('#75767c', '#4e4f56'), shine=.15)
    b.stone(lathe([(.0001, 0), (.013, .003), (.017, .014), (.012, .032), (.0085, .060), (.0095, .100), (.012, .112), (.0001, .118)], 20, wear=.001, seed=4).rot('z', 82).rot('y', 24).move(q[0] - .092, y + .014, q[1] - .062), ('#80818a', '#575860'), shine=.2); tk.heap(b, q[0], y + .028, q[1], (0, 1, 3, 6, 11, 18, 27, 38, 52)[level], .036 + .016 * min(1, level / 8), 9, .0180, .012); return b


THINGS = {'ease': ease, 'dread': dread, 'mend': mend, **{'treat_%d' % i: (lambda i=i: treat(i)) for i in range(5)}, **{'dish_%d' % i: (lambda i=i: dish(i)) for i in range(9)}, **{'till_%d' % i: (lambda i=i: mortar(i)) for i in range(9)}}


def demo(S):
    import shoot
    pl = LAY['places']['ward']; B = LAY['board']
    ow, th = LAY['places']['own'], LAY['places']['theirs']; K = ['hand_' + n for n in ('bulwark', 'hexweaver', 'vessel', 'duelist', 'elementalist_fire', 'oracle')]; fit = lambda p, k: p['m'] * max([v for n, v in p['k'].items() if k.startswith(n)] + [0]) or p['m']
    for i in range(6):
        c = at(B['x'] + (10 if i == 1 else 0) - 1.2 * i, B['y'] + i * B['row'], pl['y']); shoot.lay(S, 'ward_%s%d' % ('on_' if i == 1 else '', i % 4), (c[0], 0, c[1]), pl['y'], pl['m'])
        if i == 1: c = at(*LAY['theirs'], th['y']); shoot.lay(S, K[i], (c[0], 0, c[1]), th['y'], fit(th, K[i]))
        else: c = at(B['own'] - 1.2 * i, B['y'] + i * B['row'], ow['y']); shoot.lay(S, K[i], (c[0], 0, c[1]), ow['y'], fit(ow, K[i]))
    for i in (0, 1, 3): put_in(S, treat(i))


TAU2 = 2 * np.pi


def sinews(m, out):
    """the sinews that stand out on a wrist that has held men down: they run up from the back of the hand into the muscle. The skin itself is raised along them"""
    n = np.zeros_like(m.V); fn = np.cross(m.V[m.F[:, 1]] - m.V[m.F[:, 0]], m.V[m.F[:, 2]] - m.V[m.F[:, 0]]); [np.add.at(n, m.F[:, k], fn) for k in range(3)]; n /= np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]; h = np.zeros(len(m.V))
    for a0, a1, k in ((-.40, .9, 1.0), (.08, -.1, .9), (.52, -1.1, .8)):
        P = np.array([out(t, a0 + a1 * t) for t in np.linspace(-.02, .62, 60)]); d = np.linalg.norm(m.V[:, None] - P[None], axis=2); i = d.argmin(1); h = np.maximum(h, k * .0105 * np.exp(-(d.min(1) / .0070) ** 2) * np.sin(np.clip(i / 59, 0, 1) * np.pi) ** .7)
    m.V = m.V + n * h[:, None]; return m


VEINS = [[(.06, .75), (.24, .52), (.38, .66), (.56, .42), (.74, .52)], [(.38, .66), (.52, .86), (.70, .92)], [(.10, -.70), (.30, -.46), (.48, -.62), (.70, -.40)], [(.30, -.46), (.44, -.22), (.62, -.16)]]
def veins(S, out):
    """a forked vein on either side, blue in the skin (a tube of its own gets a black line); old brown splashes that vinegar did not lift"""
    for q in VEINS:
        P = np.interp(np.linspace(0, len(q) - 1, 22), np.arange(len(q)), [t for t, a in q]), np.interp(np.linspace(0, len(q) - 1, 22), np.arange(len(q)), [a for t, a in q])
        for t, a in zip(*P): S.stains.append((*out(t, a), .0085, .62, '#6f6a80'))
    for t, a, r_ in ((.30, .10, .024), (.36, .22, .012), (.22, -.16, .013), (.60, -.20, .030)): S.stains.append((*out(t, a), r_, .75, '#6a3426'))


def one_skin(S, i, out):
    """hand and forearm are one: no line where the two solids meet"""
    m, o, sh, see = S.meshes[i]; S.meshes[i] = (add([m, sinews(S.meshes.pop()[0], out)]).one(), o, sh, see)
    import render; q = S.obj[o]; S.obj[o] = (render.KIND['plaster'], q[1], q[2], (-9., -9., 0, 0), *q[4:])      # the pen lays no stain on 'skin': plaster that never flakes takes the grey of her finger ends


def wrist(S, i, w, e, o, F, k):
    """over the place where hand and forearm meet lies one skin, or the pen draws the seam as a line across the wrist (as at the Hosteller's); it stands a hair over both and sinks into them at its ends"""
    w, e, o = A(w, float), A(e, float), A(o, float); a, b = o + F * -.055 * k + (0, .024 * k, 0), o + F * .010 * k + (0, .0205 * k, 0); d = (e - w) / np.linalg.norm(e - w); c = w + (e - w) * .35
    f = lambda p: smin(s_cap(p, a, b, .0286 * k, .0274 * k), s_cap(p, w - d * .012, c, .0330, .0552), .026) - np.maximum(.0012 * (1 - (((p - w) @ d - .014) / .052) ** 2), -.004)
    m = sdf(f, np.minimum(w, w + d * .1) - .07, np.maximum(w, w + d * .1) + .07, .0028); h = S.meshes[i]; m.P[:] = h[0].P[0]; h[0].P[:] = h[0].P[0]; S.meshes.append((m, *h[1:]))


SK = ('#a0705f', '#784c40'); HAB = ('#4e463d', '#332d27'); APR = ('#8a816c', '#5f5848')
def wenna(S, down):
    """a surgeon's arms, bare to the elbow, strong, chapped red, the finger ends grey with old stains; between them the apron, bloodied, with what hangs from her cord"""
    lift = A((0, .34, .20)) * (1 - down) ** 1.5; cx = KEEPER['p'][0] + .20; n0 = len(S.obj)
    for q, fwd, left, cu in ((at(*LAY['hands'][0]), (.10, -1), False, .16), (at(*LAY['hands'][1]), (-.16, -1), True, .26)):
        s = 1 if left else -1; y = TOP + .003 + lift[1]; o = (q[0], q[1] + lift[2]); h0 = len(S.meshes); w = fk.hand(S, o, fwd, left, y, SK, 1.14, curl=cu, spread=1.05, bony=1.0, fat=1.10, nails=('#8a8d84', '#565a54'))
        e = A((cx + s * .47, 1.12 + lift[1] * .8, q[1] + .37 + lift[2] * .8)); sh = (cx + s * .29, 1.48, Z1 + .58); out = fk.forearm(S, w, e, sh, SK, (.0325, .0610, .0660, .0740), res=.0042); one_skin(S, h0, out); F_ = A((fwd[0], 0, fwd[1]), float); wrist(S, h0, w, e, (o[0], y, o[1]), F_ / np.linalg.norm(F_), 1.14); veins(S, out); d = A(sh) - e; d /= np.linalg.norm(d)
        fk.sleeve(S, e + (w - e) * .16, e + d * .05, sh, HAB, 5 + s, r=(.078, .086, .105), turnback=('#5c5449', '#3e3830'))
        F = A((fwd[0], 0, fwd[1])); F /= np.linalg.norm(F); X = np.cross((0, 1, 0), F) * (-1 if left else 1); _, J, T_ = fk.hand_f(cu, 1.05, 1.0, 1.10)
        for b_, m_, n_, e_, r_, dd in J:
            for p, rr, g in ((e_, .030, .95), (n_, .028, .80), (m_, .024, .35)): v = A((o[0], y, o[1])) + (X * p[0] + A((0, 1., 0)) * p[1] + F * p[2]) * 1.14; S.stains.append((*v, rr, g, '#5b625c'))
        v = A((o[0], y, o[1])) + (X * T_[3][0] + A((0, 1., 0)) * T_[3][1] + F * T_[3][2]) * 1.14; S.stains.append((*v, .031, .95, '#5b625c'))
    S.moves = (n0, len(S.obj)); zc = Z1 + .48; R_ = lambda y: np.interp(y, [.2, .95, 1.5], [.40, .325, .29]); zf = lambda x, y: zc - np.sqrt(max(0, 1 - ((x - cx) / R_(y)) ** 2)) * R_(y) * .74
    def body(a, v_): t = (a - .5) * 3.3; y = 1.55 - 1.33 * v_; r_ = R_(y) * (1 + .040 * np.sin(a * 38 + 2 * np.sin(v_ * 3)) * np.clip(v_ * 1.8 - .5, 0, 1)); return cx + np.sin(t) * r_, y, zc - np.cos(t) * r_ * .74
    S.add(thick(grid(body, 130, 56), .006), 'cloth', *HAB, (0, 260, 0, .2), shine=.03)
    def ap(a, v_): t = (a - .5) * (1.55 + .25 * v_); y = 1.46 - 1.16 * v_; r_ = R_(y) * (1 + .030 * np.sin(a * 21 + 1.4 * np.sin(v_ * 4)) * np.clip(v_ * 1.8 - .4, 0, 1)) + .018; return cx + np.sin(t) * r_, y, zc - np.cos(t) * r_ * .74
    S.add(thick(grid(ap, 70, 60), .006), 'cloth', *APR, (0, 240, 0, .3), shine=.02)
    apn = len(S.obj) - 1; S.grp = {**getattr(S, 'grp', {}), apn: 2}; q_ = rng(23)      # old blood, washed and washed: the same weave, dyed
    def blot(x, y, r_, c, sq=1.0):
        w = q_.random(3) * 6.28
        def g_(u, v):
            t = u * TAU2; k = v * r_ * (1 + .18 * np.sin(2 * t + w[0]) + .12 * np.sin(3 * t + w[1]) + .08 * np.sin(5 * t + w[2])); X_, Y_ = x + np.cos(t) * k, y + np.sin(t) * k * sq
            v_ = (1.46 - Y_) / 1.16; a = .5 + np.arcsin(np.clip(X_ / (R_(Y_) + .018), -.98, .98)) / (1.55 + .25 * v_); p = ap(a, v_); return p[0], p[1], p[2] - .0065
        S.add(grid(g_, 26, 5), 'cloth', *c, (0, 240, 0, .3), ink=0, shine=.02, shadow=False); S.grp[len(S.obj) - 1] = 2
    B1, B2 = ('#6e5141', '#4e382d'), ('#806650', '#594737')
    for q in ((-.075, .74, .044, B1, 1.3), (-.060, .62, .017, B1), (-.095, .655, .009, B1), (-.040, .69, .007, B1), (.085, .60, .052, B2, .8), (.125, .72, .014, B1), (.108, .675, .008, B1), (.02, .52, .030, B1, 1.4), (-.115, .84, .020, B2), (.045, .775, .010, B1)): blot(*q)
    S.add(add([rope([(cx + np.sin(a) * (R_(1.06) + .030), 1.06 + .010 * np.cos(a * 2), zc - np.cos(a) * (R_(1.06) + .030) * .76) for a in np.linspace(-1.5, 1.5, 24)], .0125, 2)]), 'straw', '#9c8754', '#6c5a36')
    f = lambda x, y, o: (cx + x, y, zf(cx + x, y) - o); pr.bandage(S, *f(-.115, 1.00, .058), .030, .080, 8, 3)      # what hangs there: a roll of linen, her keys, a bunch of herbs head down
    a = np.linspace(0, 6.283, 29)[:-1]; k = A(f(.02, .955, .046)); pr.iron(S, tube(np.stack([k[0] + np.cos(a) * .036, k[1] + np.sin(a) * .036, k[2] + 0 * a], 1), .0040, 6, closed=True), 0, ('#7c808a', '#4a4c54'), .3)
    pr.iron(S, add([add([tube([(0, 0, 0), (0, -.080 - .012 * (i % 2), 0)], .0046, 6), rbox(.020, .006, .005, .001).move(.010, -.074, 0), rbox(.016, .006, .005, .001).move(.008, -.060, 0), tube([(np.cos(t) * .011, .010 + np.sin(t) * .011, 0) for t in a], .0034, 5, closed=True)]).rot('z', d_).move(k[0] + d_ * .0011, k[1] - .036, k[2] - .004 - .003 * i) for i, d_ in enumerate((-14, -4, 5, 13))]), .05, ('#4a4d57', '#4e3426'), .3)
    pr.herbs(S, *f(.150, 1.03, .050), .20, 4, ('#5a6646', '#3a4430'), n=18, spread=.045)


def calm():
    """the things as seen from the door are drawn in the table's own lamp, which is low there: they are brought down to the room's light, or the slips glare"""
    from PIL import Image
    for n in ('ward', 'own', 'theirs'): f = os.path.join(T.out, 'items/room_%s.webp' % n); a = np.asarray(Image.open(f).convert('RGBA'), np.float32); a = a * ((.64, .60, .54, 1) if n == 'ward' else (.84, .81, .76, 1)); Image.fromarray(a.astype(np.uint8)).save(f, quality=93, method=6)


if __name__ == '__main__':
    ts.main(sys.modules[__name__], sys.argv[1:])
    if sys.argv[1] == 'items': calm()
