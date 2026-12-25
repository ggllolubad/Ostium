"""room3/fx.py (rooms3, 2026-12-22): light in the air, rain and sparks for ink.py. Used only when `look` asks for them:
  bloom  [strength, radius]            what glows (s.em) lights the air round it. Radius in room units, strength about .3
  streaks  a list of falls, each {n, box: [x0, x1, y0, y1, z0, z1] metres, fall: [dx, dy, dz] metres long, w: width in metres,
         col, a: 0..1, seed, near: bend}: rain (long, thin, cold) or sparks (short, hot). Each stands at its own depth, so a pillar hides it.
         `up`: 1 makes it thin toward its end like a spark; `emit`: [x, y, z, spread] throws them out from one place in arcs."""
import numpy as np, cv2
FL, CX, HZ, EYE = 652., 740., 300., 1.2


def rgb(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255


def bloom(G, S, L):
    """one soft picture of the glow, 1/4 room unit per pixel or coarser"""
    k, rad = L["bloom"]; H, W = G.shape[:2]; f = max(1, int(round(S / .5))); w, h = max(1, W // f), max(1, H // f); E = np.zeros((h, w, 3), np.float32)
    for y in range(h):
        g = np.array(G[y * f:(y + 1) * f, :w * f]); e = (g[..., 18:19] > 0) * g[..., 5:8] ** 1.5; E[y] = e.reshape(g.shape[0], w, f, 3).mean((0, 2))
    s = S / f; out = 0
    for r, a in ((rad * .18, .9), (rad * .5, .8), (rad, .9)): out = out + a * cv2.GaussianBlur(E, (0, 0), max(.6, r * s), borderType=cv2.BORDER_REPLICATE)
    return k * out, f


def add_bloom(c, B, x0, y0, S):
    A, f = B; h, w = c.shape[:2]; mx, my = np.meshgrid((np.arange(w, dtype=np.float32) + x0 + .5) / f - .5, (np.arange(h, dtype=np.float32) + y0 + .5) / f - .5)
    b = cv2.remap(A, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); return c + b * (1 - np.clip(c, 0, 1))


def segs(L):
    """every streak as picture segments: x0 y0 x1 y1 depth width colour strength taper, room units"""
    out = []
    for q in L["streaks"]:
        R = np.random.default_rng(q.get("seed", 1)); n = q["n"]; b = q.get("box")
        if "emit" in q:
            ex, ey, ez, sp = q["emit"]; t = R.random(n) ** .8; a = R.random(n) * 6.283; v = sp * (.35 + .65 * R.random(n)); lean = q.get("lean", 0)
            vx = v * np.cos(a) + lean; vz = v * np.sin(a) * .8; vy = sp * (.6 + 1.2 * R.random(n)); g = q.get("g", 3.)
            P = lambda t: (ex + vx * t, ey + vy * t - .5 * g * t * t, ez + vz * t); d = q.get("dt", .05); X0, Y0, Z0 = P(t); X1, Y1, Z1 = P(t + d * (.5 + R.random(n))); ok = Y0 > q.get("floor", 0)
        else:
            X0 = b[0] + (b[1] - b[0]) * R.random(n); Y0 = b[2] + (b[3] - b[2]) * R.random(n); Z0 = b[4] + (b[5] - b[4]) * R.random(n) ; k = .5 + R.random(n); fx, fy, fz = q["fall"]; X1, Y1, Z1 = X0 + fx * k, Y0 + fy * k, Z0 + fz * k; ok = np.ones(n, bool)
        px = lambda X, Z: CX + X * FL / Z; py = lambda Y, Z: HZ - (Y - EYE) * FL / Z; c = rgb(q["col"]); a = q.get("a", .5) * (.45 + .55 * R.random(n))
        for i in np.nonzero(ok & (Z0 > 1) & (Z1 > 1))[0]: out.append((px(X0[i], Z0[i]), py(Y0[i], Z0[i]), px(X1[i], Z1[i]), py(Y1[i], Z1[i]), Z0[i], q["w"] * FL / Z0[i], c, a[i], q.get("up", 0)))
    return out


def streaks(c, Z, sg, x0, y0, S):
    h, w = c.shape[:2]; T = 16
    for ax, ay, bx, by, z, wd, col, a, up in sg:
        ax, ay, bx, by = ax * S - x0, ay * S - y0, bx * S - x0, by * S - y0; m = wd * S + 2; X0, X1, Y0, Y1 = int(min(ax, bx) - m), int(max(ax, bx) + m) + 1, int(min(ay, by) - m), int(max(ay, by) + m) + 1
        X0, Y0, X1, Y1 = max(X0, 0), max(Y0, 0), min(X1, w), min(Y1, h)
        if X1 <= X0 or Y1 <= Y0: continue
        X, Y = np.meshgrid(np.arange(X0, X1, dtype=np.float32), np.arange(Y0, Y1, dtype=np.float32)); dx, dy = bx - ax, by - ay; L2 = dx * dx + dy * dy + 1e-6; t = np.clip(((X - ax) * dx + (Y - ay) * dy) / L2, 0, 1); d = np.hypot(X - ax - dx * t, Y - ay - dy * t)
        r = max(wd * S * .5, .5) * (np.sqrt(np.clip(1 - np.abs(2 * t - 1) ** 2, 0, 1)) if not up else (.35 + .65 * t)); k = np.clip(r + .5 - d, 0, 1) * a * min(1, wd * S) * (Z[Y0:Y1, X0:X1] > z); k = k[..., None]; c[Y0:Y1, X0:X1] = c[Y0:Y1, X0:X1] * (1 - k) + col * k
    return c
