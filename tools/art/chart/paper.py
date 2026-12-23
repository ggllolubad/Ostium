"""Old rag paper as a thing with height: folds, creases, wrinkles and torn edges are built as relief, lit from the upper
left, then stained the way paper is stained (from the edges in, along the folds, by cups, wax and damp).
paper(W, H, S, ...) -> RGBA float array; S = pixels per stage unit. Also returns the crease wear, so ink can break on it."""
import numpy as np, cv2
def rng(seed): return np.random.default_rng(seed)
def noise(W, H, cell, seed, oct=1, gain=.5):
    """smooth value noise, cell = px size of the first octave (a pair for stretched noise)"""
    out = np.zeros((H, W), np.float32); a = 1.; t = 0.; cx, cy = cell if isinstance(cell, tuple) else (cell, cell)
    for o in range(oct):
        gw, gh = int(W / cx) + 4, int(H / cy) + 4
        g = rng(seed * 97 + o).random((gh, gw)).astype(np.float32)
        x = (np.arange(W, dtype=np.float32) / cx + 1); y = (np.arange(H, dtype=np.float32) / cy + 1)
        out += a * cv2.remap(cv2.resize(g, None, fx=4, fy=4, interpolation=cv2.INTER_CUBIC), np.tile(x * 4, (H, 1)), np.tile(y[:, None] * 4, (1, W)), cv2.INTER_LINEAR) if max(gw, gh) < 6000 else 0
        t += a; a *= gain; cx /= 2.1; cy /= 2.1
        if min(cx, cy) < 1.2: break
    return out / t
def sst(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def hexc(h): return np.array([(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255], np.float32)
def paper(W, H, S, seed=1, folds=(4, 2), margin=9, tone=(0xe6d6b0, 0xc9ae7e, 0x8a6a42), stains=(), wax=(), soot=(), wear=1., dark_edge=1., wrinkle=1., mottle=1., fold=1., holes=True):
    X, Y = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32)); r = rng(seed)
    # ---- the outline: deckle, nicks, small tears where the folds meet the edge
    ex = np.minimum(X, W - 1 - X); ey = np.minimum(Y, H - 1 - Y); e = np.minimum(ex, ey) / S
    n1 = noise(W, H, 60 * S, seed + 1, 4, .55); n2 = noise(W, H, 7 * S, seed + 2, 3, .6)
    edge = e - margin * (.35 + 1.0 * n1) - 3.2 * (n2 - .3)
    fx = [W * (k + 1) / folds[0] + r.normal(0, 3 * S) for k in range(folds[0] - 1)]; fy = [H * (k + 1) / folds[1] + r.normal(0, 3 * S) for k in range(folds[1] - 1)]
    wobx = (noise(W, H, 40 * S, seed + 3, 3) - .5) * 3.2 * S; woby = (noise(W, H, 40 * S, seed + 4, 3) - .5) * 3.2 * S
    for k, x in enumerate(fx):
        for y0, s in ((0, 1), (H, -1)):
            L = (14 + 26 * r.random()) * S * wear; d = np.abs(X - x - wobx * 2) / S; dep = s * (Y - y0); edge = np.minimum(edge, np.where(dep < L + 40 * S, d - 1.9 * np.clip(1 - dep / L, 0, 1) + np.clip((dep - L) / S, 0, 99), 99))
    for k, y in enumerate(fy):
        for x0, s in ((0, 1), (W, -1)):
            L = (12 + 22 * r.random()) * S * wear; d = np.abs(Y - y - woby * 2) / S; dep = s * (X - x0); edge = np.minimum(edge, np.where(dep < L + 40 * S, d - 1.8 * np.clip(1 - dep / L, 0, 1) + np.clip((dep - L) / S, 0, 99), 99))
    for i, x in enumerate(fx):   # worn through where two folds cross
        for j, y in enumerate(fy if holes else []): edge = np.minimum(edge, np.hypot((X - x - wobx) * (.8 + .3 * (i % 2)), Y - y - woby) / S - (1.6 + 1.7 * r.random()) * wear * (.5 + n2 * 1.3))
    al = np.clip(edge * S / 1.6 + .5, 0, 1)
    # ---- relief
    h = np.zeros((H, W), np.float32); crease = np.zeros((H, W), np.float32)
    for k, x in enumerate(fx):
        d = (X - x - wobx) / S; s = 1 if k % 2 else -1; st = .55 + .45 * noise(W, H, (30 * S, 24 * S), seed + 11 + k, 2); h += s * 1.1 * np.exp(-np.abs(d) / 16) * (.6 + .6 * st) + s * .62 * st * np.exp(-(d / 1.7) ** 2); crease = np.maximum(crease, st * np.exp(-(d / 1.15) ** 2))
    for k, y in enumerate(fy):
        d = (Y - y - woby) / S; s = -1 if k % 2 else 1; st = .55 + .45 * noise(W, H, (24 * S, 30 * S), seed + 21 + k, 2); h += s * 1.0 * np.exp(-np.abs(d) / 16) * (.6 + .6 * st) + s * .56 * st * np.exp(-(d / 1.7) ** 2); crease = np.maximum(crease, st * np.exp(-(d / 1.15) ** 2))
    h *= fold; crease *= .45 + .55 * fold
    # small sharp wrinkles: the ridges of a noise field, strongest near corners and folds
    for j, (c, a) in enumerate(((95, .55), (42, .22))):
        n = noise(W, H, c * S, seed + 31 + j, 2, .4); rd = 1 - np.abs(n - .5) * 2; rd = np.clip((rd - .90) / .10, 0, 1) ** 1.6; m = sst(.45, .75, noise(W, H, 150 * S, seed + 41 + j, 2)); h += a * wrinkle * rd * m; crease = np.maximum(crease, rd * m * wrinkle * (.45 if j == 0 else .25))
    h += 2.0 * noise(W, H, 210 * S, seed + 51, 2) + .10 * noise(W, H, 5 * S, seed + 52, 2) + .8 * np.exp(-np.clip(edge, 0, 99) / 7) * (noise(W, H, 26 * S, seed + 53, 2) - .35)
    gy, gx = np.gradient(cv2.GaussianBlur(h, (0, 0), max(.6, .35 * S)) * S); lit = np.clip(1 + (-gx * .62 - gy * .72) * -1 * .95, .45, 1.5)
    # ---- colour
    c0, c1, c2 = map(hexc, tone); big = noise(W, H, 170 * S, seed + 61, 4, .55); fib = noise(W, H, (16 * S, 1.1 * S), seed + 62, 2); fib2 = noise(W, H, (1.1 * S, 14 * S), seed + 63, 2); gr = noise(W, H, 1.25 * S, seed + 64, 1)
    t = sst(.38, .74, big) * .55 * mottle + .10 * (1 - mottle) + .16 * (fib - .5) + .10 * (fib2 - .5); ed = np.exp(-np.clip(edge, 0, 999) / 30) * (.55 + .7 * noise(W, H, 50 * S, seed + 65, 3)) + .55 * np.exp(-np.clip(edge, 0, 999) / 5); cr_d = 1 - sst(0, 1, np.hypot(ex, ey) / (260 * S)); t = t + dark_edge * (.62 * ed + .40 * cr_d * (.4 + .9 * noise(W, H, 90 * S, seed + 66, 3)))
    t += .16 * cv2.GaussianBlur(crease, (0, 0), 3.2 * S)   # dirt gathers beside the folds
    t = np.clip(t, 0, 1.6)[..., None]; col = np.where(t < .6, c0 + (c1 - c0) * (t / .6), c1 + (c2 - c1) * np.clip((t - .6) / 1., 0, 1)); col = col * (1 + .05 * (gr[..., None] - .5))
    fox = np.zeros((H, W), np.float32)
    for _ in range(int(80 * wear)):   # foxing: small rust-brown spots in families
        cx, cy = r.random() * W, r.random() * H
        for _ in range(r.integers(1, 7)):
            cv2.circle(fox, (int(cx + r.normal(0, 16 * S)), int(cy + r.normal(0, 16 * S))), max(1, int(r.uniform(.4, 1.9) * S)), float(r.uniform(.2, .75)), -1, cv2.LINE_AA)
    fox = cv2.GaussianBlur(fox, (0, 0), .7 * S)[..., None]; col = col * (1 - fox * np.array([.22, .34, .46], np.float32))
    def tide(cx, cy, rad, k, sd):
        """a dried spill: pale inside, a dark broken rim where it stopped, never a clean circle"""
        nonlocal col
        rr = np.hypot(X - cx * S, (Y - cy * S) * 1.06) / S; an = np.arctan2(Y - cy * S, X - cx * S); w = rad * (1 + .16 * np.sin(an * 2 + sd) + .09 * np.sin(an * 5 + sd * 2)) + 14 * (noise(W, H, 22 * S, 700 + sd, 3) - .5) * rad / 40; d = rr - w; rim = np.exp(-(d / 1.5) ** 2) * (.25 + .9 * noise(W, H, 13 * S, 720 + sd, 2)) + .35 * np.exp(-np.clip(-d, 0, 99) / 6) * (d < 0); body = (d < 0) * (.16 + .22 * noise(W, H, 30 * S, 740 + sd, 3)); a = (k * np.clip(rim * .75 + body, 0, 1))[..., None]; col = col * (1 - a * np.array([.42, .56, .72], np.float32))
    for i, (x, y, rad, k) in enumerate(stains): tide(x, y, rad, k, seed + i * 7 + 1)
    def cup(cx, cy, rad, k, sd):
        nonlocal col
        rr = np.hypot(X - cx * S, Y - cy * S) / S; an = np.arctan2(Y - cy * S, X - cx * S); g = noise(W, H, 15 * S, 760 + sd, 3); arc = sst(-.35, .35, np.sin(an * 1 + sd) + .7 * np.sin(an * 2.3 + sd * 3)); a = k * np.exp(-((rr - rad - 1.4 * (g - .5)) / 1.25) ** 2) * arc * (.4 + .8 * g); col = col * (1 - a[..., None] * np.array([.42, .56, .72], np.float32))
    for i, (x, y, rad, k) in enumerate(soot): cup(x, y, rad, k, seed + i * 3)
    white = (crease * sst(.35, .75, noise(W, H, 6 * S, seed + 71, 2)))[..., None]; col = col * (1 - .22 * crease[..., None]) ; col = col + (hexc(0xf0e4c4) - col) * .42 * white   # the fibre shows where the fold has rubbed
    col = col * lit[..., None]
    back = np.exp(-np.clip(edge, 0, 99) / 1.3)[..., None]; col = col + (hexc(0xf0e2c0) - col) * .30 * back * (n2[..., None] > .45)   # torn edge, thin and pale
    for i, (x, y, rad) in enumerate(wax):   # drops of tallow: thick, shining, a grease halo round them
        rr = np.hypot(X - x * S, Y - y * S) / S; an = np.arctan2(Y - y * S, X - x * S); w = rad * (1 + .12 * np.sin(an * 3 + i)); z = np.clip(1 - (rr / w) ** 2, 0, 1) ** .5 * rad * .6; gy, gx = np.gradient(z); l2 = np.clip(.86 + (gx + gy) * .5 * -1 * -.9, .5, 1.25); halo = np.exp(-np.clip(rr - w, 0, 99) / (rad * .8)) * .22; col = col * (1 - halo[..., None] * np.array([.2, .3, .45], np.float32)); m = np.clip((w - rr) * S / 1.2, 0, 1)[..., None]; col = col * (1 - m) + hexc(0xe4d2a0) * l2[..., None] * m; ol = np.exp(-((rr - w) * 1.4) ** 2)[..., None]; col = col * (1 - .55 * ol)
    return np.dstack([np.clip(col, 0, 1), al]).astype(np.float32), np.clip(crease * 1.1, 0, 1), edge
