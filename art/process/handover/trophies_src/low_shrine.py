"""The trophies, third round (2026-12-24): a low stone table in the nave, as Cole asked: knee high in front, its top leaning like a lectern, fifteen sunk places in it in the order of the doors.
python3 low_shrine.py church <dir> <name> <start|half|full> <scale> [x0 y0 x1 y1]     the church with it (default the game's whole picture, -160 -100 1760 1100), <name>.png with the doorways clear, <name>_ring_<world>.png
                       top <dir> <state> <scale>      leaning over the whole of it
                       near <dir> <scale>             one place near, tags on the things
Then tests/.. church_low.gd (beside this file) lays the picture into the real church screen."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '../inventory_src')]
import church_ways as CW, church_ways2 as C2
from church_ways import *
import shell, table_shop as ts, leaned as LN
ALL = C2.ALL; STATE = C2.STATE; OPEN = C2.OPEN
PAL = ('#7d7a76', '#5f5c59')
W, D, Z0, H0, SL = 2.84, 1.40, 6.0, .34, np.radians(12)      # wide, deep along the slope, where its near edge stands, how high that is, how far the top leans
SN, CS = np.sin(SL), np.cos(SL); SILL, HEAD, SIDE = .125, .035, .034
on = lambda x, v, t=0.0: A((x, H0 + v * SN - t * CS, Z0 + v * CS + t * SN))      # a place on the top: x across, v up the slope, t down into the stone
flat = lambda m: m.place(on(0, 0), (1, 0, 0), (0, SN, CS), (0, -CS, SN))


def tiles():
    """world -> (middle x, near edge v, width, depth): nine behind, six before, the sealed door among the six"""
    o = {}; a = (W - .14) / 9; v1, v2, v3 = .06, .735, D - .055
    for i, (w, _) in enumerate(UPPER): o[w] = (-W / 2 + .07 + (i + .5) * a, v2, a, v3 - v2)
    b = .385; c = W - .14 - 6 * b
    for i, (w, _) in enumerate(LOWER): o[w] = ((-W / 2 + .07 + (i + .5) * b) if i < 3 else (c / 2 + (i - 2.5) * b), v1, b, v2 - v1)
    o['sealed'] = (0.0, v1, c, v2 - v1); return o


CLOTHS = {'far': ('#93302a', '#5e1d1a'), 'top': ('#451a18', '#2c100e')}; SEEN = ['top']      # from the church it lies in the dark: the same red needs more there
GRAIN = dict(drowned=(.30, .10, .5), rime=(0, .05, .7), baths=(0, .16, .3), pits=(.45, .30, .5), pyre=(.10, .02, .3), spire=(.25, .06, .6), barrow=(.55, .20, .6), silence=(0, .02, .2), coast=(.15, .34, .5), hive=(.05, .12, .7), sky=(.10, .05, .5), mire=(.40, .22, .6), garden=(.20, .14, .6))
def calm(c, k=.36):
    q = [int(c[i:i + 2], 16) for i in (1, 3, 5)]; g = .3 * q[0] + .55 * q[1] + .15 * q[2]; return '#%02x%02x%02x' % tuple(int(v * (1 - k) + g * f * k) for v, f in zip(q, (1.04, 1.0, .94)))


def hole(q, kind, k=1.0): x, v, w, d = q; return shell.arch(w - 2 * SIDE * k, d - (SILL + HEAD) * k, kind, 14, x, v + SILL * k)


def place_tile(S, w, q, put, k=1.0, em=True, cloth_t=.050):
    """one place: a frame of its door's stone with an opening of its door's shape, red cloth sunk in it, its door's sign on the sill"""
    x, v, a, d = q; st = tuple(calm(c) for c in (RC.STONE[w] if w in RC.STONE else ('#4a4c56', '#3a3c46'))); h = hole(q, RC.SHAPE.get(w, 'segment'), k); r_ = [(x - a / 2 + .0025, v + .0025), (x + a / 2 - .0025, v + .0025), (x + a / 2 - .0025, v + d - .0025), (x - a / 2 + .0025, v + d - .0025)]
    S.add(put(roughen(plate(r_, .10 * k, .004 * k, [h]), .0012 * k, 14 / k, int(abs(x) * 70 / k) + int(v * 9))), *(('wood', *st, (1.4, .2, .4, .1)) if w == 'fleet' else (('iron', *st, (.16, 16, .2)) if w == 'foundry' else ('stone', *st, GRAIN.get(w, (.2, .1, .5))))), tag='cell_' + w)
    if w == 'sealed':
        n = 7; e = a - 2 * SIDE * k; B = [box(x - e / 2 + i * e / n + .001, x - e / 2 + (i + 1) * e / n - .001, v + (SILL - .01) * k, v + d - HEAD * k, .045 * k, .06 * k, .003 * k) for i in range(n)]; pr.wood(S, put(add(B)), ('#2c2320', '#201c1e'), .5); y0, y1 = v + (SILL + .05) * k, v + d - .16 * k
        pr.iron(S, put(add([chain((x - e * .44, p, .036 * k), (x + e * .44, q_, .036 * k), .040 * k, .0050 * k, 0, i) for i, (p, q_) in enumerate(((y0, y1), (y1, y0)))] + [rbox(.075 * k, .075 * k, .03 * k, .008 * k).move(x, (y0 + y1) / 2, .030 * k)])), .15); return
    e = np.concatenate([h, h[:1]]); m = tk.sheet(tk.ragged([(px, -py) for px, py in h], .03 * k, .0006, 5), 0, .003 * k, lambda p, r: .0016 * k * (1 + geo.fbm(np.stack([p * 9 / k, r * 11 / k, 0 * p], -1), 41, 2)), .022 * k, 5); V = m.V.copy(); m.V = np.stack([V[:, 0], -V[:, 2], cloth_t * k - V[:, 1]], 1); S.add(put(m), 'cloth', *CLOTHS[SEEN[0]], (0, 560, .2, .05), shine=.03, tag='cloth_' + w)
    if em: G = RC.GLOW[w]; S.add(put(add([plate(A(p, float) * .033 * k, .007 * k, .002 * k) for p in RC.EMB[w]]).scale(1, 1, 1).move(x, v + .080 * k, -.004 * k)), 'plain', RC.mixc(G, .72 if w in OPEN else .34), None, ink=.6)


def body(S):
    b = geo.rbox; z1 = Z0 + D * CS; back = H0 + D * SN
    step = box(-W / 2 - .035, W / 2 + .035, 0, .10, Z0 - .10, z1 + .06, .022, (46, 2, 24), .006, 3)      # the step, hollowed by the knees of those who came here
    step.V[:, 1] -= .022 * sum(np.exp(-((step.V[:, 0] - q) / .17) ** 2 - ((step.V[:, 2] - Z0 + .05) / .06) ** 2) for q in (-1.02, -.40, .36, .98)) * (step.V[:, 1] > .06); S.add(step, 'stone', *PAL, (.2, .5, .5))
    core = plate([(Z0 + .07, .09), (z1 - .06, .09), (z1 - .06, back - .10), (Z0 + .07, H0 - .085)], W - .16, .008); V = core.V.copy(); core.V = np.stack([V[:, 2] - (W - .16) / 2, V[:, 1], V[:, 0]], 1); core.F = core.F[:, ::-1]; S.add(core, 'stone', *PAL, (.2, .5, .5))
    rim = plate([(-W / 2, 0), (W / 2, 0), (W / 2, D), (-W / 2, D)], .105, .012, [[(-W / 2 + .07, .06), (W / 2 - .07, .06), (W / 2 - .07, D - .055), (-W / 2 + .07, D - .055)]]); S.add(flat(roughen(rim, .003, 7, 4)), 'stone', '#8a8681', '#6d6a66', (.2, .4, .4))
    S.add(flat(box(-W / 2 + .03, W / 2 - .03, .03, D - .03, .10, .115, .002)), 'stone', *PAL)
    # the front: a row of small blind arches, one for each door, and words over nothing: what was brought back
    y0, y1 = .115, H0 - .115; n = 15; e = (W - .30) / n; A_ = [shell.arch(e * .66, (y1 - y0) * .86, 'pointed', 10, -W / 2 + .15 + (i + .5) * e, y0 + .008) for i in range(n)]
    f = plate([(-W / 2 + .06, y0 - .02), (W / 2 - .06, y0 - .02), (W / 2 - .06, y1 + .012), (-W / 2 + .06, y1 + .012)], .035, .003, A_); S.add(f.move(0, 0, Z0 + .040), 'stone', *PAL, (.2, .4, .5))


def votives(S, k=1.0, up=False):
    """what people have lit on the step's two ends, in their own wax"""
    r = rng(23); wax = []
    for s in (-1, 1):
        for i in range(5):
            z = Z0 - .115 + .05 * r.random(); x = s * (W / 2 + .13 - i * .058); yb = .098 if abs(x) < W / 2 + .03 else 0.0; h = .045 + .075 * r.random(); (stub(S, (x, yb + .006, z), i in (0, 2, 3), .85 + 5 * h) if up else pr.candle(S, x, yb, z, h + (.05 if not yb else 0), .013, lit=i in (0, 2, 3), seed=40 + i + 9 * s)); wax.append(lathe([(.0001, .012), (.024, .010), (.036, .002), (.038, -.002)], 12, wear=.01, seed=i, cap=False).move(x, yb + .001, z))
        S.lamp((s * (W / 2 - .04), .30, Z0 - .20), '#ffb264', .34 * k, .06, 5, 1.1); S.glows.append(((s * (W / 2 - .05), .20, Z0 - .10), .30, '#ffae5c', .10))
    S.add(add(wax), 'food', '#c0b28c', '#98885f', (.05, .6), shine=.4, ink=.6)


SPOT = ((0, .66), (-.26, .25), (.26, .25))      # of a place's opening: the first ruler's thing behind in the arch, the two others before it
def spots(q): x, v, a, d = q; w, h = a - 2 * SIDE, d - SILL - HEAD; return [(x + px * w, v + SILL + (py - .10) * h) for px, py in SPOT], w
def fill(S, real=False):
    for w, q in tiles().items():
        if w == 'sealed': continue
        P_, wd = spots(q); n = CW.HAVE.get(w, 0); have = ids(w); lost = miss(w); x0, v0, a, d = q; h = d - SILL - HEAD
        for i, (x, v) in enumerate(P_):
            m = wd * (.80 if i == 0 else .60) * (1.0 if real else .84)
            if not real: v = v0 + SILL + (.115 if i else .60 * h)      # from the church the sill hides the near strip of the cloth: they lie behind it
            p = on(x, v, .046)
            if i < n:
                if real: c = on(x, v + .10 * wd, .046); n_ = len(S.obj); lay(S, have[i], (c[0], 0, c[2]), on(x, v - m * .22, .040)[1], m, tilt=-12, skip=list(shoot.parts(have[i])[1].nofit)); S.stains.append((c[0], c[1], c[2], m * .36, .55, '#140505')); S.obj[n_:] = [(*o[:5], o[5] * .32, o[6], o[7]) for o in S.obj[n_:]]
                else: small(S, have[i], (p[0], 0, p[2]), p[1], m, 0)
            elif w in OPEN: S.dust = getattr(S, 'dust', []) + [(lost[i - n], tuple(p), m * .84)]
        c = on(x0 + a / 2 - .030, v0 + d - .035) if v0 > .5 else on(x0 + a / 2 - .045, .030); (stub(S, c, n == 3) if real else light_candle(S, c[0], c[1] - .004, c[2], .060, n == 3, .16, .13, .060))      # each row's candles on its own rim


def stub(S, c, on_, k=1.0):
    """a short candle seen from above: drawn upright in the picture, wherever it stands"""
    b = kit.B(); x, y, z = c[0], c[1] - .004, c[2]; r = .017; b.iron(lathe([(.0001, 0), (.030, 0), (.036, .006), (.031, .005), (.0001, .003)], 20).move(x, y, z), .2); b.wax(lathe([(r * 1.1, 0), (r, .006), (r * .94, .042), (r * .5, .045), (.0001, .042)], 18).move(x, y, z), '#cdbb8c', .045, .5 if on_ else 0)
    if on_: b.flame((x, y + .044, z), .050, 1.2); b.lights = []; S.lamp((x, y + .11, z - .02), '#ffb45c', .12, .03, 5, 1.6); S.glows.append(((x, y + .06, z), .15, '#ffae58', .5))
    else: b.dark(tube([(x, y + .042, z), (x + .006, y + .056, z + .002)], .0019, 5))
    b.wax(add([tube(smooth_path([(x + r * .8, y + .043, z - r * .5), (x + r * 1.05, y + .034, z - r * .62), (x + r * 1.10, y + .012, z - r * .66)], 4), .0042, 6), ball(.0060, .0070, .0050, 9).move(x + r * 1.10, y + .010, z - r * .66)]), '#cdbb8c', .045, 0)      # wax has run down it: a used candle, no ring round a dot
    for m, *_ in b.parts: m.V = (m.V - (x, y, z)) * k + (x, y, z)
    x0 = float(S.stage(A((x, y, z)))[0])
    for m, *_ in b.parts:
        want = x0 + S.stage(A((x, y, z)) + (m.V - (x, y, z)) * (1, 0, 1))[:, 0] - x0
        for _ in range(4): m.V[:, 0] -= (S.stage(m.V)[:, 0] - want) / S.cam.scale(m.V)
    put_in(S, b)


def set_state(state): CW.HAVE.clear(); CW.HAVE.update({w: 0 for w in ALL}); CW.HAVE.update(STATE[state][0]); OPEN.clear(); OPEN.update(STATE[state][1])


def shrine(S, up=False):
    body(S)
    for w, q in tiles().items(): place_tile(S, w, q, flat)


GAME = (-160, -100, 1760, 1100)
def church(d, name, state, sc, win=GAME):
    os.makedirs(d, exist_ok=True); set_state(state); S = RC.build()
    for x, z in ((-2.62, 7.0), (2.38, 7.2)):      # the two iron stands that stood here go: the way past the table is theirs now
        ts.drop(S, x - .36, x + .36, -.1, 1.7, z - .36, z + .36); S.lamps = [l for l in S.lamps if not (abs(l['p'][0] - x) < .1 and abs(l['p'][2] - z) < .1)]; S.glows = [g for g in S.glows if not (abs(g[0][0] - x) < .1 and abs(g[0][2] - z) < .1)]
    SEEN[0] = 'far'; shrine(S); SEEN[0] = 'top'; S.tall = 1.45; S.camf = dict(cx=0.0, cz=-3.0, E=1.65, HZ=500.0, FL=1500.0, th=0.0, ph=.41); S.faint = .75; S.bright = .92; fill(S)
    S.lamp((-.5, 2.3, 4.7), '#ffc890', .80, .12, 6, .30)      # the corona's ends, and what comes from the west door behind us
    for s in (-1, 1): S.stains += [(s * (2.25 + .15 * np.sin(i)), 0, 4.4 + .75 * i, .50, .46, '#94897a') for i in range(12)]      # the way everybody goes: left and right of it, worn pale
    im = S.shot(sc, win, spp=1.0); im = lay_in(S, Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)), win, sc); m = Image.fromarray(255 - C2.ways(S)).filter(ImageFilter.GaussianBlur(.35 * sc)); im = im.convert('RGBA'); im.putalpha(m); im.save(os.path.join(d, name + '.png'))
    o = np.asarray(S.g['oid']); tg = S.ot[np.maximum(o, 0)]
    for w in ('drowned', 'mire'):
        if 'cell_' + w not in S.tags: continue
        a = ((o >= 0) & (tg == S.tags.index('cell_' + w))).astype(np.uint8); a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, np.ones((int(3 * sc) | 1,) * 2, np.uint8)); ct, _ = cv2.findContours(a, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); a = cv2.drawContours(a * 0, ct, -1, 1, -1); k = lambda n: np.ones((max(1, int(n * sc)) | 1,) * 2, np.uint8)
        e = (cv2.dilate(a, k(2.6)) - cv2.erode(a, k(.6))).astype(np.float32); e = np.clip(cv2.GaussianBlur(e, (0, 0), .5 * sc) + .55 * cv2.GaussianBlur(e, (0, 0), 3.2 * sc) + .16 * a, 0, 1); r = np.zeros((*a.shape, 4), np.uint8); r[..., :3] = 255, 199, 102; r[..., 3] = e * 235; Image.fromarray(r).save(os.path.join(d, name + '_ring_%s.png' % w))
    json.dump({w: [round(float(v), 1) for v in S.stage(on(q[0], q[1] + q[3] / 2))] for w, q in tiles().items()}, open(os.path.join(d, name + '.json'), 'w')); print('saved', name, im.size)


ph = .94; dd = 2.92; TOPCAM = dict(cx=0.0, cz=Z0 + D / 2 * CS + .02 - dd * np.cos(ph), E=H0 + D / 2 * SN + dd * np.sin(ph), HZ=500.0, FL=1380.0, th=0.0, ph=ph)
TOPL = dict(lamps=[[[-.6, 2.7, 6.9], '#ffc48c', 3.3, .08, .55], [[.7, 2.5, 5.0], '#ffd2a0', .9, .15, .30], [[2.4, 2.4, 8.4], '#8fa4d4', .5, .3, .2]], amb=[.034, .036, .046], expo=1.45, vig=.80, focus=[0, .02])
SHORT = lambda w: json.load(open(os.path.join(ROOT, 'data/worlds.json')))[w]['name'].replace('The ', '')
def top(d, state, sc):
    os.makedirs(d, exist_ok=True); set_state(state); S = scene(TOPCAM, TOPL, 1111); RC.floor_(S, rng(3)); shrine(S, True); S.faint = .7; S.camf = dict(cx=0.0, cz=-1.155, E=2.6, HZ=500.0, FL=1500.0, th=0.0, ph=1.06); fill(S, True)
    win = (0, 70, 1600, 1070); im = lay_in(S, Image.fromarray((np.clip(S.shot(sc, win, spp=1.0), 0, 1) * 255 + .5).astype(np.uint8)), win, sc); im.save(os.path.join(d, 'top_%s.jpg' % state), quality=95)
    json.dump({w: [[round(float(v), 1) for v in S.stage(on(q[0], q[1] + .030)) - (0, 70)], round(float(S.stage(on(q[0] + q[2] / 2, q[1]))[0] - S.stage(on(q[0] - q[2] / 2, q[1]))[0]), 1)] for w, q in tiles().items()}, open(os.path.join(d, 'top.json'), 'w')); print('saved top', state)


def top_words(d, state, out, hot=None):
    set_state(state); im = Image.open(os.path.join(d, 'top_%s.jpg' % state)); W_ = Words(im); J = json.load(open(os.path.join(d, 'top.json'))); n = sum(CW.HAVE.values())
    names = lambda w: SHORT(w) if w in OPEN else 'sealed'; row = {w for w, _ in UPPER}; zu = 18
    while max(W_.font('sc', zu).getlength(SHORT(w)) / W_.k - J[w][1] for w in row) > -24: zu -= .5      # one size for all nine, clear of the stone's edges
    for w, ((x, y), a) in J.items():
        if w == 'sealed': continue
        t = SHORT(w) if w in OPEN else 'sealed'; z = zu if w in row else 18
        while W_.font('sc', z).getlength(t) / W_.k > a - 10: z -= .5
        W_.put(t, x, y, z, 'sc' if w in OPEN else 'it', (GOLD if CW.HAVE.get(w, 0) == 3 else CREAM) if w in OPEN else '#a89c84')
    W_.put('%d of 45 brought back' % n, 40, 42, 26, 'sc', CREAM, 'l'); W_.link('Step back', 720, 958); save(W_.im, out)


# ------------------------------------------------------------------ one place, near
K = 3.65; TOP = LN.TOP; C = LN.C; LOW = TOP - .24
NEAR = (('rx_drowned_king', (806, 252), .53, (716, 366)), ('rx_bell_below', (620, 580), .44, (500, 700)), ('rx_mother_of_brine', (980, 572), .44, (848, 698)))
def near(d, sc, lit=False):
    os.makedirs(d, exist_ok=True); set_state('full' if lit else 'half'); L = LN.light(lit); L['lamps'][2][2] = .35; L['lamps'][1][2] *= 1.55; L['lamps'][0][2] = 2.6 if lit else 1.9; L['lamps'][1][2] *= 1.0 if lit else .72; S = scene(LN.CAM, L); q = tiles()['drowned']; z0 = 2.70; put = lambda m: m.place((0, TOP, z0), (1, 0, 0), (0, 0, 1), (0, -1, 0)); T_ = {w: tuple(p * K for p in (t[0] - q[0], t[1] - q[1], t[2], t[3])) for w, t in tiles().items()}
    for w in ('drowned', 'pits', 'sealed', 'mire', 'sky', 'garden'): place_tile(S, w, T_[w], put, K, True, (TOP - LOW + .036) / K)
    S.add(put(roughen(plate([(-4, -.30), (4, -.30), (4, -.008), (-4, -.008)], .34, .03), .006, 4, 3)), 'stone', '#8a8681', '#6d6a66', (.2, .4, .4)); have = NEAR if lit else NEAR[:2]
    for id, at, m, tg in have: c_ = C.at(*at, LOW); lay(S, id, (c_[0], 0, c_[2]), LOW - (.016 if 'king' in id else .004), m, skip=list(shoot.parts(id)[1].nofit)); S.stains.append((c_[0] + (-.05 if 'king' in id else 0), LOW, c_[2] - (.10 if 'king' in id else 0), m * .34, .72, '#120404'))
    c_ = C.at(20, 330, LOW); lay(S, ids('pits')[0], (c_[0], 0, c_[2]), LOW, .56, skip=list(shoot.parts(ids('pits')[0])[1].nofit))      # its neighbour, half in the picture
    for i, (id, at, m, tg) in enumerate(have): b = kit.B(); T = type('T', (), dict(table=C, top=LOW, P=staticmethod(lambda *q, y=None: tk.lay(C, q, LOW if y is None else y)))); ts.tag(b, T, *tg, 256, 100, (at[0] - 30, at[1] + 70, .03), i + 3, .010, nail=False); put_in(S, b)
    c_ = C.at(1172, 322, TOP); stub(S, (c_[0], TOP + .004, c_[2]), lit, 2.2)
    im = Image.fromarray((np.clip(S.shot(sc, (0, 0, 1600, 1000), spp=1.5), 0, 1) * 255 + .5).astype(np.uint8))
    if not lit: LN.SPOT.update({i: (*a, m) for i, a, m, _ in NEAR}); LN.TOP = LOW; im = LN.outline(im, 'rx_mother_of_brine', sc)
    im.save(os.path.join(d, 'near_%s.jpg' % ('full' if lit else 'half')), quality=95); print('saved near')


def near_words(d, lit, out):
    im = Image.open(os.path.join(d, 'near_%s.jpg' % ('full' if lit else 'half'))); W_ = Words(im)
    for id, at, m, (x, y) in (NEAR if lit else NEAR[:2]):
        a, b, c = LN.INFO[id]
        for t, dy, z, f, col in ((a, 26, 22, 'sc', '#6e1f16'), (b, 53, 17, 'it', '#2b1d12'), (c, 75, 17, 'it', '#4a3422')): LN.plain(W_, t, x + 136, y + dy, z, f, col)
    if not lit: W_.put('Mother of Brine', 980, 700, 21, 'sc', '#b9ab8e'); W_.put('not yet slain', 980, 724, 18, 'it', '#b9ab8e')
    W_.put('The Drowned Kingdom', 40, 950, 30, 'bl', CREAM, 'l'); W_.link('Step back', 1440, 952); save(W_.im, out)


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'church': church(a[1], a[2], a[3], float(a[4]), tuple(float(v) for v in a[5:9]) if len(a) > 8 else GAME)
    elif a[0] == 'top': top(a[1], a[2], float(a[3]))
    elif a[0] == 'near': near(a[1], float(a[2]), len(a) > 3)
    elif a[0] == 'top_words': top_words(a[1], a[2], a[3])
    elif a[0] == 'near_words': near_words(a[1], a[2] == 'full', a[3])
    elif a[0] == 'pages':      # <dir with lo_*.png, t_*.jpg, n_*.jpg> <pics>
        d, p = a[1], a[2]; o = lambda f: Image.open(os.path.join(d, f)).convert('RGB')
        for f, n in (('lo_1.png', '1_church'), ('lo_2.png', '2_door_chosen'), ('lo_2u.png', '2b_upper_door'), ('t_half.jpg', '3_whole_top'), ('n_half.jpg', '4_near_two_of_three'), ('n_full.jpg', '5_near_all_three'), ('lo_small.png', '7_small_screen_1280x800'), ('lo_wide.png', '8_wide_screen_21_9')): o(f).save(os.path.join(p, 'tro3_%s.jpg' % n), quality=93)
        s = Image.new('RGB', (1600, 1000), (20, 16, 14)); W_ = Words(s)
        for i, (st, t) in enumerate((('start', 'at the start'), ('full', 'all brought back'))):
            x = 8 + i * 796; k = W_.k; c = o('lo_%s.png' % st).crop((400, 480, 1200, 1000)); W_.im.paste(c.resize((788 * k, 512 * k), Image.LANCZOS), (x * k, 40 * k)); c = o('t_%s.jpg' % st).crop((40, 140, 1570, 900)); W_.im.paste(c.resize((788 * k, 391 * k), Image.LANCZOS), (x * k, 600 * k)); W_.put(t, x + 394, 20, 24, 'sc')
        W_.put('and leaning over it', 800, 575, 21, 'it'); save(W_.im, os.path.join(p, 'tro3_6_start_and_full.jpg'))
