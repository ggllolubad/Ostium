"""Signs a chart-maker draws for what stands on the land and in the sea. g(pen, x, y, s, k): foot at x, y, size s (stage px)."""
import numpy as np
def A(*p): return np.array(p, float)
def arc(cx, cy, rx, ry, a0, a1, n=16): t = np.radians(np.linspace(a0, a1, n)); return np.c_[cx + rx * np.cos(t), cy + ry * np.sin(t)]
def mountain(P, x, y, s, k, snow=False):
    r = P.r; w = s * r.uniform(.55, .75); h = s * r.uniform(.8, 1.15); px = x + r.uniform(-.12, .12) * w
    L = [(x - w, y)]; n = 5
    for i in range(1, n): t = i / n; L.append((x - w + (px - x + w) * t + r.normal(0, .035 * s), y - h * t ** 1.15 + r.normal(0, .035 * s)))
    L.append((px, y - h)); R = [(px, y - h)]
    for i in range(1, n): t = i / n; R.append((px + (x + w - px) * t + r.normal(0, .035 * s), y - h * (1 - t) ** 1.1 + r.normal(0, .035 * s)))
    R.append((x + w, y)); L, R = np.array(L), np.array(R); P.wipe(np.vstack([L, R])); P.line(L, 1.15, k, .3); P.line(R, 1.7, k * 1.1, .3)
    rd = [(px, y - h)]; q = A(px, y - h)
    while q[1] < y - .08 * h: q = q + A(r.uniform(-.05, .13) * s, r.uniform(.09, .15) * s); rd.append(tuple(q))
    rd = np.array(rd); P.line(rd, .9, k * .9, .15)
    for i in np.arange(.08, .98, .075):   # shade falls down the far face from the ridge
        a = A(np.interp(i, np.linspace(0, 1, len(R)), R[:, 0]), np.interp(i, np.linspace(0, 1, len(R)), R[:, 1])); b = A(np.interp(i, np.linspace(0, 1, len(rd)), rd[:, 0]), np.interp(i, np.linspace(0, 1, len(rd)), rd[:, 1])); f = r.uniform(.45, .92); P.line([a, a + (b - a) * f + A(0, .06 * s)], .65, k * .75, .1, .9, step=3)
    for i in range(3): t = r.uniform(.25, .8); a = L[0] + (L[-1] - L[0]) * t; P.line([a + A(.03 * s, .03 * s), a + A(r.uniform(.06, .12) * s, r.uniform(.12, .2) * s)], .6, k * .6, .1, .9, step=3)
def ice_peak(P, x, y, s, k):
    r = P.r; mountain(P, x, y, s, k); 
def hill(P, x, y, s, k):
    r = P.r; w = s * .62; h = s * r.uniform(.34, .46); c = np.c_[np.linspace(-w, w, 14) + x, y - h * np.cos(np.linspace(-1.5, 1.5, 14)) ** .8 * (1 + .1 * np.sin(np.linspace(0, 5, 14)))]; P.wipe(c); P.line(c, 1.1, k, .25)
    for i in range(6): t = .56 + i * .068; j = int(t * 13); P.line([c[j], c[j] + A(-.03 * s, r.uniform(.12, .22) * s * (1 - i * .08))], .62, k * .72, .1, .9, step=3)
def dune(P, x, y, s, k):
    r = P.r; c = P.curve([(x - s * .8, y), (x - s * .3, y - s * .13), (x + s * .1, y - s * .26), (x + s * .35, y - s * .05), (x + s * .75, y + s * .02)]); P.line(c, .9, k * .8, .15)
    for i in range(4): a = c[int(len(c) * (.55 + i * .05))]; P.line([a, a + A(-.16 * s, .09 * s)], .5, k * .55, .1, .9, step=3)
def fir(P, x, y, s, k):
    r = P.r; h = s * r.uniform(.6, .85); w = .19 * s; o = [(x, y - h)]
    for i in range(1, 5): t = i / 4; o += [(x + w * t + r.normal(0, .02 * s), y - h * (1 - t * .92)), (x + w * t * .55, y - h * (1 - t * .92) - .02 * s)]
    q = [(2 * x - a + r.normal(0, .015 * s), b) for a, b in o[1:]][::-1]; P.wipe(np.array(o + q)); P.line(o[:-1], .85, k, .12, step=3); P.line(q[1:] + [(x, y - h)], .7, k, .12, step=3); P.line([(x, y - .06 * h), (x, y)], 1.0, k, 0)
    for i in range(3): yy = y - h * (.2 + .2 * i); P.line([(x + .02 * s, yy), (x + w * (.8 - .22 * i), yy + .03 * s)], .7, k * .8, .1, .9, step=3)
def tree(P, x, y, s, k):
    r = P.r; h = s * .62; c = arc(x, y - h * .68, .23 * s, .25 * s, 0, 360, 22) ; c += r.normal(0, .02 * s, c.shape); P.wipe(c); P.line([(x, y), (x + .01 * s, y - h * .42)], 1.2, k, .1); P.line(c, .85, k, .1, closed=True, step=3)
    for i in range(5): a = np.radians(r.uniform(-60, 80)); q = A(x + np.cos(a) * .15 * s, y - h * .68 + np.sin(a) * .17 * s); P.line([q, q + A(-.05 * s, .05 * s)], .6, k * .75, .05, .9, step=2)
def dead(P, x, y, s, k):
    r = P.r; h = s * r.uniform(.6, .85)
    def br(p, a, L, w, d):
        q = p + A(np.cos(a), -np.sin(a)) * L; m = (p + q) / 2 + r.normal(0, .06 * L, 2); P.line([p, m, q], w, k, .1, .8, step=3)
        if d: 
            for sg in ((1, -1) if d > 1 else (1, -1)): br(p + (q - p) * r.uniform(.6, 1), a + sg * r.uniform(.35, .8), L * r.uniform(.5, .7), w * .65, d - 1)
    br(A(x, y), np.pi / 2 + r.normal(0, .12), h * .5, 1.5, 3); P.line([(x - .1 * s, y + .01 * s), (x + .14 * s, y)], .6, k * .7, .1)
def stump(P, x, y, s, k):
    r = P.r; w = .09 * s; h = .2 * s; P.wipe([(x - w, y), (x - w, y - h), (x + w, y - h), (x + w, y)]); P.line([(x - w * 1.3, y), (x - w, y - h * .7), (x - w * .5, y - h * 1.3), (x, y - h * .8), (x + w * .6, y - h * 1.15), (x + w, y - h * .6), (x + w * 1.3, y)], .9, k, .1, step=3); P.line([(x + w * .4, y - h * .7), (x + w * .5, y)], .7, k * .8, 0)
def reeds(P, x, y, s, k):
    r = P.r
    for i in range(r.integers(4, 8)):
        dx = r.uniform(-.24, .24) * s; h = r.uniform(.25, .5) * s; ln = r.uniform(-.1, .1) * s; b = A(x + dx, y + r.uniform(-.03, .03) * s); P.line(P.curve([b, b + A(ln * .3, -h * .6), b + A(ln, -h)], 5), .75, k, .05, .9, step=3)
        if r.random() < .45: t = b + A(ln, -h); P.line([t, t + A(ln * .2, .1 * s)], 2.0, k, 0, .6)
    for i in range(2): yy = y + (i + 1) * .06 * s; P.line([(x - .3 * s + i * .1 * s, yy), (x + .28 * s - i * .08 * s, yy)], .55, k * .7, .15)
def pool(P, x, y, s, k):
    r = P.r; t = np.linspace(0, 2 * np.pi, 24, endpoint=False); rr = 1 + .18 * np.sin(t * 2 + r.uniform(0, 6)) + .1 * np.sin(t * 3 + r.uniform(0, 6)); c = np.c_[x + np.cos(t) * rr * .55 * s, y + np.sin(t) * rr * .2 * s]; P.wipe(c); P.line(c, .9, k, .15, closed=True, step=4)
    for i in range(3): yy = y - .08 * s + i * .08 * s; w = .4 * s * (1 - abs(i - 1) * .3); P.line([(x - w, yy), (x + w * r.uniform(.2, .9), yy)], .5, k * .7, .12)
def steam(P, x, y, s, k):
    for i in range(2 + P.r.integers(0, 2)):
        a = x + (i - .8) * .15 * s; t = np.linspace(0, 1, 12); P.line(np.c_[a + .06 * s * np.sin(t * 7 + i) * (.4 + t), y - t * s * P.r.uniform(.45, .7)], .7, k * .7, .05, .9, step=4)
def spring(P, x, y, s, k): pool(P, x, y, s * .9, k); steam(P, x, y - .06 * s, s, k)
def tower(P, x, y, s, k, ruin=False, w=.11, top=True):
    r = P.r; h = s * r.uniform(.6, .85); w = w * s; tp = [(x - w, y - h), (x - w * 1.25, y - h), (x - w * 1.25, y - h - .08 * s), (x - w * .5, y - h - .08 * s), (x - w * .5, y - h - .03 * s), (x + w * .4, y - h - .03 * s), (x + w * .4, y - h - .08 * s), (x + w * 1.25, y - h - .08 * s), (x + w * 1.25, y - h), (x + w, y - h)]
    if ruin: tp = [(x - w, y - h * .7), (x - w * .5, y - h * .85), (x - w * .2, y - h * .62), (x + w * .3, y - h * .98), (x + w * .6, y - h * .9), (x + w, y - h)]
    o = [(x - w * 1.1, y)] + tp + [(x + w * 1.1, y)]; P.wipe(o); P.line(o, .95, k, .1, step=4)
    for i in range(7): yy = y - h * (.08 + .125 * i); P.line([(x + w * .25, yy), (x + w * .98, yy - .008 * s)], .6, k * .75, .04, .9, step=3)
    P.line([(x - w * .35, y - h * .62), (x - w * .35, y - h * .5)], 1.6, k, 0)
def ruin(P, x, y, s, k): tower(P, x, y, s * .8, k, True, .15); P.line([(x + .2 * s, y), (x + .2 * s, y - .22 * s), (x + .27 * s, y - .3 * s), (x + .33 * s, y - .18 * s), (x + .36 * s, y)], .9, k, .12, step=3)
def church(P, x, y, s, k, drown=0):
    w, h = .15 * s, .3 * s; o = [(x - w, y), (x - w, y - h), (x - w * .5, y - h * 2.7), (x, y - h), (x + w * 1.9, y - h), (x + w * 2.3, y - h * .55), (x + w * 2.2, y)]; P.wipe(o); P.line(o, .95, k, .1, step=4); P.line([(x, y - h), (x, y)], .8, k, .05); P.line([(x - w * .5, y - h * 2.7), (x - w * .5, y - h * 3.25)], .9, k, 0); P.line([(x - w * .85, y - h * 3.02), (x - w * .15, y - h * 3.02)], .9, k, 0)
    for i in range(5): xx = x + w * (.3 + .38 * i); P.line([(xx, y - h * .92), (xx + w * .12, y - h * .6)], .55, k * .7, .04, .9)
    P.line([(x - w * .5, y - h * .4), (x - w * .5, y)], 1.5, k, 0)
def waves(P, x, y, s, k):
    for i in range(P.r.integers(2, 4)):
        a = x - .4 * s + i * .22 * s * P.r.uniform(.6, 1.2); yy = y + i * .09 * s; P.line(P.curve([(a, yy), (a + .1 * s, yy - .06 * s), (a + .2 * s, yy), (a + .3 * s, yy - .06 * s), (a + .4 * s, yy)], 5), .7, k * .8, .05, .9, step=3)
def steeple(P, x, y, s, k):
    r = P.r; ln = r.uniform(-.12, .12); w, h = .12 * s, .85 * s; R = lambda a, b: (x + a + ln * -b * .9, y + b); o = [R(-w, 0), R(-w, -h * .42), R(-w * 1.25, -h * .44), R(0, -h), R(w * 1.25, -h * .44), R(w, -h * .42), R(w, 0)]; P.wipe(o); P.line(o, 1.0, k, .1, step=4); P.line([R(-w * 1.2, -h * .44), R(w * 1.2, -h * .44)], .8, k, .05); P.line([R(0, -h), R(0, -h * 1.2)], .9, k, 0); P.line([R(-.04 * s, -h * 1.12), R(.04 * s, -h * 1.12)], .9, k, 0); P.line(arc(*R(0, -h * .2), w * .4, h * .12, 180, 360, 8), 1.3, k, 0)
    for i in range(6): P.line([R(w * .35, -h * (.05 + .06 * i)), R(w * .95, -h * (.055 + .06 * i))], .55, k * .75, .03, .9)
    for i in range(5): P.line([R(w * (.15 + .1 * i), -h * (.5 + .08 * i)), R(w * (1.0 - .16 * i), -h * (.47 + .09 * i))], .55, k * .75, .03, .9)
    for i in range(3): a = .32 * s * (1 - .1 * i); yy = y + .03 * s + i * .07 * s; P.line(P.curve([(x - a, yy), (x - a * .5, yy - .035 * s), (x, yy + .01 * s), (x + a * .5, yy - .03 * s), (x + a, yy)], 6), .75, k * .85, .08, .9)
def serpent(P, x, y, s, k):
    """a sea serpent in the old chart-makers' way: one thick body that comes up out of the water in three rings and a tail, a
    finned back, a scaled flank with its shade under, a long wolfish head that looks back along its course"""
    r = P.r; water = lambda a, w: [P.line([(a - w, y + d), (a - w * .4, y + d - .8), (a, y + d + .5), (a + w * .5, y + d - .6), (a + w, y + d)], .7, k * .8, .12, .9, step=3) for d in (0, 2.6)]
    def body(c, w0, w1, fin=True, lo=.0, hi=1.):
        """the tube along the centre line c, w0 to w1 half thick: outline, belly line, scales, fin"""
        c = P.curve(c, 9); t = np.gradient(c, axis=0); t /= np.maximum(np.hypot(*t.T), 1e-6)[:, None]; n = np.c_[t[:, 1], -t[:, 0]]; w = np.linspace(w0, w1, len(c))[:, None]; o, i = c + n * w, c - n * w
        P.wipe(np.vstack([o, i[::-1]])); P.line(o, 1.25, k, .08, .4, step=3); P.line(i, 1.0, k, .08, .4, step=3); P.line(c - n * w * .45, .55, k * .75, .1, .9, step=3)
        L = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]
        for q in np.arange(1.5, L[-1] - 1, 2.5):          # belly plates, then a row of scales on the flank
            j = int(np.searchsorted(L, q)); P.line([c[j] - n[j] * w[j] * .45, c[j] - n[j] * w[j] * .98 + t[j] * .6], .5, k * .8, .02, .9, step=2)
        for q in np.arange(2.5, L[-1] - 2, 3.4):
            j = int(np.searchsorted(L, q)); m = c[j] + n[j] * w[j] * .25; P.line([m - t[j] * 1.3 + n[j] * .9, m + t[j] * .5, m - t[j] * 1.1 - n[j] * .9], .5, k * .7, .02, .9, step=2)
        if fin:                                             # a torn sail along the back, on spines
            js = [int(np.searchsorted(L, L[-1] * u)) for u in np.linspace(.16, .84, max(4, int(L[-1] / 7)))]; tip = [o[j] + n[j] * w[j] * r.uniform(.65, 1.0) + t[j] * w[j] * .45 for j in js]
            for j, e in zip(js, tip): P.line([o[j], e], .8, k, .03, .8, step=2)
            for (j, e), (j2, e2) in zip(zip(js, tip), zip(js[1:], tip[1:])): P.line([e, (e + e2) / 2 * .62 + o[(j + j2) // 2] * .38, e2], .6, k * .85, .04, .7, step=2)
        return c
    h = lambda a, hw, hh, w0, w1: body([(a - hw, y + 2), (a - hw * .86, y - hh * .55), (a, y - hh), (a + hw * .86, y - hh * .55), (a + hw, y + 2)], w0, w1)
    tl = body([(x + 1.34 * s, y + 2), (x + 1.37 * s, y - .16 * s), (x + 1.47 * s, y - .30 * s)], .042 * s, .012 * s, False)[-1]
    f = P.curve([tl, tl + (.02 * s, -.12 * s), tl + (.13 * s, -.19 * s), tl + (.10 * s, -.08 * s), tl + (.20 * s, -.04 * s), tl + (.09 * s, .02 * s), tl], 5); P.wipe(f); P.line(f, .9, k, .05, .4, step=2)      # a forked tail
    h(x + 1.05 * s, .15 * s, .24 * s, .056 * s, .046 * s); h(x + .62 * s, .19 * s, .36 * s, .078 * s, .066 * s); h(x + .12 * s, .22 * s, .48 * s, .100 * s, .088 * s)
    # neck and head
    body([(x - .42 * s, y + 2), (x - .40 * s, y - .26 * s), (x - .50 * s, y - .48 * s), (x - .60 * s, y - .60 * s)], .100 * s, .062 * s)
    H = lambda a, b: (x - .62 * s + a * s, y - .62 * s + b * s)
    top = P.curve([H(.08, -.02), H(.03, -.10), H(-.06, -.115), H(-.15, -.075), H(-.27, -.055), H(-.335, -.075), H(-.36, -.045), H(-.33, -.012), H(-.22, .002), H(-.10, .02)], 5); jaw = P.curve([H(-.10, .02), H(-.20, .055), H(-.29, .065), H(-.30, .088), H(-.19, .105), H(-.07, .10), H(.02, .085)], 5)
    P.wipe(np.vstack([top, jaw])); P.line(top, 1.25, k, .05, .2, step=2); P.line(jaw, 1.05, k, .05, .3, step=2)
    for a in (-.30, -.26, -.22, -.18, -.14): P.line([H(a, -.006), H(a - .006, .026)], .7, k, 0, .9)      # teeth
    P.line([H(-.13, .035), H(-.24, .045), H(-.36, .03), H(-.41, .06)], .7, k, .05, .8, step=2); P.line([H(-.36, .03), H(-.42, .015)], .6, k, .02, .9)      # tongue
    P.line([H(-.115, -.074), H(-.075, -.062), H(-.045, -.070)], 1.5, k, .02, .6, step=2); P.line([H(-.13, -.090), H(-.07, -.092), H(-.03, -.080)], .7, k, .02, .8, step=2)       # a slit under a heavy brow
    for a, b in ((.10, -.17), (.15, -.10), (.16, -.02)): P.line([H(.02, -.06 + b * .3), H(a, b)], .9, k, .05, .9, step=2)      # a ragged frill
    P.line([H(-.04, -.112), H(.02, -.20), H(.09, -.235)], 1.1, k, .04, .9, step=2)                                      # one horn
    for a, w in ((x - .42 * s, .19), (x - .10 * s, .15), (x + .34 * s, .15), (x + .43 * s, .10), (x + .81 * s, .10), (x + .90 * s, .08), (x + 1.20 * s, .08), (x + 1.34 * s, .09)): water(a, w * s)
def ship(P, x, y, s, k, wreck=False):
    r = P.r; tl = r.uniform(-.1, .1) if not wreck else -.42; c, sn = np.cos(tl), np.sin(tl); R = lambda a, b: (x + (a * c - b * sn) * s, y + (a * sn + b * c) * s); h = P.curve([R(-.42, -.24), R(-.34, -.06), R(-.2, .02), R(.2, .02), R(.36, -.08), R(.46, -.28)], 5); o = np.vstack([h, [R(.3, -.18), R(-.24, -.14)]]); P.wipe(o); P.line(h, 1.2, k, .1); P.line([R(-.42, -.24), R(-.24, -.14), R(.3, -.18), R(.46, -.28)], .9, k, .1)
    for i in range(3): P.line([R(-.32 + .03 * i, -.10 + .035 * i), R(.36 - .05 * i, -.12 + .04 * i)], .5, k * .75, .06)
    for m, H in ((-.16, .62), (.1, .72)):
        H2 = H * (.45 if wreck and m > 0 else 1); P.line([R(m, -.15), R(m + .01, -H2)], 1.0, k, .05)
        for b, w in ((.36, .15), (.56, .11)):
            if b > H2 - .05: continue
            P.line([R(m - w, -b - .01), R(m + w, -b)], .8, k, .05)
            if not wreck: sl = P.curve([R(m - w, -b), R(m - w * .8, -b + .1), R(m - w * .95, -b + .17), R(m, -b + .15), R(m + w * .95, -b + .17), R(m + w * 1.1, -b + .1), R(m + w, -b)], 4); P.wipe(sl); P.line(sl, .75, k, .05, step=3)
        P.line([R(m, -H2), R(m - .3 if m < 0 else m + .3, -.2)], .5, k * .7, .05)
def floes(P, x, y, s, k):
    r = P.r
    for i in range(4):
        cx, cy = x + r.normal(0, .5) * s, y + r.normal(0, .22) * s; n = r.integers(5, 8); t = np.sort(r.uniform(0, 2 * np.pi, n)); rad = r.uniform(.16, .34) * s; c = np.c_[cx + np.cos(t) * rad, cy + np.sin(t) * rad * .42]; P.wipe(c); P.line(c, .85, k, .1, closed=True, step=6); e = c[np.argsort(t)]; lo = [p for p in e if p[1] > cy]
        for p in lo: P.line([p, p + A(0, .05 * s)], .8, k, 0)
        if len(lo) > 1: P.line([np.array(p) + A(0, .05 * s) for p in sorted(lo, key=lambda p: p[0])], .7, k, .08)
def berg(P, x, y, s, k):
    r = P.r; o = [(x - .4 * s, y), (x - .3 * s, y - .28 * s), (x - .16 * s, y - .34 * s), (x - .04 * s, y - .66 * s), (x + .1 * s, y - .5 * s), (x + .2 * s, y - .56 * s), (x + .32 * s, y - .2 * s), (x + .42 * s, y)]; P.wipe(o); P.line(o, 1.05, k, .12, step=5); P.line([(x - .04 * s, y - .66 * s), (x + .02 * s, y - .36 * s), (x - .06 * s, y - .16 * s), (x, y)], .8, k * .9, .1)
    for i in range(6): a = A(x + .04 * s + .05 * s * i, y - (.48 - .05 * i) * s); P.line([a, a + A(-.02 * s, .26 * s - .02 * s * i)], .55, k * .7, .05, .9)
    for i in range(2): P.line([(x - .46 * s, y + (.05 + .06 * i) * s), (x + .46 * s, y + (.05 + .06 * i) * s)], .6, k * .7, .15)
def chimney(P, x, y, s, k):
    r = P.r; n = r.integers(1, 4); P.wipe([(x - .3 * s, y), (x - .3 * s, y - .2 * s), (x + .3 * s, y - .2 * s), (x + .3 * s, y)]); P.line([(x - .3 * s, y), (x - .3 * s, y - .2 * s), (x - .15 * s, y - .28 * s), (x - .15 * s, y - .2 * s), (x, y - .28 * s), (x, y - .2 * s), (x + .3 * s, y - .2 * s), (x + .3 * s, y)], .95, k, .08, step=4)
    for i in range(n):
        a = x - .2 * s + i * .19 * s; h = r.uniform(.45, .72) * s; w = .035 * s; P.wipe([(a - w * 1.3, y - .2 * s), (a - w, y - h), (a + w, y - h), (a + w * 1.3, y - .2 * s)]); P.line([(a - w * 1.4, y - .2 * s), (a - w, y - h)], .85, k, .05); P.line([(a + w * 1.4, y - .2 * s), (a + w, y - h)], 1.2, k, .05); P.line([(a - w * 1.5, y - h), (a + w * 1.5, y - h)], 1.1, k, 0)
        t = np.linspace(0, 1, 14); q = A(a, y - h)
        for j in range(2): P.line(np.c_[q[0] + t * .34 * s + .05 * s * np.sin(t * 8 + j * 1.5), q[1] - .04 * s - t * .2 * s - j * .05 * s * t * 2], .8, k * .75, .05, .9, step=4)
def headframe(P, x, y, s, k):
    h = .62 * s
    for a, b in (((-.16, 0), (-.03, -1)), ((.14, 0), (.03, -1)), ((.03, -1), (.40, 0)), ((-.12, -.3), (.11, -.3)), ((-.08, -.62), (.07, -.62)), ((-.12, -.3), (.07, -.62)), ((.11, -.3), (-.08, -.62))): P.line([(x + a[0] * s, y + a[1] * h), (x + b[0] * s, y + b[1] * h)], .95, k, .06)
    P.line(arc(x, y - h * 1.02, .09 * s, .09 * s, 0, 360, 14), .9, k, .02); P.line([(x + .5 * s, y), (x + .34 * s, y - .16 * s), (x + .2 * s, y)], .8, k, .1); spoil(P, x - .42 * s, y, s * .55, k)
def spoil(P, x, y, s, k):
    o = [(x - .5 * s, y), (x - .1 * s, y - .42 * s), (x + .08 * s, y - .44 * s), (x + .5 * s, y)]; P.wipe(o); P.line(o, .95, k, .15, step=4)
    for i in range(7): a = A(x + .06 * s + i * .05 * s, y - .42 * s + i * .055 * s); P.line([a, a + A(.02 * s + .012 * s * i, .3 * s - .035 * s * i)], .55, k * .7, .05, .9)
def crater(P, x, y, s, k):
    r = P.r; o = arc(x, y, .5 * s, .2 * s, 0, 360, 26); P.wipe(o); P.line(o, 1.0, k, .15, closed=True)
    for j in range(26): t = np.radians(j * 360 / 26); a = A(x + np.cos(t) * .5 * s, y + np.sin(t) * .2 * s); f = r.uniform(.5, .72) if np.sin(t) < .2 else r.uniform(.72, .86); b = A(x + np.cos(t) * .5 * s * f, y + np.sin(t) * .2 * s * f + .05 * s); P.line([a, b], .6, k * .8, .03, .9)
    P.line(arc(x, y + .05 * s, .24 * s, .085 * s, 0, 360, 16), .75, k, .1, closed=True)
def vent(P, x, y, s, k): crater(P, x, y, s * .6, k); steam(P, x, y, s * 1.1, k)
def barrow(P, x, y, s, k):
    r = P.r; w = .5 * s; c = np.c_[np.linspace(-w, w, 16) + x, y - .34 * s * np.sin(np.linspace(0, np.pi, 16)) ** .75]; P.wipe(c); P.line(c, 1.1, k, .15)
    d = [(x - .1 * s, y), (x - .09 * s, y - .16 * s), (x + .08 * s, y - .16 * s), (x + .09 * s, y)]; P.wipe(d); P.line(d[:2], 1.6, k, .03); P.line(d[2:], 1.6, k, .03); P.line([(x - .15 * s, y - .175 * s), (x + .14 * s, y - .17 * s)], 2.2, k, .05); [P.line([(x - .06 * s + i * .03 * s, y - .13 * s), (x - .06 * s + i * .03 * s, y)], .9, k * .9, 0) for i in range(5)]
    for i in range(8): j = 9 + i * .75; q = A(np.interp(j, range(16), c[:, 0]), np.interp(j, range(16), c[:, 1])); P.line([q + A(0, .02 * s), q + A(.01 * s, .13 * s - .006 * s * i)], .55, k * .7, .04, .9)
    for i in range(5): q = c[2 + 2 * i]; P.line([q, q + A(r.uniform(-.03, .03) * s, -.07 * s)], .6, k * .8, 0)
def stones(P, x, y, s, k):
    r = P.r
    for i in range(7):
        t = i / 7 * 2 * np.pi + .3; a = A(x + np.cos(t) * .42 * s, y + np.sin(t) * .15 * s); h = r.uniform(.2, .32) * s * (1 + .15 * np.sin(t)); w = .045 * s; o = [a + A(-w, 0), a + A(-w * .8, -h), a + A(w * .5, -h * 1.08), a + A(w, 0)]; P.wipe(o); P.line(o, .85, k, .05, step=4); P.line([a + A(w * .3, -h * .8), a + A(w * .4, -.02 * s)], .9, k * .7, 0)
def stone1(P, x, y, s, k): w = .09 * s; h = .55 * s; o = [(x - w, y), (x - w * .9, y - h * .8), (x - w * .1, y - h), (x + w * .8, y - h * .85), (x + w, y)]; P.wipe(o); P.line(o, 1.0, k, .08, step=4); [P.line([(x + w * .1, y - h * (.1 + .14 * i)), (x + w * .85, y - h * (.08 + .14 * i))], .6, k * .75, .03, .9) for i in range(5)]
def crosses(P, x, y, s, k):
    for i in range(P.r.integers(3, 6)): a = x + P.r.uniform(-.4, .4) * s; b = y + P.r.uniform(-.12, .12) * s; h = P.r.uniform(.18, .28) * s; P.line([(a, b), (a + .01 * s, b - h)], 1.1, k, .03); P.line([(a - .06 * s, b - h * .7), (a + .065 * s, b - h * .72)], 1.0, k, .03)
def gibbet(P, x, y, s, k): P.line([(x, y), (x, y - .7 * s), (x + .3 * s, y - .7 * s)], 1.3, k, .06); P.line([(x, y - .5 * s), (x + .16 * s, y - .69 * s)], 1.0, k, .04); P.line([(x + .28 * s, y - .7 * s), (x + .28 * s, y - .56 * s)], .7, k, 0); P.line(arc(x + .28 * s, y - .42 * s, .06 * s, .14 * s, 0, 360, 14), .8, k, .02); [P.line([(x + .28 * s + d * .03 * s, y - .55 * s), (x + .28 * s + d * .03 * s, y - .29 * s)], .6, k, 0) for d in (-1, 0, 1)]
def light_(P, x, y, s, k):
    w = .09 * s; h = .75 * s; o = [(x - w, y), (x - w * .6, y - h), (x + w * .6, y - h), (x + w, y)]; P.wipe(o); P.line(o, 1.0, k, .06, step=5); P.line([(x - w * .95, y - h), (x + w * .95, y - h)], 1.1, k, 0); P.line([(x - w * .5, y - h), (x - w * .5, y - h - .1 * s), (x, y - h - .18 * s), (x + w * .5, y - h - .1 * s), (x + w * .5, y - h)], .9, k, .03)
    for i in range(6): P.line([(x + w * .1, y - h * (.1 + .13 * i)), (x + w * (.95 - .05 * i), y - h * (.09 + .13 * i))], .6, k * .75, .03, .9)
    for a in (155, 178, 200, 340, 2, 25): t = np.radians(a); c = A(x, y - h - .06 * s); P.line([c + A(np.cos(t), -np.sin(t)) * .13 * s, c + A(np.cos(t), -np.sin(t)) * .26 * s], .7, k * .8, .03, .9)
def cliff(P, x, y, s, k):
    c = P.curve([(x - .6 * s, y - .02 * s), (x - .25 * s, y - .08 * s), (x + .1 * s, y), (x + .5 * s, y - .06 * s)], 6); P.line(c, 1.1, k, .12)
    for i in range(12): q = c[int(i / 12 * (len(c) - 1))]; P.line([q, q + A(P.r.uniform(-.01, .02) * s, P.r.uniform(.12, .26) * s)], .65, k * .8, .05, .9)
def hive(P, x, y, s, k):
    r = P.r; h = s * r.uniform(.75, 1.1); w = .15 * s; t = np.linspace(0, 1, 12); wd = w * (1 - t ** 1.4) * (1 + .22 * np.sin(t * 19)) + .01 * s; ln = r.uniform(-.1, .1) * s; o = np.vstack([np.c_[x - wd + ln * t * t, y - h * t], np.c_[x + wd + ln * t * t, y - h * t][::-1]]); P.wipe(o); P.line(o[:12], .95, k, .08, step=4); P.line(o[12:], 1.4, k, .08, step=4)
    for i in range(9): tt = .06 + .09 * i; ww = np.interp(tt, t, wd); xx = x + ln * tt * tt; P.line(arc(xx, y - h * tt - .02 * s, ww * .95, .03 * s, 15, 120, 6), .6, k * .75, .02, .9)
    for i in range(3): tt = r.uniform(.15, .6); P.line(arc(x + ln * tt * tt - w * .25, y - h * tt, .022 * s, .03 * s, 0, 360, 8), 1.3, k, 0)
def comb(P, x, y, s, k):
    q = .13 * s
    for i in range(-2, 3):
        for j in range(-1, 2):
            if P.r.random() < .25: continue
            cx = x + (i + .5 * (j % 2)) * q * 1.74; cy = y + j * q * .85; t = np.radians(np.arange(6) * 60 + 30); P.line(np.c_[cx + np.cos(t) * q, cy + np.sin(t) * q * .56], .7, k * .8, .03, closed=True, step=4)
def tent(P, x, y, s, k):
    for d in (-.28, .2): a = x + d * s; o = [(a - .22 * s, y), (a, y - .42 * s), (a + .22 * s, y)]; P.wipe(o); P.line(o, 1.0, k, .06, step=5); P.line([(a - .03 * s, y - .47 * s), (a, y - .42 * s), (a + .04 * s, y - .48 * s)], .8, k, 0); P.line([(a, y - .42 * s), (a - .05 * s, y)], .7, k, .03); [P.line([(a + .02 * s + .03 * s * i, y - (.36 - .07 * i) * s), (a + (.0 + .045 * i) * s, y - .02 * s)], .55, k * .7, .03, .9) for i in range(4)]
def bones(P, x, y, s, k):
    P.line(P.curve([(x - .5 * s, y - .02 * s), (x - .1 * s, y - .12 * s), (x + .4 * s, y - .02 * s)], 6), 1.3, k, .06)
    for i in range(6): a = x - .34 * s + i * .12 * s; P.line(P.curve([(a, y - .08 * s), (a - .05 * s, y - .3 * s), (a + .04 * s, y - .42 * s + abs(i - 2.5) * .03 * s)], 5), .95, k, .03)
    P.line(P.curve([(x + .42 * s, y - .02 * s), (x + .6 * s, y - .06 * s), (x + .72 * s, y - .22 * s), (x + .66 * s, y - .36 * s)], 5), 1.3, k, .04)
def pyre(P, x, y, s, k):
    for i in range(5): a = -.26 + .13 * i; P.line([(x + a * s, y), (x + a * .25 * s, y - .32 * s)], 1.3, k, .06)
    P.line([(x, y - .1 * s), (x, y - .66 * s)], 1.3, k, .05); P.line([(x - .24 * s, y - .06 * s), (x + .25 * s, y - .09 * s)], 1.2, k, .06); t = np.linspace(0, 1, 14)
    for j in range(2): P.line(np.c_[x + .03 * s + t * .2 * s + .06 * s * np.sin(t * 8 + j * 2), y - .5 * s - t * .5 * s], .75, k * .7, .05, .9, step=4)
def hedge(P, x, y, s, k):
    r = P.r
    for j, f in enumerate((1, .66, .33)):
        w, h = .62 * s * f, .27 * s * f; g = r.integers(0, 4); q = [(-w, -h), (w, -h), (w, h), (-w, h)]; q = q[g:] + q[:g] + [q[g]]; pts = []
        for a, b in zip(q[:-1], q[1:]): pts.append(np.linspace(a, b, 12))
        c = np.vstack(pts)[:44] + A(x, y); c += r.normal(0, .010 * s, c.shape); P.line(c, .85, k, .1, step=3); P.line(c + A(0, .035 * s), .55, k * .6, .12, step=3)
def orchard(P, x, y, s, k):
    for j in range(3):
        for i in range(4): tree(P, x + (i - 1.5) * .3 * s + j * .07 * s, y + (j - 1) * .19 * s, s * .42, k)
def bloom(P, x, y, s, k):
    r = P.r; h = .62 * s; ln = r.uniform(-.1, .1) * s; P.line(P.curve([(x, y), (x + ln * .2, y - h * .6), (x + ln, y - h)], 5), 1.1, k, .05); c = A(x + ln, y - h)
    for i in range(7): t = np.radians(i * 360 / 7 + r.uniform(-8, 8)); e = c + A(np.cos(t), np.sin(t) * .6) * .2 * s; n = A(-np.sin(t), np.cos(t) * .6) * .055 * s; o = P.curve([c, (c + e) / 2 + n, e, (c + e) / 2 - n, c], 4); P.wipe(o); P.line(o, .7, k, .02, step=3)
    P.line(arc(*c, .05 * s, .035 * s, 0, 360, 10), 1.3, k, .01, closed=True)
    for d in (-1, 1): P.line(P.curve([(x, y - h * .25), (x + d * .12 * s, y - h * .4), (x + d * .2 * s, y - h * .3), (x + d * .1 * s, y - h * .26), (x, y - h * .25)], 5), .75, k, .02, step=3)
def isle(P, x, y, s, k):
    r = P.r; t = np.linspace(-1, 1, 12); top = np.c_[x + t * .5 * s, y - .05 * s * np.cos(t * 1.5) + r.normal(0, .012 * s, 12)]; b = [(x + .5 * s, y)]
    for i in range(6): b.append((x + (.40 - .15 * i) * s + r.normal(0, .02 * s), y + (.18 + .3 * np.sin((i + .6) / 6 * np.pi) + r.normal(0, .04)) * s))
    b.append((x - .5 * s, y)); b = np.array(b); P.wipe(np.vstack([top, b])); P.line(top, 1.1, k, .08); P.line(b, 1.1, k, .15, step=5)
    for i in range(9): a = A(x - .4 * s + i * .1 * s, y + .03 * s); P.line([a, a + A(.01 * s, (.10 + .2 * np.sin((i + .5) / 9 * np.pi)) * s)], .6, k * .75, .05, .9)
    if r.random() < .7: ruin(P, x - .05 * s, y - .03 * s, s * .5, k)
def cloud(P, x, y, s, k):
    r = P.r; o = []
    for i in range(5): o.append(arc(x - .36 * s + i * .18 * s, y - .02 * s, .13 * s, (.12 + .07 * np.sin(i / 4 * np.pi)) * s, 190, 350, 8))
    P.line(np.vstack(o), .8, k * .85, .03, step=4); [P.line([(x - .4 * s + i * .1 * s, y + (.05 + .05 * i) * s), (x + .42 * s - i * .12 * s, y + (.05 + .05 * i) * s)], .55, k * .65, .1) for i in range(3)]
def hut(P, x, y, s, k):
    for a in (-.16, -.03, .13): P.line([(x + a * s, y), (x + a * .9 * s, y - .3 * s)], .9, k, .04)
    o = [(x - .24 * s, y - .28 * s), (x - .2 * s, y - .46 * s), (x - .3 * s, y - .44 * s), (x, y - .7 * s), (x + .29 * s, y - .43 * s), (x + .2 * s, y - .46 * s), (x + .22 * s, y - .28 * s)]; P.wipe(o); P.line(o, 1.0, k, .06, step=5, closed=True); [P.line([(x + .02 * s + .05 * s * i, y - (.66 - .05 * i) * s), (x + (.03 + .05 * i) * s, y - .47 * s)], .55, k * .7, .03, .9) for i in range(5)]; P.line([(x - .06 * s, y - .29 * s), (x - .06 * s, y - .41 * s)], 2.2, k, 0); [P.line([(x - .3 * s, y + .03 * s + .05 * s * i), (x + .28 * s, y + .03 * s + .05 * s * i)], .55, k * .7, .12) for i in range(2)]
def arches(P, x, y, s, k):
    P.line([(x - .7 * s, y - .34 * s), (x + .7 * s, y - .34 * s)], 1.1, k, .08); P.line([(x - .7 * s, y - .29 * s), (x + .7 * s, y - .29 * s)], .7, k, .08)
    for i in range(5): a = x - .56 * s + i * .28 * s; P.line(np.vstack([[(a - .1 * s, y)], arc(a, y - .14 * s, .1 * s, .11 * s, 180, 360, 9), [(a + .1 * s, y)]]), .9, k, .04, step=4)
def rod(P, x, y, s, k):
    P.line([(x, y), (x, y - .85 * s)], 1.1, k, .05); [P.line([(x - d * s, y), (x, y - .5 * s)], .8, k, .05) for d in (.16, -.16)]; P.line(arc(x, y - .87 * s, .025 * s, .025 * s, 0, 360, 8), 1.2, k, 0); P.line([(x + .04 * s, y - .9 * s), (x + .13 * s, y - 1.04 * s), (x + .1 * s, y - 1.08 * s), (x + .2 * s, y - 1.26 * s)], 1.0, k, .03)
def boil(P, x, y, s, k): 
    t = np.linspace(0, 3.2 * 2 * np.pi, 60); P.line(np.c_[x + np.cos(t) * t / 20 * .42 * s, y + np.sin(t) * t / 20 * .17 * s], .75, k * .85, .08, .9, step=4)   # whirlpool
def scrub(P, x, y, s, k):
    for i in range(4): a = x + P.r.uniform(-.3, .3) * s; b = y + P.r.uniform(-.08, .08) * s; [P.line([(a, b), (a + d * .05 * s, b - .09 * s)], .7, k * .85, .02, .9, step=3) for d in (-1, 0, 1)]
def cracks(P, x, y, s, k):
    def go(p, a, L, w):
        q = [p]
        while L > 0: st = P.r.uniform(.06, .13) * s; a += P.r.normal(0, .5); p = p + A(np.cos(a), np.sin(a) * .5) * st; q.append(p); L -= st; 
        P.line(q, w, k, .03, .9, step=4); return q
    q = go(A(x - .5 * s, y), .0, 1.0 * s, 1.0); [go(np.array(q[i]), P.r.choice([-1, 1]) * P.r.uniform(.7, 1.3), .35 * s, .7) for i in range(2, len(q) - 1, 3)]
