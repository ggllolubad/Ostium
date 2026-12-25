"""The three later callings' weapons and relics (2026-12-24): Billman, Pursuivant, Vessel. Nine weapons in the manner of gear.py, four relics.
Told apart from what the three carry of their own (assets/art/<calling>.png): his bill is a crescent with a middling spike, his bow is grey steel on a plain dark
stock, the Vessel's hands are empty. A bill's shaft is cut short here, as the Gatebreaker's is. state: art/process/handover/new_items.md"""
from kit import *
TAU = 2 * np.pi
arr = lambda *P: np.array(P, float)


def flat(P, th, y, dome=.0012, rough=.0004, cell=.0036, seed=1, bevel=.004):
    """a forged blade lying on its flat: outline (x, z), its middle at height y"""
    return slab(sg.Polygon(P).buffer(0), th, dome, rough, cell, seed, bevel).move(0, y - th / 2, 0)


def edge(b, P, y, r=.0028, c=('#dfe4ec', '#b4bac6')):
    """where the stone has been along it: one bright line"""
    P = smooth_path([(x, y, z) for x, z in P], 6); t = np.linspace(0, 1, len(P))
    b.add(tube(P, r * np.clip(np.minimum(t, 1 - t) * 9, .15, 1), 6), 'iron', *c, (0, 4, .3), shine=1.4, gloss=24, ink=.1)


def nails(P, r=.0036, y=None): return add([ball(r, r * .62, r, 9).move(x, h, z) for x, h, z in P])


def setting(b, x, y, z=0., s=.0125, brass=False, up=0.):
    """a bare plate where a rune is hammered in: the setting itself is drawn by the game (CampView.SOCKET_AT)"""
    (b.brass if brass else b.iron)(box(x - s, x + s, y - .0010, y + .0030, z - s, z + s, .0016, (3, 1, 3)))



# ================================================================== the Billman: something to reach past the first of them and pull
@model('w_hedge_bill', turn=44, size=1.06)
def _(b):
    """a hedger's hook lashed to a hazel pole with the bark on: a broad brown blade, a beak, no spike, no fluke"""
    y = .0165
    P = smooth_path([(-.246, y, .004), (-.190, y, -.004), (-.120, y + .001, .005), (-.055, y, -.003), (.010, y, .002), (.052, y - .003, 0)], 7); t = np.linspace(0, 1, len(P))
    m = tube(P, np.interp(t, [0, .18, .24, .32, .60, .66, .74, 1], [.0125, .0118, .0142, .0118, .0114, .0136, .0114, .0098]), 13); roughen(m, .0015, 46, 3); m.T = m.V.copy()
    bark, bare = split(m, lambda v: v[:, 0] + .196 + .010 * np.sin(v[:, 2] * 500 + v[:, 1] * 300))
    b.wood(bark, ('#a98a5c', '#75583a'), 2.4, .5); b.wood(bare, ('#6d5840', '#41311f'), 3.0, .1)
    for x, z in ((-.158, .0105), (-.028, -.0100)): b.wood(ball(.0072, .0060, .0058, 10).move(x, y + .004, z), ('#8a6c48', '#4f3a25'), 2.4, .3)      # knots where the side twigs were cut
    H = [(.022, .012), (.060, .0175), (.112, .0250), (.158, .0265), (.196, .0150), (.219, -.0140), (.223, -.0500), (.210, -.0860), (.194, -.1040), (.195, -.0840), (.190, -.0600), (.176, -.0400), (.156, -.0330), (.138, -.0400), (.114, -.0520), (.082, -.0545), (.054, -.0450), (.036, -.024), (.022, -.012)]
    H = outline(H, .004, .0007, 5); H = [(p[0], p[-1]) for p in np.asarray(H)]
    b.add(flat(H, .0105, y + .004, .0030, .0010, .0036, 4), 'food', '#514b4a', '#201a1a', (.16, 1.0), shine=.34, gloss=10)
    for P_ in ([(.1960, -.099), (.1970, -.080), (.1915, -.0580), (.1770, -.0385), (.1560, -.0310), (.1390, -.0375), (.1130, -.0495), (.0830, -.0525), (.0570, -.0440), (.0400, -.026)],): edge(b, P_, y + .0072, .0052, ('#d6dbe2', '#9ea5b0'))      # ground bright from the socket to the beak
    b.iron(turned([(.0118, .016), (.0165, .018), (.0168, .029), (.0120, .031)], y, cap=False), .4, ('#5c5e66', '#8a4c2c'))
    b.cord(wrap(-.024, .014, .0140, .0036, 7, y), ('#b79a5e', '#7c6434')); b.cord(tube(smooth_path([(-.022, .020, -.012), (-.034, .010, -.026), (-.052, .0035, -.030), (-.066, .0035, -.022)], 6), .0030, 6), ('#b79a5e', '#7c6434'))
    # a sprig of the last hedge, still under the lashing
    b.wood(tube(smooth_path([(-.018, .026, .010), (.010, .026, .024), (.036, .022, .040), (.066, .018, .056)], 6), np.linspace(.0030, .0016, 19), 6), ('#5c4630', '#372719'))
    for x, h, z, a, s in ((.012, .029, .027, 60, 1.), (.034, .026, .034, -10, 1.15), (.046, .022, .052, 75, 1.05), (.060, .020, .053, 25, 1.2), (.024, .027, .040, 110, .95)):
        L = [(0, 0), (.006, .0062), (.0125, .0070), (.016, .0036), (.021, 0), (.016, -.0036), (.0125, -.0070), (.006, -.0062)]; q = flat([(u * s, w * s) for u, w in L], .0016, .0, .0012, .0002, .0022, 3, .0008)
        b.add(q.rot('z', 8).rot('y', a).move(x, h, z), 'hide', '#5f7a34', '#3a4f22', shine=.25, ink=.8)


@model('w_long_bill', turn=40, size=1.14)
def _(b):
    """the regiment's bill: a straight edge, a horn before it, a fluke behind, and a spike as long as all the rest; livery cloth nailed round the grip"""
    y = .0155; r = .0122
    b.wood(rod(-.262, .004, r * .96, r, y, 14), ('#6a4a30', '#3d291a'), 2.2, .4); b.iron(turned([(.0001, -.284), (.0052, -.281), (.0125, -.262), (.0140, -.246), (.0118, -.243)], y))
    w = turned([(r * 1.02, -.176), (r * 1.26, -.174), (r * 1.22, -.140), (r * 1.29, -.112), (r * 1.23, -.090), (r * 1.26, -.078), (r * 1.02, -.076)], y, 26, cap=False); roughen(w, .0008, 90, 2); b.cloth(w, ('#4f827c', '#2f524f'), 300, .1)
    b.brass(nails([(x, y + np.sin(a) * r * 1.27, np.cos(a) * r * 1.27) for x in (-.168, -.146, -.124, -.102, -.084) for a in (.62, 1.57, 2.52)], .0030), 0)
    b.cloth(tube(smooth_path([(-.086, .026, -.010), (-.092, .014, -.024), (-.104, .0042, -.040), (-.118, .0042, -.058)], 6), np.linspace(.0050, .0072, 19), 7), ('#4f827c', '#2f524f'), 300, .1); b.cloth(tube(smooth_path([(-.084, .026, -.012), (-.082, .012, -.026), (-.088, .0040, -.046)], 6), np.linspace(.0048, .0064, 13), 7), ('#4a7a74', '#2c4c49'), 300, .1)
    for s in (-1, 1): b.dark(box(-.062, .020, y + r * .72 if s > 0 else y - r * 1.1, y + r * 1.16 if s > 0 else y - r * .72, -.0062, .0062, .0018, (8, 1, 1)), ('#454954', '#292b33'))
    b.steel(nails([(x, y + r * 1.22, 0) for x in (-.054, -.036, .012)], .0036)); setting(b, -.012, y + r * 1.08, 0, .0118)
    b.dark(turned([(r * 1.05, -.001), (r * 1.42, .002), (r * 1.42, .012), (r * 1.16, .022), (.0118, .034)], y, 18, cap=False), ('#454954', '#292b33'))
    H = [(.016, .0115), (.052, .0120), (.064, .0170), (.072, .040), (.074, .062), (.084, .040), (.094, .0180), (.108, .0110), (.150, .0060), (.154, 0), (.150, -.0060), (.140, -.0110), (.138, -.022), (.152, -.044), (.178, -.074), (.150, -.0640), (.128, -.0520), (.108, -.0480), (.062, -.0480), (.034, -.0440), (.020, -.026), (.016, -.0115)]
    b.add(flat(H, .0120, y, .0034, .0006, .0034, 2, .0046), 'food', '#596273', '#20242e', (.05, .6), shine=.40, gloss=12)
    b.steel(sweep([(.030, y + .0045, 0), (.075, y + .0055, 0), (.130, y + .0050, 0), (.200, y + .0035, 0), (.300, y + .0010, 0)], [(-1, 0), (0, 1), (1, 0), (0, -1)], [(.0050, .0046), (.0100, .0086), (.0112, .0092), (.0080, .0068), (.0005, .0005)], up=(0, 1, 0)), 0, ('#c6cedb', '#8d95a3'), shine=.9, ink=.55)      # the spike: out of the socket, up the middle of the blade, to a point
    edge(b, [(.170, -.0695), (.148, -.0600), (.126, -.0490), (.106, -.0455), (.064, -.0455), (.040, -.0420)], y + .0050, .0028)


@model('w_gate_hook', turn=42, size=1.14)
def _(b):
    """an iron from the abbey's own gate, set on a new oak haft: strap, knuckle and ring, and the great hook that held the leaf"""
    y = .024; r = .0140; I = ('#5a5e69', '#4c3a30'); D = ('#4d515c', '#2c2d35')
    b.wood(rod(-.250, .022, r * .94, r, y, 14), ('#b48f5c', '#7b5b36'), 2.4, .4); b.dark(turned([(.0001, -.262), (.0130, -.260), (.0170, -.252), (.0170, -.238), (.0128, -.232)], y), D)
    b.leather(wrap(-.222, -.150, r * 1.10, .0044, 8, y), ('#5a3a26', '#38241a'))
    # the strap runs up the haft, two bands hold it, and in each band is a place for a rune
    b.iron(box(-.128, .070, y + r * .74, y + r * 1.30, -.0098, .0098, .0022, (14, 1, 2), .0008, 3), 0, I)
    for x in (-.096, -.034): b.dark(turned([(r * 1.04, x - .0150), (r * 1.52, x - .0135), (r * 1.52, x + .0135), (r * 1.04, x + .0150)], y, 20, cap=False), D); setting(b, x, y + r * 1.52, 0, .0118)
    b.steel(nails([(x, y + r * 1.36, 0) for x in (-.120, -.064, -.004)], .0044))
    # the hook: out along the haft, round, and back at the one who comes with it
    P = smooth_path([(.012, y, 0), (.070, y, .000), (.128, y, .002), (.176, y, -.012), (.203, y, -.046), (.196, y, -.086), (.160, y, -.110), (.120, y, -.106), (.092, y, -.086)], 8); t = np.linspace(0, 1, len(P)); w = np.interp(t, [0, .2, .5, .72, .9, 1], [.0142, .0142, .0190, .0176, .0104, .0010])
    b.iron(sweep(P, [(np.cos(a), np.sin(a)) for a in np.linspace(0, TAU, 13)[:-1]], np.stack([w * .86, w], 1), up=(0, 1, 0)), .02, ('#646974', '#4c3a30'), .5, ham=5)
    edge(b, [(.150, -.1020), (.126, -.0985), (.100, -.0845)], y + .0075, .0022)
    b.dark(turned([(.0150, .020), (.0215, .024), (.0215, .038), (.0150, .042)], y, 20, cap=False), D)
    # behind it what is left of the hinge: its knuckle, its pin, and the strap's lily, beaten flat
    b.iron(turned([(.0001, .072), (.0146, .072), (.0146, .086), (.0136, .0868), (.0136, .0892), (.0146, .090), (.0146, .112), (.0001, .112)], 0, 20).move(0, y, .0250), 0, I); b.steel(turned([(.0001, .064), (.0078, .065), (.0098, .071), (.0062, .072), (.0062, .114), (.0092, .115), (.0092, .121), (.0001, .122)], 0, 14).move(0, y, .0250))
    F = [(.083, .036), (.082, .052), (.070, .058), (.054, .052), (.048, .064), (.062, .076), (.078, .074), (.082, .084), (.092, .104), (.102, .084), (.106, .074), (.122, .076), (.136, .064), (.130, .052), (.114, .058), (.102, .052), (.101, .036)]
    b.iron(flat(np.asarray(smooth_path([(x, 0, z) for x, z in F], 4))[:, [0, 2]], .0080, .0120, .0016, .0006, .0036, 5, .0030), 0, I); b.steel(nails([(.092, .0172, .062), (.092, .0168, .084)], .0040))
    b.iron(links([(.062, .020, -.010), (.052, .008, -.032), (.028, .005, -.046)], .0125, .0034), .1, ink=.8); b.iron(ringy((.0085, .0050, -.055), .0185, .0042), .1)


# ================================================================== the Pursuivant: all three come to him wound
def prod(b, half, r0, r1, y, kind, c, n=6, k=1.35):
    """half a bow (x, z) from the middle out, mirrored: thick across, thin up"""
    P = smooth_path([(x, y, -z) for x, z in half[::-1]] + [(x, y, z) for x, z in half[1:]], n); t = np.abs(np.linspace(-1, 1, len(P))); q = r1 + (r0 - r1) * (1 - t ** 1.6)
    m = sweep(P, [(np.cos(a), np.sin(a)) for a in np.linspace(0, TAU, 13)[:-1]], np.stack([q, q * k], 1), up=(0, 1, 0)); getattr(b, kind)(m, c=c); return P


def string(b, tip, nut, y0, y1, r=.0042, c=('#e6dab4', '#a2925f')):
    b.cord(add([tube([(tip[0], y0, s * tip[1]), (nut + .004, y1, s * .0075)], r, 7) for s in (-1, 1)] + [tube([(nut + .004, y1, -.0075), (nut - .001, y1, 0), (nut + .004, y1, .0075)], r * 1.25, 7)]), c)


@model('w_worm_eaten_arbalest', turn=40, size=1.08)
def _(b):
    """an old bow of yew on a stock the worm has had: grey wood full of pinholes, split at the butt, held by rope and one rusty band"""
    y = .020; W = ('#a3937a', '#6b5d4a')
    m = box(-.214, .118, .002, .038, -.0165, .0165, .0050, (28, 4, 4), .0022, 6); f = np.clip((m.V[:, 0] + .08) / -.12, 0, 1); m.V[:, 2] *= 1 + .42 * f; m.V[:, 1] *= 1 - .10 * f; b.wood(m, W, 2.8, .2)
    b.paint(sweep([(-.216, .0372, .006), (-.186, .0376, .003), (-.150, .0384, .007), (-.112, .0386, .004)], [(-1, 0), (0, .5), (1, 0), (0, -.5)], [(.0040, .003), (.0030, .003), (.0020, .003), (.0004, .001)], up=(0, 1, 0)), '#241a14', ink=.3)      # the split
    q = rng(12); X = []
    while len(X) < 34:
        x, z = q.uniform(-.205, .100), q.uniform(-.0135, .0135)
        if abs(x + .080) < .020 or -.032 < x < .008 or abs(x - .070) < .034 or abs(z) < .0040 and x > 0 or any(np.hypot(x - a, z - c) < .0085 for a, c, _ in X): continue
        X.append((x, z * (1 + .42 * np.clip((x + .08) / -.12, 0, 1)), q.uniform(.0013, .0024)))
    b.paint(add([ball(r_, .0008, r_, 8).move(x, .0386 - .0030 * np.clip((x + .08) / -.12, 0, 1), z) for x, z, r_ in X]), '#2a1f17', ink=0); b.paint(add([ball(r_, r_, .0010, 8).move(x, q.uniform(.010, .030), -.0168 * (1 + .42 * np.clip((x + .08) / -.12, 0, 1))) for x, r_ in zip(q.uniform(-.200, .10, 26), q.uniform(.0014, .0025, 26))]), '#2a1f17', ink=0)
    b.add(add([ball(.0016 * k, .0009 * k, .0014 * k, 6).move(x, .0008, z) for x, z, k in zip(q.uniform(-.16, -.02, 16), q.uniform(-.036, -.024, 16), q.uniform(.6, 1.5, 16))]), 'sheet', '#b9a684', '#8a7858', (0, .5, 0, .2), ink=.1); b.nofit.append(len(b.parts) - 1)      # and what they leave
    b.iron(box(-.092, -.068, 0, .0405, -.0205, .0205, .0030, (3, 3, 3), .001, 4), .5, ('#5c5e66', '#a0562e')); b.cord(add([rope([(x, .0405 * .5 + np.sin(a) * .0215, np.cos(a) * .0225) for a in np.linspace(0, TAU, 17)], .0038, 1) for x in (-.142, -.134, -.126)]), ('#a68c56', '#6e5830'))
    P = prod(b, [(.104, 0), (.101, .036), (.086, .078), (.060, .116), (.040, .134)], .0128, .0068, y + .002, 'wood', ('#b98a4c', '#7d5528')); b.wood(tube([(.1125, y + .009, -.052), (.1150, y + .010, 0), (.1125, y + .009, .052)], [.0026, .0046, .0026], 7), ('#e0c48c', '#b08f58'))      # yew: its pale sapwood on the back
    b.cord(add([rope([(.112 + dx, .036, dz * .021), (.086 + dx, .0410, 0), (.112 + dx, .036, -dz * .021)], .0046, 2) for dx in (-.006, .004) for dz in (1, -1)] + [rope([(.066 + d, .0400, -.017), (.066 + d, .0425, 0), (.066 + d, .0400, .017)], .0040, 2) for d in (0, .008)]), ('#c9b684', '#867347'))
    b.bone(turned([(.0001, -.0080), (.0125, -.0080), (.0125, .0080), (.0001, .0080)], 0, 18).rot('y', 90).move(-.014, .0345, 0), ('#b5a582', '#776848')); string(b, (.043, .130), -.014, y + .005, .0425)
    b.cord(tube(smooth_path([(-.020, .0425, .010), (-.034, .030, .022), (-.044, .006, .034), (-.060, .0040, .040)], 6), .0024, 6), ('#e6dab4', '#a2925f')); b.cord(rope([(.118, .016, -.014), (.146, .012, -.020), (.160, .008, 0), (.146, .012, .020), (.118, .016, .014)], .0050, 5), ('#a68c56', '#6e5830'))      # a loop of rope where the stirrup was


@model('w_horn_bow', turn=40, size=1.10)
def _(b):
    """a horn prod from over the sea: short, thick, bent forward again at its ends, sinew bound, birch bark over it with a painted diamond; bone let into a pearwood stock"""
    y = .022; W = ('#a3602f', '#66371c'); BO = ('#dccfa8', '#9c8c62')
    m = box(-.210, .112, .003, .039, -.0140, .0140, .0050, (28, 3, 4), .0008, 6); f = np.clip((m.V[:, 0] + .10) / -.09, 0, 1); m.V[:, 1] -= .012 * f ** 1.5 * (m.V[:, 1] > .02); m.V[:, 2] *= 1 + .25 * f; b.wood(m, W, 1.8, .2)
    b.bone(box(-.214, -.204, .003, .0275, -.0180, .0180, .003, (2, 2, 3)), BO); b.bone(add([box(x0, x1, .0383, .0400, z - .0022, z + .0022, .0006) for z in (-.0090, .0090) for x0, x1 in ((-.098, -.036), (.006, .052))]), BO, ink=.5)
    b.bone(add([flat([(x - .0085, 0), (x, -.0060), (x + .0085, 0), (x, .0060)], .0022, .0392 - .0115 * np.clip((x + .10) / -.09, 0, 1) ** 1.5, .0004) for x in (-.112, -.132, -.152)]), BO, ink=.6)
    H = [(.096, 0), (.092, .032), (.074, .072), (.050, .104), (.046, .124), (.062, .142), (.086, .150)]; c = ('#6f5326', '#33241a'); P = prod(b, H, .0150, .0070, y + .003, 'bone', c, 7)
    P = P if np.ndim(P) == 2 else np.asarray(P); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); mid = d[-1] / 2; R = lambda s_: .0070 + (.0150 - .0070) * (1 - (abs(s_ - mid) / mid) ** 1.6); at = lambda s_: arr(*[np.interp(s_, d, P[:, i]) for i in range(3)])
    def sleeve(a, e, up): t = np.linspace(a, e, 14); Q = np.stack([at(u) for u in t]); q = np.array([R(u) for u in t]) * up; return sweep(Q, [(np.cos(a_), np.sin(a_)) for a_ in np.linspace(0, TAU, 13)[:-1]], np.stack([q, q * 1.35], 1), up=(0, 1, 0))
    for s in (-1, 1):
        b.wood(sleeve(mid + s * .030, mid + s * .092, 1.07), ('#d8c9a6', '#a08e6a'), 3.2, 0)      # birch bark
        for k in (.043, .061, .079): p = at(mid + s * k); g = at(mid + s * (k + .003)) - p; an = np.degrees(np.arctan2(-g[2], g[0])); b.paint(flat([(-.0078, 0), (0, -.0068), (.0078, 0), (0, .0068)], .0030, 0, .0008).rot('y', an).move(p[0], p[1] + R(mid + s * k) * 1.07 + .0004, p[2]), '#7c2a1c', ink=.35)
        for k in (.026, .031, .094, .099, .104): b.cord(sleeve(mid + s * k - .0018, mid + s * k + .0018, 1.17), ('#cdbb8e', '#8f7d54'), ink=.7)
        b.bone(tube([at(mid + s * (mid - .016)), at(mid + s * (mid - .001))], [.0088, .0068], 10), BO)
    b.leather(add([tube([(.110, y + .018, z * .015), (.076, y + .021, -z * .012)], .0046, 7) for z in (-1, 1)] + [tube([(x, y + .0195, -.017), (x, y + .0215, 0), (x, y + .0195, .017)], .0040, 7) for x in (.068, .118)]), ('#6e2c20', '#471a14'))
    b.bone(turned([(.0001, -.0085), (.0140, -.0085), (.0140, .0085), (.0001, .0085)], 0, 20).rot('y', 90).move(-.018, .0355, 0), BO); string(b, (.066, .1415), -.018, y + .007, .0445, .0040, ('#e9dcb4', '#a89664'))
    setting(b, -.066, .0392, 0, .0120, True); b.iron(tube(smooth_path([(-.040, .006, -.004), (-.090, .0035, -.022), (-.150, .0035, -.024)], 6), .0040, 7), 0)
    b.dark(tube(smooth_path([(.108, .020, -.012), (.138, .016, -.018), (.150, .012, 0), (.138, .016, .018), (.108, .020, .012)], 5), .0044, 8), ('#5a5e68', '#34363e'))


@model('w_witch_finders_bow', turn=40, size=1.14)
def _(b):
    """the office's own bow: ebony let with silver, a blue-black prod with a little silver bell at each end that rings before the shot, a writ sealed to it, and a silver-headed quarrel on the string"""
    y = .022; S = ('#c3c8cc', '#7e858c'); K = ('#39323a', '#1d1a20')
    m = box(-.232, .120, .003, .039, -.0135, .0135, .0050, (30, 3, 4), .0006, 6); f = np.clip((m.V[:, 0] + .11) / -.12, 0, 1); m.V[:, 2] *= 1 + .65 * f ** 1.4; m.V[:, 1] -= .010 * f * (m.V[:, 1] > .02); b.wood(m, K, 1.4, 0, shine=.5)
    b.steel(box(-.240, -.228, .003, .030, -.0235, .0235, .003, (2, 2, 3)), 0, S); b.steel(add([box(-.128, -.034, .0384, .0398, z - .0011, z + .0011, .0004) for z in (-.0088, .0088)] + [box(.004, .058, .0384, .0398, z - .0011, z + .0011, .0004) for z in (-.0088, .0088)]), 0, S, ink=.3)
    b.steel(add([flat([(x - s * .011, z), (x, z + s * .0034), (x + s * .011, z), (x, z - s * .0034)], .0020, .0318 - .0004, .0003) for x, z, s in ((-.178, 0, 1.0),)] + [flat([(x - s * .0034, z), (x, z + s * .011), (x + s * .0034, z), (x, z - s * .011)], .0020, .0318, .0003) for x, z, s in ((-.178, 0, 1.0),)]), 0, S, ink=.4)
    H = [(.108, 0), (.104, .040), (.088, .084), (.062, .122), (.044, .142)]; P = prod(b, H, .0122, .0068, y + .002, 'dark', ('#4a5470', '#232838'), 6, 1.7)
    for s in (-1, 1):
        for x, z, a in ((.1050, .034, -14), (.0955, .066, -28)): t = np.linspace(-2.2, 2.2, 13); b.steel(tube(np.stack([np.cos(t) * .0068, 0 * t, np.sin(t) * .0068], 1), .0018 * np.clip(1.15 - np.abs(t) / 2.4, .2, 1), 6).rot('y', -s * a).move(x - .002, y + .0128, s * z), 0, S, ink=.2)      # the waning moon of the office, stamped twice
        b.steel(ball(.0088, n=12).move(.046, y + .001, s * .142), 0, S); b.steel(ringy((.0405, .0230, s * .1485), .0066, .0022), 0, S)
        g = lathe([(.0001, .0290), (.0060, .0280), (.0100, .0225), (.0118, .0125), (.0165, .0030), (.0170, .0001), (.0135, .0001), (.0001, .0100)], 22).rot('z', -66).rot('y', s * 24).move(.0125, .0160, s * .1600); b.steel(g, 0, ('#ccd2d6', '#878e95')); b.dark(ball(.0050, n=9).move(.0100, .0120, s * .1610))
    b.steel(add([box(.082, .092, .0385, .0425, -.0185, .0185, .0012), box(.112, .120, .0365, .0410, -.0165, .0165, .0012)]), 0, S); b.cord(add([tube([(.114, .0425, z * .013), (.090, .0445, -z * .010)], .0040, 7) for z in (-1, 1)]), ('#8e8468', '#5a523c'))
    b.steel(turned([(.0001, -.0080), (.0130, -.0080), (.0130, .0080), (.0001, .0080)], 0, 20).rot('y', 90).move(-.016, .0350, 0), 0, S); string(b, (.050, .139), -.016, y + .005, .0430, .0036, ('#ded6bc', '#958b6c'))
    # the quarrel
    b.wood(rod(-.008, .146, .0036, .0036, .0480, 8), ('#8c6a44', '#573d24')); b.steel(turned([(.0036, .142), (.0056, .146), (.0044, .152), (.0090, .160), (.0001, .186)], .0480, 4), 0, ('#dfe3e6', '#9aa0a6')); b.paint(add([plate([(-.004, .001), (.026, .001), (.020, .0085), (.000, .0085)], .0012, .0003).rot('x', a).move(0, .0480, 0) for a in (0, 180)]), '#8c1d18', ink=.6)
    # settings, and the writ with its red wax
    for x in (-.142, -.066): setting(b, x, .0392 if x > -.1 else .0364, 0, .0126)
    g = grid(lambda u, v: (-.200 + .026 * u + .010 * v, .0325 - .029 * np.clip(v * 1.9 - .28, 0, 1) ** .8 + .0022 * np.sin(v * 9) * (v > .4), .004 - .070 * v + .004 * np.sin(u * 3)), 5, 18); b.cloth(thick(g, .0012), ('#d9c9a0', '#a5936a'), 0, 0); b.paint(add([tube([(-.198 + .010 * v + .004, .0325 - .029 * np.clip(v * 1.9 - .28, 0, 1) ** .8 + .0022 * np.sin(v * 9) * (v > .4) + .0018, .004 - .070 * v), (-.198 + .010 * v + .020, .0325 - .029 * np.clip(v * 1.9 - .28, 0, 1) ** .8 + .0022 * np.sin(v * 9) * (v > .4) + .0018, .004 - .070 * v)], .0009, 4) for v in (.62, .71, .80, .89)]), '#4a3a2a', ink=0)
    w = lathe([(.0001, 0), (.0115, 0), (.0128, .0014), (.0108, .0040), (.0070, .0034), (.0001, .0036)], 20, wear=.001, seed=4); b.wax(w.move(-.186, .0318, -.002), '#a01f1a', 0)
    b.dark(tube(smooth_path([(.116, .020, -.012), (.146, .016, -.020), (.160, .012, 0), (.146, .016, .020), (.116, .020, .012)], 5), .0046, 8), S)


# ================================================================== the Vessel: things to be held in open hands, and to be empty
@model('w_tin_ewer', turn=0, size=1.02, stands=True, lean=24)
def _(b):
    """a pewter ewer from a washstand: swan spout, strap handle, a dent in its side, its lid lost its knob"""
    c = ('#9a9f9f', '#5d6264'); p = [(.0001, 0), (.040, 0), (.042, .004), (.034, .010), (.024, .016), (.025, .022), (.044, .036), (.060, .058), (.0635, .076), (.056, .098), (.040, .116), (.031, .130), (.030, .146), (.036, .160), (.0385, .163), (.036, .165), (.030, .158), (.0001, .154)]
    m = lathe(p, 48, wear=.0006, seed=3); d = m.V - arr(-.020, .070, -.058); k = np.exp(-(np.linalg.norm(d * arr(1, .8, 1), axis=1) / .024) ** 2); n = m.V * arr(1, 0, 1); n /= np.maximum(np.linalg.norm(n, axis=1), 1e-6)[:, None]; m.V -= n * (k * .013)[:, None]
    b.steel(m, 0, c, shine=.75, gloss=12); b.steel(add([lathe([(.0632, .0735), (.0652, .0755), (.0632, .0775)], 48, cap=False), lathe([(.0300, .1290), (.0328, .1310), (.0300, .1330)], 40, cap=False)]), 0, c)
    P = smooth_path([(.046, .058, 0), (.076, .060, 0), (.092, .086, 0), (.094, .118, 0), (.106, .146, 0), (.124, .158, 0)], 7); b.steel(tube(P, np.interp(np.linspace(0, 1, len(P)), [0, .3, .8, 1], [.0170, .0125, .0082, .0104]), 14), 0, c, shine=.75, gloss=12); b.paint(ball(.0072, .0072, .0030, 10).rot('y', 90).rot('z', 34).move(.1265, .1595, 0), '#2b2c2e', ink=.4)
    H = smooth_path([(-.032, .144, 0), (-.060, .156, 0), (-.086, .140, 0), (-.092, .108, 0), (-.080, .076, 0), (-.060, .062, 0), (-.066, .050, 0)], 7); b.steel(sweep(H, [(-1, -1), (1, -1), (1, 1), (-1, 1)], np.stack([np.linspace(.0034, .0028, len(H)), np.linspace(.0085, .0060, len(H))], 1), up=(0, 0, 1)), 0, c)
    # the lid on its hinge, a hand's breadth open
    L = lathe([(.0001, .024), (.010, .0225), (.024, .015), (.034, .005), (.0375, .002), (.0375, -.001), (.0001, -.001)], 36); L.move(.036, 0, 0).rot('z', 24).move(-.036, .166, 0); b.steel(L, 0, c, shine=.75, gloss=12); b.steel(turned([(.0001, -.011), (.0062, -.011), (.0062, .011), (.0001, .011)], 0, 12).rot('y', 90).move(-.040, .164, 0), 0, c)
    b.paint(lathe([(.0001, .1605), (.0318, .1605), (.0001, .1610)], 32), '#22303a', ink=.1)
    b.dark(add([ball(.0021, n=6).move(np.cos(a) * .0440, .1105, np.sin(a) * .0440) for a in np.linspace(0, TAU, 25)[:-1]]), ('#5d6264', '#43484a'), ink=.2)


@model('w_chrism_jar', turn=0, size=.90, stands=True, lean=26)
def _(b):
    """a pot of the holy oil, white glaze gone fine with cracks, the door painted on it, linen tied over its mouth; it has run down one side"""
    prof = [(.0001, 0), (.040, 0), (.043, .003), (.044, .010), (.056, .034), (.0665, .062), (.0660, .082), (.054, .102), (.040, .112), (.036, .118), (.037, .130)]
    P = lambda y: float(np.interp(y, [q[1] for q in prof[2:]], [q[0] for q in prof[2:]]))
    m = lathe(prof, 56, wear=.0008, seed=5); foot, body = split(m, lambda v: v[:, 1] - .0125 - .0022 * np.sin(np.arctan2(v[:, 2], v[:, 0]) * 5) - .0014 * np.sin(np.arctan2(v[:, 2], v[:, 0]) * 11)); b.stone(foot, ('#b07c56', '#7c5236'), ink=.7); b.add(body, 'stone', '#dcd6c4', '#b4ab96', (0, .12, 0), shine=.75, gloss=20)
    Q = lambda a, y, o=.0008: (np.sin(a) * (P(y) + o), y, -np.cos(a) * (P(y) + o)); blue = '#2f4a78'
    for y0 in (.0905, .0265): b.paint(tube([Q(a, y0 + .0006 * np.sin(a * 7), .0003) for a in np.linspace(0, TAU, 60)], .0017 if y0 > .05 else .0024, 6), blue, ink=.1)
    b.paint(tube([Q(a, .0955, .0003) for a in np.linspace(0, TAU, 60)], .0009, 5), blue, ink=0)
    # the door: an arch, its two leaves shut, their straps and the bar across
    A0 = -.06; ar = [(-.34, .034), (-.34, .056)] + [(-.34 * np.cos(t), .056 + .0240 * np.sin(t)) for t in np.linspace(0, np.pi, 13)] + [(.34, .056), (.34, .034)]
    pt = lambda P_, r_: b.paint(tube([Q(A0 + a, y, .0004) for a, y in P_], r_, 6), blue, ink=.05)
    pt(ar, .0025); pt([(a, .0335) for a in np.linspace(-.42, .42, 9)], .0024); pt([(0, y) for y in np.linspace(.034, .0800, 7)], .0011)
    for a in (-.23, -.115, .115, .23): pt([(a, y) for y in np.linspace(.034, .056 + .024 * np.sqrt(1 - (a / .34) ** 2), 6)], .0007)      # its planks
    for y0 in (.0430, .0620):
        for s_ in (-1, 1): pt([(s_ * a, y0) for a in np.linspace(.34, .10, 6)], .0018)
    # two lugs for the cord
    for s in (-1, 1): b.add(tube(smooth_path([(s * .050, .104, 0), (s * .066, .106, 0), (s * .070, .092, 0), (s * .062, .080, 0)], 5), .0056, 9), 'stone', '#dcd6c4', '#b4ab96', (0, .12, 0), shine=.75, gloss=20)
    # linen over the mouth, tied and sealed
    def skirt(u, v): a = u * TAU; r_ = np.where(v < .5, .041 * np.sin(np.clip(v * 2, 0, 1) * np.pi / 2), .0410 + .0085 * (v - .5) * 2 + (v > .62) * .0045 * np.sin(a * 11 + 1) * (v - .62) / .38); h_ = np.where(v < .5, .1335 + .0055 * np.cos(np.clip(v * 2, 0, 1) * np.pi / 2), .1335 - (v - .5) * .050 * (1 + .18 * np.sin(a * 5 + 2) * (v > .7))); return np.cos(a) * r_, h_, np.sin(a) * r_
    b.cloth(thick(grid(skirt, 88, 22, wrapu=True), .0014), ('#978868', '#6b5d44'), 130, .10); t = np.linspace(0, TAU * 2, 60); b.cord(tube(np.stack([np.cos(t) * .0432, .1235 - .0016 * np.sin(t / 2) + .0024 * (t > TAU), np.sin(t) * .0432], 1), .0026, 7), ('#a02a20', '#661812'))
    b.cord(tube(smooth_path([(.010, .124, -.043), (.018, .112, -.054), (.016, .096, -.066), (.021, .082, -.071)], 6), .0024, 6), ('#a02a20', '#661812')); b.cord(tube(smooth_path([(.008, .124, -.043), (.006, .110, -.055), (.009, .100, -.0615)], 6), .0024, 6), ('#a02a20', '#661812')); b.cord(ball(.0052, .0044, .0042, 10).move(.010, .1235, -.0445), ('#a02a20', '#661812'))
    # and the oil
    for a, y0, y1, r_ in ((-.74, .110, .004, .0092), (-1.02, .106, .046, .0066), (-.50, .104, .080, .0056)):
        y = np.linspace(y0, y1, 16); b.gem(tube([Q(a + .035 * np.sin(k * 1.1), h_, -.0008) for k, h_ in enumerate(y)], r_ * np.interp(np.linspace(0, 1, 16), [0, .15, .82, .94, 1], [.5, .62, .62, 1.0, .4]), 9), '#b06a12', .10, ink=.6, shine=1.0)


@model('w_empty_monstrance', turn=0, size=1.05, stands=True, lean=27)
def _(b):
    """a sun of gilt rays on a foot, and where the glass should be a little gate stands open on nothing"""
    G = ('#dba94a', '#8c6430')
    b.brass(lathe([(.0001, 0), (.058, 0), (.0600, .003), (.0600, .0085), (.0575, .0110), (.0440, .0125), (.0430, .0180), (.0400, .0205), (.0250, .0250), (.0150, .0315), (.0125, .036), (.0190, .041), (.0250, .048), (.0190, .055), (.0120, .060), (.0110, .068), (.0160, .073), (.0110, .078), (.0110, .106)], 72), 0, G, shine=.45, gloss=9)
    b.brass(add([ball(.0050, n=10).move(np.cos(q) * .0252, .048, np.sin(q) * .0252) for q in np.linspace(0, TAU, 9)[:-1]]), 0, G)
    c = arr(0, .160, 0); up = lambda q, z=0.: q.move(c[0], c[1], c[2] + z)
    # rays: long and short by turns, stout, their ridge to us; one is broken off
    N = 20
    for i in range(N):
        q = np.pi / 2 + i * TAU / N
        if i == N // 2: continue                                   # the stem comes in here
        cut = i == 14; L = .070 if cut else .124 if i % 2 == 0 else .100; r0 = .048; w = .0105 if i % 2 == 0 else .0078; tip = .0062 if cut else .0012
        x = sweep([(r0, 0, 0), ((r0 + L) * .5, 0, 0), (L, 0, 0)], [(-1, 0), (0, 1), (1, 0), (0, -1)], [(w, .0062), (w * .84, .0056), (tip, .0012)], up=(0, 0, 1)); b.gem(up(x.rot('z', np.degrees(q))), '#dca43a', .42, shine=.8, gloss=12)      # a light of their own: the lamp stands behind them
    # the frame: an arch like the gate's, thick, beaded, hollow right through
    arc = lambda w, h0, h1: [(-w, h0)] + [(-w * np.cos(t), h1 + w * np.sin(t)) for t in np.linspace(0, np.pi, 21)] + [(w, h0)]
    fr = plate(arc(.0560, -.058, .006), .022, .0040, holes=[arc(.0410, -.0440, .006)[::-1]]); b.gem(up(fr, -.011), '#cf9634', .34, shine=.8, gloss=12)
    b.brass(up(add([ball(.0040, n=8).move(x, y, 0) for x, y in [(s * .0485, v) for s in (-1, 1) for v in np.linspace(-.048, .002, 5)] + [(-.0485 * np.cos(t), .006 + .0485 * np.sin(t)) for t in np.linspace(.28, np.pi - .28, 9)] + [(v, -.0510) for v in (-.030, -.015, 0, .015, .030)]]), -.0122), 0, ('#eccb7c', '#b48c44'))
    # its two leaves, open wide to either side, strapped like the abbey's
    for s in (-1, 1):
        w = .0400; H = [(0, -.0430), (w, -.0430)] + [(w * np.sin(t) , .006 + w * np.cos(t)) for t in np.linspace(np.pi / 2, .0, 10)][1:]      # hinge at 0: the arch is highest where the leaves meet
        H = [(0, -.0430), (w, -.0430), (w, .006 + w * .98)] + [(w - w * np.sin(t), .006 + w * np.cos(t)) for t in np.linspace(.10, np.pi / 2, 10)]
        q = plate(H, .0044, .0010); an = 128
        T = add([tube([(.002, y, -.0030), (w * .84, y, -.0030)], [.0032, .0020], 6) for y in (-.030, .000)])
        for g_, col in ((q, ('#a9772f', '#5f4119')), (T, ('#eccb7c', '#b48c44'))):
            if s > 0: g_.V[:, 0] *= -1; g_.F = g_.F[:, ::-1]
            b.brass(up(g_.rot('y', s * -an).move(s * .0430, 0, -.0120)), 0, col, ink=.8)
    b.paint(lathe([(.0001, .010), (.052, .010), (.046, .050), (.044, .100), (.0001, .108)], 24), '#000000', cast=True)      # never seen: the sun's shadow alone lay apart from the foot and the thing hovered
    # six drops of glass, one for each course; what they stood for is gone out of them
    for i, h_ in zip((3, 2, 1, 19, 18, 17), ('#c4431c', '#7fb2d6', '#e0b02a', '#2f62b0', '#6fa038', '#7a55b8')): q = np.pi / 2 + i * TAU / N; r_ = .106 if i % 2 else .128; b.gem(up(ball(.0090, .0090, .0072, 14).move(np.cos(q) * r_, np.sin(q) * r_, -.0040)), h_, .12)
    b.brass(up(add([ball(.0100, n=12).move(0, .1290, 0), lathe([(.0001, .1580), (.0052, .1470), (.0072, .1400), (.0001, .1370)], 12)])), 0, G)


# ================================================================== the relics: two for one who pulls, two for one who winds
@model('rl_boarding_grapnel', turn=34, size=1.18)
def _(b):
    """four flukes on a short shank, a ring, and what is left of its rope"""
    I = ('#8d929d', '#9a5a38'); y0, y1 = .092, .013; s_ = lambda x: np.interp(x, [-.105, .085], [y1, y0])
    b.iron(tube([(-.105, y1, 0), (.085, y0, 0)], [.0088, .0112], 12), .3, I); b.iron(ball(.0175, .0165, .0165, 14).move(.086, y0, 0), .3, I); b.iron(lathe([(.0125, -.006), (.0165, -.004), (.0165, .004), (.0125, .006)], 18, cap=False).rot('z', -90).rot('z', 16.7).move(.040, s_(.040), 0), .3, I)
    for a in (18, 108, 198, 288):
        P = smooth_path([(-.006, .006, 0), (.020, .020, 0), (.026, .046, 0), (.004, .068, 0), (-.030, .078, 0), (-.060, .078, 0)], 7); t = np.linspace(0, 1, len(P))
        q = sweep(P, [(-1, 0), (-.6, .8), (.6, .8), (1, 0), (.6, -.8), (-.6, -.8)], np.stack([np.interp(t, [0, .5, .80, .86, 1], [.0098, .0084, .0078, .0110, .0006]), np.interp(t, [0, .5, .85, 1], [.0092, .0078, .0060, .0006])], 1), up=(0, 0, 1)); b.iron(q.rot('x', a).rot('z', 16.7).move(.088, y0, 0), .3, I)
    b.iron(ringy((-.124, .0115, 0), .0190, .0042, 'y'), .35, I)
    R = [(-.118, .014, .010), (-.140, .020, .004), (-.150, .010, -.016), (-.128, .0070, -.044), (-.080, .0070, -.060), (-.026, .0070, -.056), (-.012, .0070, -.036), (-.044, .0070, -.026), (-.094, .0075, -.036), (-.132, .0070, -.070), (-.106, .0070, -.090), (-.052, .0070, -.092)]
    b.cord(rope(smooth_path(R, 4), .0068, 1), ('#a88a54', '#6c5530')); b.cord(add([tube([(-.054, .0070, -.092), (-.034, .0045, -.092 + d), (-.020, .0030, -.092 + d * 2.1)], [.0030, .0024, .0010], 5) for d in (-.006, 0, .006)]), ('#b99a62', '#7a6238'))


@model('rl_eel_spear', turn=48, size=1.10)
def _(b):
    """an eel-catcher's head: a straight bar and four broad straight tines, toothed like saws on both edges, on the stump of its pole. Never five and never spread: that is a hand"""
    I = ('#666b74', '#7c4c32'); y = .0135
    b.wood(rod(-.168, -.022, .0118, .0125, y, 14, .003, 3, .0012), ('#8a6a44', '#523b24')); b.wood(add([plate([(0, -.004), (0, .004), (-l, a)], .0050, .0012).move(-.165, h, z) for l, a, h, z in ((.022, .002, .013, .004), (.016, -.003, .008, -.005), (.012, .001, .018, -.001), (.018, .000, .009, .001))]), ('#c7a673', '#8a683e'))
    b.iron(turned([(.0126, -.062), (.0160, -.059), (.0150, -.030), (.0165, .000), (.0110, .014)], y, 18, cap=False), .2, I, shine=.4); b.steel(nails([(-.046, y + .0155, 0)], .0040)); b.cord(wrap(-.104, -.066, .0134, .0034, 7, y), ('#a88a54', '#6c5530'))
    b.iron(box(.000, .024, y - .0065, y + .0065, -.066, .066, .0030, (2, 1, 10), .0008, 4), .2, ('#50545e', '#6e3d27'), .15, shine=.2); b.iron(add([ball(.0092, n=10).move(.012, y, s * .068) for s in (-1, 1)]), .2, I, shine=.4)
    for k in range(4):
        z = (k - 1.5) * .0370; L = .156; w = .0098; U = [(.016, w * .9)]
        for x in np.arange(.052, .125, .0235): U += [(x, w), (x + .003, w + .0052), (x + .019, w * .80)]
        U += [(L - .020, w)]; T = U + [(L, 0)] + [(x, -c) for x, c in U[::-1]]
        b.add(flat(T, .0070, y, .0022, .0005, .0028, 4 + k, .0026).move(0, 0, z), 'food', '#565b66', '#1f2127', (.08, .7), shine=.34, gloss=10)
    b.weed([(.060, y + .006, .058), (.066, y + .008, .036), (.050, y + .009, .010), (.034, y + .009, -.030), (.020, y + .002, -.070), (-.008, .004, -.088), (-.044, .003, -.082)], .0076, 5)


@model('rl_windlass_crank', turn=-24, size=1.18)
def _(b):
    """the winder of a big crossbow without its bow: a drum with two cranks set against each other, cord on it, and the double claw at the cord's end"""
    I = ('#9aa0ab', '#7a4c30'); y = .036; b.wood(turned([(.0001, -.036), (.0205, -.036), (.0230, -.030), (.0165, -.025), (.0165, .025), (.0230, .030), (.0205, .036), (.0001, .036)], y, 26), ('#9a6a3a', '#5e3f22'))
    for s in (-1, 1):
        b.iron(tube([(s * .034, y, 0), (s * .062, y, 0), (s * .066, y - s * .0, 0)], .0066, 10), .1, I); b.iron(ball(.0098, n=12).move(s * .066, y, 0), .1, I)
        e = arr(s * .070, y - s * .022, -s * .052); b.iron(tube([(s * .066, y, 0), e], [.0072, .0066], 10), .1, I); b.iron(ball(.0090, n=12).move(*e), .1, I); q = turned([(.0062, .002), (.0100, .006), (.0118, .022), (.0102, .040), (.0112, .046), (.0001, .049)], 0, 16); q.V *= arr(s, 1, 1); q.F = q.F if s > 0 else q.F[:, ::-1]; b.wood(q.move(*e), ('#b98448', '#744c26'))
    b.cord(wrap(-.023, .023, .0190, .0034, 7, y), ('#e0d2a6', '#97865a')); C = smooth_path([(.021, y - .012, -.016), (.026, .010, -.034), (.014, .0040, -.062), (-.026, .0040, -.076), (-.052, .0040, -.096)], 7); b.cord(tube(C, .0034, 7), ('#e0d2a6', '#97865a'))
    c = arr(-.060, .0060, -.102); b.iron(ringy(c + (0, .0015, 0), .0082, .0030), .1, I)
    for s in (-1, 1): d = arr(-.62, 0, -.78); n = arr(.78, 0, -.62) * s; P = [c + d * .006, c + d * .014 + n * .012, c + d * .034 + n * .015, c + d * .044 + n * .014 + (0, .008, 0), c + d * .038 + n * .014 + (0, .016, 0)]; b.iron(tube(smooth_path(P, 5), np.linspace(.0048, .0030, 21), 8), .1, I)


@model('rl_splintered_pavise', turn=-14, size=1.06)
def _(b):
    """the upper end of a big standing shield, broken across: the gate painted on it, its iron rim, and the quarrel it stopped"""
    W, Z = .088, .092; rise = lambda x: .004 + .016 * (1 - (x / W) ** 2) + .010 * np.exp(-(x / .018) ** 4)
    top = lambda x: Z - .024 * (x / W) ** 2
    low = lambda x: -.078 + .018 * np.sin(x * 95 + 1) + .010 * np.sin(x * 240) + .006 * np.sin(x * 520 + 2)
    def sk(u, v): x = (u * 2 - 1) * W; return x, rise(x), low(x) + (top(x) - low(x)) * v
    m = grid(sk, 84, 60); m.T = np.stack([m.V[:, 2], m.V[:, 1], m.V[:, 0]], 1); raw, painted = split(m, lambda v: v[:, 2] - low(v[:, 0]) - .022 - .008 * np.sin(v[:, 0] * 150 + 1) - .005 * np.sin(v[:, 0] * 410))
    ch, painted = split(painted, lambda v: noise(v * 40, 5) + .4 * noise(v * 100, 6) + .86)
    gate = lambda v: np.maximum(np.abs(v[:, 0]) - .044, np.where(v[:, 2] > .026, np.hypot(v[:, 0], v[:, 2] - .026) - .044, -1.)); field, on_ = split(painted, lambda v: -gate(v)); arch, leaf = split(on_, lambda v: -(gate(v) + .0095)); lf, dk = split(leaf, lambda v: .0020 - np.abs(v[:, 0]))
    b.whole = True
    for q, c in ((raw, ('#a5865c', '#6c5234')), (ch, ('#a5865c', '#6c5234')), (field, ('#35475a', '#26323f')), (arch, ('#c2b28c', '#978761')), (lf, ('#6e2d22', '#4c1c16')), (dk, ('#1d1a1c', '#141214'))):
        if q is not None: b.add(thick(q, .0095), 'wood', *c, (1.2, 0, .10, .08), shine=.10, ink=.7)
    y_ = lambda x: rise(x) + .0099
    for z in (.030, -.008):
        for s in (-1, 1): b.dark(add([tube([(s * x, y_(s * x), z) for x in np.linspace(.008, .032, 5)], [.0036, .0034, .0032, .0030, .0022], 6)]), ('#4a4e58', '#2c2e36'), ink=.6)      # the straps of its leaves
    E = [(-W, z) for z in np.linspace(low(-W) + .012, top(-W), 7)] + [(x, top(x)) for x in np.linspace(-W, W, 25)[1:-1]] + [(W, z) for z in np.linspace(top(W), low(W) + .020, 7)]
    b.iron(tube([(x, rise(x) + .0050, z) for x, z in E], .0076, 8), .2, ('#666b76', '#7c4c32')); b.steel(nails([(x * .945, rise(x * .945) + .0100, z - (.0055 if abs(x) < W * .98 else 0)) for x, z in E[1::4]], .0036))
    q = rng(9); L = []
    for x in np.linspace(-W * .95, W * .95, 15): l = q.uniform(.010, .030); w = q.uniform(.0030, .0056); L.append(plate([(-w, .008), (w, .008), (q.uniform(-.003, .003), -l)], .0085, .0014).rot('x', 90 - q.uniform(0, 5)).move(x, rise(x) + .0090, low(x) + .002))
    b.wood(add(L), ('#d0ae78', '#94703f'), 3.0, 0)
    # the quarrel, in up to its neck, leaning back over the rim
    p = arr(.060, rise(.060) + .008, .010); d = arr(.62, .42, .30); d /= np.linalg.norm(d); e = p + d * .100; b.wood(tube([p - d * .006, e], .0052, 9), ('#b08a56', '#6e5030')); u = np.cross(d, (0, 1, 0)); u /= np.linalg.norm(u); v = np.cross(u, d)
    for n_ in (u, -u, v): a0, a1 = e - d * .040, e - d * .002; b.leather(thick(Mesh(arr(a0 + n_ * .004, a1 + n_ * .004, a1 + n_ * .0180 - d * .004, a0 + n_ * .0150 + d * .008), [(0, 1, 2), (0, 2, 3)]), .0018), ('#c9bd9c', '#8e8263'))