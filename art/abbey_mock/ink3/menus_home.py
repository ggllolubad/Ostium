"""Mockups of the last three pages that were parchment (Cole, 2026-12-30: "start homecoming, defeat, and new card screens"): coming home, not coming home, and the cards a descent has unsealed. The same church table the company left from (menus_mock.py), its writs unrolled as at the waystone (menus_things.curl).
    python3 menus_home.py home|home_over|fallen|cards out.jpg [scale spp]      with their words laid on, for looking at; the game lays its own"""
import json, os, sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
import menus_mock as M, menus_things as MT
from menus_mock import *
import rulers
RY = float(os.environ.get('RY', -16))      # the pages are turned to whoever stands at the table (Cole, 2026-12-30)
FONT = os.path.join(ROOT, 'assets/fonts/'); GRID = {}


def scroll(S, name, x, z, w, d, ry=0., seed=1, seal=1, y=None, sx=.33, face=44., lip=50., far=.17, quad=None):
    """a writ on the table, let go of and half rolled up again, the order's seal at its foot"""
    M.S_[0] = S; b = kit.B(); y = H if y is None else y; r = rng(seed); d2 = d + far; O = [(-w / 2, -d2 / 2), (w / 2, -d2 / 2), (w / 2, d2 / 2), (-w / 2, d2 / 2)]; P = tk.ragged(O, .010, .0018, 60 + seed); rise = lambda u, v: .0016 * (1 + geo.fbm(np.stack([u * 9, v * 9, 0 * u + seed], -1), 6, 3)) + .0026 * np.exp(-((v - .02 - .006 * np.sin(u * 9)) / .007) ** 2)
    b.add(tk.sheet(P, 0, .0014, rise, .0065, 5 + seed, .001), 'sheet', '#dccca2', '#a48f63', (0, 0, 0, .55), shine=.04); sx = w * sx
    MT.stamped(b, w * .380, -d2 / 2 + .078, .042, 0)
    bend, to = MT.curl(d2, face=face, near=.07, lip=lip, far=far); MT.turn(b, bend); f = lambda m: m.rot('y', ry).move(x, y + .003, z); q = (-w * .455, w * .455, d2 / 2 - far - .024, -d2 / 2 + .045); f = f if quad is None else MT.aside(f, MT.square(MT.lines(to, f, *q), S.cam, quad)); GRID[name] = MT.lines(to, f, *q) if quad is None else MT.even(to, f, *q, S.cam); MT.turn(b, f); put(S, b, name)


CARDS = True
def tied(S, x, z, ry, w, y):
    """the cards the descent has unsealed, as they come out of the Ledger: a pack of them with their leather backs up, pushed a little apart so that every one is seen, a red cord round them and the order's wax on the knot. (In blue paper with a ribbon they were a birthday present: round 4)"""
    import talent_things as TT; b = kit.B(); r = rng(12); n = 7; th = .0052
    for i in range(n):
        q = kit.B(); TT.card_(q, lambda m: m, ('#4e2f20', '#2a170f'), th=th); k = w / .118; a, dx, dz = (float(r.normal() * 2.2), float(r.normal() * .0022), float(r.normal() * .0022)) if i < n - 2 else ((-9., -.012, -.004) if i == n - 2 else (2., .003, .002)); MT.turn(q, lambda m: m.scale(k, 1.0, k).rot('y', a).move(dx, i * (th + .0006), dz)); b.parts += q.parts
    t = n * (th + .0006); d = w * 1.40
    b.cord(add([tube([(-w / 2 - .012, .001, 0), (-w / 2 - .006, t + .003, .002), (0, t + .005, 0), (w / 2 + .004, t + .003, -.002), (w / 2 + .006, .001, 0)], .0042, 7, smooth=4), tube([(.002, .001, -d / 2 - .006), (.001, t + .003, -d / 2 - .001), (0, t + .005, 0), (-.001, t + .003, d / 2 + .001), (-.002, .001, d / 2 + .004)], .0042, 7, smooth=4)]), ('#cc4638', '#7a2018'))
    MT.stamped(b, 0, 0, .0215, 1, up=t + .004); MT.turn(b, lambda m: m.rot('y', ry).move(x, y, z)); put(S, b, 'packet')


def packet(S, x, z, ry=6, n=9, w=.125, y=None):
    """the cards the descent has unsealed, in a wrapper of blue paper under the order's wax"""
    if CARDS: return tied(S, x, z, ry, w, H if y is None else y)
    b = kit.B(); y = H if y is None else y; h = .0042 * n + .012; d = w * 1.46; b.add(roughen(box(-w / 2, w / 2, 0, h, -d / 2, d / 2, .005, (8, 2, 10), .0008, 3), .0010, 26, 4), 'hide', '#2c3f68', '#17233c', shine=.12); b.cloth(add([box(-.010, .010, -.001, h + .0022, -d / 2 - .002, d / 2 + .002, .001), box(-w / 2 - .002, w / 2 + .002, -.001, h + .0016, -.010, .010, .001)]), ('#b8a272', '#6e5c36'), 900, .05)
    k = kit.B(); MT.wax(k, 0, 0, .030, 0); [q[0].rot('x', 90) for q in k.parts]; up = np.concatenate([q[0].V for q in k.parts]); s_ = 1 if abs(up[:, 1].max()) > abs(up[:, 1].min()) else -1; [(q[0].rot('x', 180) if s_ < 0 else 0, q[0].move(0, h + .002, 0)) for q in k.parts]; b.parts += k.parts; MT.turn(b, lambda m: m.rot('y', ry).move(x, y, z)); put(S, b, 'packet')


def back_card(S, x, z, w, ry=0., seal=0, y=None, name=None):
    """a card face down, its own wax still on it"""
    import talent_things as TT; b = kit.B(); y = H if y is None else y; k = w / .118; TT.card_(b, lambda m: m, th=.0075)
    if seal is not None: q_ = kit.B(); MT.wax(q_, 0, 0, .026, seal); [q[0].rot('x', 90) for q in q_.parts]; up = np.concatenate([q[0].V for q in q_.parts]); s_ = 1 if abs(up[:, 1].max()) > abs(up[:, 1].min()) else -1; [(q[0].rot('x', 180) if s_ < 0 else 0, q[0].rot('y', x * 90 % 40 - 20).move(0, .0100, 0)) for q in q_.parts]; b.parts += q_.parts
    MT.turn(b, lambda m: m.scale(k, 1.6, k).rot('y', ry).move(x, y + .002, z)); put(S, b, name)


def smoke(S, x, y, z, h=.34, seed=1):
    """a thread of smoke off a wick just gone out"""
    def f(S, out):
        x0, y0, sc, W, H_ = S.view; r = rng(seed); t = np.linspace(0, 1, 60); P = np.stack([x + .030 * np.sin(t * 7 + seed) * t, y + t * h, z + 0 * t], 1); q = S.stage(P); m = np.zeros((H_, W), np.float32)
        for i in range(59): cv2.line(m, tuple(int(round(v)) for v in (q[i] - (x0, y0)) * sc), tuple(int(round(v)) for v in (q[i + 1] - (x0, y0)) * sc), float(.55 * (1 - t[i]) ** .8), max(1, int((1.6 + 7 * t[i]) * sc)), cv2.LINE_AA)
        m = cv2.GaussianBlur(m, (0, 0), 2.2 * sc)[..., None]; out *= 1 - m * .5; out += m * A((.17, .18, .22), np.float32)
    S.sprites.append(f)
def wick(S, x, z, h, lit=False, k=.34, smokes=True):
    b = kit.B(); ts.candle(b, (x, z), H, h, .021)
    if not lit: b.parts = [p for p in b.parts if p[1] != 'emit']
    put(S, b); (S.lamp((x, H + h + .09, z - .02), '#ffb45c', k, .02, 5, 1.2), S.glows.append(((x, H + h + .05, z), .22, '#ffae58', .45))) if lit else (smokes and smoke(S, x, H + h + .012, z, .30, int(x * 100) % 17))


def home(S, over_=False):
    """they are back: the table they left from. What they took from the ruler lies in the middle on the cushion, the Ostia before it; one writ says what came home, the other what it opens; the unsealed cards wait in their wrapper, the next door's key beside them"""
    cx = CX; board(S, cx, *((1.62, 11.62, 0.) if over_ else ()))
    if not over_: folk(S, cx, [PARTY[0], PARTY[2], PARTY[3]]); where(S, cx); stub(S, cx, -1.42, 11.20, .11, .26); stub(S, cx, 1.40, 11.18, .16, .26)
    z = 10.98 if not over_ else 11.06; y = pillow(S, cx, z, .40, ('#5a1d22', '#2c0c10')); thing(S, 'rx_drowned_king', cx, y - .018, z, .36, 'trophy')
    scroll(S, 'home', cx - .80, 10.76, .70, .54, RY, 3, 1); scroll(S, 'opens', cx + .80, 10.76, .70, .54, -RY, 4, 1)
    wafers(S, 118, cx - .08, 10.60); slip(S, 'won', cx + .13, 10.565, .20, .085, -3, 52); packet(S, cx + .30, 10.80, 9, w=.14); keys(S, cx - .27, 10.76, ['mire'], None, .72); ribbon(S, cx, 10.40, .62, .115)


def fallen(S):
    """the same table, and nobody before it: the door is shut, their candles have gone out one after another, their cards are tied in black. One light is left, by the writ"""
    cx = CX; board(S, cx); where(S, cx); blk = ('#3a3b48', '#1c1c24')
    for l in S.lamps:
        if l['p'][2] > RZ - 1.2: l['k'] *= .35
    for i, p in enumerate(PARTY): x = cx + (i - 1.5) * .40; deck(S, x, H, 11.13, blk, (-5, 4, -3, 5)[i], name='deck_%d' % i, seed=i + 2, w=.135); wick(S, x + .125, 11.20, (.12, .16, .10, .14)[i]); slip(S, 'slip_%d' % i, x, 11.000, .27, .115, (3, -2, 2, -3)[i], i + 1)
    scroll(S, 'home', cx - .50, 10.655, .80, .30, 2, 3, 2, far=.14, sx=.43); scroll(S, 'opens', cx + .50, 10.655, .74, .30, -2, 4, 1, far=.14, sx=.43); wick(S, cx, 10.66, .085, True, .75); wafers(S, 31, cx + 1.08, 10.74); slip(S, 'won', cx + 1.10, 10.57, .23, .085, -3, 52); packet(S, cx - 1.10, 10.70, -8, 5, w=.14); ribbon(S, cx, 10.310, .60, .095)


FLAT = M.slip
def cards(S, n=8, open_=(0, 1, 2, 3)):
    """the wrapper is off: every unsealed card lies face down under its own wax. Press one and the wax gives and it turns over; what they did to earn it is on the slip below"""
    cx = CX; board(S, cx, 1.62, 11.62, 0.); P = lambda x, y: S.cam.at(x, y, H); a, b_ = P(176, 838), P(1424, 128); cloth(S, a[0], b_[0], a[2], b_[2], H, ('#4a2320', '#2c1412'), 9, .010); SPOTS['cards'] = []
    for i in range(n):
        x, y = 362 + (i % 4) * 292, 312 + (i // 4) * 340; p = P(x, y); w = abs(P(x + 106, y)[0] - P(x - 106, y)[0]); SPOTS['cards'].append([x, y])
        if i not in open_: back_card(S, p[0], p[2], w, (2, -3, 1, -2, 4, -3, 2, -5)[i], (0, 0, 0, 0, 0, 1, 0, 2)[i], y=H + .006)
    p = P(-60, 330); S.lamp((p[0], H + .30, p[2]), '#ffb45c', 1.05, .03, 5, .9); M.S_[0] = S
    for nm, x, y, w_, h_ in (('head', 800, 82, 620, 96), ('why', 800, 905, 560, 122), ('all', 262, 916, 270, 56)): a, b_ = P(x - w_ / 2, y + h_ / 2), P(x + w_ / 2, y - h_ / 2); FLAT(S, nm, (a[0] + b_[0]) / 2, (a[2] + b_[2]) / 2, b_[0] - a[0], b_[2] - a[2], (.6, -1, 2)[('head', 'why', 'all').index(nm)], 70 + len(nm))
    a, b_ = P(1130, 945), P(1500, 875); ribbon(S, (a[0] + b_[0]) / 2, (a[2] + b_[2]) / 2, b_[0] - a[0], b_[2] - a[2])
    r_ = rng(5)
    for i in open_:                                                                       # the wax of those already turned, broken beside them
        x, y = SPOTS['cards'][i]; p = P(x + 92, y + 158); b = kit.B()
        for k in range(7): t = r_.uniform(0, 6.28); b.wax(plate(A([(0, 0), (.026, .004), (.021, .022), (.006, .026), (-.004, .012)]) * r_.uniform(.45, 1.0), .004, .001).rot('x', 90).rot('y', np.degrees(t)).move(p[0] + np.cos(t) * .030, H + .011, p[2] + np.sin(t) * .010), '#b83a2c', 9, 0, shine=.2)
        put(S, b)


# ---------------------------------------------------------------- the words, for looking at
F = dict(sc='IMFeENsc28P.ttf', it='IMFeENit28P.ttf', rm='IMFeENrm28P.ttf'); INKC, RED, PALE = (46, 28, 20), (132, 25, 15), (240, 223, 180)
def font(k, s): p = FONT + F.get(k, k); return ImageFont.truetype(p, s)
def sheet_(w, h, lines, k=3, al='c', gap=1.12):
    """lines: (words, size, font, colour); wrapped, and set smaller until they fit"""
    im = Image.new('RGBA', (int(w * k), int(h * k)), (0, 0, 0, 0)); d = ImageDraw.Draw(im); s = 1.
    while True:
        out, y = [], 0
        for t, fs, fo, c in lines:
            f = font(fo, max(6, int(fs * s * k))); cur = ''
            for wd in t.split(' '):
                if d.textlength((cur + ' ' + wd).strip(), font=f) > im.width * .96: out.append((cur, f, c, y, fs)); y += fs * s * k * gap * .92; cur = '   ' + wd if al == 'l' else wd
                else: cur = (cur + ' ' + wd).strip() if not cur.startswith('   ') else cur + ' ' + wd
            out.append((cur, f, c, y, fs)); y += fs * s * k * gap * 1.06
        if y <= im.height or s < .4: break
        s *= .95
    o = (im.height - y) / 2 if al == 'c' else 0
    for t, f, c, yy, fs in out: d.text(((im.width - d.textlength(t, font=f)) / 2 if al == 'c' else im.width * .02, yy + o), t, font=f, fill=c + (255,))
    return np.asarray(im, np.float32) / 255
def lay(S, im, pts, nx, ny, lines, k=3, al='c', tall=1.12, pale=False):
    """words on a face given as (nx+1) x (ny+1) points of the stage, the far row first"""
    P = np.asarray(pts, np.float32).reshape(ny + 1, nx + 1, 2); w = (np.linalg.norm(P[0, -1] - P[0, 0]) + np.linalg.norm(P[-1, -1] - P[-1, 0])) / 2; h = np.linalg.norm(np.diff(P[:, nx // 2], axis=0), axis=1).sum() * tall; t = sheet_(w, h, lines, k, al); x0, y0, sc, W, H_ = S.view; t[..., :3] *= t[..., 3:]
    big = np.zeros((H_, W, 4), np.float32); hh, ww = t.shape[:2]
    for j in range(ny):
        for i in range(nx):
            src = np.float32([[ww * i / nx, hh * j / ny], [ww * (i + 1) / nx, hh * j / ny], [ww * (i + 1) / nx, hh * (j + 1) / ny], [ww * i / nx, hh * (j + 1) / ny]]); dst = (np.float32([P[j, i], P[j, i + 1], P[j + 1, i + 1], P[j + 1, i]]) - (x0, y0)) * sc; dst = dst.astype(np.float32); m = cv2.getPerspectiveTransform(src, dst); a, b = np.floor(dst.min(0)).astype(int) - 1, np.ceil(dst.max(0)).astype(int) + 2
            a = np.maximum(a, 0); b = np.minimum(b, (W, H_)); 
            if (b <= a).any(): continue
            T = np.float32([[1, 0, -a[0]], [0, 1, -a[1]], [0, 0, 1]]) @ m; q = cv2.warpPerspective(cv2.GaussianBlur(t, (0, 0), k * .32 / sc) if sc < 2 else t, T, tuple(int(v) for v in (b - a)), flags=cv2.INTER_LINEAR); mk = np.zeros((b[1] - a[1], b[0] - a[0]), np.uint8); cv2.fillConvexPoly(mk, np.round((dst - a) * 16).astype(np.int32), 1, cv2.LINE_8, 4); s_ = big[a[1]:b[1], a[0]:b[0]]; s_[mk > 0] = q[mk > 0]
    al_ = big[..., 3:]; L = 1. if pale else np.clip(im.mean(-1, keepdims=True) * 1.5 + .25, 0, 1); return im * (1 - al_ * .93) + (big[..., :3] ** 1.0) * L * .93 if True else im
def on_face(S, im, name, lines, **k): V = A(M.FACE[name], float); g = [[(V[0] * (1 - u) + V[1] * u) * (1 - v) + (V[3] * (1 - u) + V[2] * u) * v for u in np.linspace(0, 1, 5)] for v in np.linspace(0, 1, 3)]; return lay(S, im, S.stage(A(g).reshape(-1, 3)), 4, 2, lines, **k)
def on_scroll(S, im, name, lines, **k): return lay(S, im, S.stage(A(GRID[name], float)), 8, len(GRID[name]) // 9 - 1, lines, al='l', **k)


def words(S, im, n):
    if n in ('home', 'home_over'):
        im = on_scroll(S, im, 'home', [('Come home', 38, 'sc', RED), ('Wulfstan is paid his debt: 8 ostia.', 23, 'rm', INKC), ('Thibault comes home Shattered.', 23, 'it', RED), ('A veiled relic from the king\u2019s hoard. Sister Ide will name it.', 23, 'rm', INKC), ('240 gold, melted into 24 ostia.', 23, 'rm', INKC)])
        im = on_scroll(S, im, 'opens', [('What it opens', 38, 'sc', RED), ('A door unseals: the Rotmire.', 26, 'rm', INKC), ('The tide still runs inland, to a poison fen.', 22, 'it', INKC), ('A new calling at the gate: the Billman.', 26, 'rm', INKC), ('Eleven new cards for Lucan\u2019s Ledger.', 26, 'rm', INKC)])
        im = on_face(S, im, 'won', [('+ 118 ostia', 25, 'sc', RED), ('461 in all', 21, 'it', INKC)]); im = on_face(S, im, 'begin', [('Return to the abbey', 34, 'sc', PALE)], pale=True)
        if n == 'home': im = on_face(S, im, 'sign', [('The Door Closes Behind You', 22, 'sc', PALE), ('the Drowned Kingdom, cleared', 19, 'it', (211, 189, 140))], pale=True, tall=1.)
    if n == 'fallen':
        for i, (a, b) in enumerate((('Aldous', 'Shattered'), ('Thibault', 'Shattered'), ('Wulfstan', 'Shattered'), ('Odile', 'fallen'))): im = on_face(S, im, 'slip_%d' % i, [(a, 26, 'sc', INKC), (b, 19, 'it', RED)])
        im = on_scroll(S, im, 'home', [('What comes home', 34, 'sc', RED), ('240 gold, melted into 24 ostia.', 23, 'rm', INKC), ('Too few of the company can go down. The Prior lends three wardens.', 23, 'rm', INKC)])
        im = on_scroll(S, im, 'opens', [('What it opens', 34, 'sc', RED), ('Five new cards for Lucan\u2019s Ledger.', 24, 'rm', INKC), ('Mend the Haft, Bout, Conflux and two more.', 22, 'it', INKC)])
        im = on_face(S, im, 'won', [('+ 31 ostia', 25, 'sc', RED), ('374 in all', 21, 'it', INKC)]); im = on_face(S, im, 'begin', [('Return to the abbey', 34, 'sc', PALE)], pale=True); im = on_face(S, im, 'sign', [('The Deep Keeps Them', 30, 'sc', PALE), ('the Drowned Kingdom, layer 9 of 13', 18, 'it', (211, 189, 140))], pale=True, tall=1.)
    if n == 'cards':
        ds = '/home/claude/mk/home/'
        for i, k in enumerate(('bm_mend_the_haft', 'al_athanor', 'bw_shatterguard', 'or_red_harvest')):
            x, y = SPOTS['cards'][i]; c = Image.open(ds + k + '.png').convert('RGBA'); w = 212; h = w * c.height / c.width; k_ = 1.10 if i == 1 else 1.; w, h = w * k_, h * k_; y0, sc = (y - 10 * (i == 1)), S.view[2]; c = c.resize((int(w * sc), int(h * sc)), Image.LANCZOS).rotate((-2, 1.5, -1, 2)[i], expand=True, resample=Image.BICUBIC); a = np.asarray(c, np.float32) / 255; X, Y = int(x * sc - a.shape[1] / 2), int(y0 * sc - a.shape[0] / 2)
            sh = np.zeros(im.shape[:2], np.float32); o = int((14 if i == 1 else 5) * sc); sh[Y + o:Y + o + a.shape[0], X + o // 2:X + o // 2 + a.shape[1]] = a[..., 3]; im = im * (1 - .55 * cv2.GaussianBlur(sh, (0, 0), (11 if i == 1 else 4) * sc))[..., None]; q = im[Y:Y + a.shape[0], X:X + a.shape[1]]; q[:] = q * (1 - a[..., 3:]) + a[..., :3] * a[..., 3:] * A((1., .95, .86), np.float32) * (1.0 if i == 1 else .86)
        im = on_face(S, im, 'why', [('Athanor', 32, 'sc', RED), ('Earned: won a descent with 3 vows sworn.', 25, 'rm', INKC), ('It can now be found by the Alchemist.', 22, 'it', INKC)]); im = on_face(S, im, 'head', [('Unsealed in the Ledger', 34, 'sc', RED), ('eight new cards can now be found', 23, 'it', INKC)]); im = on_face(S, im, 'all', [('Break every seal', 25, 'sc', INKC)]); im = on_face(S, im, 'begin', [('Return to the abbey', 34, 'sc', PALE)], pale=True)
    return im


def main(a):
    n, out, sc, spp = a[0], a[1], float(a[2]) if len(a) > 2 else 1., float(a[3]) if len(a) > 3 else .5; M.slip = globals()['slip'] = lambda S, name, x, z, w, d, ry=0., seed=1, **k: M.placecard(S, name, x, z, w, d, ry, seed)
    cam = FRONT if n in ('home', 'fallen') else over(560, 985, 70) if n == 'home_over' else over(600, 1075, 6); S = M.church(cam); M.lights(S, 'drowned'); S.moonl = None; {'home': home, 'home_over': lambda S: home(S, True), 'fallen': fallen, 'cards': cards}[n](S); im = S.shot(sc, (0, 0, 1600, 1000), spp=spp).astype(np.float32)
    if n == 'home': im = M.beyond(S, im, 'drowned')
    Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)).save(out.replace('.jpg', '_bare.png')); im = words(S, np.clip(im, 0, 1), n); Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)).save(out, quality=94); json.dump(SPOTS, open(out.replace('.jpg', '.json'), 'w'), default=float)
if __name__ == '__main__': main(sys.argv[1:])
