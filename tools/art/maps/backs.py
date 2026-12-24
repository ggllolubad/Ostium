"""backs.py [part ...]: what is seen of a map before it lies open. strip: worlds/roll_<w>.webp, the underside that shows on the roll (96 x 1040 px, 1.2 a unit);
turn: worlds/back_<w>.webp, the underside of the two that are turned up; wipe: marks/film.webp (dust, steam, frost: how thick), marks/when.webp (when the hand gets there), marks/rag.webp"""
import os, sys; os.environ['MAP_BLANK'] = '1'
from lk2 import *; import build
O = R0 + 'assets/art/map/worlds/'; D = R0 + 'assets/art/map/marks/'; S = 1.2; os.makedirs(O, exist_ok=True); os.makedirs(D, exist_ok=True)
do = sys.argv[1:] or ['strip', 'turn', 'wipe']; out = lambda a, p, **k: (Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(p, quality=90, method=6, **k), print(p, a.shape, flush=True))
flat = lambda n, h: n.standard_normal(h)
if 'strip' in do:
    for w, (x, tint, k) in dict(drowned=(640, 0x2a3f42, .35), mire=(300, 0x4e4430, .45), coast=(860, 0x4a565e, .35), rime=(300, 0x6b655c, .45), barrow=(640, 0x565c60, .30), hive=(700, 0x8f8469, .30), spire=(640, 0x8a7a58, .80), silence=(700, 0x8b8a84, .5), pyre=(700, 0x8f877a, .40), garden=(640, 0x5f6a40, .50)).items():
        s, li, *_ = build.make(w, S); li = dict(li, sh=.6); light(s, **{**li, 'rim': False}); c = s.out / np.maximum(s.pool, .2)[..., None]; i = int((x - s.x0) * S); j = int((100 - s.y0) * S); c = c[max(0, j):max(0, j) + int(820 * S), i:i + 96]; c = cv2.resize(c, (96, 984)); g = c.mean(-1, keepdims=True); c = mix(c, hexc(tint) * (g / max(.05, g.mean())), k)
        if w == 'silence':      # the hair side
            r = rng(3); h_ = np.full(c.shape, .40, F32) * np.array([1., .985, .95], F32)
            for _ in range(5200): y, q = r.uniform(-10, 994), r.uniform(-8, 104); L_ = r.uniform(10, 26); v = r.choice((.22, .40, .56, .70, .82)); cv2.line(h_, (int(q * 16), int(y * 16)), (int((q + r.normal(0, 3)) * 16), int((y + L_) * 16)), (v, v * .985, v * .94), 1, cv2.LINE_AA, 4)
            c = h_
        if w in ('pyre', 'spire'): c = np.minimum(c, .62) * (1 - .6 * np.clip(1 - np.minimum(np.arange(984), 983 - np.arange(984)) / 34., 0, 1))[:, None, None]      # the burnt rim, the brass
        out(c, O + f'roll_{w}.webp')
if 'turn' in do:
    s, li, *_ = build.make('foundry', S); s.h = -s.h; s.col = mix(s.col * .62, hexc(0x3a3a2c), .35 + .3 * sst(.45, .7, s.n(90, 77, 4))[..., None] * np.ones(3)); s.em = None; light(s, **li); out(np.dstack([s.out, s.al])[:, ::-1], O + 'back_foundry.webp')
    # the gold panel's back: four oak boards, two battens nailed across, the cradle marks of old glue
    s = Sheet(-8, 84, 1616, 868, S, 91); import w_new; f, _ = w_new.frame(S, 21, None, 1.8, .8); s.al = f.al; b = np.floor((s.Y - 110) / 201.); fy = (s.Y - 110) / 201. - b; g = s.n((240, 7), 3, 4) + .35 * np.sin(s.Y / 9. + 5 * s.n((380, 60), 4, 3) * 6 + b * 9); col = mix(np.broadcast_to(hexc(0x4a3524), s.col.shape), hexc(0x2e2118), sst(.35, 1.0, g)) * (.88 + .24 * hsh(b * 7.7))[..., None]; h = 2 * g + 4 * s.n(200, 5, 2); gap = np.exp(-(np.minimum(fy, 1 - fy) * 201 / 1.6) ** 2); h -= gap * 6; col = mix(col, hexc(0x0c0807), gap)
    for x in (330, 1270):
        m = sst(.8, -.8, np.abs(s.X - x) - 46) * (s.Y > 130) * (s.Y < 890); g2 = s.n((7, 240), 8, 4); col = mix(col, mix(np.broadcast_to(hexc(0x5a422c), s.col.shape), hexc(0x38281a), sst(.35, .8, g2)), m); h = h * (1 - m) + m * (12 + 2 * g2)
        for y in range(170, 880, 88): 
            for q in (-24, 22): d = np.hypot(s.X - x - q, s.Y - y - q * .4); h += 2.5 * np.sqrt(np.clip(1 - (d / 5) ** 2, 0, 1)); col = np.where((d < 5)[..., None], hexc(0x2e2a2a), col)
    s.col = col.astype(F32); s.h = h.astype(F32); light(s, amb=.42, fall=1500); out(np.dstack([s.out, s.al])[:, ::-1], O + 'back_sky.webp')
if 'wipe' in do:
    W, H = 808, 434      # half a stage px over the sheet's 1616 x 868
    X, Y = np.meshgrid(np.arange(W, dtype=F32) * 2 - 8, np.arange(H, dtype=F32) * 2 + 84); n = lambda c, sd, o=4: noise(W, H, c, sd, o)
    path = json.load(open(R0 + 'data/world_maps.json'))['wipe'] if os.path.exists(R0 + 'data/world_maps.json') else [[60, 250], [780, 190], [1540, 240], [1500, 400], [800, 420], [70, 440], [110, 610], [820, 600], [1540, 620], [1480, 800], [760, 810], [60, 800]]
    p = spline(path, 24); L_ = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; t = L_ / L_[-1]; T = np.full((H, W), 1.12, F32); half = 128 + 26 * (n(60, 3) - .5) * 2
    for i in range(0, len(p), 2): d = np.hypot(X - p[i, 0], (Y - p[i, 1])); T = np.minimum(T, np.where(d < half, t[i] + .00022 * d, 1.12))
    T = T + .05 * (n((90, 5), 4, 3) - .5); a = np.clip(T / 1.15, 0, 1); out(np.repeat(a[..., None], 3, 2), D + 'when.webp', lossless=True)
    f = .55 * n(120, 5, 5) + .25 * n((160, 12), 6, 3) + .35 * n(6, 7, 3); f = np.clip((f - .35) / .6, 0, 1); out(np.repeat(f[..., None], 3, 2), D + 'film.webp')
    # the rag: a square of old linen caught up in the middle, its corners dragging; a red thread along the hem
    s = Sheet(0, 0, 170, 150, 2.4, 5); o = outline(spline([(16, 52), (40, 34), (62, 12), (84, 24), (112, 16), (146, 28), (138, 56), (154, 92), (128, 112), (112, 136), (82, 122), (48, 134), (34, 108), (10, 88)], 5, True), 2.2, 7, 4, True, .8); s.al = s.poly(o); e = s.edge(); cx, cy = 82, 72; r_ = np.hypot(s.X - cx, (s.Y - cy) * 1.1); an = np.arctan2(s.Y - cy, s.X - cx) + .010 * r_ + .5 * s.n(60, 6, 3)
    fold = np.abs(np.sin(an * 3.5)) ** .7 * .62 + np.abs(np.sin(an * 6 + 1.3)) * .38; h = 4 + fold * 9 * sst(4, 30, r_) * sst(100, 50, r_) + 13 * np.exp(-(r_ / 17) ** 2) * (.75 + .5 * s.n(9, 4, 2)) + 3 * s.n(30, 3, 3); u, v = s.X / 1.5, s.Y / 1.5; w = np.where((np.floor(u) + np.floor(v)) % 2 > 0, .22, 0); s.h = (h + w - 2.5 * np.exp(-e / 3)).astype(F32); col = mix(np.broadcast_to(hexc(0xb9ae98), s.col.shape), hexc(0x7d7260), sst(.42, .72, s.n(46, 8, 4))); col = mix(col, hexc(0x7a2f28), np.exp(-((e - 7) / 1.1) ** 2) * .8); s.col = col.astype(F32); light(s, amb=.45); im0, im1 = (lay(np.full((int(185 * 2.4), int(205 * 2.4), 3), v, F32), s, th=4, reach=1.6) for v in (0., 1.)); a = 1 - np.clip((im1 - im0).mean(-1), 0, 1); a[a < .015] = 0; out(np.dstack([np.clip(im0 / np.maximum(a, 1e-3)[..., None], 0, 1), a]), D + 'rag.webp')
