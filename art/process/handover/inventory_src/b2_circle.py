"""Idea B as Cole chose it (2026-12-24), its weak sides mended: larger things and names, belt, runes and relics in sight; handing on and taking off; and the same circle on the way, round a lantern in the room they stand in.
python3 b2_circle.py out.jpg fire|way main|pass|off [scale]"""
from invkit import *
import b_circle as B1
UP = 190; CAM = dict(B1.CAM, HZ=500.0 - UP); C = tc.Cam(**CAM); P = lambda *q, y=0.0: tk.lay(C, q, y); W2 = B1.W2
FIRE = dict(lamps=[[[.10, .55, 5.35], '#ff9a4a', 1.5, .10, .9], [[.10, 1.9, 4.5], '#ffb572', 1.8, .10, .5], [[.1, 1.7, 1.7], '#ffc890', .55, .15, .3]], amb=[.036, .040, .046], expo=1.35, vig=.70, focus=[0, .12])
WAY = dict(lamps=[[[.10, .40, 5.30], '#ffb060', 1.0, .05, .9], [[.10, 1.9, 4.4], '#d8d2c4', 1.45, .14, .5], [[.1, 1.7, 1.7], '#c8d0d8', .60, .15, .3], [[-3.5, 3.4, 5.5], '#9ab8d0', 1.1, .25, .12]], amb=[.050, .058, .066], expo=1.35, vig=.70, focus=[0, .12])
COL = {'bulwark': 196, 'hexweaver': 548, 'vessel': 1052, 'duelist': 1404}; HAVE = dict(B1.HAVE); PL = ((-78, 486), (80, 484), (-82, 622), (84, 622)); NY = (544, 544, 688, 688); TINT = {'bulwark': ('#3b3d46', '#26272e'), 'hexweaver': ('#2b372a', '#1c251b'), 'vessel': ('#6a6250', '#484133'), 'duelist': ('#4a201e', '#2f1413')}
NINE = (('w_witch_skull', 462, 772, .155, "Witch's Skull", GOLD), ('w_stormglass_blade', 628, 778, .235, 'Stormglass Blade', BLUE), ('a_hauberk', 800, 772, .185, 'Hauberk', BLUE), ('t_eel_tooth', 968, 778, .155, "Eel's Tooth", BLUE), ('a_brigandine', 1132, 774, .185, 'Brigandine', CREAM), ('w_rag_poppet', 528, 892, .145, 'Rag Poppet', CREAM), ('t_pearl_of_ysolde', 706, 890, .14, 'Pearl of Ysolde', GOLD), ('t_hangmans_knot', 884, 888, .145, "Hangman's Knot", BLUE), ('w_cracked_retort', 1062, 890, .15, 'Cracked Retort', CREAM))
SPARE = (('w_witch_skull', 492, 782, .225, "Witch's Skull", '+2 Might, 2 Ward', 'for Isaut', GOLD), ('w_stormglass_blade', 700, 786, .325, 'Stormglass Blade', '+1 Might, 1 Momentum', 'for Thibault', BLUE), ('a_hauberk', 908, 784, .27, 'Drowned Hauberk', '+1 Armor, +6 max HP', 'for anyone', BLUE), ('t_eel_tooth', 1108, 786, .215, "Eel's Tooth", '+1 Might', 'for anyone', BLUE))
RAR = {'w_templar_hammer': BLUE, 'w_coffin_nail': BLUE, 'a_pilgrim_robes': BLUE, 'a_shroud': GOLD, 't_grave_moss': BLUE, 't_candle_stub': BLUE}
STORES = (('food', 58, '6'), ('light', 150, '4'), ('medicine', 242, '2'), ('tools', 326, '3'), ('coins_gold', 404, '145'))
MOVE = {'pass': ('t_rosary', 'bulwark', 2), 'off': ('t_salt_pouch', 'duelist', 2)}


def cloths(S):
    q = P((150, 416), (1450, 416), (2150, 1040), (-550, 1040)); f = lambda x, z: W2(9, .006)(x, z) + sum(k * np.exp(-((x - a - .02 * np.sin(z * 4 + a * 9)) / .022) ** 2) for a, k in ((-1.0, .010), (.12, .008), (1.2, .010))) + sum(k * np.exp(-((z - a - .015 * np.sin(x * 3 + a)) / .022) ** 2) for a, k in ((3.4, .010), (4.3, .010)))
    S.add(tk.sheet(tk.ragged(q, .03, .008, 11), .002, .010, f, .028, 5, .010), 'cloth', '#4c3d2f', '#33271c', (0, 520, .3, .06), shine=.02)
    for a, b, c, d in ((190, 236, -340, -230), (1364, 1410, 1830, 1940)): S.add(tk.sheet(tk.ragged(P((a, 418), (b, 418), (d, 1040), (c, 1040)), .03, .002, 13 + a), .0135, .0015, f, .028, 6), 'cloth', '#4c1d18', '#30110f', (0, 520, .3, .08), shine=.02)
    for k, x in COL.items(): w0, w1 = (160, 172); q = P((x - w0, 434), (x + w0, 434), (x + w1, 708), (x - w1, 708)); S.add(tk.sheet(tk.ragged(q, .02, .004, x), .022, .004, lambda a, b: f(a, b) * .9 + .001, .02, 7, .004), 'cloth', *TINT[k], (0, 620, .2, .05), shine=.02)
    q = P((1262, 744), (1546, 742), (1580, 942), (1268, 944)); S.add(tk.sheet(tk.ragged(q, .02, .003, 51), .022, .003, lambda a, b: f(a, b) * .9 + .001, .02, 8, .003), 'cloth', '#2b2730', '#1a171e', (0, 620, .2, .05), shine=.02)


def lantern(S):
    """on the way no fire is lit: their lantern stands in the middle"""
    c = C.at(800, 398, 0); n0 = len(S.obj); pr.lantern(S, (c[0], .150, c[2]), .40, k=0, s=.86, ry=16); warm = render.col('#ffa040'); S.lamps[-1:] = S.lamps[-1:]; S.obj[n0:] = [(o[0], warm if o[0] in (render.KIND['emit'], render.KIND['glass']) else o[1], *o[2:]) for o in S.obj[n0:]]; S.lant = (n0, len(S.obj))


def build(where, act):
    S = scene(CAM, FIRE if where == 'fire' else WAY); cloths(S); mv = MOVE.get(act); where == 'way' and lantern(S)
    for k, x in COL.items():
        for i, id in enumerate(HAVE[k]):
            px, py = x + PL[i][0] + (8 if id == 'w_templar_hammer' else 0), PL[i][1]
            if id == 0: continue
            if id is None or (mv and mv[1:] == (k, i)): B1.P = P; B1.empty(S, px, py, bool(mv) and (mv[1:] == (k, i) and act == 'off' or act == 'pass' and k == 'hexweaver' and i == 3), 60, 40); continue
            thing(S, id, px, py + 12, {'w': .345, 'a': .315, 't': .262}[id[0]] * {'t_candle_stub': .62, 't_grave_moss': .84, 't_salt_pouch': .95, 'w_coffin_nail': .86, 'w_templar_hammer': .88, 'a_oilskin': .94}.get(id, 1), .038, tilt=-16)
    c = C.at(800, 668, 0); satchel(S, (c[0], c[2]), .02, 4, .98)
    for id, x, y, m, *_ in (NINE if act == 'nine' else SPARE): thing(S, id, x, y + (0 if act == 'nine' else 8), m, .02, tilt=-14)
    belt(S, 84, 778, .016, 3, 88, .80); thing(S, 'fl_heal', 128, 780, .125, .034, turn=62); thing(S, 'fl_frost', 216, 780, .125, .034, turn=70)
    for id, x, y in (('r_iron', 110, 866), ('r_haste', 206, 868)): thing(S, id, x, y, .115, .02, tilt=-20)
    for id, x, y, m in (('rl_drowned_lantern', 1340, 786, .130), ('rl_black_pearl', 1486, 788, .125), ('rl_hourglass', 1344, 886, .122), ('rl_whetstone_psalter', 1498, 888, .118)): thing(S, id, x, y, m, .036, tilt=-14)
    for id, x, _ in STORES: thing(S, id, x, 958, .10 if id != 'coins_gold' else .055, .02, tilt=-14)
    return S


def ground(where, sc):
    k = lambda *q: tuple(int(v * sc) for v in q); bg = Image.new('RGB', k(1600, 1000))
    if where == 'fire': b = Image.open(os.path.join(ROOT, 'art/process/handover/end_of_fight_and_camp_src/backgrounds/N_nave.webp')).convert('RGB').resize(k(1600, 1000), Image.LANCZOS); bg.paste(b, k(0, -UP)); night, far_ = .60, .30
    else:      # the fight room they stand in, as it is in the game: its painting and the floor under it
        r = os.path.join(ROOT, 'assets/art/rooms/belfry_'); a = Image.open(r + 'far.webp').convert('RGBA'); [a.alpha_composite(Image.open(r + l + '.webp').convert('RGBA').resize(a.size)) for l in ('mid',)]; z = 1.10; W = 1480 * z; a = a.convert('RGB').resize(k(W, 480 * z), Image.LANCZOS); lo = Image.open(r + 'low.webp').convert('RGB').resize(k(W, 156 * z), Image.LANCZOS); X, Y = 800 - W / 2, 372 - 446 * z; bg.paste(lo, k(X, Y + 468 * z)); bg.paste(a, k(X, Y)); night, far_ = .34, .5
    z = np.asarray(bg, np.float32); y, x = np.mgrid[0:z.shape[0], 0:z.shape[1]] / sc; d = np.hypot((x - 800) / 620, (y - 355) / 400); g = 1 - night * np.clip((d - far_) / .9, 0, 1); z = z * g[..., None]
    if where == 'way': q = np.clip(1 - np.hypot((x - 800) / 330, (y - 372) / 150), 0, 1) ** 1.5; z = z * (1 + 1.1 * q[..., None] * np.array((1.25, .85, .45))) + q[..., None] * np.array((38, 22, 8))
    return Image.fromarray(np.clip(z, 0, 255).astype(np.uint8))


def picture(where, act, sc):
    bg = ground(where, sc); F = (800, 340); mv = MOVE.get(act); lit = {'pass': ('bulwark', 'hexweaver'), 'off': ('duelist',)}.get(act)
    for key, xx, yy, fl in (('bulwark', 206, 364, False), ('hexweaver', 536, 352, False), ('vessel', 1070, 354, True), ('duelist', 1398, 364, True)):
        on = lit is None or key in lit; amb = (.12, .14, .17) if where == 'fire' else (.30, .34, .38); amb = amb if on else ((.44, .50, .58) if where == 'fire' else (.50, .57, .66)); figure(bg, 'rest_' + key, xx, yy, .66, fl, F, gray=.35 if on else .62, power=(1.45 if where == 'fire' else 1.15) * (1.0 if on and not lit else (1.35 if on else .12)), reach=420 if where == 'fire' else 300, rim=1.1 if on else .3, amb=amb)
    S = build(where, act); im = over(bg, S, sc, spp=1.5 if sc > 1 else .6)
    if where == 'way': o_ = np.asarray(S.g['oid']); q = np.asarray(im, np.float32).copy(); pane = (o_ >= S.lant[0]) & (o_ < S.lant[1]) & np.isin(S.ok[np.maximum(o_, 0)], (render.KIND['glass'], render.KIND['emit'])); yy, xx = np.nonzero(pane); d_ = np.clip(np.hypot((xx - xx.mean()) / max(np.ptp(xx) * .55, 1), (yy - yy.min() - np.ptp(yy) * .62) / max(np.ptp(yy) * .75, 1)), 0, 1)[:, None]; q[pane] = np.array((255, 236, 170)) * (1 - d_) ** 1.2 + np.array((206, 112, 34)) * (1 - (1 - d_) ** 1.2); im = Image.fromarray(q.astype(np.uint8))
    L = FIRE if where == 'fire' else WAY
    if act == 'pass':
        im = dim(im, ((196, 560, 205, 190), (548, 560, 205, 190), (206, 250, 170, 190), (540, 260, 160, 170), (372, 640, 260, 150)), .42); g = cut(CAM, L, 't_rosary', (200, 690), .30, .30)
        for dx, dy, a, an, k in ((-64, -18, .30, 14, .95), (10, 4, .42, 6, 1.0), (66, 4, .55, 0, 1.0)): im = ghost(im, g, dx, dy, a, blur=30, ang=an, k=k)
        im = ghost(im, g, 156, 0, 1.0, k=1.06, tint=(1.15, 1.1, 1.0))
    elif act == 'off':
        im = dim(im, ((1404, 560, 205, 190), (1398, 260, 180, 180), (800, 600, 170, 170), (1080, 670, 330, 130)), .42); M_, b_ = shoot.parts('t_salt_pouch'); all_ = b_.parts; b_.parts = all_[:5]; g = cut(CAM, L, 't_salt_pouch', (1290, 690), .30, .17); b_.parts = all_      # the pouch alone, without the salt that lies by it
        for dx, dy, a, an, k in ((-60, 34, .30, 10, .95), (-190, 52, .40, 0, 1.0), (-330, 26, .52, -20, 1.0)): im = ghost(im, g, dx, dy, a, blur=30, ang=an, k=k)
        im = ghost(im, g, -470, -92, 1.0, k=1.1, tint=(1.15, 1.1, 1.0))
    return im


def words(im, where, act):
    W = Words(im); p = W.put; lit = {'pass': ('bulwark', 'hexweaver'), 'off': ('duelist',)}.get(act); f_ = lambda k: 1.0 if lit is None or k in lit else .5; mv = MOVE.get(act); o = 1.0 if lit is None else .5
    for key, n, hp, mx, st, note in B1.WHO:
        x = COL[key]; f = f_(key); p(n, x - 150, 392, 25, 'sc', GOLD if lit and key in lit else CREAM, 'l', a=f); W.vial(x - 16, 384, 62, hp / mx, 'hp'); p('%d/%d' % (hp, mx), x + 80, 384, 18, 'sc', CREAM, 'l', a=f); W.vial(x - 16, 408, 62, st / 200, 'stress'); p(str(st), x + 80, 408, 18, 'sc', VIO, 'l', a=f)
        if note: p(note, x - 150, 418, 17, 'it', RED, 'l', a=f)
        for i, id in enumerate(HAVE[key]):
            X = x + PL[i][0]
            if id == 0: p('no weapon:', X, 486, 18, 'it', DIM, a=f); p('bare hands', X, 506, 18, 'it', DIM, a=f); continue
            if act == 'pass' and key == 'hexweaver' and i == 3: p('Iron Rosary', X, NY[i], 20, 'sc', GOLD); p('Block', X, 606, 20, 'sc', '#a9d48a'); p('0 > 4', X, 630, 20, 'sc', '#a9d48a'); continue
            if mv and mv[1:] == (key, i): p('free', X, NY[i], 19, 'it', DIM); p('Block' if act == 'pass' else '10% more', X, 606, 20 if act == 'pass' else 18, 'sc' if act == 'pass' else 'it', RED); p('4 > 0' if act == 'pass' else 'stress', X, 630, 20 if act == 'pass' else 18, 'sc' if act == 'pass' else 'it', RED); continue
            p(B1.NAMES[id] if id else 'free', X, NY[i], 20 if id else 19, 'sc' if id else 'it', RAR.get(id, CREAM) if id else DIM, a=f)
    if act == 'nine':
        for id, x, y, m, n, c in NINE: p(n, x, 826 if y < 800 else 938, 19, 'sc', c)
        d = ImageDraw.Draw(W.im); x0, y0, x1, y1 = 618, 842, 794, 952      # the one you point at: gilt corners, and what it does
        for cx, cy, sx, sy in ((x0, y0, 1, 1), (x1, y0, -1, 1), (x0, y1, 1, -1), (x1, y1, -1, -1)): d.line([((cx + 14 * sx) * W.k, cy * W.k), (cx * W.k, cy * W.k), (cx * W.k, (cy + 14 * sy) * W.k)], fill=(232, 191, 98), width=int(2.2 * W.k))
        p('rare: +5 max HP, 2 Ward, 20% less stress; for anyone', 800, 972, 19, 'it')
    else:
        for id, x, y, m, n, t, w, c in SPARE: p(n, x, 858, 22, 'sc', c, a=o); p(t, x, 881, 18, 'it', a=o); p(w, x, 902, 17, 'it', DIM, a=o)
    p('belt', 60, 738, 19, 'sc', al='l', a=o); p('Wineskin', 128, 820, 17, 'sc', a=o); p('Frost', 216, 820, 17, 'sc', a=o); p('runes, for the forge', 250, 868, 18, 'it', DIM, 'l', a=o); p('Iron', 110, 902, 17, 'sc', a=o); p('Haste', 206, 902, 17, 'sc', a=o)
    p('relics, 4 of 6', 1410, 728, 19, 'sc', a=o)
    for t, x, y in (('Lantern', 1340, 829), ('Pearl', 1486, 829), ('Hourglass', 1344, 926), ('Psalter', 1498, 926)): p(t, x, y, 17, 'sc', a=o)
    for _, x, n in STORES: p(n, x + 26, 960, 21, 'sc', GOLD if n == '145' else CREAM, 'l', a=o)
    if act == 'off': p('Salt Pouch', 800, 706, 22, 'sc', GOLD); p('into the satchel', 800, 728, 18, 'it')
    W.link('Back to the map', 1330, 960); return W.im


if __name__ == '__main__': a = sys.argv[1:]; save(words(picture(a[1], a[2], float(a[3]) if len(a) > 3 else 1.0), a[1], a[2]), a[0])
