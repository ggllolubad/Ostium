"""Idea A, "Across the blanket": one hero sits opposite, their four things between you, the satchel at your hand. python3 a_blanket.py out.jpg main|equip [scale]"""
from invkit import *
TOP = 1.034; CAM = dict(cx=-.02, cz=2.32481, E=2.73395, HZ=500.0, FL=1380.0, th=0.0, ph=.8993)
LIGHT = dict(lamps=[[[-.02, 2.0, 3.95], '#ffae66', 3.7, .06, 1.7], [[-.2, 2.45, 2.55], '#ffcf9a', .85, .1, .3], [[1.6, 2.4, 1.2], '#a8b4d4', .35, .35, .11]], amb=[.034, .034, .042], expo=1.4, vig=1.05, focus=[0, .05])
C = tc.Cam(**CAM); P = lambda *q, y=TOP: tk.lay(C, q, y)
SLOT = ((452, 364), (686, 358), (922, 366), (1146, 366)); ROLL = ((330, 232), (1268, 232), (1290, 598), (308, 598))
WOOL = lambda s, a=.0042: (lambda x, z: a * (1 + geo.fbm(np.stack([x * 4, z * 5, 0 * x], -1), s, 2)))


def FOLD(x, z):
    # it has been folded in eight so long that the folds stay
    h = WOOL(9, .0035)(x, z)
    for a, w, k in ((-.62, .016, .0052), (.02, .014, .0040), (.66, .016, .0055)): h = h + k * np.exp(-((x - a - .012 * np.sin(z * 5 + a * 9)) / w) ** 2)
    for a, w, k in ((2.86, .014, .0050), (3.55, .015, .0050), (4.22, .014, .0050)): h = h + k * np.exp(-((z - a - .010 * np.sin(x * 4 + a)) / w) ** 2)
    return h


def ground(S):
    # flags under it, then the company's camp blanket: brown wool, two red bands, a patch, fringe
    r = rng(3); B = []
    for i in range(-3, 4):
        for j in range(5):
            x0, z0 = i * .62 + (j % 2) * .3, 2.55 + j * .52; B.append(box(x0 + .012, x0 + .608, TOP - .14, TOP - .030 + r.normal() * .003, z0 + .012, z0 + .508, .014, (8, 1, 7), .006, int(r.integers(1e6)), 5))
    S.add(add(B), 'stone', '#4a4a4c', '#36343a', (.2, .8, .3), shine=.05)
    q = P((38, 96), (1560, 92), (1668, 1060), (-66, 1060)); S.add(tk.sheet(tk.ragged(q, .02, .006, 11), TOP - .022, .010, FOLD, .020, 5, .010), 'cloth', '#4c3d2f', '#33271c', (0, 640, .3, .06), shine=.02)
    for a, b, c, d in ((104, 162, 24, 96), (1440, 1498, 1510, 1582)): S.add(tk.sheet(tk.ragged(P((a, 97), (b, 97), (d, 1060), (c, 1060)), .02, .002, 13 + a), TOP - .0105, .0015, FOLD, .020, 6), 'cloth', '#4c1d18', '#30110f', (0, 640, .3, .08), shine=.02)


def roll(S):
    """her own cloth: a green wool square with a hem, four places stitched on it"""
    S.add(tk.sheet(tk.ragged(P(*ROLL), .016, .004, 31), TOP + .001, .004, WOOL(41, .0024), .015, 7, .004), 'cloth', '#2b372a', '#1c251b', (0, 620, .2, .05), shine=.02)
    q = P((350, 250), (1250, 250), (1270, 582), (330, 582)); S.add(tk.stitches(np.concatenate([tk.ragged(q, .02, .001, 3), tk.ragged(q, .02, .001, 3)[:1]]), TOP + .0098, .016, .010, .0016), 'straw', '#a08a56', '#6e5c38', ink=.4)


def place(S, k, lit=False):
    """an empty place: the thing's outline in running stitch"""
    x, y = SLOT[k]; t = np.linspace(0, 2 * np.pi, 60)[:-1]; w, h = ((88, 92), (92, 100), (70, 74), (70, 74))[k]; q = P(*[(x + np.sign(np.cos(a)) * abs(np.cos(a)) ** .72 * w, y + np.sign(np.sin(a)) * abs(np.sin(a)) ** .72 * h) for a in t])
    m = tk.stitches(np.concatenate([q, q[:1]]), TOP + .0098, .016, .011, .0024 if lit else .0017); S.add(m, 'emit' if lit else 'straw', '#ffc860' if lit else '#b7a578', '#ffb040' if lit else '#7c6c48', (1.5,) if lit else (0, 0, 0), ink=.4)


def pouch(S, x, y, rune=None, k=1.0):
    """a socket: a little leather keeper sewn to the cloth beside the thing; the rune stone is thrust into it"""
    S.add(tk.sheet(tk.ragged(P((x - 34 * k, y - 32 * k), (x + 34 * k, y - 33 * k), (x + 36 * k, y + 36 * k), (x - 36 * k, y + 37 * k)), .012, .0008, int(x) + 3), TOP + .004, .002, lambda a, b: 0 * a, .010, 4, .001), 'cloth', '#33402c', '#222c1e', (0, 620, .1, .05), shine=.02) if k < 1 else None
    q = P((x - 25 * k, y - 22 * k), (x + 25 * k, y - 24 * k), (x + 27 * k, y + 26 * k), (x - 27 * k, y + 28 * k)); S.add(tk.sheet(tk.ragged(q, .008, .0005 if k < 1 else .001, int(x)), TOP + .007, .003, lambda a, b: 0 * a + .001, .008, 4, .002), 'leather' if k == 1 else 'cloth', '#5a3a22' if k == 1 else '#4e3018', '#3a2416', shine=.15 if k == 1 else .05); S.add(tk.stitches(np.concatenate([q * .86 + q.mean(0) * .14, (q * .86 + q.mean(0) * .14)[:1]]), TOP + .013, .007, .005, .0010), 'straw', '#a8925e', ink=.3)
    if rune: thing(S, rune, x, y, .098, TOP + .012)


def her(S, give=False):
    """Isaut across from you: hands and wrapped forearms, the rag skirt over her knees"""
    SK = ('#c08c6a', '#8f5c44'); lap = lambda u, v: (lambda x, z: (x, TOP - .015 + .17 * np.exp(-((np.abs(x) - .36) / .17) ** 2 - ((z - 5.12) / .22) ** 2) + .10 * np.clip((z - 4.9) * 2, 0, 1) + .012 * np.sin(x * 46 + 5 * np.sin(z * 5)) * np.clip((z - 4.78) * 5, 0, 1) + .006 * geo.fbm(np.stack([x * 14, z * 9, 0 * x], -1), 5, 3), z))((u - .5) * 1.5, 4.80 + v * 1.0 + .035 * np.sin(u * 31) * (1 - v) + .02 * np.sin(u * 77 + 2) * (1 - v))
    S.add(thick(grid(lap, 110, 60), .006), 'cloth', '#2e4030', '#1c281e', (0, 380, 0, .08), shine=.03)
    for (sx, sy), fwd, left, up in ((((548, 112) if not give else (470, 214)), ((.24, -1) if not give else (-.03, -1)), False, give), ((1082, 112), (-.22, -1), True, False)):
        s = 1 if left else -1; c = C.at(sx, sy, TOP)
        if up:       # she has it by the crown: the palm on top, the fingers down over the brow
            H = S.hold; t = H[H[:, 1] > H[:, 1].max() - .02].mean(0); hy = H[:, 1].max(); c = A((t[0] + .004, hy, t[2] + .085)); w = fk.hand(S, (c[0], c[2]), fwd, left, hy - .016, SK, 1.0, curl=1.0, spread=1.25, bony=.75, fat=.96, grime=.5, tilt=14)
        else: w = fk.hand(S, (c[0], c[2]), fwd, left, TOP + .010, SK, 1.0, curl=.42, spread=.8, bony=.75, fat=.96, grime=.5)
        e = (s * .42, 1.36, c[2] + .30); out = fk.forearm(S, w, e, (s * .30, 1.70, c[2] + .52), SK, r=(.0245, .036, .042, .055))
        R = [rope([out(t + .010 * np.sin(a), a, .0035) for a in np.linspace(0, 2 * np.pi, 22)], .0036, 1) for t in ((.10, .135, .17, .36, .40) if left else (.12, .16, .33, .37, .41, .45))]; S.add(add(R), 'straw', '#b39c66', '#7c6a44', ink=.7)
        sl = lambda u, v: (lambda t, a: tuple(np.moveaxis(np.array([[out(min(1.0, tt), aa, .012 + .016 * tt + .007 * np.sin(aa * 5 + 2)) for tt, aa in zip(r1, r2)] for r1, r2 in zip(t, a)]), -1, 0)))((.42 if left else .66) + (.58 if left else .34) * v + .05 * np.sin(u * 40) * (1 - v), u * 2 * np.pi)
        S.add(thick(grid(sl, 40, 7), .004), 'cloth', '#34482f', '#203022', (0, 380, 0, .08), shine=.03)


def palm_up(S, o, fwd, left, skin):
    F = A((fwd[0], -.10, fwd[1]), float); F /= np.linalg.norm(F); U = A((0, -1., 0)); U = U - F * (U @ F); U /= np.linalg.norm(U); X = np.cross(U, F) * (-1 if left else 1); f, J, T = fk.hand_f(.62, 1.1, .3, .96)
    m = sdf(f, (-.092, -.006, -.060), (.072, .066, .200), .0023); m.V += .0005 * geo.fbm(m.V * 300, 3, 2)[:, None] * A((0, 1, 0)); S.add(m.place(o, X, U, F), 'skin', skin[0], skin[1], shine=.18, ink=.9); return A(o) + U * .024 - F * .012


SPARE = (('w_witch_skull', 716, 742, .235), ('a_hauberk', 886, 742, .27), ('t_eel_tooth', 1046, 746, .20), ('w_stormglass_blade', 1204, 742, .235))
def build(state):
    S = scene(CAM, LIGHT); eq = state == 'equip'; ground(S); roll(S)
    if not eq: thing(S, 'w_coffin_nail', *SLOT[0], .30, TOP + .010)
    else: place(S, 0, True)
    thing(S, 'a_pilgrim_robes', *SLOT[1], .27, TOP + .010); thing(S, 't_tooth_charm', *SLOT[2], .215, TOP + .010); place(S, 3)
    if not eq: pouch(S, SLOT[0][0] + 84, SLOT[0][1] + 66, None)
    pouch(S, SLOT[1][0] + 96, SLOT[1][1] + 62, 'r_salt')
    c = C.at(470, 812, TOP); satchel(S, (c[0], c[2]), TOP, 6, .74)
    for id, x, y, m in SPARE:
        if not (eq and id == 'w_witch_skull'): thing(S, id, x, y, m, TOP + .004)
    for x, y in ((782, 790), (966, 790), (1034, 796), (1262, 790)): pouch(S, x, y, None, .80)
    eq or pouch(S, 782, 744, None, .80)
    if eq: pouch(S, 430, 424, None, .8); pouch(S, 478, 424, None, .8); thing(S, 'w_coffin_nail', 716, 742, .27, TOP + .004); c = C.at(452, 352, TOP + .10); S.hold = lay(S, 'w_witch_skull', (c[0], 0, c[2]), TOP + .10, .262, tilt=-14)
    her(S, eq)
    # what everyone lives on, at your left; what the company was given, at your right
    for id, x, y, m in (('food_3', 118, 262, .205), ('light_2', 240, 262, .19), ('medicine_2', 112, 432, .18), ('tools_2', 238, 430, .185)): thing(S, id, x, y, m, TOP + .002)
    q = P((1330, 214), (1540, 212), (1558, 510), (1338, 512)); S.add(tk.sheet(tk.ragged(q, .016, .003, 51), TOP + .001, .003, WOOL(61, .002), .015, 8, .003), 'cloth', '#2b2730', '#1a171e', (0, 620, .2, .05), shine=.02)
    for id, x, y, m in (('rl_drowned_lantern', 1392, 276, .165), ('rl_black_pearl', 1492, 280, .145), ('rl_hourglass', 1396, 412, .155), ('rl_whetstone_psalter', 1500, 412, .155)): thing(S, id, x, y, m, TOP + .008)
    thing(S, 'purse_open', 152, 556, .135, TOP + .002); thing(S, 'coins_gold', 204, 574, .046, TOP + .003)
    belt(S, 1350, 656, TOP, 3, 62, .82); thing(S, 'fl_heal', 1381, 656, .11, TOP + .014, turn=62); thing(S, 'fl_frost', 1443, 656, .11, TOP + .014, turn=70)
    for id, x, y in (('r_iron', 1392, 782), ('r_haste', 1488, 784)): thing(S, id, x, y, .10, TOP + .004)
    S.deck = deck(S, 172, 730, TOP, size=.86); return S


def words(im, S, state):
    eq = state == 'equip'; W = Words(im); f = .5 if eq else 1.0; p = lambda *a, **k: W.put(*a, **dict(dict(a=f), **k))
    p('Isaut', 814, 196, 32, 'sc', GOLD, a=1); p('Hexweaver, level 3   ·   30% less stress', 814, 222, 17, 'it') if not eq else p('she can use this', 814, 222, 18, 'it', a=1)
    for k, t in enumerate(('weapon', 'armour', 'trinket', 'trinket')): (eq and k == 0) or p(t, SLOT[k][0], 262, 16, 'sc', DIM)
    N = [('Coffin Nail', ['+1 Might;', 'begin with 2 Thorns'], BLUE), ("Pilgrim's Robes", ['20% less stress; 1 Ward', 'Salt: 10% less stress'], BLUE), ('Tooth Charm', ['+3 max HP'], CREAM), ('an empty place', [], DIM)]
    if eq: N[0] = ("Witch's Skull", [], GOLD)
    for k, (n, t, c) in enumerate(N): p(n, SLOT[k][0], 490, 22, 'sc', c, a=1 if k == 0 else f); [p(q, SLOT[k][0], 516 + 20 * i, 18, 'it') for i, q in enumerate(t)]
    if eq: p('Might +1 > +2', 452, 516, 21, 'sc', '#a9d48a', a=1); p('Ward 0 > 2, draw 1 more', 452, 541, 18, 'it', '#a9d48a', a=1); p('Thorns 2 > 0', 452, 565, 18, 'it', RED, a=1)
    p('in the satchel', 880, 628, 18, 'it', CREAM)
    T = [("Witch's Skull", ['+2 Might, 2 Ward;', 'draw 1 more'], GOLD), ('Drowned Hauberk', ['+1 Armor, +6 max HP'], BLUE), ("Eel's Tooth", ['+1 Might'], BLUE), ('Stormglass Blade', ["only Thibault's"], DIM)]
    if eq: T[0] = ('Coffin Nail', ['back in the satchel'], BLUE)
    for (id, x, y, m), (n, t, c) in zip(SPARE, T): g = 1 if id == SPARE[0][0] else f; p(n, x, 828, 19, 'sc', c, a=g); [p(q, x, 850 + 19 * i, 17, 'it', a=g) for i, q in enumerate(t)]
    for t, x, y in (('6 bread', 118, 326), ('4 light', 240, 326), ('2 linen', 112, 484), ('3 tools', 238, 484)): p(t, x, y, 18, 'sc')
    p('her deck, 14', 172, 832, 19, 'sc'); p('relics, 4 of 6', 1444, 196, 18, 'sc'); p('145 gold', 172, 616, 18, 'sc', GOLD)
    for t, x, y in (('Lantern', 1392, 336), ('Pearl', 1492, 336), ('Hourglass', 1398, 472), ('Psalter', 1500, 472)): p(t, x, y, 16, 'sc')
    p('belt, 2 of 3', 1444, 602, 18, 'sc'); p('Wineskin', 1376, 706, 16, 'sc'); p('Frost', 1452, 706, 16, 'sc'); p('Iron', 1392, 828, 17, 'sc'); p('Haste', 1488, 828, 17, 'sc'); p('two runes', 1440, 850, 16, 'it', DIM)
    x = 24
    for key, n, hp, mx, st, on, note in (('bulwark', 'Gunnhild', 35, 42, 20, 0, ''), ('hexweaver', 'Isaut', 17, 34, 70, 1, 'Torn Tendon'), ('vessel', 'Bede', 9, 30, 104, 0 if eq else 2, ''), ('duelist', 'Thibault', 31, 36, 45, 0, '')): W.hero(x, 900, key, n, hp, mx, st, on, note); x += 296
    W.link('Back to the map', 1330, 950); return W.im


def main(a):
    out, state = a[0], a[1]; sc = float(a[2]) if len(a) > 2 else 1.0; S = build(state); im = Image.fromarray((np.clip(S.shot(sc, (0, 0, 1600, 1000), spp=1.5 if sc > 1 else .6), 0, 1) * 255 + .5).astype(np.uint8)); back = Image.open(os.path.join(ROOT, 'assets/art/ui/card/back.png')); im = warp_on(im, back, S.deck, np.array((.86, .72, .56)), sc)
    if state == 'equip':        # the rest steps back while something is in the hand
        im = dim(im, ((452, 380, 190, 260), (600, 620, 210, 220), (716, 760, 150, 130)), .50); g = cut(CAM, LIGHT, 'w_witch_skull', (560, 640), TOP + .15, .25)
        for dx, dy, a_, an, k in ((78, 30, .22, 38, .92), (22, -50, .34, 55, .96), (-40, -128, .50, 62, 1.0)): im = ghost(im, g, dx, dy, a_, blur=30, ang=an, k=k)
    im = dim(im, ((800, 480, 900, 620),), .62) if state != 'equip' else im
    save(words(im, S, state), out)
if __name__ == '__main__': main(sys.argv[1:])
