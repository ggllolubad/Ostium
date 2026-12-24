"""Idea C, "Dressed by lantern light": one hero stands before you in the company's tent, large, and what they carry hangs about them on the line. python3 c_tent.py out.jpg main|equip [scale]"""
from invkit import *
CAM = dict(cx=0.0, cz=0.0, E=1.42, HZ=430.0, FL=1130.0, th=0.0, ph=.14); C = tc.Cam(**CAM); P = lambda *q, y=0.0: tk.lay(C, q, y)
LIGHT = dict(lamps=[[[-1.62, 1.80, 3.30], '#ffa95c', 1.9, .06, .62], [[.75, 1.6, 1.7], '#ffcf9a', 1.0, .12, .35], [[-.5, 2.3, 2.9], '#ffb878', .75, .15, .4]], amb=[.030, .030, .038], expo=1.45, vig=.95, focus=[0, .02])
LINE = lambda x: 2.10 - .085 * (1 - (x / 2.0) ** 2); LZ = 3.62
HOOK = {'trinket2': -1.30, 'trinket': -.90, 'armour': -.42}      # the weapon is in the hand


def BERM(x, z):
    # earth and trodden straw thrown up against the foot of the canvas, so that no wind comes under it
    w = 4.75 - np.clip(np.abs(x) - 2.0, 0, 9) / .45 * 1.9 * .62; d = np.abs(z - w); return np.clip(1 - d / .30, 0, 1) ** 1.4 * (.085 + .06 * geo.fbm(np.stack([x * 5, z * 5, 0 * x], -1), 12, 3))


HELD = dict(cx=0.0, cz=-3.0, E=2.6, HZ=500.0, FL=1500.0, th=0.0, ph=.72)      # the eye that draws a thing for the hand


def tent(S):
    # the back wall: waxed canvas in five breadths, sagging between its ropes; the two sides come toward us
    def wall(u, v):
        x = (u - .5) * 6.2; y = 2.95 * (1 - v); sag = .10 * np.sin(np.clip(v, 0, 1) * np.pi) + .030 * np.sin(x * 5.3 + 1.1 + .8 * np.sin(y * 2)) * (.25 + v) + .012 * np.sin(x * 17 + y * 3); side = np.clip(np.abs(x) - 2.0, 0, 9); return x - np.sign(x) * side * .55, y, 4.75 + sag - side * 1.9
    m = grid(wall, 200, 80, T=lambda u, v: (u * 6.2, 2.95 * (1 - v), 0 * u)); S.add(thick(m, .008), 'cloth', '#7c6a4c', '#5a4a34', (0, 260, .2, .12), shine=.02, tag='canvas')
    for a in (.13, .30, .47, .64, .81):
        v = np.linspace(.0, .99, 60); x, y, z = wall(a + 0 * v, v); S.add(tube(np.stack([x, y, z - .012], 1), .010, 6), 'cloth', '#5e5038', '#42372a', (0, 260, 0, .1), shine=.02, ink=.7)
        d = [tube([(x[i] + .030, y[i], z[i] - .014), (x[i + 1] + .030, y[i + 1], z[i + 1] - .014)], .0032, 4) for i in range(0, 58, 2)]; S.add(add(d), 'straw', '#a8946a', ink=.3)
    # ground, blanket, two forked poles and the line between them
    g = grid(lambda u, v: ((u - .5) * 9, -.03 + .012 * geo.fbm(np.stack([u * 40, v * 30, 0 * u], -1), 4, 3) + BERM((u - .5) * 9, .9 + v * 4.6), .9 + v * 4.6), 220, 150); g.T = g.V[:, [0, 2, 1]].copy(); S.add(g, 'stone', '#3a3129', '#29231f', (0, 1.6, .3), shine=.03); r = rng(6); S.add(add([tube([(x, -.02, z), (x + r.normal() * .10, -.012 + r.random() * .02, z + r.normal() * .07)], .0030, 4) for x, z in zip((r.random(260) - .5) * 5, 1.7 + r.random(260) * 2.9)]), 'straw', '#7c6a40', '#5a4c30', ink=.3)
    f = lambda x, z: .006 * (1 + geo.fbm(np.stack([x * 4, z * 5, 0 * x], -1), 9, 2)) + sum(k * np.exp(-((x - a - .02 * np.sin(z * 4 + a * 9)) / .022) ** 2) for a, k in ((-.95, .010), (.05, .008), (.98, .010)))
    q = P((120, 734), (1480, 734), (1900, 1080), (-300, 1080)); S.add(tk.sheet(tk.ragged(q, .03, .008, 11), .0, .010, f, .022, 5, .010), 'cloth', '#4c3d2f', '#33271c', (0, 520, .3, .06), shine=.02)
    for a, b, c, d in ((160, 198, -160, -90), (1402, 1440, 1690, 1760)): S.add(tk.sheet(tk.ragged(P((a, 736), (b, 736), (d, 1080), (c, 1080)), .03, .002, 13 + a), .0115, .0015, f, .022, 6), 'cloth', '#4c1d18', '#30110f', (0, 520, .3, .08), shine=.02)
    for s in (-1, 1): S.add(roughen(tube(smooth_path([(s * 2.02, -.05, LZ + .04), (s * 2.00, 1.1, LZ + .02), (s * 2.03, 2.32, LZ)], 8), .034, 12), .008, 9, 3), 'wood', '#5a4430', '#3e2f22', (.4, .3, .2, .3)); S.add(tube([(s * 2.01, 2.02, LZ), (s * 1.93, 2.30, LZ - .02)], .022, 9), 'wood', '#5a4430', '#3e2f22', (.4, .3, .2, .3))
    x = np.linspace(-2.02, 2.02, 60); S.add(rope(np.stack([x, LINE(x), 0 * x + LZ - .03], 1), .015, 2), 'straw', '#94804f', '#665534')
    n0 = len(S.obj); pr.lantern(S, (-1.66, 1.56, 3.42), LINE(-1.66), k=1.5, s=1.0, ry=16); warm = render.col('#ff9c3c'); S.obj[n0:] = [(o[0], warm if o[0] in (render.KIND['emit'], render.KIND['glass']) else o[1], *o[2:]) for o in S.obj[n0:]]


def hook(S, x, drop=.13):
    y = LINE(x); S.add(tube(smooth_path([(x - .016, y + .010, LZ - .03), (x, y + .030, LZ - .03), (x + .016, y + .006, LZ - .035), (x, y - .05, LZ - .04), (x - .018, y - .085, LZ - .045), (x, y - .108, LZ - .045), (x + .018, y - .085, LZ - .045)], 6), .0052, 7), 'iron', '#8a8e98', '#6a3d26', (.15, 20, .4), shine=.7); S.add(rope([(x, y - .100, LZ - .045), (x + .002, y - .10 - drop * .5, LZ - .05), (x, y - .10 - drop, LZ - .05)], .0060, 2), 'straw', '#a08a56', '#6e5c38'); return (x, y - .09 - drop, LZ - .06)


def chalk(S, x, y, w, h, lit):
    t = np.linspace(0, 2 * np.pi, 60)[:-1]; q = np.stack([x + np.sign(np.cos(t)) * np.abs(np.cos(t)) ** .75 * w, y + np.sign(np.sin(t)) * np.abs(np.sin(t)) ** .75 * h, 0 * t + LZ - .06], 1); S.add(add([tube([q[i], q[(i + 1) % 59]], .0050 if lit else .0032, 4) for i in range(0, 59, 2)]), 'emit' if lit else 'straw', '#ffc860' if lit else '#b7a578', None, (1.6,) if lit else (0, 0, 0), ink=.3, shadow=False)


SPARE = (('w_gatebreaker', 640, 856, .33), ('a_thorned_mail', 826, 860, .31), ('t_eel_tooth', 990, 862, .22), ('w_stormglass_blade', 1136, 860, .29))
def build(state):
    eq = state == 'equip'; S = scene(CAM, LIGHT); tent(S)
    a = hook(S, HOOK['armour']); hang(S, 'a_brigandine', a, .60, turn=0)
    a = hook(S, HOOK['trinket']); hang(S, 't_rosary', a, .46, turn=0)
    a = hook(S, HOOK['trinket2'], .05); chalk(S, a[0], a[1] - .20, .15, .19, False)
    c = C.at(452, 884, 0); satchel(S, (c[0], c[2]), .015, 10, .92)
    for id, x, y, m in SPARE:
        if not (eq and id == 'w_gatebreaker'): thing(S, id, x, y, m, .016, tilt=-20)
    if eq: thing(S, 'w_templar_hammer', 640, 860, .32, .016, tilt=-20)
    for id, x, y, m in (('food_3', 172, 806, .20), ('light_2', 286, 806, .19), ('medicine_2', 116, 900, .18), ('tools_2', 244, 902, .18), ('r_iron', 1262, 800, .115), ('r_haste', 1262, 884, .115), ('rl_drowned_lantern', 1352, 808, .17), ('rl_black_pearl', 1448, 812, .15), ('rl_hourglass', 1376, 900, .16), ('rl_whetstone_psalter', 1494, 902, .165)): thing(S, id, x, y, m, .016, tilt=-14)
    S.deck = deck(S, 338, 950, .016, yaw=8, size=.82); thing(S, 'purse_open', 66, 984, .10, .016, tilt=-10); thing(S, 'coins_gold', 104, 990, .040, .016); belt(S, 860, 978, .016, 3, 58, .58); thing(S, 'fl_heal', 889, 978, .09, .034, turn=62); thing(S, 'fl_frost', 947, 978, .09, .034, turn=70); return S


def shade(im, S, key, x, y, k, flip, a):
    """another hero's shadow on the canvas behind"""
    W, H = im.size; z = W / 1600; p = Image.open(os.path.join(ROOT, 'assets/art/rigs_li/%s/full.webp' % key)).convert('RGBA').split()[3]; p = p.transpose(Image.FLIP_LEFT_RIGHT) if flip else p; p = p.resize((int(p.width * k * z), int(p.height * k * z)), Image.LANCZOS); m = Image.new('L', im.size, 0); m.paste(p, (int(x * z - p.width / 2), int(y * z - p.height))); m = np.asarray(m.filter(ImageFilter.GaussianBlur(5 * z)), np.float32) / 255
    oid = np.asarray(S.g['oid']); t = S.tags.index('canvas'); on = (oid >= 0) & (S.ot[np.maximum(oid, 0)] == t); on = cv2.GaussianBlur(on.astype(np.float32), (0, 0), .7 * z); b = np.asarray(im, np.float32) * (1 - a * m * on)[..., None]; return Image.fromarray(b.astype(np.uint8))


def picture(state, sc):
    eq = state == 'equip'; S = build(state); im = Image.fromarray((np.clip(S.shot(sc, (0, 0, 1600, 1000), spp=1.5 if sc > 1 else .6), 0, 1) * 255 + .5).astype(np.uint8)); o_ = np.asarray(S.g['oid']); q = np.asarray(im, np.float32).copy(); pane = (o_ >= 0) & (S.ok[np.maximum(o_, 0)] == render.KIND['glass']); pane[:, int(400 * sc):] = False; q[pane] = np.clip(q[pane] * (1.06, .80, .55), 0, 255); im = Image.fromarray(q.astype(np.uint8)); im = warp_on(im, Image.open(os.path.join(ROOT, 'assets/art/ui/card/back.png')), S.deck, np.array((.72, .58, .44)), sc)
    for q in (('hexweaver', 226, 640, .74, False, .60), ('vessel', 1344, 640, .74, True, .60), ('duelist', 1512, 640, .74, True, .60)): im = shade(im, S, *q)
    if eq: im = dim(im, ((236, 230, 130, 130), (1010, 430, 220, 380), (850, 260, 170, 200), (740, 660, 150, 200), (640, 860, 180, 130)), .46)
    w = 'w_gatebreaker' if eq else 'w_templar_hammer'; g = cut(HELD, LIGHT, w, (800, 500), 0, .36, 3.0)[0]; q = np.asarray(g, np.float32).copy(); q[..., :3] = np.clip(q[..., :3] * 1.35, 0, 255); g = Image.fromarray(q.astype(np.uint8)); f, _ = posed('bulwark', put={'mace': (g, (g.width * .20, g.height * .80), .46 if eq else .45, -14)})
    figure(im, f, 1000, 694, .62, True, (300, 200), amb=(.27, .26, .27), warm=(1.25, .93, .62), power=1.15 if not eq else 1.35, reach=700, rim=1.0, gray=.05, shadow=.75)
    if eq:
        g = cut(CAM, LIGHT, 'w_gatebreaker', (700, 780), .25, .36)
        for dx, dy, a, an, k in ((-16, -40, .30, 60, .90), (26, -160, .40, 66, .94), (74, -290, .52, 70, .98)): im = ghost(im, g, dx, dy, a, blur=34, ang=an, k=k)
    return im


def words(im, state):
    eq = state == 'equip'; W = Words(im); p = W.put; f = .55 if eq else 1.0; X = {k: float(C.stage(A((x, 1.2, LZ)))[0]) for k, x in HOOK.items()}
    p('Gunnhild', 1010, 716, 28, 'sc', GOLD); W.vial(894, 742, 60, 35 / 42, 'hp'); p('35/42', 988, 742, 17, 'sc', CREAM, 'l'); W.vial(1046, 742, 60, .1, 'stress'); p('20', 1140, 742, 17, 'sc', VIO, 'l')
    N = {'armour': ('armour', 'Brigandine', '+1 Armor', CREAM, 388), 'trinket': ('trinket', 'Iron Rosary', 'begin with 4 Block', CREAM, 344), 'trinket2': ('trinket', 'a free hook', '', DIM, 344)}
    for k, (h, n, t, c, y) in N.items(): p(h, X[k], 96, 16, 'sc', DIM, a=f); p(n, X[k], y, 21, 'sc', c, a=f); t and p(t, X[k], y + 24, 17, 'it', a=f)
    if not eq: p('weapon', 838, 96, 16, 'sc', DIM); p("Templar's Hammer", 838, 122, 22, 'sc', BLUE); p('+1 Might, +1 Armor', 838, 146, 18, 'it')
    else: p('Gatebreaker', 838, 92, 23, 'sc', GOLD); p('Might +1 > +2', 838, 118, 21, 'sc', '#a9d48a'); p('Block 0 > 6', 780, 143, 19, 'it', '#a9d48a'); p('Armor +1 > 0', 898, 143, 19, 'it', RED)
    for n, x in (('Isaut', 250), ('Bede', 1344), ('Thibault', 1504)): p(n, x, 660, 21, 'sc', a=.8 * f + .1)
    T = [('Gatebreaker', ['+2 Might, 6 Block'], GOLD), ('Thorned Mail', ['+4 max HP, 3 Thorns'], BLUE), ("Eel's Tooth", ['+1 Might'], BLUE), ('Stormglass Blade', ["only Thibault's"], DIM)]
    if eq: T[0] = ("Templar's Hammer", ['back in the satchel'], BLUE)
    for i, ((id, x, y, m), (n, t, c)) in enumerate(zip(SPARE, T)): p(n, x, 922, 19, 'sc', c, a=1 if i == 0 else f); [p(q, x, 943, 16, 'it', a=1 if i == 0 else f) for q in t]
    for t, x, y in (('6 bread', 172, 852), ('4 light', 286, 852), ('2 linen', 116, 942), ('3 tools', 244, 942), ('Lantern', 1352, 852), ('Pearl', 1448, 852), ('Hourglass', 1376, 942), ('Psalter', 1494, 942), ('Iron', 1262, 832), ('Haste', 1262, 916)): p(t, x, y, 16, 'sc', a=f)
    p('145 gold', 116, 984, 16, 'sc', GOLD, al='l', a=f); p('her deck, 14', 396, 976, 16, 'sc', al='l', a=f); p('Wineskin, Frost', 1062, 974, 16, 'sc', al='l', a=f); W.link('Back to the map', 1330, 978, 25); return W.im


if __name__ == '__main__': a = sys.argv[1:]; save(words(picture(a[1], float(a[2]) if len(a) > 2 else 1.0), a[1]), a[0])
