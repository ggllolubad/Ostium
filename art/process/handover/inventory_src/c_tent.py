"""Idea C, "Dressed by lantern light": one hero stands before you in the company's tent, large, and what they carry hangs about them on the line. python3 c_tent.py out.jpg main|equip [scale]"""
from invkit import *
CAM = dict(cx=0.0, cz=0.0, E=1.42, HZ=430.0, FL=1130.0, th=0.0, ph=.14); C = tc.Cam(**CAM); P = lambda *q, y=0.0: tk.lay(C, q, y)
LIGHT = dict(lamps=[[[-1.62, 1.80, 3.30], '#ffa95c', 1.9, .06, .62], [[.75, 1.6, 1.7], '#ffcf9a', 1.0, .12, .35], [[-.5, 2.3, 2.9], '#ffb878', .75, .15, .4]], amb=[.030, .030, .038], expo=1.45, vig=.95, focus=[0, .02])
LINE = lambda x: 2.10 - .085 * (1 - (x / 2.0) ** 2); LZ = 3.62
HOOK = {'weapon': -1.08, 'armour': -.52, 'trinket': .80, 'trinket2': 1.24}


def BERM(x, z):
    # earth and trodden straw thrown up against the foot of the canvas, so that no wind comes under it
    w = 4.75 - np.clip(np.abs(x) - 2.0, 0, 9) / .45 * 1.9 * .62; d = np.abs(z - w); return np.clip(1 - d / .30, 0, 1) ** 1.4 * (.085 + .06 * geo.fbm(np.stack([x * 5, z * 5, 0 * x], -1), 12, 3))


def tent(S):
    # the back wall: waxed canvas in five breadths, sagging between its ropes; the two sides come toward us
    def wall(u, v):
        x = (u - .5) * 6.2; y = 2.95 * (1 - v); sag = .10 * np.sin(np.clip(v, 0, 1) * np.pi) + .030 * np.sin(x * 5.3 + 1.1 + .8 * np.sin(y * 2)) * (.25 + v) + .012 * np.sin(x * 17 + y * 3); side = np.clip(np.abs(x) - 2.0, 0, 9); return x - np.sign(x) * side * .55, y, 4.75 + sag - side * 1.9
    m = grid(wall, 200, 80, T=lambda u, v: (u * 6.2, 2.95 * (1 - v), 0 * u)); S.add(thick(m, .008), 'cloth', '#7c6a4c', '#5a4a34', (0, 260, .2, .12), shine=.02, tag='canvas')
    for a in (.13, .30, .47, .64, .81):
        v = np.linspace(.0, .99, 60); x, y, z = wall(a + 0 * v, v); S.add(tube(np.stack([x, y, z - .012], 1), .010, 6), 'cloth', '#5e5038', '#42372a', (0, 260, 0, .1), shine=.02, ink=.7)
        d = [tube([(x[i] + .030, y[i], z[i] - .014), (x[i + 1] + .030, y[i + 1], z[i + 1] - .014)], .0032, 4) for i in range(0, 58, 2)]; S.add(add(d), 'straw', '#a8946a', ink=.3)
    for (u0, v0, w, h, c) in ((.235, .60, .055, .13, '#6a5a44'), (.71, .20, .05, .10, '#80704f')):      # patches
        S.add(thick(grid(lambda u, v: tuple(q - (0 if i < 2 else .016) for i, q in enumerate(wall(u0 + w * u, v0 + h * v))), 14, 10), .004), 'cloth', c, None, (0, 340, 0, .1), shine=.02)
    # ground, blanket, two forked poles and the line between them
    g = grid(lambda u, v: ((u - .5) * 9, -.03 + .012 * geo.fbm(np.stack([u * 40, v * 30, 0 * u], -1), 4, 3) + BERM((u - .5) * 9, .9 + v * 4.6), .9 + v * 4.6), 220, 150); g.T = g.V[:, [0, 2, 1]].copy(); S.add(g, 'stone', '#3a3129', '#29231f', (0, 1.6, .3), shine=.03); r = rng(6); S.add(add([tube([(x, -.02, z), (x + r.normal() * .10, -.012 + r.random() * .02, z + r.normal() * .07)], .0030, 4) for x, z in zip((r.random(260) - .5) * 5, 1.7 + r.random(260) * 2.9)]), 'straw', '#7c6a40', '#5a4c30', ink=.3)
    f = lambda x, z: .006 * (1 + geo.fbm(np.stack([x * 4, z * 5, 0 * x], -1), 9, 2)) + sum(k * np.exp(-((x - a - .02 * np.sin(z * 4 + a * 9)) / .022) ** 2) for a, k in ((-.95, .010), (.05, .008), (.98, .010)))
    q = P((330, 726), (1270, 726), (1530, 1080), (70, 1080)); S.add(tk.sheet(tk.ragged(q, .03, .008, 11), .0, .010, f, .022, 5, .010), 'cloth', '#4c3d2f', '#33271c', (0, 520, .3, .06), shine=.02)
    for a, b, c, d in ((372, 408, 140, 200), (1192, 1228, 1400, 1460)): S.add(tk.sheet(tk.ragged(P((a, 728), (b, 728), (d, 1080), (c, 1080)), .03, .002, 13 + a), .0115, .0015, f, .022, 6), 'cloth', '#4c1d18', '#30110f', (0, 520, .3, .08), shine=.02)
    for s in (-1, 1): S.add(roughen(tube(smooth_path([(s * 2.02, -.05, LZ + .04), (s * 2.00, 1.1, LZ + .02), (s * 2.03, 2.32, LZ)], 8), .034, 12), .008, 9, 3), 'wood', '#5a4430', '#3e2f22', (.4, .3, .2, .3)); S.add(tube([(s * 2.01, 2.02, LZ), (s * 1.93, 2.30, LZ - .02)], .022, 9), 'wood', '#5a4430', '#3e2f22', (.4, .3, .2, .3))
    x = np.linspace(-2.02, 2.02, 60); S.add(rope(np.stack([x, LINE(x), 0 * x + LZ - .03], 1), .015, 2), 'straw', '#94804f', '#665534')
    n0 = len(S.obj); pr.lantern(S, (-1.66, 1.56, 3.42), LINE(-1.66), k=1.5, s=1.0, ry=16); warm = render.col('#ff9c3c'); S.obj[n0:] = [(o[0], warm if o[0] in (render.KIND['emit'], render.KIND['glass']) else o[1], *o[2:]) for o in S.obj[n0:]]


def hook(S, x, drop=.13):
    y = LINE(x); S.add(tube(smooth_path([(x - .016, y + .010, LZ - .03), (x, y + .030, LZ - .03), (x + .016, y + .006, LZ - .035), (x, y - .05, LZ - .04), (x - .018, y - .085, LZ - .045), (x, y - .108, LZ - .045), (x + .018, y - .085, LZ - .045)], 6), .0052, 7), 'iron', '#8a8e98', '#6a3d26', (.15, 20, .4), shine=.7); S.add(rope([(x, y - .100, LZ - .045), (x + .002, y - .10 - drop * .5, LZ - .05), (x, y - .10 - drop, LZ - .05)], .0060, 2), 'straw', '#a08a56', '#6e5c38'); return (x, y - .09 - drop, LZ - .06)


def chalk(S, x, y, w, h, lit):
    t = np.linspace(0, 2 * np.pi, 60)[:-1]; q = np.stack([x + np.sign(np.cos(t)) * np.abs(np.cos(t)) ** .75 * w, y + np.sign(np.sin(t)) * np.abs(np.sin(t)) ** .75 * h, 0 * t + LZ - .06], 1); S.add(add([tube([q[i], q[(i + 1) % 59]], .0050 if lit else .0032, 4) for i in range(0, 59, 2)]), 'emit' if lit else 'straw', '#ffc860' if lit else '#b7a578', None, (1.6,) if lit else (0, 0, 0), ink=.3, shadow=False)


SPARE = (('w_gatebreaker', 636, 846, .33), ('a_thorned_mail', 822, 850, .32), ('t_eel_tooth', 986, 852, .22), ('w_stormglass_blade', 1132, 850, .29))
def build(state):
    eq = state == 'equip'; S = scene(CAM, LIGHT); tent(S)
    a = hook(S, HOOK['weapon']); chalk(S, a[0], a[1] - .33, .20, .34, True) if eq else hang(S, 'w_templar_hammer', a, .66, turn=-48)
    a = hook(S, HOOK['armour']); hang(S, 'a_brigandine', a, .60, turn=0)
    a = hook(S, HOOK['trinket']); hang(S, 't_rosary', a, .46, turn=0)
    a = hook(S, HOOK['trinket2'], .05); chalk(S, a[0], a[1] - .20, .16, .19, False)
    c = C.at(452, 872, 0); satchel(S, (c[0], c[2]), .015, 10, .92)
    for id, x, y, m in SPARE:
        if not (eq and id == 'w_gatebreaker'): thing(S, id, x, y, m, .016, tilt=-20)
    if eq: thing(S, 'w_templar_hammer', 640, 846, .32, .016, tilt=-20)
    for id, x, y, m in (('food_3', 134, 790, .22), ('light_2', 262, 800, .20), ('medicine_2', 116, 888, .17), ('tools_2', 226, 890, .16), ('r_iron', 1240, 836, .085), ('r_haste', 1240, 890, .085), ('rl_drowned_lantern', 1330, 800, .17), ('rl_black_pearl', 1424, 806, .15), ('rl_hourglass', 1360, 898, .15), ('rl_whetstone_psalter', 1474, 900, .15)): thing(S, id, x, y, m, .016, tilt=-14)
    S.deck = deck(S, 338, 944, .016, yaw=8, size=.82); thing(S, 'purse_open', 56, 984, .10, .016, tilt=-10); thing(S, 'coins_gold', 92, 990, .040, .016); belt(S, 860, 974, .016, 3, 58, .60); thing(S, 'fl_heal', 889, 974, .09, .034, turn=62); thing(S, 'fl_frost', 947, 974, .09, .034, turn=70); return S


def shade(im, S, key, x, y, k, flip, a):
    """another hero's shadow on the canvas behind"""
    W, H = im.size; z = W / 1600; p = Image.open(os.path.join(ROOT, 'assets/art/rigs_li/%s/full.webp' % key)).convert('RGBA').split()[3]; p = p.transpose(Image.FLIP_LEFT_RIGHT) if flip else p; p = p.resize((int(p.width * k * z), int(p.height * k * z)), Image.LANCZOS); m = Image.new('L', im.size, 0); m.paste(p, (int(x * z - p.width / 2), int(y * z - p.height))); m = np.asarray(m.filter(ImageFilter.GaussianBlur(5 * z)), np.float32) / 255
    oid = np.asarray(S.g['oid']); t = S.tags.index('canvas'); on = (oid >= 0) & (S.ot[np.maximum(oid, 0)] == t); on = cv2.GaussianBlur(on.astype(np.float32), (0, 0), .7 * z); b = np.asarray(im, np.float32) * (1 - a * m * on)[..., None]; return Image.fromarray(b.astype(np.uint8))


def picture(state, sc):
    eq = state == 'equip'; S = build(state); im = Image.fromarray((np.clip(S.shot(sc, (0, 0, 1600, 1000), spp=1.5 if sc > 1 else .6), 0, 1) * 255 + .5).astype(np.uint8)); o_ = np.asarray(S.g['oid']); q = np.asarray(im, np.float32).copy(); pane = (o_ >= 0) & (S.ok[np.maximum(o_, 0)] == render.KIND['glass']); pane[:, int(400 * sc):] = False; q[pane] = np.clip(q[pane] * (1.06, .80, .55), 0, 255); im = Image.fromarray(q.astype(np.uint8)); im = warp_on(im, Image.open(os.path.join(ROOT, 'assets/art/ui/card/back.png')), S.deck, np.array((.72, .58, .44)), sc)
    for q in (('hexweaver', 216, 640, .74, False, .60), ('vessel', 1352, 640, .74, True, .60), ('duelist', 1510, 640, .74, True, .60)): im = shade(im, S, *q)
    if eq: im = dim(im, ((236, 230, 130, 130), (800, 430, 190, 380), (470, 300, 170, 260), (590, 620, 160, 240), (640, 850, 180, 130)), .46)
    figure(im, 'bulwark', 800, 694, .84, False, (300, 200), amb=(.25, .24, .25), warm=(1.25, .93, .62), power=1.05 if not eq else 1.25, reach=620, rim=1.0, gray=.08, shadow=.75)
    if eq:
        g = cut(CAM, LIGHT, 'w_gatebreaker', (640, 800), .25, .36)
        for dx, dy, a, an, k in ((-10, -100, .26, 66, .92), (-74, -250, .42, 66, .96)): im = ghost(im, g, dx, dy, a + .12, blur=30, ang=an, k=k)
        im = ghost(im, g, -166, -506, 1.0, k=1.05, tint=(1.15, 1.1, 1.0))
    return im


def words(im, state):
    eq = state == 'equip'; W = Words(im); p = W.put; f = .55 if eq else 1.0; X = {k: float(C.stage(A((x, 1.2, LZ)))[0]) for k, x in HOOK.items()}
    p('Gunnhild', 806, 716, 28, 'sc', GOLD); W.vial(690, 742, 60, 35 / 42, 'hp'); p('35/42', 784, 742, 17, 'sc', CREAM, 'l'); W.vial(842, 742, 60, .1, 'stress'); p('20', 936, 742, 17, 'sc', VIO, 'l')
    for k, t in zip(HOOK, ('weapon', 'armour', 'trinket', 'trinket')): p(t, X[k], 96, 16, 'sc', DIM)
    yb = {'weapon': 396, 'armour': 396, 'trinket': 330, 'trinket2': 330}
    N = {'weapon': ("Templar's Hammer", ['+1 Might, +1 Armor'], BLUE), 'armour': ('Brigandine', ['+1 Armor'], CREAM), 'trinket': ('Iron Rosary', ['begin with 4 Block'], CREAM), 'trinket2': ('a free hook', [], DIM)}
    if eq: N['weapon'] = ('Gatebreaker', [], GOLD)
    for k, (n, t, c) in N.items(): p(n, X[k], yb[k], 21, 'sc', c, a=f if k != 'weapon' else 1); [p(q, X[k], yb[k] + 24, 17, 'it', a=f if k != 'weapon' else 1) for q in t]
    if eq: p('Might +1 > +2', X['weapon'], 422, 21, 'sc', '#a9d48a'); p('Block 4 > 10', X['weapon'], 447, 19, 'it', '#a9d48a'); p('Armor 2 > 1', X['weapon'], 471, 19, 'it', RED)
    for n, x in (('Isaut', 232), ('Bede', 1352), ('Thibault', 1500)): p(n, x, 660, 21, 'sc', a=.8 * f + .1)
    T = [('Gatebreaker', ['+2 Might, 6 Block'], GOLD), ('Thorned Mail', ['+4 max HP, 3 Thorns'], BLUE), ("Eel's Tooth", ['+1 Might'], BLUE), ('Stormglass Blade', ["only Thibault's"], DIM)]
    if eq: T[0] = ("Templar's Hammer", ['back in the satchel'], BLUE)
    for i, ((id, x, y, m), (n, t, c)) in enumerate(zip(SPARE, T)): p(n, x, 912, 19, 'sc', c, a=1 if i == 0 else f); [p(q, x, 934, 16, 'it', a=1 if i == 0 else f) for q in t]
    for t, x, y in (('6 bread', 134, 842), ('4 light', 262, 842), ('2 linen', 116, 930), ('3 tools', 222, 930), ('Lantern', 1330, 848), ('Pearl', 1424, 848), ('Hourglass', 1360, 940), ('Psalter', 1474, 940), ('runes', 1240, 922)): p(t, x, y, 16, 'sc', a=f)
    p('145 gold', 116, 984, 16, 'sc', GOLD, al='l', a=f); p('her deck, 14', 396, 976, 16, 'sc', al='l', a=f); p('Wineskin, Frost', 1062, 974, 16, 'sc', al='l', a=f); W.link('Back to the map', 1330, 978, 25); return W.im


if __name__ == '__main__': a = sys.argv[1:]; save(words(picture(a[1], float(a[2]) if len(a) > 2 else 1.0), a[1]), a[0])
