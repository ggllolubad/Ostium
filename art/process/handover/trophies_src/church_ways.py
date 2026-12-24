"""The trophies of the slain rulers in the real church, three ways, at true size (mockups, 2026-12-24): python3 church_ways.py out.jpg over|foot|pier|bare [scale] [x0 y0 x1 y1]
The church is art/abbey_mock/ink3/room_church.py, unchanged; what is new is added to its scene and lit by its lights."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(HERE, '../inventory_src')]
from invkit import *
import rulers, room_church as RC
for m_ in ('rulers_a', 'rulers_b'):      # being built while this is drawn
    try: __import__(m_)
    except Exception as e: print(m_, e)
from room_church import LOWER, UPPER, W_, H_, RZ, GY, RX
import base
RULERS = json.load(open(os.path.join(ROOT, 'data/commissions.json')))
HAVE = {'drowned': 2, 'rime': 3, 'baths': 3, 'pits': 1, 'mire': 3, 'barrow': 2, 'foundry': 0, 'pyre': 1, 'sky': 0, 'garden': 0, 'spire': 0, 'silence': 0, 'coast': 0, 'hive': 1, 'fleet': 0}      # as after a good many descents
if getattr(RC, 'GZ', None) is None: RC.GZ = RZ - 1.5
GZ = RC.GZ
CLOTH = ('#5a231f', '#38140f')


def ids(w):
    o = ['rx_' + c['ruler'] for c in RULERS[w]]; have = [i for i in o if i in kit.MODELS]; return (have + have)[:3][:HAVE[w]]


def miss(w): return ['rx_' + c['ruler'] for c in RULERS[w]][HAVE[w]:]


def light_candle(S, x, y, z, h, on, k=.55, g=.34, fl=.10):
    b = kit.B(); r = .020; b.wax(lathe([(r * 1.1, 0), (r, .01), (r * .9, h), (.0001, h)], 14).move(x, y, z), '#cdbb8c', h, .5 if on else 0); b.iron(lathe([(.0001, 0), (.045, 0), (.052, .010), (.045, .008), (.0001, .006)], 16).move(x, y, z), .2)
    if on: b.flame((x, y + h, z), fl, 1.3); b.lights = []; S.lamp((x, y + h + .06, z - .10), '#ffb45c', k, .03, 5, .9); S.glows.append(((x, y + h + .05, z), g, '#ffae58', .55))
    put_in(S, b)


CAMF = dict(cx=0.0, cz=-2.2, E=2.75, HZ=500.0, FL=1500.0, th=0.0, ph=.80); LF = dict(lamps=[[[-.9, 1.7, -1.0], '#ffe6cc', 2.1, .08, .35], [[1.0, 1.6, -1.2], '#e8ecf4', .9, .1, .35]], amb=[.05, .05, .058], expo=1.5, vig=0.0, focus=[0, 0]); CUT = {}
def small(S, id, c, y, size, tilt):
    """a thing a few px wide is drawn large and laid in small, as the game does it: drawn at its own size the pen would make a blot of it"""
    S.laid = getattr(S, 'laid', []); S.laid.append((id, (c[0], y, c[2]), size))


def shape_of(id, cam=None):
    k = (id, cam is None)
    if k not in CUT: q, _, _ = cut(cam or CAMF, LF, id, (800, 640), 0, .60, 1.6); CUT[k] = q.crop(q.getbbox())
    return CUT[k]


def lay_in(S, im, win, sc):
    """the small things into the picture: each where it stands, in the light that falls there"""
    tg = np.array([str(t).startswith('cloth_') for t in S.tags]); o_ = np.asarray(S.g['oid']); cl = ((o_ >= 0) & tg[S.ot[np.maximum(o_, 0)]]) if tg.any() else None      # dust lies on cloth, never on the stone round it
    for id, p, size in getattr(S, 'dust', []):      # the empty place: the shape of what is missing, in dust
        q = shape_of(id, getattr(S, 'camf', None)); a = S.stage(A(p)); k = S.cam['FL'] / S.toC(A(p))[2] * size / max(q.width, q.height * getattr(S, 'tall', 1.05)) * sc; w, h = max(2, round(q.width * k)), max(2, round(q.height * k)); X, Y = round((a[0] - win[0]) * sc - w / 2), round((a[1] - win[1]) * sc - h + 2 * sc); m = np.pad(np.asarray(q.resize((w, h), Image.LANCZOS), np.float32)[..., 3] / 255, 4)
        if cl is not None: hh, ww = m.shape; box_ = np.zeros((hh, ww), np.float32); y0, x0 = max(0, Y - 4), max(0, X - 4); y1, x1 = min(cl.shape[0], Y - 4 + hh), min(cl.shape[1], X - 4 + ww); box_[y0 - Y + 4:y1 - Y + 4, x0 - X + 4:x1 - X + 4] = cl[y0:y1, x0:x1] if y1 > y0 and x1 > x0 else 0; m = m * cv2.erode(box_, np.ones((3, 3), np.uint8))
        rim = np.clip(cv2.dilate(m, np.ones((3, 3), np.uint8)) - cv2.erode(m, np.ones((3, 3), np.uint8)), 0, 1); im.paste((196, 180, 152), (X - 4, Y - 4), Image.fromarray(np.clip((rim * .55 + m * .16) * getattr(S, 'faint', 1.0) * 255, 0, 255).astype(np.uint8)))
    for id, p, size in sorted(getattr(S, 'laid', []), key=lambda t: -t[1][2]):
        q = shape_of(id, getattr(S, 'camf', None)); a = S.stage(A(p)); k = S.cam['FL'] / S.toC(A(p))[2] * size / max(q.width, q.height * getattr(S, 'tall', 1.05)) * sc; w, h = max(2, round(q.width * k)), max(2, round(q.height * k)); X, Y = (a[0] - win[0]) * sc - w / 2, (a[1] - win[1]) * sc - h + 2 * sc
        if X + w < 0 or Y + h < 0 or X > im.width or Y > im.height: continue
        e = np.asarray(q.resize((w, h), Image.LANCZOS), np.float32).copy(); l = np.asarray(im.crop((int(X - w * .3), int(Y), int(X + w * 1.3), int(Y + h * 1.2))), np.float32).mean() if X > 0 else 40; e[..., :3] = np.clip(e[..., :3] * np.clip(.80 + l / 170, .95, 1.45) * getattr(S, 'bright', 1.0), 0, 255); g_ = cv2.GaussianBlur(e[..., 3], (0, 0), max(.6, w * .02)); rim = np.clip(cv2.Sobel(g_, cv2.CV_32F, 0, 1) / 160 - cv2.Sobel(g_, cv2.CV_32F, 1, 0) / 260, 0, 1)[..., None]; e[..., :3] = np.clip(e[..., :3] + rim * np.array((92, 62, 30)), 0, 255)
        s_ = Image.new('L', im.size, 0); ImageDraw.Draw(s_).ellipse((X + w * .02, Y + h - 3 * sc, X + w * .98, Y + h + 2 * sc), fill=170); im.paste((6, 4, 4), (0, 0), s_.filter(ImageFilter.GaussianBlur(1.4 * sc))); q = Image.fromarray(e.astype(np.uint8)); im.paste(q, (round(X), round(Y)), q)
    return im


def show(S, w, xs, y, z, size, tilt=-58, k=.12):
    if HAVE[w]: S.lamp((xs[1], y + size * 1.1, z - size * 1.6), '#ffca90', k, .05, 4, 1.4)
    for id, x in zip(ids(w), xs): small(S, id, (x, 0, z), y, size, tilt)
    for x in (xs[HAVE[w]:] if HAVE[w] and size > .25 else []): S.dust = getattr(S, 'dust', []) + [(miss(w)[xs.index(x) - HAVE[w]], (x, y, z), size)]


def over(S):
    """a niche over the crown of every door, its sign set lower: half a metre wide"""
    for row, y0 in ((LOWER, 0.), (UPPER, GY)):
        for w, x in row:
            y = y0 + H_ + .37; a, b, h, d = x - .29, x + .29, .30, .20; st = RC.STONE[w]
            S.add(add([box(a - .07, b + .07, y - .06, y, RZ - .16, RZ + .02, .012, (8, 1, 2), .004, 3), box(a - .07, a, y, y + h, RZ - .13, RZ + .02, .010, (1, 4, 2), .004, 4), box(b, b + .07, y, y + h, RZ - .13, RZ + .02, .010, (1, 4, 2), .004, 5), box(a - .09, b + .09, y + h, y + h + .07, RZ - .16, RZ + .02, .014, (8, 1, 2), .005, 6)]), 'stone', *st, (0, .4, .4)); S.add(box(a, b, y, y + h, RZ - .012, RZ - .006, .001), 'plain', '#15110f', ink=.3); S.add(box(a + .02, b - .02, y, y + .008, RZ - .14, RZ - .02, .003), 'cloth', *CLOTH, (0, 300, 0, .1))
            show(S, w, (x - .17, x, x + .17), y + .008, RZ - .085, .215); light_candle(S, b + .02, y + h + .07, RZ - .08, .09, HAVE[w] == 3)


def foot(S):
    """what was brought back is laid down at the door it came from: below on a step before the threshold, above on the parapet; one candle stands by"""
    for w, x in LOWER:
        z = RZ - .44; S.add(roughen(box(x - .46, x + .46, 0, .15, z - .15, z + .15, .020, (14, 3, 5), .006, 7), .004, 6, 5), 'stone', *RC.STONE[w], (.1, .5, .4)); S.add(tk.sheet(tk.ragged([(x - .36, z - .17), (x + .36, z - .165), (x + .35, z + .11), (x - .35, z + .12)], .03, .006, 9), .151, .005, None, .03, 3), 'cloth', *CLOTH, (0, 300, 0, .1)); show(S, w, (x - .29, x, x + .285), .158, z - .02, .385); light_candle(S, x + .41, .15, z, .13, HAVE[w] == 3)
    for w, x in UPPER:
        y = GY + .62; z = GZ + .045; S.add(add([box(x - .46, x + .46, y - .02, y + .035, z - .20, z + .17, .012, (10, 2, 3), .004, 4)] + [box(x + s_ * .30 - .05, x + s_ * .30 + .05, y - .16, y - .02, z - .17, z - .05, .014, (2, 2, 2), .004, 9) for s_ in (-1, 1)]), 'stone', *RC.STONE[w], (.1, .5, .4)); S.add(tk.sheet(tk.ragged([(x - .34, z - .15), (x + .34, z - .145), (x + .33, z + .12), (x - .33, z + .12)], .03, .006, 9), y + .036, .005, None, .03, 3), 'cloth', *CLOTH, (0, 300, 0, .1)); show(S, w, (x - .29, x, x + .285), y + .043, z - .02, .385); light_candle(S, x + .37, y + .035, z, .12, HAVE[w] == 3)


PIER = dict(x=-2.95, z=6.30, w=1.16, y=.42, h=2.30)
def pier(S):
    """one oak aumbry for all, standing on the foot of the pier beside us: fifteen boxes set out like the doors, nine above and six below, a candle in each"""
    S.lamp((-2.2, 2.5, 4.2), '#ffb468', .75, .10, 6, .30); S.meshes = [t for t in S.meshes if not ((t[0].V.min(0) > (-3.9, 1.2, 6.0)).all() and (t[0].V.max(0) < (-3.0, 2.6, 6.95)).all())]; S.lamps = [l for l in S.lamps if not (-3.6 < l['p'][0] < -3.0 and 1.7 < l['p'][1] < 2.6 and 6.2 < l['p'][2] < 7.0)]; S.glows = [g for g in S.glows if not (-3.6 < g[0][0] < -3.0 and 1.7 < g[0][1] < 2.6)]
    x0, x1, y0, y1, z = PIER['x'] - PIER['w'] / 2, PIER['x'] + PIER['w'] / 2, PIER['y'], PIER['y'] + PIER['h'], PIER['z']; n = 5; dx, dy = (x1 - x0) / 3, (y1 - y0) / n; B = [box(x0 - .03, x1 + .03, y0 - .03, y1 + .03, z + .20, z + .23, .004, (12, 24, 1), .003, 3)]
    B += [box(x0 - .02 + i * dx - (.012 if i else 0), x0 + .012 + i * dx + (.012 if i == 3 else 0), y0, y1, z - .02, z + .21, .005, (1, 20, 2), .003, 5 + i, long='y') for i in range(4)] + [box(x0 - .03, x1 + .03, y0 + j * dy - .013, y0 + j * dy + .013, z - .03, z + .21, .006, (12, 1, 2), .004, 11 + j) for j in range(n + 1)] + [box(x0 - .08, x1 + .08, y1 + .02, y1 + .08, z - .07, z + .23, .014, (14, 1, 2), .004, 21), box(x0 - .06, x1 + .06, y0 - .09, y0 - .013, z - .06, z + .23, .012, (14, 1, 2), .004, 22), box(x0 - .02, x1 + .02, 0, y0 - .09, z - .02, z + .21, .010, (14, 3, 2), .006, 23)]; pr.wood(S, add(B), ('#6a4a2c', '#48321f'), .5, .9, worn=.2)
    for k, (w, _) in enumerate(list(UPPER) + list(LOWER)):
        j, i = n - 1 - k // 3, k % 3; cx, y = x0 + (i + .5) * dx, y0 + j * dy + .013; S.add(box(cx - dx * .45, cx + dx * .45, y, y + .006, z - .01, z + .19, .002), 'cloth', *CLOTH, (0, 300, 0, .1)); q = ids(w)
        for id, (ox, oy, oz, m) in zip(q, ((-.095, 0, .05, .205), (.070, 0, .05, .195), (-.02, .20, .10, .19))):
            if oy: pr.wood(S, box(cx - dx * .46, cx + dx * .46, y + oy - .018, y + oy, z + .055, z + .20, .003), ('#6a4a2c', '#48321f'), .5)
            small(S, id, (cx + ox, 0, z + oz), y + oy + .006, m, -56)
        if q: S.lamp((cx, y + .30, z - .16), '#ffca90', .10, .04, 3, 2.2)
        light_candle(S, cx + dx * .38, y + .006, z + .0, .10, HAVE[w] == 3, .14, .16)


INSET = {'over': (598, 452, 778, 552), 'foot': (598, 622, 778, 722), 'pier': (90, 520, 270, 620)}
TITLE = {'over': ('Over each door', 'a niche above the crown'), 'foot': ('At the foot of each door', 'laid down at the threshold; above, on the parapet'), 'pier': ('One aumbry for all', 'on the pier beside you, set out like the doors')}
def draw(way, d, sc=2.0):
    """on GitHub: the church at true size, and one place of it near"""
    os.makedirs(d, exist_ok=True); picture(way, sc, (0, 0, 1600, 1000))[1].save(os.path.join(d, way + '.jpg'), quality=94); picture(way, sc * 2.6, INSET[way])[1].save(os.path.join(d, way + '_near.jpg'), quality=94)


SUB = {'over': (592 + 8, 487, 720, 554), 'foot': (600, 655, 720, 722), 'pier': (118, 520, 238, 587)}
def compose(way, d, out):
    """over the bare flags in the lower middle: one place nearer, so that it can be judged on a phone"""
    im = Image.open(os.path.join(d, way + '.jpg')).convert('RGB'); near = Image.open(os.path.join(d, way + '_near.jpg')).convert('RGB'); k = im.width / 1600; a = INSET[way]; x0, y0, x1, y1 = SUB[way]; z = near.width / (a[2] - a[0]); near = near.crop(tuple(int(v * z) for v in (x0 - a[0], y0 - a[1], x1 - a[0], y1 - a[1]))); w, h = (x1 - x0) * 3.9, (y1 - y0) * 3.9; X, Y = 800 - w / 2, 728; R_ = lambda *q: tuple(int(v * k) for v in q)
    near = near.resize(R_(w, h), Image.LANCZOS); m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rectangle(R_(X - 10, Y - 10, X + w + 10, Y + h + 10), fill=255); im.paste((8, 6, 5), (0, 0), m.filter(ImageFilter.GaussianBlur(9 * k)).point(lambda v: int(v * .85))); d_ = ImageDraw.Draw(im)
    for a, b in (((x0, y1), (X, Y)), ((x1, y1), (X + w, Y))): d_.line(R_(*a, *b), fill=(150, 118, 62), width=max(1, int(k)))
    im.paste(near, R_(X, Y)); d_.rectangle(R_(X, Y, X + w, Y + h), outline=(120, 92, 56), width=int(2 * k)); d_.rectangle(R_(x0, y0, x1, y1), outline=(214, 173, 82), width=max(1, int(1.4 * k)))
    W = Words(im, int(round(k))); t, u = TITLE[way]; W.put(t, 40, 40, 34, 'sc', CREAM, 'l'); W.put(u, 42, 72, 21, 'it', CREAM, 'l'); save(W.im, out)


def picture(way, sc, win):
    S = RC.build()
    if way != 'bare': globals()[way](S)
    im = S.shot(sc, win, spp=1.0); return S, lay_in(S, Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)), win, sc)


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'draw': draw(a[1], a[2]); sys.exit()
    if a[0] == 'compose': compose(a[1], a[2], a[3]); sys.exit()
    sc = float(a[2]) if len(a) > 2 else .5; win = tuple(float(v) for v in a[3:7]) if len(a) > 6 else (0, 0, 1600, 1000); S, im = picture(a[1], sc, win); im.save(a[0], quality=93) if a[0].endswith('jpg') else im.save(a[0]); print('saved', a[0], im.size, 'GZ', GZ)
