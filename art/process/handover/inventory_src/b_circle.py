"""Idea B, "Round the fire": the whole company at once, each with their things before them; what you take from the satchel you hand to a person. python3 b_circle.py out.jpg main|equip [scale]"""
from invkit import *
UP = 105      # the camp's own picture (handover/end_of_fight_and_camp_src: N_nave), moved up so that the blanket has room
CAM = dict(cx=.10, cz=1.60, E=1.30, HZ=500.0 - UP, FL=1150.0, th=0.0, ph=.25); C = tc.Cam(**CAM); TOP = 0.0; P = lambda *q, y=TOP: tk.lay(C, q, y)
LIGHT = dict(lamps=[[[.10, .55, 5.35], '#ff9a4a', 1.5, .10, .9], [[.10, 1.9, 4.5], '#ffb572', 1.7, .10, .5], [[.1, 1.7, 1.9], '#ffc890', .45, .15, .3]], amb=[.036, .040, .046], expo=1.35, vig=.75, focus=[0, .1])
W2 = lambda s, a: (lambda x, z: a * (1 + geo.fbm(np.stack([x * 4, z * 5, 0 * x], -1), s, 2)))
COL = {'bulwark': 214, 'hexweaver': 512, 'vessel': 1090, 'duelist': 1386}
HAVE = {'bulwark': ['w_templar_hammer', 'a_brigandine', 't_rosary', None], 'hexweaver': ['w_coffin_nail', 'a_pilgrim_robes', 't_tooth_charm', None], 'vessel': [0, 'a_shroud', 't_grave_moss', None], 'duelist': ['w_notched_rapier', 'a_oilskin', 't_salt_pouch', 't_candle_stub']}
NAMES = {'w_templar_hammer': "Templar's Hammer", 'a_brigandine': 'Brigandine', 't_rosary': 'Iron Rosary', 'w_coffin_nail': 'Coffin Nail', 'a_pilgrim_robes': "Pilgrim's Robes", 't_tooth_charm': 'Tooth Charm', 'a_shroud': 'Shroud', 't_grave_moss': 'Grave Moss', 'w_notched_rapier': 'Notched Rapier', 'a_oilskin': 'Oilskin Coat', 't_salt_pouch': 'Salt Pouch', 't_candle_stub': 'Candle Stub', 'w_stormglass_blade': 'Stormglass Blade'}
WHO = (('bulwark', 'Gunnhild', 35, 42, 20, ''), ('hexweaver', 'Isaut', 17, 34, 70, 'Torn Tendon'), ('vessel', 'Bede', 9, 30, 104, ''), ('duelist', 'Thibault', 31, 36, 45, ''))
PL = ((-70, 598), (72, 594), (-70, 708), (72, 706))
SPARE = (('w_witch_skull', 606, 846, .24), ('w_stormglass_blade', 800, 852, .34), ('a_hauberk', 1000, 850, .31))


def blanket(S):
    q = P((190, 512), (1410, 512), (1900, 1040), (-300, 1040)); f = lambda x, z: W2(9, .006)(x, z) + sum(k * np.exp(-((x - a - .02 * np.sin(z * 4 + a * 9)) / .022) ** 2) for a, k in ((-1.0, .010), (.12, .008), (1.2, .010))) + sum(k * np.exp(-((z - a - .015 * np.sin(x * 3 + a)) / .022) ** 2) for a, k in ((3.4, .010), (4.3, .010)))
    S.add(tk.sheet(tk.ragged(q, .03, .008, 11), .002, .010, f, .028, 5, .010), 'cloth', '#4c3d2f', '#33271c', (0, 520, .3, .06), shine=.02)
    for a, b, c, d in ((250, 296, -130, -40), (1304, 1350, 1640, 1730)): S.add(tk.sheet(tk.ragged(P((a, 514), (b, 514), (d, 1040), (c, 1040)), .03, .002, 13 + a), .0135, .0015, f, .028, 6), 'cloth', '#4c1d18', '#30110f', (0, 520, .3, .08), shine=.02)
    for k, (x, c) in zip(COL, ((214, ('#3b3d46', '#26272e')), (512, ('#2b372a', '#1c251b')), (1090, ('#7a705c', '#524a3b')), (1386, ('#4a201e', '#2f1413')))):      # each one's own cloth
        s = .985 if x < 800 else 1.015; q = P((x - 128, 552), (x + 128, 552), (x + 146 * (1 if x > 800 else .96), 752), (x - 146 * (.96 if x > 800 else 1), 752)); S.add(tk.sheet(tk.ragged(q, .02, .004, x), .022, .004, lambda a, b: f(a, b) * .9 + .001, .02, 7, .004), 'cloth', *c, (0, 620, .2, .05), shine=.02)


def empty(S, x, y, lit=False, w=46, h=36):
    t = np.linspace(0, 2 * np.pi, 50)[:-1]; q = P(*[(x + np.sign(np.cos(a)) * abs(np.cos(a)) ** .75 * w, y + np.sign(np.sin(a)) * abs(np.sin(a)) ** .75 * h) for a in t]); m = tk.stitches(np.concatenate([q, q[:1]]), .042, .020, .014, .0036 if lit else .0024); S.add(m, 'emit' if lit else 'straw', '#ffc860' if lit else '#b7a578', None, (1.5,) if lit else (0, 0, 0), ink=.4)


def build(state):
    eq = state == 'equip'; S = scene(CAM, LIGHT); blanket(S)
    for k, x in COL.items():
        for i, id in enumerate(HAVE[k]):
            px, py = x + PL[i][0], PL[i][1]
            if id is None: empty(S, px, py)
            elif id == 0: continue
            elif eq and id == 'w_notched_rapier': empty(S, px, py, True, 62, 44)
            else: thing(S, id, px, py + 12, {'w': .30, 'a': .27, 't': .215}[id[0]] * {'t_candle_stub': .8, 't_grave_moss': .85, 't_salt_pouch': .95}.get(id, 1), .038, tilt=-16)
    c = C.at(800, 742, 0); satchel(S, (c[0], c[2]), .02, 4, 1.10)
    for id, x, y, m in SPARE:
        if not (eq and id == 'w_stormglass_blade'): thing(S, id, x, y, m * .92, .02, tilt=-14)
    if eq: thing(S, 'w_notched_rapier', 800, 852, .30, .02, tilt=-14)
    for id, x, y, m in (('food_3', 82, 868, .195), ('light_2', 206, 872, .18), ('medicine_2', 324, 874, .17), ('tools_2', 440, 876, .175), ('r_iron', 1124, 852, .095), ('r_haste', 1184, 864, .095), ('rl_drowned_lantern', 1272, 872, .15), ('rl_black_pearl', 1358, 876, .13), ('rl_hourglass', 1446, 874, .145), ('rl_whetstone_psalter', 1534, 876, .145)): thing(S, id, x, y, m, .02, tilt=-12)
    thing(S, 'purse_open', 52, 972, .105, .02, tilt=-10); thing(S, 'coins_gold', 92, 984, .042, .02); belt(S, 236, 966, .016, 3, 62, .62); thing(S, 'fl_heal', 267, 966, .10, .034, turn=62); thing(S, 'fl_frost', 329, 966, .10, .034, turn=70); return S


def picture(state, sc):
    eq = state == 'equip'; src = os.path.join(ROOT, 'art/process/handover/end_of_fight_and_camp_src/backgrounds/N_nave.webp'); b = Image.open(src).convert('RGB'); bg = Image.new('RGB', (1600, 1000)); bg.paste(b, (0, -UP)); bg = bg.resize((int(1600 * sc), int(1000 * sc)), Image.LANCZOS)
    z = np.asarray(bg, np.float32); y, x = np.mgrid[0:z.shape[0], 0:z.shape[1]] / sc; d = np.hypot((x - 800) / 620, (y - 440) / 400); k = 1 - .60 * np.clip((d - .30) / .9, 0, 1); bg = Image.fromarray(np.clip(z * k[..., None], 0, 255).astype(np.uint8))
    F = (800, 430)
    for key, xx, yy, fl in (('bulwark', 222, 458, False), ('hexweaver', 516, 442, False), ('vessel', 1086, 444, True), ('duelist', 1380, 458, True)):
        up = eq and key == 'duelist'; st = 1.45 if not eq else (2.6 if up else .55)
        figure(bg, key if up else 'rest_' + key, xx + (0 if not up else 10), yy, .64 if not up else .60, fl, F, power=st, reach=420, rim=1.1 if not eq or up else .4, amb=(.12, .14, .17) if not eq or up else (.06, .07, .09))
    S = build(state); im = over(bg, S, sc, spp=1.5 if sc > 1 else .6)
    if eq:
        im = dim(im, ((1386, 560, 200, 330), (1386, 330, 190, 260), (1130, 690, 260, 140), (800, 780, 230, 160)), .42); g = cut(CAM, LIGHT, 'w_stormglass_blade', (1000, 760), .30, .34)
        for dx, dy, a, an, k in ((-60, 10, .25, 25, .95), (56, -46, .45, 28, 1.0)): im = ghost(im, g, dx, dy, a, blur=36, ang=an, k=k)
        im = ghost(im, g, 190, -112, 1.0, k=1.12, tint=(1.12, 1.1, 1.05))
    return im


def words(im, state):
    eq = state == 'equip'; W = Words(im); p = W.put; far_ = lambda k: .5 if eq and k != 'duelist' else 1.0
    for key, n, hp, mx, st, note in WHO:
        x = COL[key]; x = x + 4; p(n, x - 134, 482, 22, 'sc', GOLD if eq and key == 'duelist' else CREAM, 'l', a=far_(key)); W.vial(x - 26, 474, 52, hp / mx, 'hp'); p('%d/%d' % (hp, mx), x + 60, 474, 16, 'sc', CREAM, 'l', a=far_(key)); W.vial(x - 26, 497, 52, st / 200, 'stress'); p(str(st), x + 60, 497, 16, 'sc', VIO, 'l', a=far_(key))
        if note: p(note, x - 134, 505, 15, 'it', RED, 'l', a=far_(key))
        for i, id in enumerate(HAVE[key]):
            if id == 0: p('no weapon:', x + PL[i][0], 594, 15, 'it', DIM, a=far_(key)); p('bare hands', x + PL[i][0], 611, 15, 'it', DIM, a=far_(key)); continue
            if eq and id == 'w_notched_rapier': continue
            p(NAMES[id] if id else 'free', x + PL[i][0], PL[i][1] + 52, 16, 'sc' if id else 'it', ({'w_templar_hammer': BLUE, 'w_coffin_nail': BLUE, 'a_pilgrim_robes': BLUE, 'a_shroud': GOLD, 't_grave_moss': BLUE, 't_candle_stub': BLUE}.get(id, CREAM)) if id else DIM, a=far_(key))
    T = [("Witch's Skull", ['+2 Might, 2 Ward', 'for Isaut'], GOLD), ('Stormglass Blade', ['+1 Might, 1 Momentum', 'for Thibault'], BLUE), ('Drowned Hauberk', ['+1 Armor, +6 max HP', 'for anyone'], BLUE)]
    if eq: T[1] = ('Notched Rapier', ['back in the satchel'], CREAM); p('Stormglass Blade', 1312, 640, 19, 'sc', BLUE); p('Might 0 > +1', 1312, 662, 19, 'sc', '#a9d48a')
    for (id, x, y, m), (n, t, c) in zip(SPARE, T): p(n, x, 912, 20, 'sc', c, a=1 if not eq or x == 800 else .55); [p(q, x, 933 + 18 * i, 16, 'it', CREAM, a=1 if not eq or x == 800 else .55) for i, q in enumerate(t)]
    a = .55 if eq else 1.0
    for t, x in (('6 bread', 82), ('4 light', 206), ('2 linen', 324), ('3 tools', 440)): p(t, x, 924, 17, 'sc', a=a)
    p('two runes', 1154, 906, 16, 'sc', a=a)
    for t, x in (('Lantern', 1272), ('Pearl', 1358), ('Hourglass', 1446), ('Psalter', 1534)): p(t, x, 918, 16, 'sc', a=a)
    p('145 gold', 116, 976, 16, 'sc', GOLD, a=a, al='l'); p('Wineskin, Frost', 454, 966, 16, 'sc', a=a, al='l'); W.link('Back to the map', 1330, 966); return W.im


if __name__ == '__main__': a = sys.argv[1:]; save(words(picture(a[1], float(a[2]) if len(a) > 2 else 1.0), a[1]), a[0])
