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
            S.add(roughen(plate([(px - hw, b - .07), (px + hw, b - .07), (px + hw, top), (px - hw, top)], .06, .010, H), .003, 7, int(abs(x) * 40)).move(0, 0, z), 'stone', *st, (.2, .4, .5)); S.add(box(px - hw + .01, px + hw - .01, b - .05, top - .01, z + .17, z + .19, .002), 'plain', '#14100e', ink=.3)
            P_ += [box(px + q * (hw - .012) - .012, px + q * (hw - .012) + .012, b - .07, top, z + .05, RZ, .003) for q in (-1, 1)] + [box(px - hw, px + hw, b + k * (h + .075) - .06, b + k * (h + .075), z + .03, RZ, .004) for k in range(4)] + [box(px - hw - .025, px + hw + .025, top, top + .05, z - .035, RZ, .012, (4, 1, 2), .003, 3), box(px - hw - .02, px + hw + .02, b - .13, b - .07, z - .025, RZ, .012, (4, 1, 2), .003, 5)]
            S.add(add(P_), 'stone', *st, (.2, .4, .5)); things(S, w, [(px, b + k * (h + .075) + .004, z + .04) for k in range(3)], a * 1.04, .05); light_candle(S, px, top + .05, z + .08, .11, CW.HAVE.get(w, 0) == 3, .28, .24)


# ---------------------------------------------------------------- the openings in the gallery's front
def tracery(cx, y, w, h, kind, n):
    """an opening with n small heads of the door's own shape, no posts between them"""
    a = w / n; f = lambda k: sg.Polygon(shell.arch(a + .004, h, kind, 12, cx - w / 2 + (k + .5) * a, y)).buffer(0); return np.asarray(unary_union([f(k) for k in range(n)] + [sg.box(cx - w / 2, y, cx + w / 2, y + h * .5)]).simplify(.002).exterior.coords)[:-1]


def cell(S, w, cx, y, wd, h, z, d=.26, n=3, rim=.045, em_k=1.0):
    """a place in the front: framed in its door's stone, its back dark, a red cloth, its door's sign small on the sill"""
    st = RC.STONE[w]; o = tracery(cx, y, wd, h, RC.SHAPE[w], n); W, H = wd / 2 + rim, h + rim
    S.add(roughen(plate([(cx - W, y - .05), (cx + W, y - .05), (cx + W, y + H), (cx - W, y + H)], .07, .010, [o]), .003, 7, int(abs(cx) * 50)).move(0, 0, z), 'stone', *st, (.2, .4, .5), tag='cell_' + w); S.add(box(cx - W, cx + W, y - .02, y + H, z + d, z + d + .02, .002), 'plain', '#14100e', ink=.3)
    S.add(box(cx - W + .01, cx + W - .01, y - .045, y, z + .02, z + d, .004), 'stone', *st, (.2, .4, .5)); S.add(box(cx - W, cx + W, y + H - .02, y + H, z + .02, z + d, .004), 'stone', *st, (.2, .4, .5)); [S.add(box(cx + s * (W - .012) - .012, cx + s * (W - .012) + .012, y - .04, y + H, z + .02, z + d, .004), 'stone', *st, (.2, .4, .5)) for s in (-1, 1)]
    S.add(box(cx - wd / 2 + .01, cx + wd / 2 - .01, y, y + .007, z - .045, z + d - .02, .003), 'cloth', *CLOTH, (0, 300, 0, .1)); G = RC.GLOW[w]
    if w in OPEN: S.lamp((cx, y + h * .75, z + d - .05), G, .05, .04, 3, 2.4)      # its own world's light from within, faint
    em = add([plate(A(q, float) * .040 * em_k, .010, .003) for q in RC.EMB[w]]).scale(1, 1, -1); S.add(em.move(cx, y + H + (.045 if em_k == 1 else -.012), z - .035 * em_k), 'plain', RC.mixc(G, .75 if w in OPEN else .3), None, ink=.6)


def line_up(S, x, y, zfrom, z):
    """where something at depth z must stand to be seen straight under (or over) what stands at x, zfrom"""
    want = S.stage(A((x, y, zfrom)))[0]; q = x
    for _ in range(4): a, b = S.stage(A((q, y, z)))[0], S.stage(A((q + .1, y, z)))[0]; q += (want - a) / (b - a) * .1
    return float(q)


def front(S):
    z = GZ - .03; ts.drop(S, -RX - .1, RX + .1, GY - .001, GY + .66, GZ - .12, GZ + .19); y0, y1 = GY + .03, GY + .56; ends = []; pal = ('#8a8682', '#74716f')      # the pierced rail goes; its little arches come back as these openings
    for w, x in UPPER:
        cx = line_up(S, x, GY + .3, RZ, z); ends.append(cx); cell(S, w, cx, y0 + .02, .88, .46, z); h = .007 + y0 + .02; things(S, w, [(cx + q, h, z + .10) for q in (-.285, 0, .285)], .345); light_candle(S, cx + .395, h, z + .03, .11, CW.HAVE.get(w, 0) == 3, .20, .20)
    R = rng(4); e = [-RX + .68] + ends + [RX]
    for a, b in ((e[0], ends[0] - .49), (ends[-1] + .49, RX)): S.add(roughen(box(a, b, GY, y1 + .02, z, z + .16, .012, (6, 6, 2), .004, 9), .004, 6, 3), 'stone', *pal, (.2, .3, .6))
    x = e[0]
    while x < RX - .02: b = min(x + 1.3 + .3 * R.random(), RX); S.add(box(x + .003, b - .003, y1 + .075, y1 + .16, z - .08, z + .30, .026, (8, 2, 2), .004, int(x * 9) & 99), 'stone', '#918d88', '#787472', (.2, .3, .5)); x = b
    for a, b in zip(ends, ends[1:]): S.add(box(a + .485, b - .485, GY, y1 + .08, z + .01, z + .2, .006), 'stone', *pal, (.2, .3, .6))
    S.add(box(-RX + .68, RX, y1 + .01, y1 + .08, z + .03, z + .24, .008), 'stone', *pal, (.2, .3, .6))
    # below: six hang under the gallery's edge, over a man's head and clear of the doors, on the corbels that carry it
    for w, x in LOWER:
        cx = line_up(S, x, GY - .4, RZ, z); y = GY - .70; cell(S, w, cx, y, .84, .38, z, .24); things(S, w, [(cx + q, y + .007, z + .09) for q in (-.27, 0, .27)], .315); light_candle(S, cx + .375, y + .007, z + .03, .10, CW.HAVE.get(w, 0) == 3, .20, .20); S.add(box(cx - .47, cx + .47, y - .10, y - .045, z - .03, z + .26, .014, (8, 1, 2), .004, 7), 'stone', *pal, (.2, .3, .5))


# ---------------------------------------------------------------- 3 the shrine one walks up to
def shrine(S):
    """a base of stone with openings in two rows, a coped lid on it, a step worn by knees. Nine over six, the shut door among the six, as on the wall behind it"""
    z = 6.15; pw = .285; W = pw * 4.5 + .05; y0, y1 = .20, .585; D = .62; pal = ('#8d8984', '#77736e'); B = [box(-W - .20, W + .20, 0, .07, z - .30, z + D + .2, .020, (24, 1, 6), .006, 3), box(-W - .08, W + .08, .07, .15, z - .09, z + D + .08, .018, (24, 1, 5), .005, 4), box(-W - .07, W + .07, .955, 1.02, z - .08, z + D + .07, .020, (24, 1, 5), .005, 5)]
    B[0].V[:, 1] -= .020 * sum(np.exp(-((B[0].V[:, 0] - q) / .16) ** 2 - ((B[0].V[:, 2] - z + .19) / .10) ** 2) for q in (-.95, -.3, .38, 1.0)) * (B[0].V[:, 1] > .05)
    B += [box(s * (W - .012) - .035, s * (W - .012) + .035, .14, .96, z - .015, z + D, .010, (1, 8, 4), .004, 6) for s in (-1, 1)] + [box(-W, W, .14, .96, z + .30, z + D, .006), box(-W, W, y0 + .335, y1 - .02, z + .06, z + .31, .004)]
    lid = plate([(z - .06, 0), (z + D + .05, 0), (z + D - .06, .10), (z + D * .5, .155), (z + .06, .10)], 2 * W + .06, .012); V = lid.V.copy(); lid.V = np.stack([V[:, 2] - V[:, 2].mean(), V[:, 1] + 1.02, V[:, 0]], 1); lid.F = lid.F[:, ::-1]; B.append(roughen(lid, .003, 6, 2)); S.add(add(B), 'stone', *pal, (.2, .3, .5))
    for row, y in ((UPPER, y1), (LOWER, y0)):
        for i, (w, x) in enumerate(row):
            k = i - 4 if row is UPPER else (i - 4 if i < 3 else i - 1); cx = k * pw; cell(S, w, cx, y, .235, .30, z, .25, 1, .022, .5); q = y + .007; things(S, w, [(cx - .052, q, z + .05), (cx + .060, q, z + .05), (cx, q + .105, z + .15)], .128, .04, .35); light_candle(S, cx + .09, q, z + .0, .055, CW.HAVE.get(w, 0) == 3, .10, .10)
            if CW.HAVE.get(w, 0) == 3: S.add(box(cx - .10, cx + .10, q + .092, q + .102, z + .10, z + .25, .002), 'stone', *RC.STONE[w], (.2, .4, .5))
    o = shell.arch(.56, .30, 'segment', 12, 0, y0); S.add(plate([(-.42, y0 - .03), (.42, y0 - .03), (.42, y0 + .335), (-.42, y0 + .335)], .06, .008, [o]).move(0, 0, z), 'stone', '#4a4c56', '#3a3c46', (.5, .4, .5)); pr.wood(S, add([box(-.28 + k * .07 + .001, -.28 + (k + 1) * .07 - .001, y0, y0 + .31, z + .04, z + .06, .003) for k in range(8)]), ('#2c2320', '#201c1e'), .5); pr.iron(S, add([tube([(-.27, y0 + a, z + .025), (.27, y0 + b, z + .025)], .008, 6) for a, b in ((.25, .05), (.05, .25))]), .15)
    S.lamp((-.9, 1.9, 4.6), '#ffc084', .55, .10, 6, .35)


WAYS = {'loculi': loculi, 'shrine': shrine, 'front': front}
HERO = {'loculi': ('vessel', 1.94, 1.75, True), 'shrine': ('duelist', -1.94, 1.78, False), 'front': ('hexweaver', -1.94, 1.62, False)}
def picture(way, state, sc, win, hero=False):
    CW.HAVE.clear(); CW.HAVE.update({w: 0 for w in ALL}); CW.HAVE.update(STATE[state][0]); OPEN.clear(); OPEN.update(STATE[state][1]); S = RC.build(); WAYS[way](S)
    if hero:      # somebody steps through: nothing lies in the way
        k, x, m, fl = HERO[way]; S.figure(os.path.join(ROOT, 'assets/art/rigs_li/%s/full.webp' % k), (x, 0, RZ - .10), ppm=340 * 1.75 / m, canvas=(540, 738), ground=712, flip=fl, light=(1.0, .86, .72)); base.keeper_shadow(S, (x, 0, RZ - .10), 1.2, .2)
    im = S.shot(sc, win, spp=1.0); return S, lay_in(S, Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)), win, sc)


NEAR = {'loculi': (430, 505, 730, 715), 'shrine': (560, 700, 1040, 960), 'front': (425, 415, 725, 545)}
def ways(S):      # where the living views behind the doors go: the openings that can be seen
    o = np.asarray(S.g['oid']); t = np.array([str(q).startswith('opens_') for q in S.tags]); return ((o >= 0) & t[S.ot[np.maximum(o, 0)]]).astype(np.uint8) * 255


def still(way, state, d, name, sc, win, hero=False):
    os.makedirs(d, exist_ok=True); S, im = picture(way, state, sc, win, hero); im.save(os.path.join(d, name + '.jpg'), quality=94); Image.fromarray(ways(S)).save(os.path.join(d, name + '_ways.png')); print('saved', name)


def draw(way, d):
    still(way, 'half', d, 'whole', 2.0, (0, 0, 1600, 1000), True)
    for s in STATE: still(way, s, d, s, 4.0, NEAR[way])


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'look': sc = float(a[4]) if len(a) > 4 else 1.0; win = tuple(float(v) for v in a[5:9]) if len(a) > 8 else (380, 250, 1230, 740); picture(a[2], a[3], sc, win, os.environ.get('HERO') is not None)[1].save(a[1], quality=93); print('saved', a[1])
    elif a[0] == 'draw': draw(a[1], a[2])
    elif a[0] == 'still': still(a[1], a[2], a[3], a[4], float(a[5]), tuple(float(v) for v in a[6:10]), os.environ.get('HERO') is not None)
