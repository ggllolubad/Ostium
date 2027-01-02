"""What a level gives, as things on the floor (Cole, 2026-12-30: "I think those could use a little bit more work"). The second making of the seven: each has an outline of its own from across the table, one strong colour, and says its name without the words.
Built like the relics (tools/art/items3d/README.md): x right, z away, y up, true size, resting on y = 0; menus_things.py lays them down and draws them.
    python3 menus_things.py <out> rope shield cuirass still_light mark book quick"""
import numpy as np
from geo import *
import geo, kit, table_kit as tk
from kit import split, tube, mix
A = np.array; TAU = 2 * np.pi


def turn(b, f):
    for m, *_ in b.parts: f(m)
    return b
def dense(P, n): P = A(P, float); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; u = np.linspace(0, s[-1], n); return np.stack([np.interp(u, s, P[:, i]) for i in range(3)], 1), u
def aim(m, at, d, roll=0.):
    """a thing made along +y, its foot at the origin, set down at `at` and pointing along d"""
    d = A(d, float); d /= np.linalg.norm(d); x = np.cross(d, (0, 0, 1.)) if abs(d[2]) < .9 else np.cross(d, (1., 0, 0)); x /= np.linalg.norm(x); z = np.cross(x, d); c, s = np.cos(roll), np.sin(roll); x, z = x * c + z * s, z * c - x * s; m.V = m.V[:, :1] * x + m.V[:, 1:2] * d + m.V[:, 2:] * z + A(at, float); return m
def laid_rope(b, P, r, lay=.055, cs=(('#b39a66', '#6f5a38'), ('#a68c58', '#645030'), ('#bda572', '#78633e'))):
    """three strands twisted about the line P"""
    L = np.linalg.norm(np.diff(A(P), axis=0), axis=1).sum(); P, u = dense(P, max(200, int(L / .0032))); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.cross(T, (0, 1., 0)); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9; B_ = np.cross(N, T)
    for i in range(3): p = u / lay * TAU + i * TAU / 3; b.cord(tube(P + N * (np.cos(p) * r * .50)[:, None] + B_ * (np.sin(p) * r * .50)[:, None], r * .60, 8), cs[i], shine=.10, ink=.75)
    return P, T
def rivet(at, r=.005, d=(0, 1, 0)): return aim(ball(r, r * .7, r, 10), at, d)


def band(P, w, th=.0042):
    """a flat strap along a line in the air"""
    P, _ = dense(smooth_path(P, 8), 60); d = np.gradient(P, axis=0); sd = np.cross(d, (0, 1., 0)); sd /= np.linalg.norm(sd, axis=1)[:, None] + 1e-9; m = grid(lambda u, v: tuple(np.moveaxis(P[(u * 59).round().astype(int)] + sd[(u * 59).round().astype(int)] * ((v - .5) * w)[..., None], -1, 0)), 60, 4, T=lambda u, v: (u * .3, v * w, 0 * u)); n = np.cross(m.V[m.F[:, 1]] - m.V[m.F[:, 0]], m.V[m.F[:, 2]] - m.V[m.F[:, 0]]); m.F = m.F[:, ::-1] if n[:, 1].sum() < 0 else m.F; return thick(m, th)


def rope():
    """tough as old rope: a fat old coil somebody has tried to cut; the knife broke, and the rope has lost a few hairs"""
    b = kit.B(); r = rng(3); t = np.linspace(0, TAU * 2.9, 260); R = .128 - .008 * np.sin(t * .5); P = np.stack([np.cos(t) * R * (1 + .02 * np.sin(t * 2.3)), .024 + .034 * (t / TAU) + .004 * np.sin(t * 3 + 1), np.sin(t) * R * .90], 1)
    a = P[0]; P = np.concatenate([smooth_path([(.285, .023, -.165), (.235, .023, -.150), (.190, .023, -.095), (.152, .023, -.030), tuple(a)], 10)[:-1], P]); P, T = laid_rope(b, P, .0245)
    e, d = P[0], -T[0]                                                                       # its end, whipped in red twine, its strands let go
    b.cord(add([aim(tube([(np.cos(q) * .0265, 0, np.sin(q) * .0265) for q in np.linspace(0, TAU, 25)[:-1]], .0030, 6, closed=True), e - d * (.012 + k * .0050), d) for k in range(7)]), ('#b0382a', '#6c1d16'), ink=.6)
    for k in range(26): q = r.uniform(0, TAU); w = r.uniform(.2, 1) * .020; s = np.cross(d, (0, 1., 0)); p0 = e + s * np.cos(q) * w + A((0, np.sin(q) * w, 0)); p1 = p0 + d * r.uniform(.020, .048) + s * np.cos(q) * w * r.uniform(.4, 1.6) + A((0, np.sin(q) * w - r.uniform(0, .010), 0)); p1[1] = max(p1[1], .003); b.cord(tube([p0, (p0 + p1) / 2 + s * r.normal() * .003, p1], [.0032, .0026, .0010], 5), ('#bda572', '#78633e'), ink=.5)
    i = np.argmin(np.linalg.norm(P - A((-.035, .118, -.118)), axis=1)); c = P[i] + A((0, .022, 0))      # where they cut: a few strands up
    for k in range(9): q = r.normal(size=3) * A((.012, .004, .006)); s = r.choice((-1, 1)); b.cord(tube([c + q - A((0, .004, 0)), c + q + A((s * .012, .010, r.normal() * .004)), c + q + A((s * .026, .012 + r.uniform(0, .010), r.normal() * .010))], [.0024, .0020, .0008], 5), ('#cdb684', '#88714a'), ink=.5)
    bl = plate(A([(-.150, -.015), (.010, -.017), (.022, -.004), (.013, .002), (.024, .016), (-.150, .016)]), .0050, .0018); bl.T = bl.V.copy(); n = lambda m: m.rot('x', 90).rot('y', -28).rot('z', 9).move(-.115, .152, -.060)
    b.steel(n(bl), .05, ('#c8ced8', '#7a4a2c'), shine=1.3); H = np.linspace(-.150, -.262, 14); b.wood(n(tube(np.stack([H, 0 * H, 0 * H + .0025], 1), np.interp(H, [-.262, -.230, -.180, -.150], [.0165, .0185, .0160, .0170]), 14)), ('#5c3420', '#341c10'), 2.4, .5); b.brass(n(add([box(-.156, -.146, -.024, .024, -.0110, .0150, .003), ball(.012, .0175, .0175, 14).move(-.268, 0, .0025)])), .05)
    tip = plate(A([(0, -.015), (.075, -.006), (.105, .004), (.060, .013), (.004, .016), (.010, .004), (-.002, -.004)]), .0050, .0018); tip.T = tip.V.copy(); b.steel(tip.rot('x', 90).rot('y', 38).move(-.255, .008, -.150), .05, ('#c8ced8', '#7a4a2c'), shine=1.3)
    return b


def arrow(b, at, d, L=.20, red=True, seed=1):
    r = rng(seed); sh = tube(np.stack([0 * np.linspace(0, 1, 9), np.linspace(-.02, L, 9), 0 * np.linspace(0, 1, 9)], 1), .0052, 8); b.wood(aim(sh, at, d), ('#c09a62', '#7c5a34'), 2.0, .3); c = ('#c23a2c', '#701c16') if red else ('#d8ceb4', '#8c8068')
    for k in range(3):
        q = k * TAU / 3 + .5; P = A([(.0040, L * .60), (.0205, L * .66), (.0235, L * .90), (.0180, L * .99), (.0040, L * .97)]); v = plate(P + r.normal(size=P.shape) * .0008, .0018, 0).move(0, 0, -.0009).rot('y', np.degrees(q)); b.add(aim(v, at, d), 'hide', c[0], c[1], shine=.06, ink=.8)
    b.cord(aim(add([tube([(np.cos(t) * .0064, L * y, np.sin(t) * .0064) for t in np.linspace(0, TAU, 13)[:-1]], .0013, 5, closed=True) for y in (.585, .60, .985)]), at, d), ('#3c2c20', '#20160e')); return b
def shield():
    """hard to kill: a round shield that has had everything thrown at it, and an axe besides, and is still one piece"""
    b = kit.B(); R = .200; r = rng(9); dome = lambda x, z: .046 * (1 - (x * x + z * z) / (R * R)); n = 6; W = 2 * R / n
    for k in range(n):                                                                        # its planks, three of them painted
        x0, x1 = -R + k * W + .0012, -R + (k + 1) * W - .0012; g = np.linspace(x0, x1, 5); u = np.concatenate([[(x, -np.sqrt(max(R * R - x * x, 1e-5))) for x in g], [(x, np.sqrt(max(R * R - x * x, 1e-5))) for x in g[::-1]]]); u = u if 1 else u
        if k == 4: u = np.concatenate([u[:7], [(g[2] + .004, .122), (g[1] + .006, .108), (g[1], .128)], u[7:]]) if 0 else u
        m = tk.sheet(u, 0, .016, lambda x, z, k=k: dome(x, z) + .0010 * (k % 2), .011, 30 + k, 0); m.T = np.stack([m.V[:, 2], m.V[:, 1], m.V[:, 0]], 1); red = split(m, lambda v: v[:, 2] * 1.0 + .018 * noise(v * A((60, 0, 14)), 5)) ; hi, lo = red
        for q, on in ((hi, k < 3), (lo, k >= 3)):
            if q is None: continue
            wear = split(q, lambda v, k=k: noise(v * A((95, 0, 20)) + k * 3.1, 7) + .60 - .55 * np.exp(-((np.hypot(v[:, 0], v[:, 2]) - .155) / .035) ** 2) * .9); bare, p_ = wear
            b.wood(p_, ('#9c2015', '#54100b') if on else ('#d3c196', '#8c7850'), 2.0, .25) if p_ is not None else None; b.wood(bare, ('#8a6238', '#4e3420'), 2.0, .3) if bare is not None else None
    rim = [(np.cos(t) * R * 1.005, .011 + .003 * np.sin(t * 5), np.sin(t) * R * 1.005) for t in np.linspace(0, TAU, 73)[:-1]]; b.iron(tube(rim, .0125, 9, closed=True), .22, ('#8e939e', '#7a4226'), bright=.6); b.iron(add([rivet((np.cos(t) * R, .025, np.sin(t) * R), .0062) for t in np.linspace(.2, TAU + .2, 13)[:-1]]), .05, bright=.8)
    B0 = .058; b.steel(roughen(lathe([(.0001, .040), (.018, .038), (.036, .027), (.046, .010), (.050, .004), (.070, .000), (.071, -.004), (.0001, -.004)], 44), .0012, 30, 4, 2).move(0, B0, 0), .10, ('#b2b8c4', '#7a4a2c')); b.iron(add([rivet((np.cos(t) * .061, B0 + .002, np.sin(t) * .061), .0055) for t in np.linspace(0, TAU, 9)[:-1]]), 0, bright=.8)
    for P in ([(.082, .19), (.076, .13), (.094, .085), (.086, .045)], [(-.13, -.06), (-.095, -.10), (-.100, -.15)]): b.dark(tube([(x, dome(x, z) + .0172, z) for x, z in smooth_path([(x, z, 0) for x, z in P], 6)[:, :2]], .0024, 5), ('#24160e', '#120a06'))     # it is split, but holds
    for z, w in ((.150, .030), (.108, .030)): b.iron(aim(plate(A([(-w, -.0085), (w, -.0085), (w, .0085), (-w, .0085)]), .004, .001).rot('x', 90), (.084, dome(.084, z) + .021, z), (.0, 1, .1)), .02, bright=.8); b.brass(add([rivet((.084 + s * .021, dome(.084, z) + .023, z), .0050) for s in (-1, 1)]), .02)
    arrow(b, (-.100, dome(-.10, .055) + .012, .055), (-.42, .62, .55), .205, True, 3); arrow(b, (-.050, dome(-.05, -.115) + .012, -.115), (-.62, .60, -.16), .190, False, 4); arrow(b, (.028, dome(.03, .130) + .012, .130), (.10, .66, .62), .200, True, 5)
    # the axe, still in it
    hd = plate(A([(-.024, .026), (-.022, -.004), (-.034, -.034), (-.066, -.068), (-.030, -.084), (.012, -.090), (.050, -.082), (.030, -.040), (.024, -.004), (.026, .026)]), .034, .007); hd.V[:, 2] = (hd.V[:, 2] - .017) * np.interp(hd.V[:, 1], [-.088, -.03, .0, .03], [.12, .55, 1.0, 1.0]); hd.T = hd.V.copy()
    ed = split(hd, lambda v: v[:, 1] + .066 + .10 * v[:, 0] ** 2 / .06); at = lambda m: m.rot('x', 52).rot('z', 12).rot('y', -24).move(.074, .101, -.052)
    b.steel(at(ed[0]), 0, ('#dfe4ec', '#8a90a0'), shine=1.4, ink=.6); b.iron(at(ed[1]), .10, ('#7c828e', '#7a4226'), bright=.5); H = np.linspace(-.040, .270, 22); b.wood(at(tube(np.stack([H, .010 + .010 * np.sin(np.clip(H, 0, 1) * 17), 0 * H], 1), np.interp(H, [-.04, .03, .20, .245, .27], [.0125, .0120, .0125, .0165, .0150]), 12)), ('#a06c3c', '#58381c'), 2.4, .5); b.leather(at(tube(np.stack([H[13:20], .010 + .010 * np.sin(H[13:20] * 17), 0 * H[13:20]], 1), .0152, 12)), ('#4e2616', '#28110a'))
    return turn(b, lambda m: m.rot('x', 9))


def cuirass():
    """iron hide: a breastplate as it was hammered to a man, its ridge and its rolled rims, one dent, the lames below, the straps that close it"""
    b = kit.B(); H = .335; Z = lambda v: .165 - v * H; wd = lambda v: np.interp(v, [0, .10, .24, .40, .58, .80, .92, 1.0], [.098, .098, .110, .150, .146, .112, .112, .128]); dp = lambda v: np.interp(v, [0, .12, .35, .55, .80, .92, 1.0], [.046, .066, .098, .106, .078, .070, .078])
    def sf(u, v):
        s = u * 2 - 1; an = s * 1.30; top = .30 * np.clip(1 - (s / .62) ** 2, 0, 1) ** .7 * np.clip(1 - v * 2.4, 0, 1); w = v + top * .52; x = wd(w) * np.sin(an) / np.sin(1.30); y = dp(w) * (np.cos(an) - np.cos(1.30)) / (1 - np.cos(1.30)) + .012 * np.exp(-(s / .13) ** 2) * np.clip(w * 2.2, 0, 1) + .012
        dn = np.exp(-(((x - .062) / .024) ** 2 + ((w - .47) / .075) ** 2)); return x * (1 - .0 * dn), y - .020 * dn, Z(w)
    m = grid(sf, 64, 60); nrm = np.cross(m.V[m.F[:, 1]] - m.V[m.F[:, 0]], m.V[m.F[:, 2]] - m.V[m.F[:, 0]]); m.F = m.F[:, ::-1] if nrm[:, 1].sum() < 0 else m.F; b.steel(thick(roughen(m, .0009, 34, 5, 2), .005), .045, ('#b4bac6', '#7a4a2c'), shine=1.25)
    ln = lambda f, r, n=60: tube([tuple(float(q) for q in f(t)) for t in np.linspace(0, 1, n)], r, 8); pt = lambda u, v: tuple(np.asarray(q) for q in sf(np.asarray(float(u)), np.asarray(float(v))))
    b.steel(add([ln(lambda t: pt(t, 0), .0078), ln(lambda t: pt(t, 1), .0062), ln(lambda t: pt(0, t), .0060), ln(lambda t: pt(1, t), .0060)]), .0, ('#c4cad4', '#7a4a2c'), shine=1.3)
    up = lambda u, v, k=.0022: tuple(A(pt(u, v)) + A((0, k, 0)))
    for s_ in (-1, 1): b.dark(tube([up(.5 + s_ * q, w) for q, w in ((.050, .30), (.085, .52), (.115, .72), (.130, .90))], .0016, 5), ink=.0)                       # a chased line either side of the ridge
    b.brass(add([rivet(up(u, .955, .003), .0052) for u in (.10, .24, .38, .62, .76, .90)] + [rivet(up(u, .10, .003), .0060) for u in (.09, .91)]), .02)
    for P in ([(.30, .40), (.36, .52), (.40, .60)], [(.60, .33), (.70, .40)], [(.27, .66), (.36, .70)]): b.dark(tube([up(*q, .0012) for q in P], [.0004, .0016, .0004][:len(P)] if len(P) == 3 else [.0014, .0004], 5), ('#50535e', '#30323a'), ink=0)
    for k in range(3):                                                                         # the lames
        v0 = 1.0 + k * .085; w0 = .128 + .013 * k; w1 = w0 + .014
        def lf(u, v, v0=v0, w0=w0, w1=w1, k=k): s = u * 2 - 1; an = s * 1.28; w_ = w0 + (w1 - w0) * v; return w_ * np.sin(an) / np.sin(1.28), (.080 - .004 * k) * (np.cos(an) - np.cos(1.28)) / (1 - np.cos(1.28)) + .008 + .006 * v - .004 * k, Z(v0 + v * .115) + .012 * np.exp(-(s / .16) ** 2) * v * -1
        q = grid(lf, 50, 8); nn = np.cross(q.V[q.F[:, 1]] - q.V[q.F[:, 0]], q.V[q.F[:, 2]] - q.V[q.F[:, 0]]); q.F = q.F[:, ::-1] if nn[:, 1].sum() < 0 else q.F; b.steel(thick(q, .004), .08 + .05 * k, ('#a6adba', '#7a4a2c'), shine=1.1); b.brass(add([rivet((float(lf(np.asarray(u), np.asarray(.35))[0]), float(lf(np.asarray(u), np.asarray(.35))[1]) + .003, float(lf(np.asarray(u), np.asarray(.35))[2])), .0048) for u in (.10, .90)]), .02)
    f0 = lambda x, z: .010                                                                     # straps: two at the shoulders, thrown back, one at each side
    for s_ in (-1, 1):
        a_ = A(pt(.5 + s_ * .41, .06)); st = band([tuple(a_ + (0, .008, -.030)), tuple(a_ + (s_ * .004, .010, .012)), tuple(a_ + (s_ * .020, -.006, .040)), (s_ * .128, .012, .222), (s_ * (.186 if s_ > 0 else .168), .012, .196 if s_ > 0 else .250)], .030); b.leather(st, ('#8a4a2a', '#4c2514')); b.brass(kit.buckle((a_[0] + s_ * .012, a_[2] + .034), a_[1] + .010, .0165, s_ * 14, .0036), .02)
    b.leather(kit.strip_on(f0, [(-.148, -.010), (-.195, -.020), (-.225, -.052)], .026, .005), ('#8a4a2a', '#4c2514')); b.brass(kit.buckle((-.198, -.022), .014, .016, 20, .0034), .02)
    return turn(b, lambda m: m.rot('x', 4).rot('y', -7).move(0, .004, .035))


def still_light():
    """steady nerves: a thick candle that burns straight up in a draught, prayer beads laid round it"""
    b = kit.B(); r = rng(5); back = lambda m: m.rot('x', 20)
    b.brass(lathe([(.0001, .006), (.060, .006), (.088, .012), (.104, .024), (.112, .026), (.110, .020), (.092, .004), (.070, 0), (.0001, 0)], 60, wear=.0015, seed=3), .10, ('#b4883c', '#5a4324')); pr = [(.0001, .010), (.052, .010), (.050, .030), (.0465, .090), (.0455, .150), (.0440, .176), (.0360, .184), (.020, .174), (.0001, .168)]
    c = lathe(pr, 48, wear=.0018, seed=6); k = c.V[:, 1] > .15; an = np.arctan2(c.V[:, 2], c.V[:, 0]); c.V[k, 1] += .010 * np.sin(an[k] * 2 + 1) * np.clip((np.hypot(c.V[k, 0], c.V[k, 2]) - .02) / .02, 0, 1); b.wax(back(c), '#e2d0a2', .13, .75)
    for a_, l_, w_ in ((-2.2, .120, .0100), (-1.75, .062, .0085), (-1.25, .150, .0105), (-.75, .085, .0090), (-2.75, .070, .0090), (-.2, .110, .0095)): R = lambda y: np.interp(y, [.01, .09, .176], [.0515, .0470, .0445]) + .001; Y = np.linspace(.178, .178 - l_, 12); b.wax(back(tube([(np.cos(a_ + .05 * np.sin(y * 40)) * R(y), y, np.sin(a_ + .05 * np.sin(y * 40)) * R(y)) for y in Y], np.interp(np.linspace(0, 1, 12), [0, .15, .8, 1], [.0030, w_ * .62, w_ * .75, w_]), 8)), '#e6d6a8', .13, .75, ink=.55)
    pg = np.linspace(0, TAU, 60)[:-1]; pr2 = .058 + .010 * np.sin(pg * 2 + 1) + .007 * np.sin(pg * 5); b.wax(kit.slab(kit.sg.Polygon(np.stack([np.cos(pg) * pr2, np.sin(pg) * pr2 - .010], 1)), .0165, .002, .0004, .006, 3, .006), '#e6d6a8', 9, 0, ink=.55)
    b.dark(back(tube([(0, .166, 0), (.001, .186, 0), (.0015, .198, 0)], .0026, 7)))
    for w_, h_, y_, z_, c_, p_ in ((.0250, .118, .180, 0, '#e8641c', 1.5), (.0175, .084, .183, -.004, '#ffac3a', 1.7), (.0100, .050, .186, -.008, '#fff0b8', 2.0)): t_ = np.linspace(0, 1, 22); hw = w_ * np.sin(np.pi * t_ ** .62) ** .9 * (1 - .25 * t_); b.fire(back(plate(np.concatenate([np.stack([hw + .0016 * np.sin(t_ * 7), y_ + t_ * h_], 1), np.stack([-hw + .0016 * np.sin(t_ * 7), y_ + t_ * h_], 1)[::-1][1:-1]]), .002, 0).move(0, 0, z_)), c_, p_, ink=0)
    # the beads: a loop round the dish, a tail with a cross toward us
    t = np.linspace(.62 * np.pi - TAU * 0, .62 * np.pi + TAU * .93, 200); L = [(np.cos(v) * (.150 + .008 * np.sin(v * 3)), .0105, np.sin(v) * (.128 + .006 * np.sin(v * 2 + 1)) - .012) for v in t]; P, u = dense(L, 400); n = int(u[-1] / .0205); B1, B2 = [], []
    for i in range(n + 1): p = P[min(399, int(i / n * 399))]; (B2 if i % 11 == 5 else B1).append(ball(*( (.0135,) * 3 if i % 11 == 5 else (.0098,) * 3), 14).move(p[0], .0135 if i % 11 == 5 else .0100, p[2]))
    T_ = [(P[0] + (P[-1] - P[0]) * .5) + A((0, 0, 0))]; e = A((.180, .010, -.150)); s0 = P[int(399 * .60)]; tail = smooth_path([tuple(s0), (s0[0] + .030, .010, s0[2] - .012), (.150, .010, -.150), (.186, .010, -.150), (.214, .010, -.140)], 10); Q, u2 = dense(tail, 200); m_ = int(u2[-1] / .0205)
    B1 += [ball(.0098, .0098, .0098, 14).move(Q[int(i / m_ * 199)][0], .010, Q[int(i / m_ * 199)][2]) for i in range(1, m_ - 1)]
    b.wood(add(B1), ('#7c2a20', '#3e120e'), 1.5, .2, shine=.9, gloss=22); b.brass(add(B2), .02); b.cord(add([tube(P, .0022, 5), tube(Q, .0022, 5)]), ('#3a2a1c', '#20160e'))
    x = add([box(-.0065, .0065, -.056, .020, 0, .008, .002), box(-.026, .026, -.012, .001, 0, .008, .002)]).rot('x', 90); x.V[:, 1] -= x.V[:, 1].min(); b.brass(x.rot('y', -52).move(.226, .004, -.134), .02, ('#d0a040', '#6a4c1e')); return b


def mark():
    """a killer's eye: a round of wood with an eye painted on it, thrown at from across the yard; the knife stands in the pupil, two older holes beside it"""
    b = kit.B(); R = .190; h = .052; r = rng(4); a = np.linspace(0, TAU, 80)[:-1]; q = R * (1 + .018 * np.sin(a * 3 + 1) + .010 * np.sin(a * 7)); O = np.stack([np.cos(a) * q, np.sin(a) * q], 1); top = plate(O, h, .004); top = top.rot('x', 90); top.V[:, 1] -= top.V[:, 1].min()
    bark, face = split(top, lambda v: (v[:, 1] - h + .0035)); b.wood(bark, ('#5a3e28', '#2e1e12'), 1.2, .1); b.wood(face, ('#cda468', '#8a6236'), 1.2, .15) if face is not None else None
    y = h + .0006; lay = lambda P, th, c, **k: b.paint(plate(A(P, float), th, 0).rot('x', 90).move(0, y + th, 0), c, shine=0, **k)
    b.wood(tube([(np.cos(t) * .176, y, np.sin(t) * .176) for t in a], .0036, 6, closed=True), ('#7a5630', '#4a3018'), 1.2, .1)
    s = np.linspace(0, np.pi, 40); lid = np.concatenate([np.stack([-np.cos(s) * .158, np.sin(s) ** 1.15 * .098], 1), np.stack([np.cos(s) * .158, -np.sin(s) ** 1.15 * .084], 1)[1:-1]]); rag = lambda P, k, sd: P * (1 + k * np.sin(np.arange(len(P)) * 1.7 + sd)[:, None] * .5); lay(rag(lid * 1.10, .012, 1), .0010, '#2a130c', ink=0); lay(rag(lid, .010, 2), .0020, '#e6dabb', ink=0)
    C = lambda R_, k=.012, sd=0: [(np.cos(t) * R_ * (1 + k * np.sin(t * 5 + sd)), np.sin(t) * R_ * (1 + k * np.sin(t * 5 + sd)) + .006) for t in a]; lay(C(.078, .010), .0028, '#3a0e0a', ink=0); lay(C(.071, .014, 2), .0036, '#c4301f', ink=0)
    for t in np.linspace(0, TAU, 23)[:-1]: b.paint(tube([(np.cos(t) * q_, y + .0040, np.sin(t) * q_ + .006) for q_ in (.040, .055, .066)], [.0030, .0020, .0006], 5), '#6a130d', ink=0, shine=0)
    lay(C(.036, .02, 1), .0046, '#0c0505', ink=0)
    for t in (-.95, -.55, -.18, .18, .55, .95): b.paint(tube([(np.sin(t) * .150, y + .001, np.cos(t) * .108 + .002), (np.sin(t) * .176, y + .001, np.cos(t) * .150 - .010)], [.0044, .0014], 5), '#2a130c', ink=0)       # lashes
    for x, z in ((.118, -.112), (-.128, .098)): b.dark(plate(A([(-.014, -.002), (0, -.0045), (.014, 0), (0, .0045)]), .002, 0).rot('x', 90).rot('y', 34).move(x, y + .0045, z), ('#1c0f0a', '#0c0604'), ink=.5); b.dark(tube([(x - .010, y + .003, z + .004), (x - .026, y + .003, z + .013)], [.0016, .0004], 5), ('#1c0f0a', '#0c0604'), ink=0)
    # the knife: heavy, for throwing, its grip wound in red
    L = .125; P = A([(.0030, 0), (.0190, .030), (.0230, .070), (.0200, L), (-.0200, L), (-.0230, .070), (-.0190, .030), (-.0030, 0)]); bl = plate(P, .0080, .0034).move(0, 0, -.004); bl.T = bl.V.copy(); K = kit.B(); K.steel(bl, .02, ('#d2d8e2', '#7a4a2c'), shine=1.4); K.dark(box(-.0024, .0024, .034, L - .004, -.0050, .0050, .0008), ('#8a909e', '#666c7a'), ink=.4); K.brass(add([box(-.046, .046, L, L + .016, -.0125, .0125, .005), ball(.0100, .0100, .0100, 14).move(-.048, L + .008, 0), ball(.0100, .0100, .0100, 14).move(.048, L + .008, 0)]), .02, ('#c8983c', '#6a4c1e'))
    G = np.linspace(L + .014, L + .118, 14); K.leather(tube(np.stack([0 * G, G, 0 * G], 1), np.interp(G, [G[0], G[6], G[-1]], [.0140, .0172, .0145]), 16), ('#8e2a20', '#4c120e')); K.dark(add([tube([(np.cos(t) * .0174, g_ + .004 * t / TAU, np.sin(t) * .0174) for t in np.linspace(0, TAU, 17)], .0018, 5) for g_ in np.arange(L + .026, L + .106, .0125)]), ('#4c1510', '#240a08'), ink=.4); K.brass(ball(.0215, .0180, .0215, 20).move(0, L + .130, 0), .02, ('#c8983c', '#6a4c1e')); K.gem(ball(.0100, .0060, .0100, 12).move(0, L + .147, 0), '#a01c18', .2)
    d = A((.40, .62, .48)); b.parts += [(aim(p[0], (0, y - .012, .006), d, .55), *p[1:]) for p in K.parts]
    for x0, z0, x1, z1 in ((-.138, .006, -.096, .020), (-.132, -.010, -.092, -.022), (.138, .004, .098, -.014), (.128, .018, .094, .034)): b.paint(tube(smooth_path([(x0, y + .0024, z0), ((x0 + x1) / 2, y + .0024, (z0 + z1) / 2 + .005), (x1, y + .0024, z1)], 6), .0011, 4), '#b0402c', ink=0, shine=0)
    return b


def book():
    """studied: a book of what is down there, a beast drawn in red and black with its parts named, spectacles left on the page, ink and a goose quill beside it"""
    b = kit.B(); W, D, T = .185, .245, .040; b.leather(add([box(s * .004 if s > 0 else -W - .016, W + .016 if s > 0 else -.004, 0, .008, -D / 2 - .015, D / 2 + .015, .003) for s in (-1, 1)]), ('#33507a', '#1b2c48')); r = rng(12)
    b.brass(add([plate(A([(0, 0), (.034, 0), (0, .034)]), .010, .002).rot('x', 90).rot('y', q).move(x, .011, z) for x, z, q in ((-W - .018, -D / 2 - .017, 0), (-W - .018, D / 2 + .017, 90), (W + .018, D / 2 + .017, 180), (W + .018, -D / 2 - .017, 270))]), .02)
    Y = lambda u: .008 + T * (.60 + .40 * np.sin(np.clip(u * 1.22 + .12, 0, 1) * np.pi)) * (1 - .34 * u ** 1.4); at = lambda s, u, v, k=.0012: (s * (.002 + u * W), float(Y(np.asarray(u))) + k, (v - .5) * D)
    for s in (-1, 1):
        e = np.linspace(0, 1, 30); O = np.concatenate([np.stack([s * (.002 + e * W), Y(e)], 1), [(s * (.002 + W), .008), (s * .002, .008)]]); O = O if s < 0 else O[::-1]; b.add(plate(O, D, .0010).move(0, 0, -D / 2), 'sheet', '#e4d6ae', '#b09a70', (0, 0, 0, .25), shine=.05)
        b.paint(add([tube([(s * (.004 + W * 1.000), .010 + k * .0042, -D / 2 + .002), (s * (.004 + W), .010 + k * .0042, D / 2 - .002)], .0007, 4) for k in range(6)] + [tube([(s * (.002 + e_ * W), .010 + (float(Y(np.asarray(e_))) - .010) * k / 7, -D / 2 - .0006) for e_ in np.linspace(.04, .98, 14)], .0007, 4) for k in range(1, 7)]), '#8a744c', ink=0)
    ink = lambda P, s, w=.0013, c='#3a2a20', n=6: b.paint(tube([at(s, u, v) for u, v in smooth_path([(u, v, 0) for u, v in P], n)[:, :2]], w, 5), c, ink=0, shine=0)
    for k in range(12):                                                                       # the left page: lines of a hand, its first letter red
        v = .90 - k * .068; x0 = .10; x1 = .84 if k < 3 else .92; x1 = x1 if k not in (5, 11) else r.uniform(.45, .65); n = 40; e = np.linspace(x0, x1, n); w = np.sin(e * 95 + k * 2) * .0060 * (np.sin(e * 23 + k) > -.75); b.paint(tube([at(-1, 1 - q, v + g) for q, g in zip(e, w)], .0014, 4), '#4a3828', ink=0, shine=0)
    b.paint(plate(A([(0, 0), (.026, 0), (.026, .034), (0, .034)]), .0016, 0).rot('x', 90).move(-W * .92, float(Y(np.asarray(.86))) + .003, D * .355), '#b0301f', ink=0)
    # the right page: a horned thing's head in a ring
    c0, c1 = .52, .60; ring = lambda R_, w, c='#3a2a20': b.paint(tube([at(1, c0 + np.cos(t) * R_, c1 + np.sin(t) * R_ * W / D) for t in np.linspace(0, TAU, 60)[:-1]], w, 5, closed=True), c, ink=0, shine=0); ring(.40, .0020, '#a8301f'); ring(.36, .0010)
    k_ = W / D; H_ = lambda P, w=.0021, c='#2a1a14': [ink([(c0 + sx * x, c1 + z * k_) for x, z in P], 1, w, c) for sx in (-1, 1)]; H_([(0, -.27), (.07, -.22), (.13, -.08), (.15, .05), (.09, .14), (0, .16)]); H_([(.10, .13), (.20, .17), (.27, .28), (.22, .33)], .0032); H_([(.10, .10), (.17, .10), (.24, .19), (.22, .33)], .0020); H_([(.03, -.17), (.06, -.14), (.09, -.15)], .0016); H_([(0, -.19), (.05, -.20), (.08, -.17)], .0016)
    b.paint(add([ball(.0062, .0016, .0042, 10).move(*at(1, c0 + sx * .068, c1 + .015 * k_, .0014)) for sx in (-1, 1)]), '#c4301f', ink=0)
    for (u0, v0), (u1, v1) in (((.66, .66), (.96, .72)), ((.40, .52), (.10, .42)), ((.62, .50), (.95, .46))): ink([(u0, v0), (u1, v1)], 1, .0010, '#a8301f', 2)
    for v, x1 in ((.24, .90), (.175, .86), (.11, .55)): e = np.linspace(.12, x1, 40); b.paint(tube([at(1, q, v + g) for q, g in zip(e, np.sin(e * 90 + v * 50) * .0060)], .0014, 4), '#4a3828', ink=0, shine=0)
    b.cloth(tube([(.0, .046, D / 2 - .02), (.003, .044, 0), (.001, .040, -D / 2 - .004), (.010, .006, -D / 2 - .030), (.030, .004, -D / 2 - .062)], .0052, 6), ('#b8321f', '#6a1a12'))
    # spectacles on the left page
    sp = lambda x, z: (x, float(Y(np.asarray(np.clip((-x - .002) / W, 0, 1)))) + .0085, z); g = kit.B(); cs = ((-.142, -.052), (-.070, -.074))
    for x, z in cs: b.brass(tube([sp(x + np.cos(t) * .031, z + np.sin(t) * .031) for t in np.linspace(0, TAU, 33)[:-1]], .0036, 7, closed=True), .0, ('#d8a840', '#6a4c1e')); b.paint(tube([sp(x + np.cos(t) * .0225, z + np.sin(t) * .0225) for t in np.linspace(2.0, 3.1, 10)], np.linspace(.0006, .0016, 10), 5), '#f2f6ee', ink=0, shine=.6)          # clear glass: the page is read through it, one glint says it is there
    b.brass(tube(smooth_path([sp(-.113, -.055), tuple(A(sp(-.106, -.050)) + (0, .010, 0)), sp(-.099, -.062)], 6), .0032, 6), .0, ('#d8a840', '#6a4c1e'))
    for (x0_, z0_), (x1_, z1_) in (((-.1725, -.046), (-.166, .060)), ((-.040, -.070), (-.050, .040))):          # the two arms, open, their ends bent down for the ears
        b.brass(tube(smooth_path([sp(x0_, z0_), sp(x0_ + (x1_ - x0_) * .5 + .002, (z0_ + z1_) / 2), sp(x1_, z1_), sp(x1_ + .010, z1_ + .020)], 6), .0026, 6), .0, ('#d8a840', '#6a4c1e'))
    # ink and quill
    b.dark(lathe([(.0001, 0), (.034, 0), (.037, .010), (.034, .034), (.020, .042), (.021, .050), (.0145, .050), (.0145, .040), (.0001, .040)], 30, wear=.001, seed=2).move(.252, 0, .060), ('#3a4252', '#20242e')); b.paint(ball(.0150, .0014, .0150, 16).move(.252, .044, .060), '#0a0a12', shine=1.2)
    Q = smooth_path([(.250, .040, .062), (.262, .074, .080), (.292, .118, .124), (.318, .142, .190)], 14); b.bone(tube(Q, np.linspace(.0034, .0012, len(Q)), 7), ('#e8dfc6', '#a89a78')); n = len(Q); i0 = int(n * .26)
    for sd in (-1, 1):
        F = []; d = np.gradient(Q, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; sd_ = np.cross(d, (0, 1., 0)); sd_ /= np.linalg.norm(sd_, axis=1)[:, None]; wv = lambda t: (.030 if sd > 0 else .019) * np.sin(np.clip(t * 1.05 + .10, 0, 1) * np.pi) ** .6 * (1 - .20 * (np.sin(t * 34 + sd) > .93)); K_ = n - i0
        v = grid(lambda u, w: tuple(np.moveaxis(Q[(i0 + u * (K_ - 1)).round().astype(int)] + sd * sd_[(i0 + u * (K_ - 1)).round().astype(int)] * (w * wv(u))[..., None] + d[(i0 + u * (K_ - 1)).round().astype(int)] * (w * .014)[..., None] + A((0, .004, 0)) * (w ** 2)[..., None], -1, 0)), 40, 6); fn = np.cross(v.V[v.F[:, 1]] - v.V[v.F[:, 0]], v.V[v.F[:, 2]] - v.V[v.F[:, 0]]); v.F = v.F[:, ::-1] if fn[:, 1].sum() < 0 else v.F; b.add(thick(v, .0012), 'hide', '#efe9da', '#a8a18e', shine=.10, ink=.9)
    return turn(b, lambda m: m.rot('y', 5).move(-.03, 0, 0))


def card_(b, f, back=('#142a66', '#0c1738'), th=.0034, w=.118, d=.172):
    """one of the company's cards, face down: pale edge, dark blue, a gilt frame and the keyhole"""
    b.add(f(box(-w / 2, w / 2, 0, th, -d / 2, d / 2, .0014)), 'hide', '#e0cf9f', '#a08a5a', shine=.08); b.add(f(box(-w / 2 + .0050, w / 2 - .0050, th - .0006, th + .0010, -d / 2 + .0050, d / 2 - .0050, .0008)), 'hide', back[0], back[1], shine=.05, ink=.3); y = th + .0016; g = ('#dca83e', '#7a5620')
    x0, z0 = w / 2 - .013, d / 2 - .013; b.brass(f(add([tube([(-x0, y, -z0 + .014), (-x0 + .014, y, -z0), (x0 - .014, y, -z0), (x0, y, -z0 + .014), (x0, y, z0 - .014), (x0 - .014, y, z0), (-x0 + .014, y, z0), (-x0, y, z0 - .014)], .0016, 5, closed=True), tube([(np.cos(t) * .0310, y, np.sin(t) * .0310) for t in np.linspace(0, TAU, 33)[:-1]], .0018, 5, closed=True)] + [ball(.0034, .0016, .0034, 8).move(np.cos(t) * .041, y, np.sin(t) * .041) for t in np.linspace(0, TAU, 9)[:-1]])), 0, g, ink=.4)
    b.brass(f(add([ball(.0110, .0020, .0110, 16).move(0, y, .0070), plate(A([(-.0050, .002), (.0050, .002), (.0095, -.0190), (-.0095, -.0190)]), .0020, 0).rot('x', 90).move(0, y + .0012, 0)])), 0, g, ink=.4)
def quick():
    """quick hands: a thief's glove, and five cards fanned from under its fingers before anyone saw them move"""
    b = kit.B(); piv = A((-.045, 0, -.175))
    for i, a in enumerate((44, 24, 5, -14, -33)): f = lambda m, i=i, a=a: m.rot('z', 1.2 - .5 * i).move(0, .012 * (i == 2), .205 + .050 * (i == 2)).rot('y', a - 6).move(piv[0], .0045 + i * .0046, piv[2]); card_(b, f)
    # the glove, lying on the hand of cards: fingers along them, thumb across
    O = [(-.034, -.120), (.040, -.124), (.046, -.070), (.052, -.030), (.074, .006), (.094, .022), (.098, .038), (.084, .046), (.060, .036), (.046, .024), (.046, .052), (.052, .100), (.047, .112), (.034, .110), (.026, .062), (.020, .058), (.018, .124), (.010, .134), (-.001, .130), (-.002, .060), (-.008, .058), (-.016, .116), (-.024, .124), (-.034, .116), (-.028, .052), (-.034, .048), (-.050, .088), (-.060, .090), (-.066, .080), (-.054, .030), (-.050, -.020), (-.042, -.070)]
    P = smooth_path([(x, z, 0) for x, z in O], 5, closed=True)[:, :2]; ges = lambda m: m.rot('y', 14).move(-.075, .026, -.125); fo = lambda x, z: .0030 * np.sin(z * 150 + x * 40) * np.exp(-((z + .035) / .030) ** 2) + .0045 * np.exp(-((z + .062) / .008) ** 2)
    m, ris = kit.puff(P, .030, 0, .0055, 6, .55, fo, .003); b.leather(ges(m), ('#7a3e22', '#3e1c0e'), shine=.10); on = kit.on(ris, 0, .0018)
    st = lambda Q, r_=.0014, c=('#d0b078', '#8a6e42'): b.cord(ges(add([tube([(x, on(x, z), z) for x, z in smooth_path([(x, z, 0) for x, z in q], 5)[:, :2]], r_, 5) for q in Q])), c, ink=.3)
    st([[(-.028, .010), (-.020, .036)], [(-.004, .010), (-.002, .042)], [(.020, .010), (.022, .042)]], .0020); b.cloth(ges(kit.strip_on(lambda x, z: on(x, z) + .001, [(-.046, -.074), (0, -.078), (.050, -.072)], .020, .005)), ('#b8321f', '#6a1a12')); b.brass(ges(kit.buckle((.012, -.076), on(.012, -.076) + .006, .0125, 4, .0030)), .02)
    b.leather(ges(kit.strip_on(lambda x, z: on(x, z), [(-.038, -.116), (0, -.121), (.042, -.119)], .012, .006)), ('#4e2616', '#28110a'))
    return turn(b, lambda m: m.rot('y', 3).move(.01, 0, .02))
ALL = dict(rope=rope, shield=shield, cuirass=cuirass, still_light=still_light, mark=mark, book=book, quick=quick)
