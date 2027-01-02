"""The table before the open door, as the game puts it together (scripts/setting_out.gd): "prepare for descent" and "press on" (handover/immersive_menus.md).
    python3 menus_set.py hall <world> [scale] [spp]     the church with that world's door open before us, no table           -> assets/art/ui/setting_out/hall_<world>.webp
    python3 menus_set.py hall great                     the same for the endless descent: the great door open, its doorway left clear
    python3 menus_set.py desk [scale] [spp]             the table alone: bare, laid for setting out, laid for pressing on, with the endless road, and the door's light on it -> desk_<bare|full|press|road|door>.webp, desk.json
    python3 menus_set.py heap [scale] [spp]             the Ostia won, in heaps of several sizes                            -> heap_<n>.webp
    python3 menus_set.py packs [scale] [spp]            a hero's starting decks, seen from over the table                  -> pack_<bare|tied|open>.webp, pack.json
    python3 menus_set.py calm                          after all of these, once: see there
    python3 menus_set.py church [scale] [spp]           the church's own picture with the great door open, only what changes -> church_great.webp, .json;   then once: python3 menus_set.py rim
Every picture covers -400..2000 x -125..1125 on the stage. The table's own pictures are clear round it; a thing that is not there now is simply left out: the game shows the bare table and lays, from the full one,
the pieces (desk.json `cut`: a rectangle round each thing and its shadow) that are there. The church's door on the left of the great one is the world's own; that world's place is taken by the drowned stair."""
import os, sys
import menus_mock as M
from menus_mock import *
OUT = os.path.join(ROOT, 'assets/art/ui/setting_out'); os.makedirs(OUT, exist_ok=True)
W = (-400, -125, 2000, 1125); FAR = 11.72


DYE = ('#5a80e0', '#2a4690')      # the packs' covers are blue here and nothing else on the table is: the game turns that blue into each hero's own colour (shaders/dyed.gdshader)


def swap(world):
    if world in ('drowned', 'great'): return
    for row in (RC.LOWER, RC.UPPER):
        for i, (w, x) in enumerate(row):
            if w == world: row[i] = ('drowned', x)
            elif w == 'drowned': row[i] = (world, x)
    RC.LOWER[:] = RC.LOWER; M.CX = CX


def save(im, name, al=None, q=90):
    a = np.clip(im, 0, 1)
    if al is not None: a = np.dstack([a, al])
    Image.fromarray((a * 255 + .5).astype(np.uint8)).save(os.path.join(OUT, name + '.webp'), quality=q, method=6, **({'alpha_quality': 95} if al is not None else {})); print(name, a.shape, os.path.getsize(os.path.join(OUT, name + '.webp')), flush=True)


def shoot_(S, sc, spp): return S.shot(sc, W, spp=spp).astype(np.float32)


def hall(world, sc, spp):
    swap(world); cam = dict(FRONT, cx=0.) if world == 'great' else FRONT
    if world == 'great': __import__('great_door').opened()
    out_ = 1.42 if world == 'great' else -2.53; cd = pr.candle                                        # the candle on the flags whose flame came out of a ruler's frame, or of a hero's knee (round 4)
    pr.candle = lambda S, x, y, z, *a, **k: None if abs(x - out_) < .13 and z > RZ - .6 and y < .1 else cd(S, x, y, z, *a, **k)
    try: S = church(tc.Cam(**cam))
    finally: pr.candle = cd
    lights(S, world, x=0. if world == 'great' else CX); S.gone.append((out_ - .22, out_ + .22, -.1, .5, RZ - .55, RZ - .2)); S.lamps = [l for l in S.lamps if not (abs(l['p'][0] - out_) < .05 and l['p'][1] < .5)]
    if world == 'great': S.lamp((0, 1.5, RZ - .6), '#8f7dff', 1.5, .5, 8, .35)
    im = shoot_(S, sc, spp)
    if world == 'great':
        op = S.g['tag'] == {t: i for i, t in enumerate(S.tags)}['opens_great']; ys, xs = np.nonzero(op > .5); k = im.shape[1] / (W[2] - W[0]); json.dump({'swirl': [float(xs.min() / k + W[0]), float(ys.min() / k + W[1]), float(xs.max() / k + W[0]), float(ys.max() / k + W[1])]}, open(os.path.join(OUT, 'hall_great.json'), 'w')); save(im, 'hall_great', 1 - cv2.GaussianBlur(op.astype(np.float32), (0, 0), .5)); return
    w = json.load(open(os.path.join(ROOT, 'data/worlds.json'))).get(world); save(beyond(S, im, world, w['rooms'][0]), 'hall_' + world)


def solid(S, sc):
    """what is the table and lies on it, against the church behind"""
    z = S.Z + S.cam['cz']; h, w = z.shape; y = S.cam['E'] - ((np.arange(h) / sc + W[1]) - S.cam['HZ'])[:, None] / S.cam['FL'] * S.Z; m = ((z < FAR) & (y > .012)).astype(np.uint8); X_ = np.arange(w)[None, :] / sc + W[0]; Y_ = np.arange(h)[:, None] / sc + W[1]; m[(X_ < -200) & (Y_ < 994 - .85 * (X_ + 287))] = 0      # the church's near wall stands there, not the table: in wide windows it lay over the lit one as a dark strip
    m = cv2.dilate(m, np.ones((3, 3), np.uint8), iterations=max(1, round(sc * .9))); return cv2.GaussianBlur(m.astype(np.float32), (0, 0), .55)


def laid(S, cx):
    """everything that can lie on it"""
    for i, p in enumerate(PARTY): hero_place(S, cx, i, (*p[:3], DYE))
    for i in range(3): panel(S, cx + (i - 1) * .335, H, 11.205, .228, .325, 'ruler_%d' % i, True, seed=i, ry=(i - 1) * -9)      # gilt here, plain wood on the other table: the one that is chosen is shown gilt
    slates(S, cx - .98, 10.60); supplies(S, cx)
def bare(S, cx): board(S, cx); commissions(S, cx); begin(S, cx, world=None); where(S, cx); stub(S, cx, -1.28, 10.50)


def pressed(S, cx):
    """what lies there when the first descent is won, in the place of the vow and the supplies: the ring of keys, a place for the relic, the way home (what was won is heap())"""
    for i, p in enumerate(PARTY): hero_place(S, cx, i, (*p[:3], DYE))
    for i in range(3): panel(S, cx + (i - 1) * .335, H, 11.205, .228, .325, 'ruler_%d' % i, False, seed=i, ry=(i - 1) * -9)
    keys(S, cx - .52, 10.60, ['drowned', 'mire', 'foundry'], None, .66); slip(S, 'slip_doors', cx - .50, 10.345, .23, .062, -3, 53); slip(S, 'slip_won', cx - .96, 10.375, .275, .160, 2, 52); slip(S, 'slip_gift', cx + .56, 10.345, .28, .085, -2, 51); slip(S, 'slip_home', cx + 1.06, 10.345, .24, .095, -2, 54); q = S.stage(A((cx + 1.13, H, 10.515))); SPOTS['home'] = [float(q[0]) - 62, float(q[1]) - 160, float(q[0]) + 62, float(q[1]) + 22]; q = S.stage(A((cx + .56, H, 10.565))); SPOTS['gift'] = [float(q[0]), float(q[1])]
def endless_bare(S, cx): board(S, cx); road(S, cx - .62, cx + .60, 10.94); begin(S, cx, world=None); where(S, cx); stub(S, cx, -1.28, 10.50)


def cuts(names):
    """a rectangle round each thing that can be left out, its shadow with it"""
    def one(k): v = SPOTS[k]; return v if isinstance(v, list) else [min(q[0] for q in v['poly']), min(q[1] for q in v['poly']), max(q[0] for q in v['poly']), max(q[1] for q in v['poly'])]
    def pad(ks, p=(16, 14, 22, 16)): R = [one(k) for k in ks]; return [round(min(r[0] for r in R) - p[0], 1), round(min(r[1] for r in R) - p[1], 1), round(max(r[2] for r in R) + p[2], 1), round(max(r[3] for r in R) + p[3], 1)]
    R = {n: pad(ks if ks else [k for k in SPOTS if k.startswith(('sup_', 'note_'))]) for n, ks in names.items()}; K = list(R)
    for i, a in enumerate(K):                                                            # two neighbours never share ground: the smaller overlap is halved
        for b in K[i + 1:]:
            A_, B = R[a], R[b]; dx, dy = min(A_[2], B[2]) - max(A_[0], B[0]), min(A_[3], B[3]) - max(A_[1], B[1])
            if dx > 0 and dy > 0: k = 0 if dx < dy else 1; lo, hi = (A_, B) if A_[k] < B[k] else (B, A_); m = round((lo[k + 2] + hi[k]) / 2, 1); lo[k + 2] = hi[k] = m
    if 'hero_0' in R: R['hero_1'][0] -= 12.0                                            # the second name's near corner comes closer than the halving allows, its edge would melt
    for h in ('hero_0', 'hero_1', 'hero_2', 'hero_3'):
        if h in R: R[h][3] = max(R[h][3], 731.0)                                       # nor may what lies before a name take its lower edge
    return R


def settle(full, bare, al, cut, sc):
    """a piece is laid on the bare table, and the light on the wood round a thing is never quite the same with it there: each piece's ground is brought to the bare one at its rim, and smoothly inward"""
    for x0, y0, x1, y1 in cut.values():
        a, b, c, d = [int(round(v * sc)) for v in (x0 - W[0], y0 - W[1], x1 - W[0], y1 - W[1])]; f, g = full[b:d, a:c], bare[b:d, a:c]; h, w = f.shape[:2]; rim = np.ones((h, w), np.float32); q = max(3, int(9 * sc)); rim[q:-q, q:-q] = 0; rim *= al[b:d, a:c] > .95
        if rim.sum() < 20: continue
        l = lambda v: cv2.GaussianBlur(v, (0, 0), 6 * sc) + .012; r = np.log(l(g) / l(f)); rim *= cv2.GaussianBlur(((r.min(-1) > -.42) & (r.max(-1) < .95)).astype(np.float32), (0, 0), 3 * sc) > .97; s_ = max(h, w) * .22; m = cv2.GaussianBlur(rim, (0, 0), s_, borderType=cv2.BORDER_CONSTANT) + 1e-6; k = np.dstack([cv2.GaussianBlur(r[..., i] * rim, (0, 0), s_, borderType=cv2.BORDER_CONSTANT) / m for i in range(3)]); near = np.clip(cv2.GaussianBlur(rim, (0, 0), 7 * sc) * 1.6, 0, 1)[..., None]; k = k.mean(-1, keepdims=True) * (1 - near) + r * near; f *= np.exp(np.clip(k, -.8, .8)); d_ = cv2.GaussianBlur(np.abs(f - g).max(-1), (0, 0), 2.2 * sc); e_ = np.clip((d_ - .020) / .030, 0, 1); e_ = cv2.GaussianBlur(cv2.dilate(e_.astype(np.float32), np.ones((3, 3), np.uint8), iterations=max(1, round(3 * sc))), (0, 0), 2 * sc)[..., None]; f[:] = g * (1 - e_) + f * e_      # where nothing lies and no shadow falls the bare wood itself is shown, not wood that was evened out (it came out smeared)
CUT = {**{'hero_%d' % i: ['deck_%d' % i, 'slip_%d' % i] for i in range(4)}, **{'ruler_%d' % i: ['ruler_%d' % i, 'plate_%d' % i] for i in range(3)}, 'vow': ['vow_0', 'slip_vow'], 'sup': None}
CUTP = dict({k: v for k, v in CUT.items() if k[:4] in ('hero', 'rule')}, doors=['key_ring', 'key_drowned', 'key_mire', 'key_foundry', 'slip_doors'], won=['slip_won'], gift=['slip_gift'], home=['home', 'slip_home'])


def table_lights(S, door):
    """the lamp over the table and the candle; the door's own light only where it is asked for, white, to be coloured in the game"""
    lights(S, 'drowned', 0.0); S.lamps = [l for l in S.lamps if l['p'][2] < 12.2]; S.moonl = None
    if door: S.lamp((CX, 1.25, RZ - .25), '#ffffff', 1.5, .35, 8, .28); S.lamp((CX, .5, RZ - .9), '#ffffff', .52, .3, 6, .5)


def desk(sc, spp):
    global slip
    flat = slip; M.slip = slip = M.placecard; P = {}; J = dict(top=H, box=list(W))        # on this table every name stands up to be read
    for what in ('bare', 'full', 'door', 'press', 'road'):
        SPOTS.clear(); FACE.clear(); geo._pid[0] = 1; S = church(FRONT); table_lights(S, what == 'door');      # the count of parts starts anew, or every table gets wood of its own (round 4: patched boards)
        (endless_bare if what == 'road' else bare)(S, CX); (laid if what == 'full' else pressed if what == 'press' else lambda *a: 0)(S, CX)
        P[what] = shoot_(S, sc, spp); al = solid(S, sc); cs = cuts(CUT if what == 'full' else CUTP if what == 'press' else {})
        if what == 'door': d = cv2.GaussianBlur(np.clip(P['door'] - P['bare'], 0, 1), (0, 0), 2.2 * sc) * al[..., None]; d *= np.clip((np.arange(len(d)) / sc + W[1] - 577) / 26, 0, 1)[:, None, None]; save(cv2.resize(d, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA), 'desk_door', None, 88); continue
        o = P[what].copy(); settle(o, P['bare'], al, cs, sc) if cs else None; save(o, 'desk_' + what, al)
        if what in ('full', 'press', 'road'):
            J['cam'] = {k: float(v) for k, v in S.cam.items()}; J[what] = dict(spots={k: v for k, v in SPOTS.items() if not k.startswith('_')}, face=dict(FACE), cut=cs)
    json.dump(J, open(os.path.join(OUT, 'desk.json'), 'w'), separators=(',', ':')); M.slip = slip = flat; calm_road(); calm_decks()


def calm_decks():
    """right of each hero's deck the table is the bare one again well before its piece ends: the deck's pale edge lights the wood a little, and the piece's end showed as a line"""
    rd = lambda n: np.asarray(Image.open(os.path.join(OUT, n + '.webp')).convert('RGBA'), np.float32) / 255; b = rd('desk_bare'); D = json.load(open(os.path.join(OUT, 'desk.json'))); k = b.shape[1] / (W[2] - W[0])
    for w in ('full', 'press'):
        a = rd('desk_' + w)
        for i in range(4):
            c = D[w]['cut']['hero_%d' % i]; x = max(D[w]['spots']['deck_%d' % i][2] + 3, D[w]['spots']['slip_%d' % i][2] + 24); X = np.arange(int((x - W[0]) * k), int((c[2] - W[0]) * k)); Y = slice(int((c[1] - W[1]) * k), int((c[3] - W[1]) * k))
            if len(X) > 2: m = np.clip((X - X[0]) / (7 * k), 0, 1)[None, :, None]; a[Y, X[0]:X[-1] + 1, :3] = a[Y, X[0]:X[-1] + 1, :3] * (1 - m) + b[Y, X[0]:X[-1] + 1, :3] * m
            dk, sl = D[w]['spots']['deck_%d' % i], D[w]['spots']['slip_%d' % i]                      # and left of it, where no shadow falls
            for x1, y0, y1, r_ in ((dk[0] - 14, c[1], sl[1] - 9, 16), (sl[0] - (5 if i < 2 else 28), sl[1] - 9, c[3], 5)):
                X = np.arange(int((c[0] - W[0]) * k), int((x1 - W[0]) * k)); Y = slice(int((y0 - W[1]) * k), int((y1 - W[1]) * k))
                if len(X) > 2 and i: m = np.clip((X[-1] - X) / (r_ * k), 0, 1)[None, :, None]; a[Y, X[0]:X[-1] + 1, :3] = a[Y, X[0]:X[-1] + 1, :3] * (1 - m) + b[Y, X[0]:X[-1] + 1, :3] * m
        save(a[..., :3], 'desk_' + w, a[..., 3])


def calm_road():
    """the endless table's wood is the other tables' wood away from the road: the things laid on it (supplies, decks) bring their own ground along, and it showed as a darker square"""
    rd = lambda n: np.asarray(Image.open(os.path.join(OUT, n + '.webp')).convert('RGBA'), np.float32) / 255; a, b = rd('desk_road'), rd('desk_bare'); R = json.load(open(os.path.join(OUT, 'desk.json')))['road']['spots']; k = a.shape[1] / (W[2] - W[0])
    yy, xx = np.mgrid[:a.shape[0], :a.shape[1]].astype(np.float32); m = np.zeros(a.shape[:2], np.float32)
    for r in (R['road'], R['road_best'], [470, 600, 1130, 790]):                       # the last: where the bare table still has its board of commissions
        r = [(r[0] - 26 - W[0]) * k, (r[1] - 26 - W[1]) * k, (r[2] + 26 - W[0]) * k, (r[3] + 22 - W[1]) * k]; d = np.hypot(np.maximum(np.maximum(r[0] - xx, xx - r[2]), 0), np.maximum(np.maximum(r[1] - yy, yy - r[3]), 0)) / k; m = np.maximum(m, 1 - np.clip(d / 70, 0, 1))
    m = (m * m * (3 - 2 * m))[..., None]; save((a * m + b * (1 - m))[..., :3], 'desk_road', a[..., 3])


def church_door(sc, spp):
    """the church as the game shows it (bake.py church), its great door open: only what the open door changes, melting out into the picture that is there; the doorway is left clear -> church_great.webp"""
    import great_door as G, render
    old = np.asarray(Image.open(os.path.join(ROOT, 'assets/art/hub/rooms/church_table/room.webp')).convert('RGB'), np.float32) / 255; k = old.shape[1] / 1920
    G.opened(open=.84); Sc = RC.Scene
    class Alone(Sc):                                  # nobody kneels with his ear to a door that stands open
        def figure(s, *a, **k): pass
    RC.Scene, ks, RC.keeper_shadow = Alone, RC.keeper_shadow, lambda *a, **k: None
    try: S = RC.build()
    finally: RC.Scene, RC.keeper_shadow = Sc, ks
    S.lamp((0, 1.5, RZ - .75), '#8f7dff', 2.6, .5, 8, .32); S.lamp((0, .45, RZ - 1.7), '#8f7dff', 1.5, .4, 7, .40)      # it throws its light on its arch and over the floor before it, and its leaves stand in the jambs: without them it read as a window (round 4)
    im = S.shot(sc, None, spp=spp).astype(np.float32); x0, y0, vs, VW, VH = S.view; im = cv2.resize(im, (old.shape[1], old.shape[0]), interpolation=cv2.INTER_AREA); up = lambda m: cv2.resize(m.astype(np.float32), (old.shape[1], old.shape[0]), interpolation=cv2.INTER_AREA)
    ids = {t: i for i, t in enumerate(S.tags)}; op = up(S.g['tag'] == ids['opens_great']); d = cv2.GaussianBlur(np.abs(im - old).max(-1), (0, 0), 3 * k); c = S.stage(A((0, 1.3, RZ))); cx, cy = (c[0] - x0) * k, (c[1] - y0) * k; m = S.stage(A((1, 1.3, RZ)))[0] - c[0]
    yy, xx = np.mgrid[:old.shape[0], :old.shape[1]]; r = np.hypot((xx - cx) / (m * 2.05 * k), (yy - cy) / (m * np.where(yy > cy, 2.72, 2.35) * k)); al = 1 - np.clip((r - .74) / .26, 0, 1); al = al * al * (3 - 2 * al); al = np.where(op > .02, 1 - op, al); ys, xs = np.nonzero(al > .003); a, b, e, f = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    save(im[b:f, a:e], 'church_great', al[b:f, a:e], 92); oy, ox = np.nonzero(op > .5); u = lambda v, o: round(float(v / k + o), 1); P_ = cv2.convexHull(np.stack([ox, oy], 1).astype(np.int32))[:, 0]
    json.dump(dict(at=[u(a, x0), u(b, y0)], size=[round((e - a) / k, 1), round((f - b) / k, 1)], swirl=[u(ox.min(), x0), u(oy.min(), y0), round(float(ox.max() - ox.min()) / k, 1), round(float(oy.max() - oy.min()) / k, 1)], poly=[[u(p[0], x0), u(p[1], y0)] for p in P_]), open(os.path.join(OUT, 'church_great.json'), 'w'))


def calm(only=''):
    """after desk, packs, heap and hall great: what the renderer leaves that reads as a fault. The bleached streaks in the wood below the deck cloth; the coloured light on the floor behind the great door, a smear under what turns there; the heaps cut clear of the wood they were drawn on, so that they can be set down smaller"""
    rd = lambda n: np.asarray(Image.open(os.path.join(OUT, n + '.webp')).convert('RGBA'), np.float32) / 255
    J = json.load(open(os.path.join(OUT, 'pack.json')))
    for w in ('bare', 'tied', 'open') if only in ('', 'packs') else ():
        a = rd('pack_' + w); k = a.shape[1] / (W[2] - W[0]); y0 = int((852 - W[1]) * k); r = a[y0:, :, :3]; L = r.mean(-1); lo = cv2.blur(cv2.erode(cv2.GaussianBlur(L, (0, 0), 1.2 * k), np.ones((max(3, int(26 * k)), 3), np.uint8)), (int(260 * k), int(40 * k))); f = np.minimum(1, lo * 1.42 / np.maximum(L, 1e-3)); f = np.where(r[..., 0] > r[..., 2] * 1.25, f, 1); 
        if w == 'bare': was = r.copy()
        else: thing_ = cv2.dilate((np.abs(r - was).max(-1) > .13).astype(np.uint8), np.ones((3, 3), np.uint8)); thing_ = cv2.morphologyEx(thing_, cv2.MORPH_OPEN, np.ones((int(5 * k),) * 2, np.uint8)); f = np.where(cv2.dilate(thing_, np.ones((3, 3), np.uint8)) > 0, 1, f)
        f = cv2.GaussianBlur(f, (0, 0), .8 * k); e = np.clip(np.arange(len(f)) / (14 * k), 0, 1)[:, None]; a[y0:, :, :3] = r * (1 - e * (1 - f))[..., None]
        if w == 'bare': calmed = a[y0:, :, :3].copy()
        else: q = cv2.GaussianBlur((cv2.dilate((cv2.GaussianBlur(np.abs(r - was).max(-1), (0, 0), 1.0 * k) > .022).astype(np.uint8), np.ones((3, 3), np.uint8), iterations=max(1, round(2 * k)))).astype(np.float32), (0, 0), 2.5 * k)[..., None]; a[y0:, :, :3] = a[y0:, :, :3] * q + calmed * (1 - q)      # where nothing lies and no shadow falls it is the bare board, calmed once for all
        save(a[..., :3], 'pack_' + w)
    if only in ('', 'hall'):
        a = rd('hall_great'); k = a.shape[1] / (W[2] - W[0]); x0, _, x1, y1 = json.load(open(os.path.join(OUT, 'hall_great.json')))['swirl']; u = lambda v, o: int(round((v - o) * k)); X = slice(u(x0, W[0]) - 1, u(x1, W[0]) + 2); Y = slice(u(y1, W[1]) - 1, u(y1 + 26, W[1])); r = a[Y, X, :3]; t = np.linspace(0, 1, r.shape[0])[:, None, None]; g = r.mean(-1, keepdims=True); a[Y, X, :3] = g * A((.80, .74, 1.30), np.float32) * (.10 + .90 * t) * (1 - t) + r * t; save(a[..., :3], 'hall_great', a[..., 3])
    hn = 'heapc' if only == 'heapc' else 'heap'; H_ = json.load(open(os.path.join(OUT, hn + 's.json')))
    for n in H_ if only not in ('hall', 'packs') else ():
        a = rd(hn + '_' + n); k = a.shape[1] / (H_[n][2] - H_[n][0]); c = a[..., :3]; light = ((c.mean(-1) > .30) & (c[..., 0] - c[..., 2] < .42)).astype(np.uint8); m = cv2.morphologyEx(light, cv2.MORPH_CLOSE, np.ones((max(3, int(4 * k)),) * 2, np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((int(9 * k), 1), np.uint8)); cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); m[:] = 0; h_, w_ = m.shape
        for q in cs:
            x, y, w, h = cv2.boundingRect(q)
            if cv2.contourArea(q) > 14 * k * k and w < .97 * w_ and h < .97 * h_ or min(w, h) > 12 * k: cv2.drawContours(m, [q], -1, 1, -1)
        m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (max(3, int(11 * k)),) * 2))          # the wood's own bright grain is thin: it neither stays nor ties a stack to the edge
        _, lb, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
        if len(st) > 1: m = (lb == 1 + int(np.argmax(st[1:, 4]))).astype(np.uint8)                     # a corner of the slip or a name beside it is no Ostia
        m = cv2.dilate(m, np.ones((3, 3), np.uint8), iterations=max(1, round(1.6 * k))); al = cv2.GaussianBlur(m.astype(np.float32), (0, 0), .55 * k); sh = cv2.warpAffine(m.astype(np.float32), np.float32([[1, 0, 7 * k], [0, 1, 5 * k]]), (w_, h_)); sh = cv2.GaussianBlur(sh, (0, 0), 5 * k) * .62; o = al + sh * (1 - al); save(c * al[..., None] / np.maximum(o, 1e-3)[..., None], hn + '_' + n, np.clip(o, 0, 1))


BOOK = ((-20.5, -83.5), (37.6, -70.0), (18.8, 2.0), (-39.5, -11.4))          # a book's corners from the middle of its slip's upper edge, in stage units
def calm_books():
    """after calm_packs: the wood between the element books. The renderer lays a dark field round each of them, and where two fields stop short of one another a pale upright bar stays. So: the books and their slips as they are, on the bare table's own wood, each with a shadow of its own. May be run again."""
    rd = lambda n: np.asarray(Image.open(os.path.join(OUT, n + '.webp')).convert('RGB'), np.float32) / 255
    C = json.load(open(os.path.join(OUT, 'pack.json')))['tied']['cut']; E = [v for n, v in C.items() if n.startswith('el_')]; a, b = rd('pack_tied'), rd('pack_bare'); k = a.shape[1] / (W[2] - W[0]); u = lambda v, o: int(round((v - o) * k))
    X = slice(u(min(e[0] for e in E) - 12, W[0]), u(max(e[2] for e in E) + 24, W[0])); Y = slice(u(846, W[1]), u(max(e[3] for e in E) + 6, W[1])); t, w = a[Y, X], b[Y, X]; L = t.mean(-1); pale = (L > .46) & (t[..., 1] > t[..., 0] * .70)
    m = pale.astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((int(6 * k),) * 2, np.uint8)); cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); m[:] = 0; n = 0
    for q in cs:
        if cv2.contourArea(q) > 900 * k * k and cv2.boundingRect(q)[1] > 20 * k:                       # a slip, not the cloth's hem; its book lies over it, all six alike: where the slip is, there its book's four corners are
            n += 1; x, y, ww, hh = cv2.boundingRect(q); q_ = A(BOOK) * k + (x + ww / 2, y); cv2.drawContours(m, [cv2.convexHull(q)], -1, 1, -1); cv2.fillConvexPoly(m, np.round(q_).astype(np.int32), 1)
    assert n == 6, n
    m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(5 * k),) * 2)); al = cv2.GaussianBlur(m.astype(np.float32), (0, 0), .7 * k); h_, w_ = m.shape; sh = cv2.GaussianBlur(cv2.warpAffine(m.astype(np.float32), np.float32([[1, 0, 4 * k], [0, 1, 4 * k]]), (w_, h_)), (0, 0), 4 * k) * .55
    o = w * (1 - sh[..., None]) * (1 - al[..., None]) + t * al[..., None]; e = np.ones((h_, w_), np.float32); r = int(8 * k); e[:, :r] *= np.linspace(0, 1, r); e[:, -r:] *= np.linspace(1, 0, r); e[:int(3 * k)] *= np.linspace(0, 1, int(3 * k))[:, None]; e[-r:] *= np.linspace(1, 0, r)[:, None]
    a[Y, X] = o * e[..., None] + t * (1 - e[..., None]); save(a, 'pack_tied'); print('books', n)


def church_rim():
    """after church_door(): the ring of light round it as the church's other doors have it (bake.outline), and no part of it over a neighbour's clear doorway"""
    import bake
    f = os.path.join(OUT, 'church_great'); J = json.load(open(f + '.json')); im = Image.open(f + '.webp').convert('RGBA'); old = Image.open(os.path.join(ROOT, 'assets/art/hub/rooms/church_table/room.webp')).convert('RGBA'); k = old.width / 1920
    x, y = round((J['at'][0] + bake.OX) * k), round((J['at'][1] + bake.OY) * k); near = np.asarray(old.crop((x, y, x + im.width, y + im.height)))[..., 3] / 255.; a = np.asarray(im).copy(); a[..., 3] = (a[..., 3] * near).round(); Image.fromarray(a).save(f + '.webp', quality=92, method=6, exact=True)
    w, h = (int(round(v)) for v in J['size']); P = A([[p[0] - J['at'][0], p[1] - J['at'][1]] for p in J['poly']]); c = P.mean(0); m = np.zeros((h, w), np.uint8); q = c + (P - c) * (1.30, 1.17); q[:, 1] = np.minimum(q[:, 1], P[:, 1].max() + 2); cv2.fillPoly(m, [np.round(q).astype(np.int32)], 1); bake.outline(m.astype(np.float32)).save(f + '_rim.webp', quality=92)


ELS = ('fire', 'frost', 'lightning', 'water', 'toxin', 'void')      # as data has them (Data.ELEMENTS): the game goes by the name
def hero_cloth(S, x0, x1, z0, z1, y, c):
    """a hero's own cloth, spread over the table for the cards: it was carried folded in four and the creases stay, it is rucked where it was drawn straight, its hem is sewn in pale thread with a woven band inside it"""
    S_[0] = S; P = tk.ragged([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], .03, .0030, 9); w, d = x1 - x0, z1 - z0; cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; ridge = lambda t, k: np.exp(-(t / k) ** 2)
    f = lambda a, b: .0024 * (1 + geo.fbm(np.stack([a * 5, b * 7, 0 * a + 9], -1), 9, 3)) + .0085 * ridge(a - cx - .010 * np.sin(b * 9), .010) + .0070 * ridge(a - cx + w * .25 + .008 * np.sin(b * 7), .009) + .0070 * ridge(a - cx - w * .25 + .006 * np.sin(b * 8 + 1), .009) + .0075 * ridge(b - cz - .008 * np.sin(a * 6), .009) + sum(k * ridge((a - x0 - u * w) - s_ * (b - z0), t) * (.35 + .65 * np.abs(np.sin(b * 5 + u * 9))) for u, s_, k, t in ((.06, .35, .013, .018), (.36, -.22, .010, .016), (.62, .28, .012, .020), (.88, -.35, .013, .018), (.98, -.6, .012, .016)))
    b = kit.B(); b.cloth(tk.sheet(P, .001, .004, f, .012, 9, .012), c, 560, .12); mid = P.mean(0); H_ = np.concatenate([P, P[:1]]); half = np.abs(P - mid).max(0)
    for k, r in ((.022, .0021), (.060, .0013), (.068, .0013)): q = mid + (H_ - mid) * (1 - k / half); b.cord(tk.stitches(q, .0060, .024 if k < .03 else .012, .012 if k < .03 else .002, r, rise=f), ('#cbbb92', '#8c7a52'))
    [m.move(0, y, 0) for m, *_ in b.parts]; put(S, b)


def packs(sc, spp):
    """the same table seen from over it: a hero's starting decks. Their cloth and a sheet of paper; the packs tied, and each of them untied; what an elementalist begins attuned to"""
    J = {}; cam = SCENES['pack']['cam']
    for what in ('bare', 'tied', 'open'):
        SPOTS.clear(); FACE.clear(); geo._pid[0] = 1; S = church(cam); lights(S, 'drowned'); S.moonl = None; P = lambda x, y: S.cam.at(x, y, H); pr.table(S, CX - 1.62, CX + 1.62, 10.05, 11.62, H, .06, 4, 4, ('#5e4028', '#3a2718'), worn=0.); a, b_ = P(372, 850), P(1548, 118); hero_cloth(S, a[0], b_[0], a[2], b_[2], H, DYE)
        p, q = P(956, 178), P(1430, 178); y0, y1 = P(956, 230), P(956, 128); slip(S, 'sheet', p[0], (y0[2] + y1[2]) / 2, 2 * (q[0] - p[0]), y1[2] - y0[2], 0, 71, y=H + .021)
        if what != 'bare':
            for i in range(4): p = P(196, 214 + i * 182); deck(S, p[0], H, p[2], DYE, (-5, 6, -4, 5)[i], name='pack_%d' % i, seed=i + 5, w=.128, tied=what == 'tied', n=12 if what == 'tied' else 1); q = P(196, 214 + i * 182 + 92); slip(S, 'note_%d' % i, q[0], q[2], .30, .058, (2, -2, 1, -2)[i], 60 + i)
        if what == 'tied':
            for i, e in enumerate(ELS): p = P(470 + i * 124, 900); thing(S, 'hand_elementalist_' + e, p[0], H, p[2], .128, 'el_' + e); q = P(470 + i * 124, 956); slip(S, 'tune_' + e, q[0], q[2], .166, .046, (2, -2, 1, -1, 2, -3)[i], 80 + i)
        C = {**{'pack_%d' % i: ['pack_%d' % i, 'note_%d' % i] for i in range(4)}, **({'el_' + e: ['el_' + e, 'tune_' + e] for e in ELS} if what == 'tied' else {})} if what != 'bare' else {}
        cs = cuts(C); im = shoot_(S, sc, spp); base_ = im if what == 'bare' else base_; settle(im, base_, np.ones(im.shape[:2], np.float32), cs, sc) if cs else None; save(im, 'pack_' + what)
        J[what] = dict(spots={k: v for k, v in SPOTS.items() if not k.startswith('_')}, face=dict(FACE), cut=cs); J['cam'] = {k: float(v) for k, v in S.cam.items()}
    J['top'] = H; json.dump(J, open(os.path.join(OUT, 'pack.json'), 'w'), separators=(',', ':'))


HEAPS = (8, 24, 48, 80, 120, 170, 230, 300, 400, 520)
def heap(sc, spp, hx=CX - .96, hz=10.545, nm='heap', base=None):
    base = base or (lambda S: bare(S, CX))
    """the same table with so many Ostia on it, cut out round them"""
    geo._pid[0] = 1; S = church(FRONT); table_lights(S, False); base(S); B = shoot_(S, sc, spp); J = {}
    for n in HEAPS:
        geo._pid[0] = 1; S = church(FRONT); table_lights(S, False); base(S); wafers(S, n, hx, hz); q = SPOTS['won']; b = [int(q[0]) - 20, int(q[1]) - 16, int(q[2]) + 26, int(q[3]) + 16]; im = shoot_(S, sc, spp); settle(im, B, np.ones(im.shape[:2], np.float32), dict(h=b), sc); k = lambda v: round(v * sc); im = im[k(b[1] - W[1]):k(b[3] - W[1]), k(b[0] - W[0]):k(b[2] - W[0])]
        save(im, '%s_%d' % (nm, n)); J[n] = b
    json.dump(J, open(os.path.join(OUT, nm + 's.json'), 'w'))


PAGE_AT = ((186, 693), (537, 644), (571, 867), (203, 919)); HX = .79; RY = 15.          # coming home: the two pages, turned to whoever stands at the table (Cole, 2026-12-30)
def home_base(S):
    import menus_home as MH; cx = CX; board(S, cx); where(S, cx); stub(S, cx, -1.45, 11.20, .11, .26); stub(S, cx, 1.43, 11.18, .16, .26); pillow(S, cx, 10.98, .40, ('#5a1d22', '#2c0c10')); MH.scroll(S, 'home', cx - HX, 10.76, .74, .55, -RY, 3, 1, quad=PAGE_AT); MH.scroll(S, 'opens', cx + HX, 10.76, .74, .55, RY, 4, 1, quad=MH.MT.mirror(PAGE_AT, 1)); ribbon(S, cx, 10.395, .62, .115)


def home(sc, spp):
    """coming home (Cole, 2026-12-30): the table they left from. Bare: its two unrolled pages, the cushion, the ribbon, two candles. Laid: the unsealed cards in their wrapper, the next door's key, the slip for what was won, and by the far edge a snuffed candle with a name for each who fell
    -> desk_home.webp, desk_homes.webp, desk_home.json"""
    import menus_home as MH; flat = M.slip; M.slip = M.placecard; P = {}; J = dict(top=H, box=list(W)); cx = CX
    base = home_base
    def more(S):
        MH.packet(S, cx + .315, 10.875, 9, w=.14); b_ = SPOTS['packet']; K_ = M.KT; M.KT = 0.; great_key(S, cx - .275, H + .004, 10.70, None, .19, 112, 'key'); M.KT = K_; M.placecard(S, 'won', cx + .185, 10.550, .225, .090, -3, 52)
        # the first two stand before the cushion's corners, whole on the table; more than two: beside the candles, on the free strip behind the pages, on a card of one line. (At the far edge they stood half over it, before the heroes' legs: round 4)
        for i, (x, z_, wd, d_, wx, wz) in enumerate(((-.80, 11.33, .250, .052, .190, 11.36), (-.425, 11.085, .225, .100, .165, 11.19), (.415, 11.085, .225, .100, -.165, 11.19), (.80, 11.33, .250, .052, -.190, 11.36))): MH.wick(S, cx + x + wx, wz, (.085, .12, .11, .08)[i], smokes=False); SPOTS['wick_%d' % i] = [float(v) for v in (lambda q: (q[:, 0].min(), q[:, 1].min(), q[:, 0].max(), q[:, 1].max()))(S.stage(A([[cx + x + wx + a, H + h, wz] for a in (-.045, .045) for h in (0, (.09, .13, .12, .085)[i])])))]; M.placecard(S, 'gone_%d' % i, cx + x, z_, wd, d_, (3, 2, -2, -3)[i], 60 + i)
    for what in ('bare', 'full'):
        SPOTS.clear(); FACE.clear(); MH.GRID.clear(); geo._pid[0] = 1; S = church(FRONT); table_lights(S, False); base(S); (more(S) if what == 'full' else None); P[what] = shoot_(S, sc, spp); al = solid(S, sc)
        cs = cuts(dict(packet=['packet'], key=['key'], won=['won'], **{'gone_%d' % i: ['gone_%d' % i, 'wick_%d' % i] for i in range(4)})) if what == 'full' else {}
        o = P[what].copy(); settle(o, P['bare'], al, cs, sc) if cs else None; save(o, 'desk_home' if what == 'bare' else 'desk_homes', al)
    keep = (dict(SPOTS), dict(FACE), dict(MH.GRID)); cs_ = cs; SPOTS.clear(); FACE.clear(); MH.GRID.clear(); geo._pid[0] = 1; S = church(FRONT); table_lights(S, False); base(S); M.placecard(S, 'lost', cx + .335, 10.80, .215, .066, 4, 58)          # they turned back: a slip for what stayed below, where the new cards would lie
    q = shoot_(S, sc, spp); al = solid(S, sc); c3 = cuts(dict(lost=['lost'])); settle(q, P['bare'], al, c3, sc); save(q, 'desk_turned', al); J['turned'] = dict(spots=dict(lost=SPOTS['lost']), face=dict(lost=FACE['lost']), cut=c3); SPOTS.clear(); FACE.clear(); MH.GRID.clear(); SPOTS.update(keep[0]); FACE.update(keep[1]); MH.GRID.update(keep[2]); cs = cs_
    J['cam'] = {k: float(v) for k, v in S.cam.items()}; J['home'] = dict(spots={k: v for k, v in SPOTS.items() if not k.startswith('_')}, face={**FACE, **MH.GRID}, cut=cs); json.dump(J, open(os.path.join(OUT, 'desk_home.json'), 'w'), separators=(',', ':'), default=float); M.slip = flat


def spoil(ids):
    """what they took: the ruler's thing on the cushion, for each ruler and for the commissions that end without one -> trophy_<name>.webp (its shadow in it), trophies<_first>.json"""
    import rulers, menus_things as MT; S = church(FRONT); table_lights(S, False); L = dict(lamps=[[[CX - .10, H + 1.05, 10.40], '#ffbe78', 1.9, .07, .55], [[CX + 1.2, 1.9, 9.6], '#ffcf98', .8, .2, .5], [[CX, 1.6, 12.6], '#9fc4cc', .7, .3, .5]], amb=[.05, .055, .07], expo=1.42, vig=0.0, focus=[0, 0]); J_ = dict(camera=dict(FRONT), light=L); y = H + .044; at = S.stage(A((CX, y, 10.98))); out = {}
    for n in ids:
        i = n if n.startswith('rl_') else 'rx_' + n; pl = dict(at=[float(at[0]), float(at[1])], y=float(y), m=.30, ground=['cloth', '#5a1d22', '#2c0c10', [0, 520, .2, 0]]); im, sh, w = shoot.quiet(shoot.shoot, J_, i, pl, 2.4); im, r = lay_shadow(im, sh, w, 2.4, .72); Image.fromarray(im).save(os.path.join(OUT, 'trophy_%s.webp' % n), quality=90, method=6, alpha_quality=95); out[n] = [round(float(at[0]) + r[0], 1), round(float(at[1]) + r[1], 1), r[2], r[3]]; print(n, r, flush=True)
    json.dump(out, open(os.path.join(OUT, 'trophies_%s.json' % ids[0]), 'w'))


def lay_shadow(im, sh, w, px, dark):
    """a picture and its shadow at rest as one -> (RGBA, [x, y, wide, high] from its place)"""
    im = im.astype(np.float32) / 255; h, wd = im.shape[:2]; o, so, sw = w['o'], w['so'], w['sw']; X0, Y0 = so; W_, H_ = int(sw[0] * px), int(sw[1] * px); s = cv2.resize(1 - sh[..., 0].astype(np.float32) / 255, (W_, H_), interpolation=cv2.INTER_LINEAR) * dark; Q = np.zeros((H_, W_, 4), np.float32); Q[..., 3] = s; x, y = int(round((o[0] - X0) * px)), int(round((o[1] - Y0) * px)); q = Q[y:y + h, x:x + wd]; hh, ww = q.shape[:2]; i = im[:hh, :ww]; al = i[..., 3:] + q[..., 3:] * (1 - i[..., 3:]); q[..., :3] = i[..., :3] * i[..., 3:] / np.maximum(al, 1e-4); q[..., 3:] = al
    ys, xs = np.nonzero(Q[..., 3] > .01); a0, b0, a1, b1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; return (np.clip(Q[b0:b1, a0:a1], 0, 1) * 255 + .5).astype(np.uint8), [round(X0 + a0 / px, 2), round(Y0 + b0 / px, 2), round((a1 - a0) / px, 2), round((b1 - b0) / px, 2)]


def sealed(sc, spp):
    """the unsealed cards, seen from over the same table: a dark red cloth, the slips for what is said, the ribbon; the cards and their wax are the game's (scripts/sealed_cards.gd) -> pack_sealed.webp, sealed.json"""
    import menus_home as MH; SPOTS.clear(); FACE.clear(); cam = M.over(600, 1075, 6); S = church(cam); lights(S, 'drowned'); S.moonl = None; z0, M.Z0_ = M.Z0_, M.Z0_ - .08; board(S, CX, 1.95, 11.80, 0.); M.Z0_ = z0; P = lambda x, y: S.cam.at(x, y, H); a, b_ = P(150, 842), P(1450, 118); hero_cloth(S, a[0], b_[0], a[2], b_[2], H, ('#5c2825', '#351513')); p = P(-60, 330); S.lamp((p[0], H + .30, p[2]), '#ffb45c', 1.05, .03, 5, .9)
    for i, (nm, x, y, w_, h_, r_) in enumerate((('head', 800, 72, 620, 84, .6), ('why', 800, 906, 620, 112, -.8), ('all', 262, 908, 270, 58, 1.6))): a, b_ = P(x - w_ / 2, y + h_ / 2), P(x + w_ / 2, y - h_ / 2); MH.FLAT(S, nm, (a[0] + b_[0]) / 2, (a[2] + b_[2]) / 2, b_[0] - a[0], b_[2] - a[2], r_, 70 + i)
    a, b_ = P(1150, 944), P(1526, 874); ribbon(S, (a[0] + b_[0]) / 2, (a[2] + b_[2]) / 2, b_[0] - a[0], b_[2] - a[2]); save(shoot_(S, sc, spp), 'pack_sealed'); json.dump(dict(cam={k: float(v) for k, v in S.cam.items()}, top=H, spots=dict(SPOTS), face=dict(FACE)), open(os.path.join(OUT, 'sealed.json'), 'w'), separators=(',', ':'), default=float)


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'spoil': spoil(a[1:]); sys.exit()
    f = [float(v) for v in a[2 if a[0] == 'hall' else 1:]] + [None, None]; sc, spp = f[0] or 1.6, f[1] or .7
    {'hall': lambda: hall(a[1], sc, spp), 'desk': lambda: desk(sc, spp), 'heap': lambda: heap(sc, spp), 'homeheap': lambda: heap(sc, spp, CX - .075, 10.60, 'heapc', lambda S: board(S, CX)), 'home': lambda: home(sc, spp), 'sealed': lambda: sealed(sc, spp), 'packs': lambda: packs(sc, spp), 'church': lambda: church_door(sc, spp), 'rim': church_rim, 'calm_road': calm_road, 'calm_decks': calm_decks, 'calm': calm, 'calm_hall': lambda: calm('hall'), 'calm_heapc': lambda: calm('heapc'), 'calm_heap': lambda: calm('heap'), 'calm_packs': lambda: calm('packs'), 'calm_books': calm_books}[a[0]]()
