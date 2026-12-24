"""The Prior's ledger table (2026-12-24). His four great books: three lie shut in a row before him, the fourth lies open: the Works and the Vows in the middle, to be sealed; the Callings and the Decks
to the left, and what they speak of is dealt out as cards beside them. His hands in their black gloves, his coffer with the wafers in stacks, his seal and wax.
See table_shop.py for the commands, table_chapter_lay.py for the layout, table_book.py for the books."""
import os, sys
from base import *
import props as pr
import table_shop as ts, table_kit as tk, table_folk as fk, table_book as tb, room_chapter as RM
from table_shop import kit, put_in, drop
NAME = 'chapter'; T = ts.Table(NAME); LAY, TOP, P = T.lay, T.top, T.P
def at(x, y): q = T.at(x, y); return A((q[0], TOP, q[1]))
X0, X1, Z0_, Z1 = LAY['board']; CX = (X0 + X1) / 2
KEEPER = dict(RM.KEEPER, p=(LAY['keeper'], 0, Z1 + .22)); LAMPS = [((0.4, 2.45, RM.CZ - 1.1), 1.5), ((1.93, 1.06, 3.96), .55), ((0, 1.5, 6.9), .6)]
SWAP = .68; LX = KEEPER['p'][0] - .56      # where his lectern stands
_ks = RM.keeper_shadow; RM.keeper_shadow = lambda S, p, *a, **k: _ks(S, KEEPER['p'], *a, **k)
LEA = dict(works='#5a1c18', vows='#232228', callings='#54371f', decks='#24382b'); DEV = dict(works='key', vows='seal', callings='cross', decks='cards')


_mood = ts.mood
def mood(S, T_, u):      # the moon stands in the tall windows: over the table his candle and the lamp have it nearly to themselves
    _mood(S, T_, u); S.moon0 = getattr(S, 'moon0', (S.moonl['k'], S.moonl['haze'])); e = float(np.clip((u - .15) / .6, 0, 1)); e = e * e * (3 - 2 * e); S.moonl['k'], S.moonl['haze'] = S.moon0[0] * (1 - .93 * e), S.moon0[1] * (1 - .95 * e)
ts.mood = mood


def build(over=True, things=True, down=1.0):
    def none(*a, **k): return None
    kl = RM.ledgers; RM.ledgers = strongbox
    try: S = ts.room_scene(sys.modules[__name__], T, over)
    finally: RM.ledgers = kl
    drop(S, 1.27, 1.53, .88, 1.27, 4.40, 4.70)      # the lectern's shadow where it stood before
    if not over: S.add(box(LX - .16, LX + .16, .9, 1.25, Z1 + .10, Z1 + .36), 'plain', see=False)
    ts.lamps(S, sys.modules[__name__], T); S.stains += [(CX - .1, TOP, Z0_ + .06, .22, .4, '#140d0a'), (1.93, TOP, 3.96, .06, .5, '#0c0906')]
    board(S); p = at(*LAY['candle']); b = kit.B(); ts.candle(b, (p[0], p[2]), TOP + .001, .100, .0125)
    if not over:      # from the door it is 6 px wide: the outlines of its drips alone made the wax black, and the flame hung in the air
        w_ = [t for t in b.parts if t[1] == 'wax']; b.parts = [t if t[1] != 'wax' else (*t[:5], dict(t[5], ink=.35)) for t in b.parts if t is not w_[-1]]
    put_in(S, b); gl = air.glow((p[0], TOP + .125, p[2]), .26, '#ffb060', .16)
    if over:      # the glow hangs behind his hand, never over it like a fog
        def g_(S_, out): h = np.asarray(S_.g['oid']); h = (h >= S_.moves[0]) & (h < S_.moves[1]); k_ = out[h].copy(); gl(S_, out); out[h] = k_
        S.flames.append(g_)
    else: S.flames.append(gl); S.lamp((p[0], TOP + .16, p[2] - .20), '#ffcf90', 1.1, .01, 1, 60, False, False)      # its own light on its near side
    if things:
        for f in [open_('works'), written()] + [shut(k) for k in ('vows', 'callings', 'decks')] + [plan(), note(), tools(), pen(), coffer(1), dish(5)]: put_in(S, f)
    if os.environ.get('DEMO'): demo(S)
    if over: lectern(S); aldric(S, down)
    return S


def strongbox(S, R):
    """the chest of three locks stays by the wall; everything else of the old table is drawn here anew"""
    n = len(S.meshes); kl_(S, R); keep = []
    for i, t in enumerate(S.meshes):
        lo = t[0].V.min(0)
        if i < n or lo[2] > 4.60: keep.append(t)
    S.meshes = keep; S.lamps = [l for l in S.lamps if not (2.2 < l['p'][0] < 3.1 and 2.4 < l['p'][2] < 4.2 and l['p'][1] < 1.5)]; S.glows = [g for g in S.glows if not (2.2 < g[0][0] < 3.1 and 2.4 < g[0][2] < 4.2 and g[0][1] < 1.5)]
kl_ = RM.ledgers


def board(S):
    """walnut, joined and waxed: a frame with a mitred border, turned legs, a stretcher worn by the feet of clerks"""
    R = rng(88); W_ = ('#50382a', '#3b2a1f'); b = .085; n = 3; w = (Z1 - Z0_ - 2 * b) / n; T_ = [box(X0 + b, X1 - b, TOP - .036, TOP + (R.random() - .5) * .0012, Z0_ + b + k * w + .0008, Z0_ + b + (k + 1) * w - .0008, .003, (50, 1, 10), .0018, int(R.integers(1e6)), 6) for k in range(n)]
    fr_ = [box(X0, X1, TOP - .042, TOP + .0012, Z0_, Z0_ + b - .0012, .013, (50, 1, 4), .0022, 5, 6), box(X0, X1, TOP - .042, TOP + .0012, Z1 - b + .0012, Z1, .008, (50, 1, 4), .0018, 6, 6), box(X0, X0 + b - .001, TOP - .042, TOP + .0010, Z0_ + b, Z1 - b, .006, (4, 1, 24), .0018, 7, 6, long='z'), box(X1 - b + .001, X1, TOP - .042, TOP + .0010, Z0_ + b, Z1 - b, .006, (4, 1, 24), .0018, 8, 6, long='z')]
    pr.wood(S, add(T_), W_, .22, 1.5, worn=.09, shine=.03); pr.wood(S, add(fr_), ('#432c1f', '#312118'), .2, 1.5, worn=.10, shine=.03); pr.wood(S, box(X0 + .05, X1 - .05, TOP - .15, TOP - .042, Z0_ + .05, Z0_ + .075, .006, (40, 4, 1), .003, 9), ('#3e2a1d', '#2e2018'), .2, 1.4)
    L = [lathe([(.040, 0), (.044, .02), (.030, .05), (.026, .12), (.040, .20), (.036, .30), (.024, .42), (.034, .52), (.040, .60), (.040, .82)], 16).move(x, 0, z) for x in (X0 + .09, X1 - .09) for z in (Z0_ + .09, Z1 - .09)] + [beam((X0 + .09, .10, z), (X1 - .09, .10, z), .05, .06, .008, .004, 3) for z in (Z0_ + .09, Z1 - .09)]
    pr.wood(S, add(L), ('#432c1f', '#312118'), .3, 1.4)
    pr.iron(S, add([ball(.0042, .0020, .0042, 8).move(x, TOP + .0016, z) for x in (X0 + .040, X1 - .040) for z in (Z0_ + .040, Z1 - .040)] ), .2, ink=.7)
    G = [tube([(X0 + e, TOP + .0014, Z0_ + e), (X1 - e, TOP + .0014, Z0_ + e), (X1 - e, TOP + .0014, Z1 - e), (X0 + e, TOP + .0014, Z1 - e)], .0009, 4, closed=True) for e in (.022, .028)]; S.add(add(G), 'plain', '#1a100a', ink=0, shadow=False)


# ---------------------------------------------------------------- the four books
def shut(k): b = kit.B(); q = at(*LAY['shelf'][k]); i = list(LEA).index(k); w, h = LAY['shelf']['size']; s = T.table.scale(q); tb.closed(b, (q[0], TOP + .0012, q[2]), w / s, h / s * 1.10, (.036, .030, .040, .034)[i], LEA[k], (2.0, -5.5, 1.4, -1.5)[i], 20 + i, dev=DEV[k]); return b


def written():
    b = kit.B(); q = at(*LAY['book']['c']['at']); B = LAY['book']; k = tb.Open(B['w'], B['h'], B['tl'], B['tr'], seed=4); L = [(d, .26, .80, .935, .0026, '#7a2018') for d in (-1, 1)]
    for d, n in ((-1, 5), (1, 4)):
        for i in range(n): v = .800 - .150 * i; L += [(d, .13, .13 + .20 + .06 * ((i * 3) % 4) / 3, v, .0019, '#3a2a1e'), (d, .13, .52 + .13 * ((i * 5 + 1) % 4) / 3, v - .044, .0011, '#6a5642'), (d, .84, .90, v - .02, .0050, '#6e2a20')]
    tb.scribble(b, k, (q[0], TOP + .0012, q[2]), L); return b


def open_(k): b = kit.B(); q = at(*LAY['book']['l' if k in ('callings', 'decks') else 'c']['at']); i = list(LEA).index(k); B = LAY['book']; tb.Open(B['w'], B['h'], B['tl'], B['tr'], seed=(4, 7, 11, 15)[i]).put(b, (q[0], TOP + .0012, q[2]), c=LEA[k], page=(('#aa9d80', '#8c7e60'), ('#a39a84', '#857a62'), ('#ab9b78', '#8c7a58'), ('#a89f86', '#8a8066'))[i], ribbon=('#7a1e1c', '#2a3452', '#46562f', '#7a5a1e')[i], tail=.034, clasps=False, rules=(.085, .945, .075, .895, 0)); return b


@kit.model('wax_0')
def _w0(b): wax(b, 1)
@kit.model('wax_1')
def _w1(b): wax(b, 2)
@kit.model('wax_2')
def _w2(b): wax(b, 3)
def wax(b, s):
    """the Prior's seal, pressed in red wax: the cross of the order in a ring, the wax squeezed out past the matrix"""
    r = rng(40 + s); n = 60; a = np.linspace(0, 2 * np.pi, n, endpoint=False); ph = r.random(4) * 6; ed = .0185 * (1 + .055 * np.sin(a * 2 + ph[0]) + .045 * np.sin(a * 3 + ph[1]) + .03 * np.sin(a * 5 + ph[2]))
    prof = [(0, .0032), (.56, .0032), (.64, .0034), (.70, .0052), (.80, .0060), (.90, .0052), (.98, .0026), (1.0, 0)]; V = np.concatenate([np.stack([np.cos(a) * ed * max(p, .001), 0 * a + h * (1 + (.12 * np.sin(a * 3 + ph[3]) if p > .65 else 0)), np.sin(a) * ed * max(p, .001)], 1) for p, h in prof]); i = np.arange(n); j = (i + 1) % n; F = np.concatenate([np.concatenate([np.stack([k * n + i, k * n + j, (k + 1) * n + j], 1), np.stack([k * n + i, (k + 1) * n + j, (k + 1) * n + i], 1)]) for k in range(len(prof) - 1)]); m = Mesh(V, F[:, ::-1], crease=-1); n_ = np.cross(m.V[m.F[5, 1]] - m.V[m.F[5, 0]], m.V[m.F[5, 2]] - m.V[m.F[5, 0]])[1]; m.F = m.F if n_ >= 0 else m.F[:, ::-1]
    C = ('#701512', '#7a1a15', '#691210')[s % 3]; b.wax(m, C, .02, 0, shine=.16, gloss=8); b.wax(add([rbox(.0030, .0016, .0150, .0005).move(0, .0038, 0), rbox(.0110, .0016, .0030, .0005).move(0, .0038, .0018), tube([(np.cos(t) * .0098, .0036, np.sin(t) * .0098) for t in np.linspace(0, 6.283, 31)[:-1]], .0008, 5, closed=True)]).rot('y', (12, -20, 30)[s % 3]), C, .02, 0, shine=.25, gloss=8, ink=.7)


# ---------------------------------------------------------------- what lies beside a book of works or vows
def plan():
    """the abbey drawn from above by a mason long dead: church, cloister, ranges, the wall and its gate"""
    b = kit.B(); x, y, w, h = LAY['note_l']; f = lambda a, d: .0012 * (1 + geo.fbm(np.stack([a * 18, d * 18, 0 * a], -1), 23, 2)) + .0022 * np.exp(-np.abs(a - cx) / .004) + .0020 * np.exp(-np.abs(d - cz) / .004); q = P(*ts.rect(x, y, w, h, -4.5)); cx, cz = q.mean(0); b.add(tk.sheet(tk.ragged(q, .010, .0013, 51), TOP + .001, .0009, f, .008, 6, .005), 'hide', '#9e8f6e', '#7c6c4c', shine=.05)
    s = np.linalg.norm(q[1] - q[0]) / 2; L = []; up = lambda X, Z: TOP + .0022 + f(X, Z) + .0006
    def ln(*p, r=.0008):
        p = A(p) * s * .92 + (cx, cz); d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))]); t = np.linspace(0, d[-1], max(3, int(d[-1] / .004))); X, Z = np.interp(t, d, p[:, 0]), np.interp(t, d, p[:, 1]); L.append(tube(np.stack([X, up(X, Z), Z], 1), r, 4))
    R4 = lambda a, c, e, g, r=.0009: ln((a, c), (e, c), (e, g), (a, g), (a, c), r=r)
    # church: nave, crossing, choir; walls doubled, its piers
    ch = [(-.62, .30), (.10, .30), (.10, .14), (.34, .14), (.34, .30), (.62, .30), (.72, .40), (.72, .50), (.62, .60), (.34, .60), (.34, .76), (.10, .76), (.10, .60), (-.62, .60), (-.62, .30)]; ln(*ch, r=.0015)
    for u in np.arange(-.52, .1, .12): [ln((u, v), (u + .02, v), r=.0011) for v in (.39, .51)]
    R4(-.56, -.42, .02, .22, .0011); R4(-.46, -.32, -.08, .12, .0008); ln((-.27, -.12), (-.27, -.08), r=.0012); R4(-.80, -.46, -.60, .22); R4(-.56, -.66, .02, -.46); R4(.06, -.44, .26, .10); R4(.42, -.52, .74, -.18); R4(.46, -.02, .70, .10); ln((-.86, .84), (-.86, -.76), (-.36, -.76), r=.0012); ln((-.20, -.76), (.84, -.76), (.84, .84), (-.86, .84), r=.0012); ln((-.36, -.80), (-.36, -.70)); ln((-.20, -.80), (-.20, -.70))
    for a in np.linspace(0, 6.28, 9)[:-1]: ln((.58 + np.cos(a) * .05, -.35 + np.sin(a) * .05), (.58 + np.cos(a + .78) * .05, -.35 + np.sin(a + .78) * .05))
    b.add(add(L), 'plain', '#3a261a', ink=0, shine=0, shadow=False); L.clear()
    ln((-.80, .72), (-.70, .72)); ln((-.75, .67), (-.75, .77)); R4(.10, .30, .34, .60, .0007); b.add(add(L), 'plain', '#8a2a1c', ink=0, shine=0, shadow=False)
    for (sx, sy), r in (((x + 26, y + 2), 1), ((x + w - 24, y + h - 4), .85)): weight(b, sx, sy, r)
    return b


def weight(b, sx, sy, k=1.0):
    c = at(sx, sy); b.iron(lathe([(.0001, 0), (.0145 * k, 0), (.0150 * k, .002), (.0140 * k, .0070), (.0110 * k, .0086), (.0001, .0082)], 26, wear=.0006, seed=int(sx)).move(c[0], TOP + .003, c[2]), .05, ('#5e6168', '#44464e'), .2)


def note():
    b = kit.B(); x, y, w, h = LAY['note_r']; q = P(*ts.rect(x, y, w, h, 2.2)); e = q[2] - q[3]; r_ = rng(6); dn = q[3] - q[0]; dn = dn / np.linalg.norm(dn); q = np.concatenate([q[:3], [q[2] - e * t + dn * (r_.random() * .020 - .012 - .012 * np.sin(t * 5)) for t in np.linspace(.07, .93, 13)], q[3:]]); f = lambda a, d: .0012 * (1 + geo.fbm(np.stack([a * 18, d * 18, 0 * a], -1), 29, 2)); b.add(tk.sheet(tk.ragged(q, .005, .0010, 57), TOP + .001, .0009, f, .008, 8, .005), 'hide', '#a99b7a', '#897a58', shine=.05)
    weight(b, x + w * .54, y + 6, 1.05)
    return b


def slip():
    b = kit.B(); x, y, w, h = LAY['slip']; q = P(*ts.rect(x, y, w, h, .25)); f = lambda a, d: .0010 * (1 + geo.fbm(np.stack([a * 18, d * 18, 0 * a], -1), 31, 2)); b.add(tk.sheet(tk.ragged(q, .010, .0010, 59), TOP + .001, .0009, f, .009, 8, .004), 'hide', '#a99b7a', '#897a58', shine=.05)
    return b


def tools():
    """seal, wax and spoon: the bronze matrix on its ring handle, a stick burnt at one end, the ladle with what was left in it"""
    b = kit.B(); q = at(*LAY['tools']); y = TOP + .001; o = lambda m, dx, dz, a=0: m.rot('y', a).move(q[0] + dx, y, q[2] + dz)
    b.brass(o(add([lathe([(.0001, 0), (.0190, 0), (.0200, .003), (.0170, .007), (.0080, .012), (.0060, .026), (.0080, .030), (.0001, .031)], 30), tube([(np.cos(t) * .0095, .040 + np.sin(t) * .0095, 0) for t in np.linspace(-1.2, 4.34, 24)], .0024, 7)]), -.074, .014, 28), .5, shine=.35)
    st = o(rbox(.082, .0095, .0105, .0024, (10, 1, 1), .0008, 5).move(0, .0050, 0), .010, .034, -13); b.wax(st, '#7c1814', .02, 0, shine=.5); b.add(o(ball(.0062, .0052, .0062, 10, .0016, 4).move(.040, .0050, 0), .010, .034, -13), 'soot', '#1c0c0a', '#2c1210')
    r = rng(5); b.wax(add([o(lathe([(.0001, .0016), (.003 * k, .0014), (.0042 * k, 0)], 12, cap=False), dx, dz) for dx, dz, k in ((-.018, -.010, 1.2), (-.030, -.022, .7), (.062, .048, .8))]), '#7c1814', .02, 0, shine=.5)
    b.iron(o(add([lathe([(.0001, .0020), (.012, .0024), (.0165, .0085), (.0180, .0085), (.0135, .0006), (.0001, 0)], 26), sweep_flat([(.016, .0080, 0), (.050, .0100, .001), (.098, .0055, .004)], .0030, .0011)]), .024, -.030, 14), .15); b.wax(o(lathe([(.0001, .0055), (.0135, .0058)], 22, wear=.0006, cap=False), .024, -.030, 14), '#8a1c16', .02, 0, shine=.9); return b


def sweep_flat(p, w, t): p = smooth_path(p, 6); return sweep(p, [(-1, -1), (1, -1), (1, 1), (-1, 1)], [(w, t)] * len(p), up=(0, 1, 0))


def pen():
    """his ink: a horn stopped with wood, a quill cut short by use, the knife that cut it, the parings"""
    b = kit.B(); q = at(*LAY['pen']); y = TOP + .001; o = lambda m, dx, dz, a=0: m.rot('y', a).move(q[0] + dx, y, q[2] + dz); b.add(o(add([lathe([(.0001, 0), (.0200, 0), (.0215, .004), (.0190, .012), (.0125, .026), (.0118, .031), (.0135, .0335), (.0100, .0335), (.0085, .028)], 28, wear=.0006, seed=3)]), -.070, .008), 'food', '#4a4034', '#2c2620', (.2, 1.0), shine=.45); b.add(o(ball(.0086, .0010, .0086, 14).move(0, .0302, 0), -.070, .008), 'plain', '#07060a', shine=1.2)
    a, c = A((-.036, .0024, -.028)), A((.080, .0110, .024)); v = c - a; b.add(o(tube([a, a + v * .5, c], [.0006, .0019, .0010], 6), 0, 0), 'hide', '#cfc6ac', '#a09372', shine=.3); u = np.cross(v, (0, 1, 0)); u /= np.linalg.norm(u)
    def vane(s, t): k = .44 + .56 * s; wd = np.sin(np.clip(s, 0, 1) ** .55 * np.pi) ** .7 * .0105 * (1 + .12 * np.sin(s * 47)); p = a + v * k[..., None] + u * ((t - .4) * 2 * wd)[..., None] + np.array((0, 1, 0)) * (.0030 * np.abs(t - .4) * 2)[..., None]; return p[..., 0], p[..., 1], p[..., 2]
    b.add(o(thick(grid(vane, 40, 7), .0006), 0, 0), 'sheet', '#4e4a48', '#302e30', (0, 0, 0, .3), ink=.7)
    b.steel(o(plate(A([(0, -.0040), (.034, -.0036), (.044, .0006), (.036, .0034), (0, .0038)]), .0012, .0004).place((0, .0024, 0), (1, 0, 0), (0, 0, 1), (0, 1, 0)), -.016, .044, 12), .1); b.wood(o(tube([(-.044, .0050, 0), (-.022, .0056, 0), (0, .0044, 0)], [.0042, .0056, .0044], 10), -.016, .044, 12), ('#5a3c24', '#3e2a1a'), 3, .3)
    r = rng(8); b.add(add([o(tube([(0, 0, 0), (.0045, .0014, .001), (.009, 0, .002)], .0006, 4), .030 + r.normal() * .014, .046 + r.normal() * .008, r.random() * 360) for _ in range(6)]), 'hide', '#cfc6ac', '#a09372', ink=.5); return b


HEAPS = (0, 3, 7, 13, 21, 31, 42, 55, 70)
def dish(level):
    """a pewter offering-plate with the order's cross struck in its rim, and your ostia on it"""
    b = kit.B(); q = at(*LAY['dish']); y = TOP + .001; b.iron(lathe([(.0001, .0030), (.036, .0030), (.041, .0045), (.0445, .0100), (.0570, .0125), (.0600, .0122), (.0590, .0098), (.0460, .0070), (.0400, .0008), (.0001, 0)], 56, wear=.0004, seed=8).move(q[0], y, q[2]), -.3, ('#64676c', '#46484e'), .05, ham=30, shine=.4)
    b.paint(add([rbox(.0072, .0006, .0016, .0002).rot('y', -np.degrees(t)).move(q[0] + np.cos(t) * .0512, y + .0118, q[2] + np.sin(t) * .0512) for t in (.785, 2.356, 3.927, 5.498)]), '#34353a', ink=0); tk.heap(b, q[0], y + .0035, q[2], HEAPS[level], .034 + .008 * min(1, level / 8), 7, .0118, .010); return b


TILL = (2, 7, 13, 21, 31, 43, 57, 73, 90)
def coffer(level):
    """the order's coffer: iron over oak, three hasps, red cloth inside; what is paid is stood in stacks of six, squared by his thumb"""
    b = kit.B(); q = at(*LAY['till']); w, d, h, t = .186, .112, .044, .0065; x, z, y = q[0], q[2], TOP + .001; W = [box(x - w / 2, x + w / 2, y, y + h, z - d / 2, z - d / 2 + t, .002, (12, 3, 1), .0009, 4), box(x - w / 2, x + w / 2, y, y + h, z + d / 2 - t, z + d / 2, .002, (12, 3, 1), .0009, 5)] + [box(x + s * (w / 2 - t / 2) - t / 2, x + s * (w / 2 - t / 2) + t / 2, y, y + h, z - d / 2 + t, z + d / 2 - t, .002, (1, 3, 6), .0009, 6, long='z') for s in (-1, 1)]
    lid = lambda m: m.rot('x', 24).move(x, y + h, z + d / 2 + .003); prof = np.linspace(0, np.pi, 11); W.append(lid(add([sweep(A([(-w / 2, 0, 0), (w / 2, 0, 0)]) + (0, .002, d / 2), [(np.cos(a) * d / 2, np.sin(a) * .020 + .001) for a in prof], up=(0, 1, 0))])) if False else lid(box(-w / 2, w / 2, 0, .009, 0, d, .0025, (12, 1, 6), .0009, 7)))
    b.wood(add(W), ('#3e2a1e', '#2c1e16'), 3, .2); b.cloth(add([box(x - w / 2 + t, x + w / 2 - t, y + .003, y + .0055, z - d / 2 + t, z + d / 2 - t, .001, (10, 1, 6), .0006, 3), lid(box(-w / 2 + .007, w / 2 - .007, .0085, .0102, .007, d - .007, .001, (10, 1, 6), .0006, 4))]), ('#5e1c1a', '#3e1210'), 900); I = []
    for s in (-1, 0, 1): a = x + s * w * .36; I += [box(a - .0065, a + .0065, y - .0005, y + h + .001, z - d / 2 - .0018, z - d / 2 + .001, .0006), lid(box(s * w * .36 - .0065, s * w * .36 + .0065, -.0018, .0002, 0, d, .0006)), rbox(.017, .017, .0030, .001).move(a, y + h - .018, z - d / 2 - .0026), lid(tube([(s * w * .36 - .0035, -.002, d - .005), (s * w * .36 - .0035, -.003, d + .010), (s * w * .36 + .0035, -.003, d + .010), (s * w * .36 + .0035, -.002, d - .005)], .0014, 5))]
    I += [box(x + s * (w / 2) - .0012, x + s * (w / 2) + .0012, y + .001, y + h + .001, z - d / 2 - .001, z - d / 2 + .012, .0005) for s in (-1, 1)] + [ball(.0018, .0018, .0012, 7).move(x + u, y + v, z - d / 2 - .0014) for u in np.linspace(-w * .45, w * .45, 9) for v in (.006,)]; b.iron(add(I), .08, ('#565962', '#4a3024'), .3); b.paint(add([box(x + s * w * .36 - .0010, x + s * w * .36 + .0010, y + h - .024, y + h - .014, z - d / 2 - .0048, z - d / 2 - .0040) for s in (-1, 0, 1)]), '#050404', ink=0)
    D, C = [], []; R = rng(14); left = TILL[level]; r = .0112; per = 6
    for k in range(15):
        px, pz = x - w / 2 + t + .0175 + (k % 5) * .0345, z + d / 2 - t - .0165 - (k // 5) * .0330
        for j in range(min(per, left)): e, c = tk.wafer(r, .0030); a = R.random() * 360; o = (px + R.normal() * .0007, y + .0056 + .0034 * j, pz + R.normal() * .0007); D.append(e.rot('y', a).move(*o).one()); C.append(c.rot('y', a).move(*o))
        left -= min(per, left)
    b.add(add(D), 'plain', '#c9bd9c', '#a0926e', (0, 0, .35), shine=.22, ink=.75); b.add(add(C), 'plain', '#8a7548', '#6a5836', ink=.35, shine=.1); return b


THINGS = {**{'shut_' + k: (lambda k=k: shut(k)) for k in LEA}, **{'open_' + k: (lambda k=k: open_(k)) for k in LEA}, 'plan': plan, 'note': note, 'slip': slip, 'tools': tools, 'pen': pen, **{'dish_%d' % i: (lambda i=i: dish(i)) for i in range(9)}, **{'till_%d' % i: (lambda i=i: coffer(i)) for i in range(9)}}


def demo(S):
    import shoot
    for i, p in enumerate(((712, 470), (712, 620), (1100, 540))): c = at(*p); shoot.lay(S, 'wax_%d' % i, (c[0], 0, c[2]), LAY['places']['seal']['y'], LAY['places']['seal']['m'])


GL = ('#201e22', '#121114'); HAB = ('#7d7364', '#5c5448'); CLO = ('#1e1c21', '#131217'); PALE = ('#96705c', '#775246'); THREAD = ('#77705f', '#544e42')
def glove(S, wrist, fwd, left, y, curl, spread, up, k=1.0):
    """a stitched black glove as the figure wears it: blunt ends, a seam down every finger, three ribs on the back, a laced cuff that goes up into the sleeve. Thumb and first finger are cut
    short for turning leaves, and his own pale fingertips stand out of them. up: the way his arm goes. -> where the wrist is"""
    F = A((fwd[0], 0, fwd[1])); F /= np.linalg.norm(F); X = np.cross((0, 1, 0), F) * (-1 if left else 1); f, J, Th = fk.hand_f(curl, spread, .25, 1.02); o = A((wrist[0], y, wrist[1])); put = lambda m: m.scale(k).place(o, X, (0, 1, 0), F); g0 = fk._groove
    b, m, n, e, r, q = J[0]; tips = [(n + (e - n) * (.50 if left else .10), e, r), (Th[2] + (Th[3] - Th[2]) * .15, Th[3], .0100)]; cut = lambda p, c, t, rr: s_cap(p, c + (t - c) * .5, t + (t - c) * 1.3, rr * 1.55)
    def fg(p):
        d = f(p) - .0017
        for b_, m_, n_, e_, r_, q_ in J[1:]: d = smin(d, s_ell(p, e_ + (0, .0008, 0), (r_ * 1.02, r_ * .98, r_ * 1.05)), .003)      # blunt, with a little air in the end
        for c, t, rr in tips: d = smax(d, -cut(p, c, t, rr), .0008)
        return d
    fk._groove = lambda d, *a: d
    try: G = sdf(fg, (-.095, -.004, -.050), (.075, .066, .200), .0021)
    finally: fk._groove = g0
    S.add(put(G), 'leather', *GL, shine=.11, gloss=5, ink=.95); S.add(put(sdf(lambda p: smax(f(p), np.minimum(*[s_cap(p, c - (t - c) * .3, t + (t - c), rr * 1.45) for c, t, rr in tips]), .001), (-.095, -.004, .040), (.040, .060, .200), .0018)), 'skin', *PALE, shine=.18, ink=.9)
    N = []
    for (c, t, rr), h in zip(tips, (.62, .80)): v = t - c; v /= np.linalg.norm(v); u = np.cross(np.cross(v, (0, 1, 0)), v); u /= np.linalg.norm(u); N.append(ball(rr * .62, .0014, rr * .78, 12).place(t + u * rr * (.64 if h < .7 else .78) + v * rr * .28, np.cross(u, v), u, v))
    S.add(put(add(N)), 'skin', '#a68570', '#856254', shine=.3, ink=.8)
    def skin_y(x, z):      # the top of the glove over (x, z)
        ys = np.linspace(.062, .002, 61); p = np.stack([np.full(61, x), ys, np.full(61, z)], 1); fk._groove = lambda d, *a: d
        try: d = fg(p)
        finally: fk._groove = g0
        i = np.nonzero(d < 0)[0]; return ys[i[0]] if len(i) else .012
    St = []
    def seam(P_, r_=.0007, dash=True):
        P_ = A([(x, skin_y(x, z) + .0005, z) for x, z in P_]); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P_, axis=0), axis=1))]); at_ = lambda s: A([np.interp(s, d, P_[:, i]) for i in range(3)])
        for s in np.arange(.001, d[-1] - .004, .0068 if dash else .004): St.append(tube([at_(s), at_(min(d[-1], s + .0044))], r_, 4))
    for i, (b_, m_, n_, e_, r_, q_) in enumerate(J): sd = A((q_[2], 0, -q_[0])) * r_ * (.55 if i < 2 else -.55); en = tips[0][0] if i == 0 else e_; seam([((1 - t) * b_ + t * en + sd)[[0, 2]] for t in np.linspace(.05, .97, 14)])
    seam([((1 - t) * Th[1] + t * tips[1][0] + A((-.004, 0, .003)))[[0, 2]] for t in np.linspace(0, .95, 10)]); S.add(put(add(St)), 'straw', *THREAD, ink=.25)
    Rb = [tube(smooth_path([(x0, skin_y(x0, .030) + .0004, .030), ((x0 + x1) / 2, skin_y((x0 + x1) / 2, .056) + .0006, .056), (x1, skin_y(x1, .080) + .0004, .080)], 5), .0015, 6) for x0, x1 in ((-.012, -.018), (.002, .002), (.015, .020))]; S.add(put(add(Rb)), 'leather', *GL, shine=.35, ink=.9)
    # the cuff, one piece with the glove: wider as it goes up the arm, laced on its upper side, its end inside the sleeve
    up = A(up) / np.linalg.norm(up); w0 = o + (X * .001 + F * .012) * k + A((0, .0205, 0)) * k; w1 = o - F * .030 * k + A((0, .0245, 0)) * k; w2 = w1 + up * .115; Pt = smooth_path([w0, w1, w1 + up * .05, w2], 8); nn = len(Pt); D = np.gradient(Pt, axis=0); D /= np.linalg.norm(D, axis=1)[:, None]; U = np.cross(np.cross(D, (0, 1, 0)), D); U /= np.linalg.norm(U, axis=1)[:, None]; Sd = np.cross(D, U); t = np.linspace(0, 1, nn); ra, rb = np.interp(t, [0, .25, 1], [.0345, .0340, .0480]) * k, np.interp(t, [0, .25, 1], [.0235, .0265, .0440]) * k
    surf = lambda j, a, off=0.0: Pt[j] + Sd[j] * np.sin(a) * (ra[j] + off) + U[j] * np.cos(a) * (rb[j] + off)
    def cf(u, v): j = (v * (nn - 1)).round().astype(int); a = u * 2 * np.pi; w = 1 + .025 * np.sin(v * 21 + 2 * np.sin(a)); p = Pt[j] + Sd[j] * (np.sin(a) * ra[j] * w)[..., None] + U[j] * (np.cos(a) * rb[j] * w)[..., None]; return p[..., 0], p[..., 1], p[..., 2]
    S.add(thick(grid(cf, 44, nn, wrapu=True), .0018), 'leather', *GL, shine=.10, gloss=5, ink=.9); js = np.linspace(nn * .28, nn - 2, 6).astype(int); La = []
    for j0, j1 in zip(js[:-1], js[1:]): La += [tube([surf(j0, -.17, .0022), (surf(j0, 0, .0040) + surf(j1, 0, .0040)) / 2, surf(j1, .17, .0022)], .0011, 5), tube([surf(j0, .17, .0022), (surf(j0, 0, .0046) + surf(j1, 0, .0046)) / 2, surf(j1, -.17, .0022)], .0011, 5)]
    S.add(add(La), 'straw', *THREAD, ink=.5); return w1


def aldric(S, down):
    """his two gloved hands, one flat by the candle, one near the coffer; wide undyed sleeves fallen open over the glove's cuffs, the black cloak on his arms; scapular, the two red cords of his book, the ring of keys"""
    lift = A((0, .34, .20)) * (1 - down) ** 1.5; cx = KEEPER['p'][0]; n0 = len(S.obj)
    for i, (fwd, left, cu, sp) in enumerate((((-.10, -1), False, .42, .80), ((.14, -1), True, .30, .75))):
        s = 1 if left else -1; q = at(*LAY['hands'][i]); d = A((s * .20, .20, .26)); w = glove(S, (q[0], q[2] + lift[2]), fwd, left, TOP + .003 + lift[1], cu, sp, d); e = w + d * 1.02
        fk.sleeve(S, w + d * .15, e, (cx + s * .23, 1.42, Z1 + .44), HAB, 6 + s, r=(.076, .080, .094)); fk.sleeve(S, w + d * .13, w + d * .5, w + d * .8, ('#38322c', '#28231f'), 9 + s, r=(.066, .062, .058))
        fk.sleeve(S, w + d * .74, e + (s * .02, .06, .05), (cx + s * .26, 1.46, Z1 + .46), CLO, 12 + s, r=(.100, .108, .118))
    S.moves = (n0, len(S.obj)); zc = Z1 + .34; W = lambda y: np.interp(y, [.2, .9, 1.42], [.37, .29, .25]); zf = lambda x, y: zc - np.sqrt(max(0, 1 - ((x - cx) / W(y)) ** 2)) * W(y) * .74
    def body(u, v): a = (u - .5) * 3.3; y = 1.42 - 1.25 * v; r = W(y) * (1 + .045 * np.sin(u * 38 + 1.6 * np.sin(v * 3)) * np.clip(v * 1.9 - .4, 0, 1)); return cx + np.sin(a) * r, y, zc - np.cos(a) * r * .74
    S.add(thick(grid(body, 140, 60), .005), 'cloth', *HAB, (0, 260, 0, .2), shine=.03)
    def scap(u, v): x = cx + (u - .5) * .165 + .004 * np.sin(v * 7); y = 1.42 - 1.05 * v; z = np.array([[zf(a_, b_) for a_, b_ in zip(p_, q_)] for p_, q_ in zip(np.atleast_2d(x), np.atleast_2d(y))]); return x, y, z - .018 - .005 * np.sin(u * 9 + v * 2) * v
    S.add(thick(grid(scap, 40, 50), .005), 'cloth', '#201e22', '#141317', (0, 320, 0, .15), shine=.02); f = lambda x, y, o: (x, y, zf(x, y) - o)
    for dx, y1 in ((-.018, .60), (.034, .70)): S.add(rope(smooth_path([f(cx + dx * .5, 1.12, .034), f(cx + dx, .92, .036), f(cx + dx * 1.2, y1 + .06, .036)], 6), .0062, 2), 'cloth', '#7e1e1a', '#4e1210', (0, 500, 0, .1)); S.add(lathe([(.0001, .026), (.008, .024), (.011, .012), (.015, -.040), (.0001, -.040)], 12, wear=.002).move(*f(cx + dx * 1.2, y1 + .03, .036)), 'straw', '#7e1e1a', '#4e1210')
    def cl(u, v, s): a = s * (.92 + .95 * u); r = np.interp(v, [0, 1], [.29, .42]) * (1 + .05 * np.sin(u * 17 + s)); return cx + np.sin(a) * r, 1.44 - 1.2 * v, zc + .02 - np.cos(a) * r * .80
    for s in (-1, 1): S.add(thick(grid(lambda u, v, s=s: cl(u, v, s), 40, 40), .006), 'cloth', *CLO, (0, 240, 0, .15), shine=.03)
    a = np.linspace(0, 6.283, 29)[:-1]; kx, ky = cx - .175, .88; kz = zf(kx, ky) - .034; pr.iron(S, tube(np.stack([kx + np.cos(a) * .036, ky + np.sin(a) * .036, kz + 0 * a], 1), .0038, 6, closed=True), 0, ('#7c808a', '#4a4c54'), .3)
    pr.iron(S, add([add([tube([(0, 0, 0), (0, -.088 * k, 0)], .0040, 6), rbox(.021, .018, .005, .001).move(.011, -.078 * k, 0), tube([(np.cos(t) * .011, .009 + np.sin(t) * .011, 0) for t in a], .0031, 5, closed=True)]).rot('z', g).move(kx + g * .0011, ky - .036, kz - .004) for g, k in ((-30, .9), (-12, 1.2), (4, 1.0), (18, 1.25), (33, .85))]), .10, ('#5a5d66', '#4e3426'), .3)
    for s, yw in ((-1, -12), (1, 13)): fk.shoe(S, (cx + s * .10, Z1 + .20), yw, s > 0, 'turnshoe', ('#3a271b', '#24170f'), seed=5 + s)


def lectern(S):
    """the charter's desk, where the figure has it: from above now"""
    z = Z1 + .23; W_ = ('#4e3524', '#3a281b'); a = np.radians(24); pr.wood(S, add([box(LX - .045, LX + .045, .06, 1.02, z - .045, z + .045, .010, (2, 20, 2), .003, 3, long='y'), box(LX - .17, LX + .17, 0, .06, z - .06, z + .06, .012, (6, 1, 2), .003, 4), box(LX - .06, LX + .06, 0, .06, z - .16, z + .16, .012, (2, 1, 6), .003, 5, long='z')]), W_, .3, 1.2)
    f = lambda m: m.place((LX, 1.10, z), (np.cos(a), np.sin(a), 0), (-np.sin(a), np.cos(a), 0), (0, 0, 1)); pr.wood(S, f(add([box(-.24, .24, -.016, .012, -.17, .17, .006, (14, 1, 8), .002, 6), box(-.25, -.225, .012, .034, -.17, .17, .005, (1, 1, 8), .002, 7, long='z')])), W_, .3, 1.2)
    S.add(f(box(-.215, .20, .013, .016, -.135, .135, .001, (12, 1, 6), .0006, 8)), 'paper', '#a89a76', '#7a1e18', (.013, .11, .17, 1), shine=.05)
    for k, (c, dz) in enumerate((('#7c1814', -.05), ('#5a4a22', .0), ('#3a4428', .05))): S.add(tube([(LX - .235, 1.00, z + dz), (LX - .262, .95, z + dz), (LX - .262, .90 - .02 * k, z + dz)], .0028, 5), 'hide', '#a89a76', '#7e6d4a'); S.add(ball(.020, .020, .008, 14).move(LX - .262, .885 - .02 * k, z + dz), 'wax', c, p=(.02, 0), shine=.5)


if __name__ == '__main__': ts.main(sys.modules[__name__], sys.argv[1:])
