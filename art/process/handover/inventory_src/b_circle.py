"""Idea B, "Round the fire": the whole company at once, each with their things before them; what you take from the satchel you hand to a person. python3 b_circle.py out.jpg main|equip [scale]"""
from invkit import *
UP = 105      # the camp's own picture (handover/end_of_fight_and_camp_src: N_nave), moved up so that the blanket has room
CAM = dict(cx=.10, cz=1.60, E=1.30, HZ=500.0 - UP, FL=1150.0, th=0.0, ph=.25); C = tc.Cam(**CAM); TOP = 0.0; P = lambda *q, y=TOP: tk.lay(C, q, y)
LIGHT = dict(lamps=[[[.10, .55, 5.35], '#ff9a4a', 1.5, .10, .9], [[.10, 1.9, 4.5], '#ffb572', 1.7, .10, .5], [[.1, 1.7, 1.9], '#ffc890', .45, .15, .3]], amb=[.036, .040, .046], expo=1.35, vig=.75, focus=[0, .1])
W2 = lambda s, a: (lambda x, z: a * (1 + geo.fbm(np.stack([x * 4, z * 5, 0 * x], -1), s, 2)))
COL = {'bulwark': 194, 'hexweaver': 548, 'vessel': 1052, 'duelist': 1406}
HAVE = {'bulwark': ['w_templar_hammer', 'a_brigandine', 't_rosary', None], 'hexweaver': ['w_coffin_nail', 'a_pilgrim_robes', 't_tooth_charm', None], 'vessel': [0, 'a_shroud', 't_grave_moss', None], 'duelist': ['w_notched_rapier', 'a_oilskin', 't_salt_pouch', 't_candle_stub']}
NAMES = {'w_templar_hammer': "Templar's Hammer", 'a_brigandine': 'Brigandine', 't_rosary': 'Iron Rosary', 'w_coffin_nail': 'Coffin Nail', 'a_pilgrim_robes': "Pilgrim's Robes", 't_tooth_charm': 'Tooth Charm', 'a_shroud': 'Shroud', 't_grave_moss': 'Grave Moss', 'w_notched_rapier': 'Notched Rapier', 'a_oilskin': 'Oilskin Coat', 't_salt_pouch': 'Salt Pouch', 't_candle_stub': 'Candle Stub'}
WHO = (('bulwark', 'Gunnhild', 35, 42, 20, ''), ('hexweaver', 'Isaut', 17, 34, 70, 'Torn Tendon'), ('vessel', 'Bede', 9, 30, 104, ''), ('duelist', 'Thibault', 31, 36, 45, ''))
PL = ((-82, 586), (84, 582), (-82, 706), (84, 710)); NY = (642, 642, 764, 764)
SPARE = (('w_witch_skull', 560, 868, .21), ('w_stormglass_blade', 800, 872, .32), ('a_hauberk', 1040, 872, .26))


def blanket(S):
    q = P((150, 512), (1450, 512), (1960, 1040), (-360, 1040)); f = lambda x, z: W2(9, .006)(x, z) + sum(k * np.exp(-((x - a - .02 * np.sin(z * 4 + a * 9)) / .022) ** 2) for a, k in ((-1.0, .010), (.12, .008), (1.2, .010))) + sum(k * np.exp(-((z - a - .015 * np.sin(x * 3 + a)) / .022) ** 2) for a, k in ((3.4, .010), (4.3, .010)))
    S.add(tk.sheet(tk.ragged(q, .03, .008, 11), .002, .010, f, .028, 5, .010), 'cloth', '#4c3d2f', '#33271c', (0, 520, .3, .06), shine=.02)
    for a, b, c, d in ((190, 236, -200, -110), (1364, 1410, 1710, 1800)): S.add(tk.sheet(tk.ragged(P((a, 514), (b, 514), (d, 1040), (c, 1040)), .03, .002, 13 + a), .0135, .0015, f, .028, 6), 'cloth', '#4c1d18', '#30110f', (0, 520, .3, .08), shine=.02)
    for x, w0, w1, c in ((194, 162, 178, ('#3b3d46', '#26272e')), (548, 158, 164, ('#2b372a', '#1c251b')), (1052, 158, 164, ('#7a705c', '#524a3b')), (1406, 162, 178, ('#4a201e', '#2f1413'))):      # each one's own cloth
        q = P((x - w0, 540), (x + w0, 540), (x + w1, 754), (x - w1, 754)); S.add(tk.sheet(tk.ragged(q, .02, .004, x), .022, .004, lambda a, b: f(a, b) * .9 + .001, .02, 7, .004), 'cloth', *c, (0, 620, .2, .05), shine=.02)


def empty(S, x, y, lit=False, w=56, h=42):
    t = np.linspace(0, 2 * np.pi, 50)[:-1]; q = P(*[(x + np.sign(np.cos(a)) * abs(np.cos(a)) ** .75 * w, y + np.sign(np.sin(a)) * abs(np.sin(a)) ** .75 * h) for a in t]); m = tk.stitches(np.concatenate([q, q[:1]]), .042, .020, .014, .0036 if lit else .0024); S.add(m, 'emit' if lit else 'straw', '#ffc860' if lit else '#b7a578', None, (1.5,) if lit else (0, 0, 0), ink=.4)


def bundles(S):
    """what is not to be handed out now stays packed: the stores in a sack, the relics in their box, the belt over it. Press one and it is laid out"""
    c = C.at(212, 928, 0); pr.sack(S, c[0], .016, c[2], h=.19, w=.085, seed=4, ry=12); c = C.at(1385, 920, 0); b = kit.B(); W, H, D = .25, .105, .15; n = len(b.parts)
    b.wood(rbox(W, H, D, .008, (10, 4, 6), .004, 3).move(0, H / 2, 0), ('#5e4228', '#3e2b1b')); b.wood(rbox(W * 1.04, .034, D * 1.05, .010, (10, 2, 6), .004, 4).move(0, H + .017, 0), ('#6a4a2c', '#46301c'))
    for x in (-.082, .082): b.iron(add([rbox(.020, H + .040, .006, .002).move(x, (H + .038) / 2, -D / 2 - .006), rbox(.020, .006, D * 1.08, .002).move(x, H + .036, 0)]), .3)
    b.iron(rbox(.036, .044, .010, .004).move(0, H - .012, -D / 2 - .008), .15)
    a = np.radians(-10); R = A([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
    for m, *_ in b.parts: m.V = m.V @ R.T + (c[0], .016, c[2])
    put_in(S, b)


def build(state):
    eq = state == 'equip'; S = scene(CAM, LIGHT); blanket(S)
    for k, x in COL.items():
        for i, id in enumerate(HAVE[k]):
            px, py = x + PL[i][0], PL[i][1]
            if id is None: empty(S, px, py)
            elif id == 0: continue
            elif eq and id == 'w_notched_rapier': empty(S, px, py, True, 70, 46)
            else: thing(S, id, px, py + 12, {'w': .345, 'a': .325, 't': .27}[id[0]] * {'t_candle_stub': .60, 't_grave_moss': .84, 't_salt_pouch': .95, 'w_coffin_nail': .86}.get(id, 1), .038, tilt=-16)
    c = C.at(800, 742, 0); satchel(S, (c[0], c[2]), .02, 4, 1.0); bundles(S)
    for id, x, y, m in SPARE:
        if not (eq and id == 'w_stormglass_blade'): thing(S, id, x, y, m, .02, tilt=-14)
    if eq: thing(S, 'w_notched_rapier', 800, 872, .30, .02, tilt=-14)
    return S


def picture(state, sc):
    eq = state == 'equip'; src = os.path.join(ROOT, 'art/process/handover/end_of_fight_and_camp_src/backgrounds/N_nave.webp'); b = Image.open(src).convert('RGB'); bg = Image.new('RGB', (1600, 1000)); bg.paste(b, (0, -UP)); bg = bg.resize((int(1600 * sc), int(1000 * sc)), Image.LANCZOS)
    z = np.asarray(bg, np.float32); y, x = np.mgrid[0:z.shape[0], 0:z.shape[1]] / sc; d = np.hypot((x - 800) / 620, (y - 440) / 400); k = 1 - .60 * np.clip((d - .30) / .9, 0, 1); bg = Image.fromarray(np.clip(z * k[..., None], 0, 255).astype(np.uint8)); F = (800, 430)
    for key, xx, yy, fl in (('bulwark', 206, 450, False), ('hexweaver', 540, 438, False), ('vessel', 1066, 440, True), ('duelist', 1398, 450, True)):
        up = eq and key == 'duelist'; st = 1.45 if not eq else (2.4 if up else .55)
        if up: f, _ = posed('duelist', 'upperarm_n=30,forearm_n=-52,hand_n=-10,upperarm_f=-128,forearm_f=70,thigh_f=-14,thigh_n=16,shin_f=6,shin_n=-8', skip=('rapier', 'dagger')); figure(bg, f, 1400, yy + 4, .48, True, F, power=st, reach=420, amb=(.13, .15, .18))
        else: figure(bg, 'rest_' + key, xx, yy, .64, fl, F, power=st, reach=420, rim=1.1 if not eq else .4, amb=(.12, .14, .17) if not eq else (.06, .07, .09))
    S = build(state); im = over(bg, S, sc, spp=1.5 if sc > 1 else .6)
    if eq:
        im = dim(im, ((1406, 620, 215, 230), (1400, 330, 190, 260), (1010, 880, 420, 130), (800, 720, 190, 180)), .42); g = cut(CAM, LIGHT, 'w_stormglass_blade', (1100, 900), .06, .34)
        for dx, dy, a, an, k in ((-170, -14, .30, 4, .95), (-40, -30, .42, 12, 1.0), (50, -44, .5, 28, 1.0)): im = ghost(im, g, dx, dy, a, blur=34, ang=an, k=k)
        im = ghost(im, g, 132, -58, 1.0, k=1.12, tint=(1.12, 1.1, 1.05))
    return im


def words(im, state):
    eq = state == 'equip'; W = Words(im); p = W.put; far_ = lambda k: .5 if eq and k != 'duelist' else 1.0
    for key, n, hp, mx, st, note in WHO:
        x = COL[key]; f = far_(key); p(n, x - 142, 478, 24, 'sc', GOLD if eq and key == 'duelist' else CREAM, 'l', a=f); W.vial(x - 18, 470, 60, hp / mx, 'hp'); p('%d/%d' % (hp, mx), x + 76, 470, 17, 'sc', CREAM, 'l', a=f); W.vial(x - 18, 495, 60, st / 200, 'stress'); p(str(st), x + 76, 495, 17, 'sc', VIO, 'l', a=f)
        if note: p(note, x - 142, 503, 16, 'it', RED, 'l', a=f)
        for i, id in enumerate(HAVE[key]):
            if id == 0: p('no weapon:', x + PL[i][0], 580, 17, 'it', DIM, a=f); p('bare hands', x + PL[i][0], 599, 17, 'it', DIM, a=f); continue
            if eq and id == 'w_notched_rapier': continue
            p(NAMES[id] if id else 'free', x + PL[i][0], NY[i], 18, 'sc' if id else 'it', ({'w_templar_hammer': BLUE, 'w_coffin_nail': BLUE, 'a_pilgrim_robes': BLUE, 'a_shroud': GOLD, 't_grave_moss': BLUE, 't_candle_stub': BLUE}.get(id, CREAM)) if id else DIM, a=f)
    if eq: p('Might 0 > +1', COL['duelist'] + PL[0][0], 586, 21, 'sc', '#a9d48a'); p('Stormglass Blade', COL['duelist'] + PL[0][0], 642, 18, 'sc', BLUE)
    T = [("Witch's Skull", '+2 Might, 2 Ward; for Isaut', GOLD), ('Stormglass Blade', '+1 Might, 1 Momentum; for Thibault', BLUE), ('Drowned Hauberk', '+1 Armor, +6 max HP; for anyone', BLUE)]
    if eq: T[1] = ('Notched Rapier', 'back in the satchel', CREAM)
    for (id, x, y, m), (n, t, c) in zip(SPARE, T): p(n, x, 930, 21, 'sc', c, a=1 if not eq or x == 800 else .55); p(t, x, 952, 16, 'it', CREAM, a=1 if not eq or x == 800 else .55)
    a = .55 if eq else 1.0; p('stores', 210, 962, 19, 'sc', a=a); p('6 bread, 4 light, 2 linen, 3 tools, 145 gold', 40, 984, 16, 'it', al='l', a=a); p('relics, belt, runes', 1385, 946, 19, 'sc', a=a); W.link('Back to the map', 1330, 976, 25); return W.im


if __name__ == '__main__': a = sys.argv[1:]; save(words(picture(a[1], float(a[2]) if len(a) > 2 else 1.0), a[1]), a[0])
