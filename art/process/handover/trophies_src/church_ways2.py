"""The trophies in the church, second round (2026-12-24): relics in slots of stone, nothing before a door, each thing kept with its own door. Three ways:
  front  the gallery's own front, where little arches were already: every door has its slot right over it (the six below) or at its foot on the outer side of the rail (the nine above)
  loculi three small stone slots one over another in the wall beside each door, at breast height
  shrine a stone shrine in the nave as pilgrims walked up to: fifteen openings in the order of the doors
python3 church_ways2.py look out.jpg <way> <start|half|full> [scale x0 y0 x1 y1] | draw <way> <dir> | still <way> <state> <dir> <name> <scale> <x0 y0 x1 y1> (on GitHub)"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '../inventory_src')]
import church_ways as CW
from church_ways import *
import shell, table_shop as ts, shapely.geometry as sg
from shapely.ops import unary_union
ALL = [w for w, _ in UPPER] + [w for w, _ in LOWER]
STATE = {'start': ({}, {'drowned'}), 'half': (dict(CW.HAVE), {'drowned', 'rime', 'baths', 'pits', 'mire', 'barrow', 'foundry', 'pyre', 'hive', 'coast'}), 'full': ({w: 3 for w in ALL}, set(ALL))}
OPEN = set()


def things(S, w, spots, size, k=.10, lampz=.5):
    """what is there, and the outline of what is still missing (only at doors that are open)"""
    n = CW.HAVE.get(w, 0)
    if n: q = np.mean(spots, 0); S.lamp((q[0], q[1] + .30, q[2] - lampz), '#ffd2a0', k, .05, 4, 1.6)
    for id, p in zip(ids(w), spots): small(S, id, (p[0], 0, p[2]), p[1], size, 0)
    if w in OPEN:
        for id, p in zip(miss(w), spots[n:]): S.dust = getattr(S, 'dust', []) + [(id, tuple(p), size)]


# ---------------------------------------------------------------- 2 beside the door
def loculi(S):
    for row, y0 in ((LOWER, 0.), (UPPER, GY)):
        for w, x in row:
            s = -1 if x <= 0 else 1; up = y0 > 1; hw = .155 if up else .180; px = x + s * (W_ / 2 + .015 + hw); z = RZ - .20; st = RC.STONE[w]; a, h, b = 2 * hw - .07, .40, y0 + (.80 if up else .84); P_ = []
            H = [shell.arch(a, h, RC.SHAPE[w], 12, px, b + k * (h + .075)) for k in range(3)]; top = b + 3 * (h + .075)
            S.add(roughen(plate([(px - hw, b - .07), (px + hw, b - .07), (px + hw, top), (px - hw, top)], .06, .010, H), .003, 7, int(abs(x) * 40)).move(0, 0, z), 'stone', *st, (.2, .4, .5), tag='cell_' + w); S.add(box(px - hw + .01, px + hw - .01, b - .05, top - .01, z + .17, z + .19, .002), 'plain', '#14100e', ink=.3)
            P_ += [box(px + q * (hw - .012) - .012, px + q * (hw - .012) + .012, b - .07, top, z + .05, RZ, .003) for q in (-1, 1)] + [box(px - hw, px + hw, b + k * (h + .075) - .06, b + k * (h + .075), z + .03, RZ, .004) for k in range(4)] + [box(px - hw - .025, px + hw + .025, top, top + .05, z - .035, RZ, .012, (4, 1, 2), .003, 3), box(px - hw - .02, px + hw + .02, b - .13, b - .07, z - .025, RZ, .012, (4, 1, 2), .003, 5)]
            S.add(add(P_), 'stone', *st, (.2, .4, .5)); things(S, w, [(px, b + k * (h + .075) + .004, z + .04) for k in range(3)], a * 1.04, .05); light_candle(S, px, top + .05, z + .08, .11, CW.HAVE.get(w, 0) == 3, .28, .24)


# ---------------------------------------------------------------- the openings in the gallery's front
def tracery(cx, y, w, h, kind, n):
    """an opening with n small heads of the door's own shape, no posts between them"""
    a = w / n; f = lambda k: sg.Polygon(shell.arch(a + .004, h, kind, 12, cx - w / 2 + (k + .5) * a, y)).buffer(0); return np.asarray(unary_union([f(k) for k in range(n)] + [sg.box(cx - w / 2, y, cx + w / 2, y + h * .5)]).simplify(.002).exterior.coords)[:-1]


def cell(S, w, cx, y, wd, h, z, d=.26, n=3, rim=.045, em_k=1.0):
    """a place in the front: framed in its door's stone, its back dark, a red cloth, its door's sign small on the sill"""
    st = RC.STONE[w]; o = tracery(cx, y, wd, h, RC.SHAPE[w], n); W, H = wd / 2 + rim, h + rim
    S.add(roughen(plate([(cx - W, y - .05), (cx + W, y - .05), (cx + W, y + H), (cx - W, y + H)], .07, .010 if n > 1 else .003, [o]), .003 if n > 1 else 0, 7, int(abs(cx) * 50)).move(0, 0, z), 'stone', *st, (.2, .4, .5), tag='cell_' + w); S.add(box(cx - W, cx + W, y - .02, y + H, z + d, z + d + .02, .002), 'plain', '#14100e', ink=.3)
    S.add(box(cx - W + .01, cx + W - .01, y - .045, y, z + .02, z + d, .004), 'stone', *st, (.2, .4, .5)); S.add(box(cx - W, cx + W, y + H - .02, y + H, z + .02, z + d, .004), 'stone', *st, (.2, .4, .5)); [S.add(box(cx + s * (W - .012) - .012, cx + s * (W - .012) + .012, y - .04, y + H, z + .02, z + d, .004), 'stone', *st, (.2, .4, .5)) for s in (-1, 1)]
    S.add(box(cx - wd / 2 + .01, cx + wd / 2 - .01, y, y + .007, z - .045, z + d - .02, .003), 'cloth', *CLOTH, (0, 300, 0, .1)); G = RC.GLOW[w]
    if w in OPEN: S.lamp((cx, y + h * .75, z + d - .05), G, .05, .04, 3, 2.4)      # its own world's light from within, faint
    em = add([plate(A(q, float) * .040 * em_k, .010, .003) for q in RC.EMB[w]]).scale(1, 1, -1); S.add(em.move(cx, y + H + (.045 if em_k == 1 else -.012), z - .035 * em_k), 'plain', RC.mixc(G, .75 if w in OPEN else .3), None, ink=.6)


def line_up(S, x, y, zfrom, z):
    """where something at depth z must stand to be seen straight under (or over) what stands at x, zfrom"""
    want = S.stage(A((x, y, zfrom)))[0]; q = x
    for _ in range(4): a, b = S.stage(A((q, y, z)))[0], S.stage(A((q + .1, y, z)))[0]; q += (want - a) / (b - a) * .1
    return float(q)


def shield(S, w, x, y, z, k=1.35):
    """the door's own shield hung on the rail over its slot: this one belongs to the door above"""
    m = plate([(-.115, .115), (.115, .115), (.115, -.03), (.06, -.10), (0, -.13), (-.06, -.10), (-.115, -.03)], .03, .010).scale(k, k, 1); S.add(m.move(x, y, z), 'stone', kit.tone(RC.STONE[w][0], 1.15), RC.STONE[w][1], (.1, .3, .3)); S.add(add([plate(A(q, float) * .074 * k, .012, .003) for q in RC.EMB[w]]).move(x, y + .008, z - .010), 'plain', RC.mixc(RC.GLOW[w], .8 if w in OPEN else .4), None, ink=.7)


def front(S):
    S.faint = .5
    S.lamp((-2.6, 4.6, 11.0), '#ffc890', .30, .15, 5, .30); S.lamp((2.6, 4.6, 11.0), '#ffc890', .30, .15, 5, .30)      # the corona's ends reach it: it must be seen
    z = GZ - .03; ts.drop(S, -RX - .1, RX + .1, GY - .001, GY + .66, GZ - .12, GZ + .19); y0, y1 = GY + .03, GY + .56; ends = []; pal = ('#8a8682', '#74716f')      # the pierced rail goes; its little arches come back as these openings
    for w, x in UPPER:
        cx = line_up(S, x, GY + .3, RZ, z); ends.append(cx); cell(S, w, cx, y0 + .135, .90, .37, z); h = .007 + y0 + .145; things(S, w, [(cx + q, h + .012, z - .02) for q in (-.29, 0, .29)], .355, .22, .7); light_candle(S, cx + .425, h, z - .02, .17, CW.HAVE.get(w, 0) == 3, .34, .34, .15); shield(S, w, cx, y1 + .055, z - .10); S.add(box(cx - .49, cx + .49, y1 + .07, y1 + .168, z - .088, z + .31, .022, (8, 2, 2), .004, int(x * 9) & 99), 'stone', *RC.STONE[w], (.2, .3, .5))
    R = rng(4); e = [-RX + .68] + ends + [RX]
    for a, b in ((e[0], ends[0] - .49), (ends[-1] + .49, RX)): S.add(roughen(box(a, b, GY, y1 + .02, z, z + .16, .012, (6, 6, 2), .004, 9), .004, 6, 3), 'stone', *pal, (.2, .3, .6))
    x = e[0]
    while x < RX - .02: b = min(x + 1.3 + .3 * R.random(), RX); S.add(box(x + .003, b - .003, y1 + .075, y1 + .16, z - .08, z + .30, .026, (8, 2, 2), .004, int(x * 9) & 99), 'stone', '#918d88', '#787472', (.2, .3, .5)); x = b
    for a, b in zip(ends, ends[1:]): S.add(box(a + .485, b - .485, GY, y1 + .08, z + .01, z + .2, .006), 'stone', *pal, (.2, .3, .6))
    S.add(box(-RX + .68, RX, y1 + .01, y1 + .08, z + .03, z + .24, .008), 'stone', *pal, (.2, .3, .6))
    # below: six hang under the gallery's edge, over a man's head and clear of the doors, on the corbels that carry it
    for w, x in LOWER:
        cx = line_up(S, x, GY - .4, RZ, z); y = GY - .665; cell(S, w, cx, y, .86, .355, z, .24); things(S, w, [(cx + q, y + .014, z - .02) for q in (-.28, 0, .28)], .33, .14, .6); light_candle(S, cx + .405, y + .007, z - .02, .15, CW.HAVE.get(w, 0) == 3, .34, .34, .15); S.add(box(cx - .47, cx + .47, y - .10, y - .045, z - .03, z + .26, .014, (8, 1, 2), .004, 7), 'stone', *pal, (.2, .3, .5))


# ---------------------------------------------------------------- 3 the shrine one walks up to
def shrine(S):
    """a base of stone with openings in two rows, a coped lid on it, a step worn by knees. Nine over six, the shut door among the six, as on the wall behind it"""
    z = 6.15; pw = .285; W = pw * 4.5 + .05; y0, y1 = .20, .585; D = .62; pal = ('#8d8984', '#77736e'); B = [box(-W - .20, W + .20, 0, .07, z - .30, z + D + .2, .020, (24, 1, 6), .006, 3), box(-W - .08, W + .08, .07, .15, z - .09, z + D + .08, .018, (24, 1, 5), .005, 4), box(-W - .07, W + .07, .955, 1.02, z - .08, z + D + .07, .020, (24, 1, 5), .005, 5)]
    B[0].V[:, 1] -= .020 * sum(np.exp(-((B[0].V[:, 0] - q) / .16) ** 2 - ((B[0].V[:, 2] - z + .19) / .10) ** 2) for q in (-.95, -.3, .38, 1.0)) * (B[0].V[:, 1] > .05)
    B += [box(s * (W - .012) - .035, s * (W - .012) + .035, .14, .96, z - .015, z + D, .010, (1, 8, 4), .004, 6) for s in (-1, 1)] + [box(-W, W, .14, .96, z + .30, z + D, .006), box(-W, W, y0 + .335, y1 - .02, z + .06, z + .31, .004)]
    lid = plate([(z - .06, 0), (z + D + .05, 0), (z + D - .06, .10), (z + D * .5, .155), (z + .06, .10)], 2 * W + .06, .012); V = lid.V.copy(); lid.V = np.stack([V[:, 2] - (V[:, 2].min() + V[:, 2].max()) / 2, V[:, 1] + 1.02, V[:, 0]], 1); lid.F = lid.F[:, ::-1]; B.append(roughen(lid, .003, 6, 2)); S.add(add(B), 'stone', *pal, (.2, .3, .5))
    for row, y in ((UPPER, y1), (LOWER, y0)):
        for i, (w, x) in enumerate(row):
            k = i - 4 if row is UPPER else (i - 4 if i < 3 else i - 1); cx = k * pw; cell(S, w, cx, y, .235, .30, z, .25, 1, .022, .5); q = y + .007; things(S, w, [(cx - .052, q, z + .05), (cx + .060, q, z + .05), (cx, q + .105, z + .15)], .128, .04, .35); light_candle(S, cx + .09, q, z + .0, .055, CW.HAVE.get(w, 0) == 3, .10, .10, .05)
            if CW.HAVE.get(w, 0) == 3: S.add(box(cx - .10, cx + .10, q + .092, q + .102, z + .10, z + .25, .002), 'stone', *RC.STONE[w], (.2, .4, .5))
    o = shell.arch(.56, .30, 'segment', 12, 0, y0); S.add(plate([(-.42, y0 - .03), (.42, y0 - .03), (.42, y0 + .335), (-.42, y0 + .335)], .06, .008, [o]).move(0, 0, z), 'stone', '#4a4c56', '#3a3c46', (.5, .4, .5)); pr.wood(S, add([box(-.28 + k * .07 + .001, -.28 + (k + 1) * .07 - .001, y0, y0 + .31, z + .04, z + .06, .003) for k in range(8)]), ('#2c2320', '#201c1e'), .5); pr.iron(S, add([tube([(-.27, y0 + a, z + .025), (.27, y0 + b, z + .025)], .008, 6) for a, b in ((.25, .05), (.05, .25))]), .15)
    S.lamp((-.9, 1.9, 4.6), '#ffc084', .55, .10, 6, .35)


# ---------------------------------------------------------------- the slot of the chosen door, come near: it lies where the sheet had its rulers
SLAB = (344, 300)      # stage px
def slab(have, d, name, w='drowned', sc=4.0):
    CW.HAVE.clear(); CW.HAVE.update({q: 0 for q in ALL}); CW.HAVE[w] = have; OPEN.clear(); OPEN.add(w); z = 1.56; S = Set(tc.Cam(cx=0, cz=0, E=0, HZ=500, FL=780, th=0.0, ph=0.0), 5); S.lamp((-.55, .75, .45), '#ffd9ae', 1.5, .06, 8, .9); S.amb, S.expo, S.vig, S.focus, S.soot = (.10, .10, .11), 1.45, 0.0, (0, 0), (9, 10, 0); st = (RC.STONE[w][0], kit.tone(RC.STONE[w][0], .84)); W, H = SLAB[0] / 1000, SLAB[1] / 1000; S.camf = dict(cx=0.0, cz=-2.75, E=1.42, HZ=500.0, FL=1500.0, th=0.0, ph=.40); S.tall = 1.20; S.bright = 1.35; S.faint = .8
    ys = [H - .035 - (k + 1) * .182 for k in range(3)]; cx = -W + .150; o = [shell.arch(.235, .150, 'segment' if RC.SHAPE[w] == 'round' else RC.SHAPE[w], 14, cx, y) for y in ys]; m = holed([(-W, -H), (W - .05, -H), (W - .035, -H + .012), (W - .012, -H + .016), (W, -H + .034), (W, H - .05), (W - .016, H - .034), (W - .020, H - .010), (W - .046, H), (-W, H)], o, .06, .004); S.add(roughen(m, .0016, 11, 4).move(0, 0, z), 'stone', *st, (.05, .12, .10)); S.add(box(-W, W, -H, H, z + .17, z + .18, .002), 'plain', '#14100e', ink=.3)
    for k, y in enumerate(ys): S.add(box(cx - .135, cx + .135, y - .012, y, z + .02, z + .17, .002), 'stone', *st, (.2, .5, .5)); S.add(box(cx - .115, cx + .115, y, y + .003, z - .012, z + .16, .002), 'cloth', *CLOTH, (0, 300, 0, .1))
    for y in ys[1:] : S.add(box(-W + .03, W - .03, y + .1635, y + .1655, z - .001, z + .002, .0005), 'plain', kit.tone(st[1], .5), ink=.2)
    r = rng(8); S.add(add([ball(.004 + .010 * r.random(), .003 + .006 * r.random(), .006, 9, .002, i).move(-W + .27 * r.random() ** 1.5 + .004, -H + .010 * r.random() ** 2, z - .002) for i in range(34)]), 'fur', '#56682f', '#33421f', ink=.5)      # moss at its foot
    b = kit.B(); q = (W - .055, ys[2] - .002); b.wax(lathe([(.0145, 0), (.013, .008), (.012, .070), (.0001, .070)], 18).move(q[0], q[1], z - .03), '#cdbb8c', .070, .5 if have == 3 else 0); b.iron(lathe([(.0001, 0), (.028, 0), (.032, .006), (.028, .005), (.0001, .003)], 20).move(q[0], q[1], z - .03), .2)
    if have == 3: b.flame((q[0], q[1] + .071, z - .03), .050, 1.2); b.lights = []; S.lamp((q[0], q[1] + .10, z - .10), '#ffb45c', .12, .02, 5, 3.0); S.glows.append(((q[0], q[1] + .09, z - .03), .16, '#ffae58', .5))
    else: b.dark(tube([(q[0], q[1] + .07, z - .03), (q[0] + .001, q[1] + .080, z - .03)], .0014, 5))
    S.add(box(W - .10, W - .01, q[1] - .014, q[1], z - .07, z + .01, .003), 'stone', *st, (.2, .5, .5)); put_in(S, b); things(S, w, [(cx, y + .007, z - .005) for y in ys], .188, .03, .25)
    win = (800 - SLAB[0] / 2, 500 - SLAB[1] / 2, 800 + SLAB[0] / 2, 500 + SLAB[1] / 2); im = lay_in(S, Image.fromarray((np.clip(S.shot(sc, win, spp=1.5), 0, 1) * 255 + .5).astype(np.uint8)), win, sc); os.makedirs(d, exist_ok=True); im = im.convert('RGBA'); o_ = Image.new('L', im.size, 0); g_ = (np.asarray(S.g['oid']) >= 0); im.putalpha(Image.fromarray((np.maximum(g_, np.asarray(S.inkA)) * 255).astype(np.uint8))); im.save(os.path.join(d, name + '.png')); print('saved', name, im.size)


WAYS = {'loculi': loculi, 'shrine': shrine, 'front': front}
HERO = {'loculi': ('vessel', 1.94, 1.75, True), 'shrine': ('duelist', -1.94, 1.78, False), 'front': ('hexweaver', -1.94, 1.62, False)}
def picture(way, state, sc, win, hero=False):
    CW.HAVE.clear(); CW.HAVE.update({w: 0 for w in ALL}); CW.HAVE.update(STATE[state][0]); OPEN.clear(); OPEN.update(STATE[state][1]); S = RC.build(); WAYS[way](S)
    if hero:      # somebody steps through: nothing lies in the way
        k, x, m, fl = HERO[way]; S.figure(os.path.join(ROOT, 'assets/art/rigs_li/%s/full.webp' % k), (x, 0, RZ - .10), ppm=340 * 1.75 / m, canvas=(540, 738), ground=712, flip=fl, light=(1.0, .86, .72)); base.keeper_shadow(S, (x, 0, RZ - .10), 1.2, .2)
    im = S.shot(sc, win, spp=1.0); return S, lay_in(S, Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)), win, sc)


NEAR = {'loculi': (425, 515, 725, 700), 'shrine': (470, 690, 1130, 990), 'front': (425, 415, 725, 545)}
def ways(S):      # where the living views behind the doors go: the openings that can be seen
    o = np.asarray(S.g['oid']); t = np.array([str(q).startswith('opens_') for q in S.tags]); return ((o >= 0) & t[S.ot[np.maximum(o, 0)]]).astype(np.uint8) * 255


def own_(S, w): o = np.asarray(S.g['oid']); return ((o >= 0) & (S.ot[np.maximum(o, 0)] == (S.tags.index('cell_' + w) if 'cell_' + w in S.tags else -1))).astype(np.uint8) * 255


def still(way, state, d, name, sc, win, hero=False):
    os.makedirs(d, exist_ok=True); S, im = picture(way, state, sc, win, hero); im.save(os.path.join(d, name + '.jpg'), quality=94); Image.fromarray(np.dstack([ways(S), own_(S, 'drowned'), own_(S, 'mire')])).save(os.path.join(d, name + '_ways.png')); print('saved', name)


def draw(way, d):
    if way == 'front': slab(3, d, 'slab_mire', 'mire')
    still(way, 'half', d, 'whole', 2.0, (0, 0, 1600, 1000))
    for s in STATE: still(way, s, d, s, 4.0, NEAR[way])
    if way != 'shrine': [slab(k, d, 'slab_%d' % k) for k in (0, 2, 3)]


# ---------------------------------------------------------------- the pages for Cole, over the game's own sheet
UI = os.environ.get('CHURCH_UI', '/home/claude/team/tmp/mock/church_ui.png')      # the church as the game shows it (tests/shot.gd church)
OPENED = STATE['half'][1]
TEXT = {'front': ('Slots of stone in the gallery, over each door', 'choose a door, and its slot comes near'), 'loculi': ('Slots of stone beside each door', 'at breast height; choose a door, and its slots come near'), 'shrine': ('A shrine in the nave', 'you step up to it; it stands where the sheet lies now, so the sheet waits until a door is chosen')}
def art_(p): return Image.open(os.path.join(ROOT, 'assets/art/hub/rooms/church', p)).convert('RGBA')


def in_game(im, mask, win, sc, chosen=True, way='', pick='drowned'):
    """what the game lays into its church: the living views behind the open doors, the dark over the shut ones, the ring of the chosen one"""
    J = json.load(open(os.path.join(ROOT, 'assets/art/hub/rooms/church/room.json')))['spots']; ui = Image.open(UI).convert('RGB').resize((1600, 1000), Image.LANCZOS); x0, y0, x1, y1 = (int(v) for v in win); u = ui.crop((x0, y0, x1, y1)).resize(im.size, Image.BICUBIC); m = Image.open(mask).convert('RGB').resize(im.size); r, g, b_ = m.split(); g = b_ if pick == 'mire' else g; im = im.copy(); im.paste(u, (0, 0), r.filter(ImageFilter.GaussianBlur(.5 * sc)))
    def lay_(p, at, sz, col, a, only=None):
        q = art_(p).resize((int(sz[0] * sc), int(sz[1] * sc)), Image.LANCZOS).split()[3].point(lambda v: int(v * a)); L = Image.new('L', im.size, 0); L.paste(q, (int((at[0] - x0) * sc), int((at[1] - y0) * sc))); only and L.paste(0, (0, int((only - y0) * sc), *im.size)); im.paste(col, (0, 0), L)
    for w in ALL:
        s_ = J['door_' + w]
        if w == pick and chosen: lay_('hover/door_%s.png' % w, s_['at'], s_['size'], (255, 199, 102), .95, 694 if way == 'shrine' else None)
    if chosen and np.asarray(g).any():      # its slot is ringed with it
        a = (np.asarray(g) > 128).astype(np.uint8); k = np.ones((int(3 * sc) | 1,) * 2, np.uint8); ct, _ = cv2.findContours(a, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); a = cv2.drawContours(a * 0, ct, -1, 1, -1); e = cv2.dilate(a, k) - cv2.erode(a, np.ones((max(1, int(sc)),) * 2, np.uint8)); e = np.clip(cv2.GaussianBlur(e.astype(np.float32), (0, 0), .6 * sc) + .5 * cv2.GaussianBlur(e.astype(np.float32), (0, 0), 3 * sc), 0, 1); im.paste((255, 199, 102), (0, 0), Image.fromarray((e * 235).astype(np.uint8)))
    return im


DAYS = ('the 14th of December', 'the 9th of December', 'the 21st of December')
def slab_on(W, d, n, x, y, k=1.0, w='drowned'):
    """the near slot with its words cut into the stone"""
    s_ = W.k; p = Image.open(os.path.join(d, ('slab_%d.png' % n) if w == 'drowned' else 'slab_%s.png' % w)).resize((int(SLAB[0] * k * s_), int(SLAB[1] * k * s_)), Image.LANCZOS); L = Image.new('L', W.im.size, 0); ImageDraw.Draw(L).rectangle([int(v * s_) for v in (x - 3, y + 2, x + SLAB[0] * k + 5, y + SLAB[1] * k + 8)], fill=200); W.im.paste((4, 3, 3), (0, 0), L.filter(ImageFilter.GaussianBlur(5 * s_))); W.im.paste(p, (int(x * s_), int(y * s_)), p)
    N = [(c['name'], t) for c, t in zip(RULERS[w], DAYS)]
    for i, (a, b) in enumerate(N): yy = y + (55 + 91 * i) * k; on = i < n; W.put(a, x + 148 * k, yy, 21 * k, 'sc', CREAM if on else DIM, 'l'); W.put(b if on else 'not yet slain', x + 148 * k, yy + 24 * k, 17 * k, 'it', CREAM if on else DIM, 'l')


def page1(way, d, out, pick='drowned'):
    global UI
    im = in_game(Image.open(os.path.join(d, 'whole.jpg')).convert('RGB'), os.path.join(d, 'whole_ways.png'), (0, 0, 1600, 1000), 2.0, True, way, pick); ui = Image.open(UI).convert('RGB').resize(im.size, Image.LANCZOS)
    def take(x0, y0, x1, y1): b = tuple(int(v * 2) for v in (x0, y0, x1, y1)); m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rectangle(b, fill=255); im.paste(ui, (0, 0), m.filter(ImageFilter.GaussianBlur(3)))
    if way != 'shrine':
        take(110, 700, 974, 990); take(1012, 722, 1488, 806); e = im.crop((1912, 1390, 1950, 1984)); im.paste(im.crop((2010, 1390, 2030, 1984)).resize((660, 594)), (1308, 1390)); im.paste(e, (1296, 1390))      # the sheet ends before the stone, with its own torn edge
    W = Words(im); t, u = TEXT[way]; W.put(t, 40, 38, 32, 'sc', CREAM, 'l'); W.put(u, 42, 70, 21, 'it', CREAM, 'l')
    if way != 'shrine': slab_on(W, d, 2 if pick == 'drowned' else 3, 675, 697, .95, pick); W.put('Settings', 1105, 944, 23, 'it')
    W.link('Back to the yard', 1290, 944, 24); save(W.im, out); return W.im


def page2(way, d, whole, out):
    """at the start, half way, all done; and the church at the size of a small screen, pixel for pixel"""
    im = Image.new('RGB', (1600, 1000), (20, 16, 14)); W = Words(im); x0, y0, x1, y1 = NEAR[way]; w = 520; h = int(w * (y1 - y0) / (x1 - x0)); k = W.k
    for i, (s_, t) in enumerate((('start', 'at the start'), ('half', 'half way'), ('full', 'all done'))):
        p = in_game(Image.open(os.path.join(d, s_ + '.jpg')).convert('RGB'), os.path.join(d, s_ + '_ways.png'), NEAR[way], 4.0, False).resize((w * k, h * k), Image.LANCZOS); W.im.paste(p, ((10 + i * 530) * k, 44 * k)); W.put(t, 10 + i * 530 + w / 2, 22, 24, 'sc')
    y = 44 + h + 14
    if way != 'shrine':
        for i, n in enumerate((0, 2, 3)): slab_on(W, d, n, 10 + i * 530 + 88, y, 1.0)
        y += SLAB[1] + 16
    room_ = 1000 - y - 34; small_ = Image.open(whole).convert('RGB').resize((1280, 800), Image.LANCZOS); c = {'front': 400, 'loculi': 470, 'shrine': 640}[way]; a = int(np.clip(c - room_ / 2, 0, 800 - room_)); p = small_.crop((0, a, 1280, a + int(room_))); W.im.paste(p.resize((1280 * k, int(room_) * k), Image.LANCZOS), (160 * k, int((y + 30) * k))); W.put('on a small screen, 1280 x 800, at true size', 800, y + 13, 20, 'it'); save(W.im, out)


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'look': sc = float(a[4]) if len(a) > 4 else 1.0; win = tuple(float(v) for v in a[5:9]) if len(a) > 8 else (380, 250, 1230, 740); picture(a[2], a[3], sc, win, os.environ.get('HERO') is not None)[1].save(a[1], quality=93); print('saved', a[1])
    elif a[0] == 'draw': draw(a[1], a[2])
    elif a[0] == 'still': still(a[1], a[2], a[3], a[4], float(a[5]), tuple(float(v) for v in a[6:10]), os.environ.get('HERO') is not None)
    elif a[0] == 'slab': [slab(k, a[1], 'slab_%d' % k) for k in ([int(a[2])] if len(a) > 2 else (0, 2, 3))]
    elif a[0] == 'page1': page1(a[1], a[2], a[3], a[4])
    elif a[0] == 'pages': page1(a[1], a[2], a[3]); page2(a[1], a[2], a[3], a[4])
