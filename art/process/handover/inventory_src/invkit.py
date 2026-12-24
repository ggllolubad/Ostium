"""What the inventory mockups share (2026-12-24): the abbey renderer's scene seen as the shop tables are seen, things of items3d laid or hung in it, the satchel, words, ampoules, figures.
Nothing here is used by the game. The scenes: a_blanket.py, b_circle.py, c_tent.py; each: python3 <scene>.py <out.jpg> <state> [scale]"""
import json, os, sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '../../../..'))
sys.path[:0] = [os.path.join(ROOT, 'art/abbey_mock/ink3'), os.path.join(ROOT, 'tools/art/items3d')]
from geo import *
import geo, render, props as pr, table_cam as tc, table_kit as tk, table_folk as fk, kit, shoot, spoils
from shoot import lay
A = np.array


class Set(tc.TableScene):
    def build(s): render.Scene.build(s)
    def shot(s, *a, **k): shoot._now[0] = s; return super().shot(*a, **k)


def scene(cam, light, seed=5):
    S = Set(tc.Cam(**cam), seed); L = light
    for p, c, k, r, f in L['lamps']: S.lamp(p, c, k, r, 8, f)
    S.amb, S.expo, S.vig, S.focus, S.soot = tuple(L['amb']), L['expo'], L['vig'], tuple(L.get('focus', (0, 0))), (9, 10, 0); return S


def put_in(S, b):
    for m, kind, c1, c2, p, k in b.parts: S.add(m, kind, c1, c2, p, **k)
    for p, c, k in b.lights: S.lamp(p, c, k, .012, 4)


def thing(S, id, sx, sy, wide, y, turn=None, tilt=0.0, lift=0.0):
    """a thing of items3d at the stage place (sx, sy) of height y"""
    c = S.cam.at(sx, sy, y); return lay(S, id, (c[0], 0, c[2]), y, wide, turn=turn, tilt=tilt, lift=lift)


def hang(S, id, at, long, turn=0.0, yaw=0.0, away=0.0):
    """the same thing hanging upright before us: at = the place of its topmost point; long = its height in metres. Its upper side looks to us"""
    M, b = shoot.parts(id); V = np.concatenate([p[0].V for i, p in enumerate(b.parts) if i not in b.nofit])
    t = np.radians(turn); q = np.radians(yaw)
    R1 = A([[np.cos(t), 0, np.sin(t)], [0, 1, 0], [-np.sin(t), 0, np.cos(t)]]); R2 = A([[1, 0, 0], [0, 0, 1], [0, -1, 0]]); R3 = A([[np.cos(q), 0, np.sin(q)], [0, 1, 0], [-np.sin(q), 0, np.cos(q)]])
    R = R3 @ R2 @ R1; W = V @ R.T; lo, hi = W.min(0), W.max(0); s = long / (hi[1] - lo[1]); top = W[W[:, 1] > hi[1] - .03 * (hi[1] - lo[1])].mean(0); o = A([top[0], hi[1], hi[2]])
    for i, (m, kind, c1, c2, p, k) in enumerate(b.parts):
        q_ = m.copy(); q_.V = (m.V @ R.T - o) * s + A(at) + (0, 0, away); q_.T = m.T * shoot.TS.get(kind, .62); k = dict(k); sh = k.pop('shadow', True); k['ink'] = k.get('ink', 1.0) * .85; S.add(q_, kind, c1, c2, p, shadow=sh, **k)
    return (W - o) * s + A(at)


SKIN_ = None
def satchel(S, at, y, ry=0.0, k=1.0, tint=1.0):
    """the company's satchel, open, standing at (x, z)"""
    D = np.load(os.path.join(HERE, 'satchel.npz')); a = np.radians(ry); R = A([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
    b = kit.B(); m = tube(smooth_path([(-.09, .115, .01), (-.02, .128, -.005), (.05, .118, .012)], 8), .030, 14); roughen(m, .006, 24, 3); b.cloth(m, ('#7a6c52', '#54472f')); b.cord(rope([(.075 + .030 * np.cos(a_), .118 + .004 * a_, -.012 + .026 * np.sin(a_)) for a_ in np.linspace(0, 14, 50)], .0060, 2)); b.wood(rbox(.075, .05, .05, .004).rot('y', 24).rot('z', 12).move(-.045, .105, -.035), ('#7a5230', '#4e3420'))      # what is still in it: a rolled shirt, a coil of cord, a box
    for m, *_ in b.parts: m.V = (m.V * k / .74) @ R.T + (at[0], y, at[1])
    put_in(S, b)
    for i, n in enumerate(D['names']):
        mat, tone = str(n).split('|'); V = D['V%d' % i].astype(float) * k; m = Mesh(V @ R.T + (at[0], y, at[1]), D['F%d' % i], crease=.5); m.T = V[:, [0, 1, 2]] * .8; c = kit.tone(tone, 1.2 * tint, 1.1) if hasattr(kit, 'tone') else tone
        kind = {'leather': 'leather', 'rope': 'straw', 'iron': 'iron'}[mat]; S.add(m.one(), kind, c, kit.tone(c, .62), (0, 26, .4) if mat == 'iron' else (0, 0, 0), shine=.22, ink=.45 if mat == 'rope' else .9)


def deck(S, x, y, TOP, n=14, yaw=-6, size=1.0):
    """a hero's cards, face down, on their stage place; returns the four corners of the top card for its picture (warp_on)"""
    c = S.cam.at(x, y, TOP); r = rng(8); L = []; w, h = .165 * size, .222 * size
    for i in range(n): a = yaw + r.normal() * 1.6; L.append(box(-w / 2, w / 2, 0, .0021 * size, -h / 2, h / 2, .001, (1, 1, 1)).rot('y', a).move(c[0] + r.normal() * .0012, TOP + .002 + i * .0024 * size, c[2] + r.normal() * .0012))
    S.add(add(L), 'hide', '#cbb88e', '#8e7a54', shine=.08, ink=.6); t = np.radians(a); R = A([[np.cos(t), 0, np.sin(t)], [0, 1, 0], [-np.sin(t), 0, np.cos(t)]]); q = A([(-w / 2, 0, h / 2), (w / 2, 0, h / 2), (w / 2, 0, -h / 2), (-w / 2, 0, -h / 2)]) @ R.T + (c[0], TOP + .002 + n * .0024 * size + .001, c[2]); return S.cam.stage(q)


def belt(S, x0, y, TOP, n, cell=78, u=1.0):
    """the company's belt with n loops, a flask is thrust under each; u: how high it is in the picture"""
    P = lambda *q: tk.lay(S.cam, q, TOP); w = n * cell; v = cell / 78; m = v; q = P((x0 - 14 * v, y - 24 * u), (x0 + w + 20 * v, y - 26 * u), (x0 + w + 34 * v, y), (x0 + w + 20 * v, y + 24 * u), (x0 - 14 * v, y + 26 * u)); S.add(tk.sheet(tk.ragged(q, .012, .0012, 5), TOP + .001, .004, lambda a, c: .0012 * (1 + geo.fbm(np.stack([a * 12, c * 12, 0 * a], -1), 3, 2)), .009, 4, .003), 'leather', '#6e4427', '#432816', shine=.26)
    for i in range(n): cx = x0 + (i + .5) * cell; S.add(tk.sheet(tk.ragged(P((cx - 27 * v, y - 37 * u), (cx + 27 * v, y - 37 * u), (cx + 27 * v, y + 37 * u), (cx - 27 * v, y + 37 * u)), .010, .001, 7 + i), TOP + .006, .003, lambda a, c: 0 * a + .001, .008, 5, .0025), 'leather', '#3c2415', '#2a190f', shine=.12)
    b = kit.B(); q = P((x0 - 36 * v, y - 27 * u), (x0 - 6 * v, y - 27 * u), (x0 - 6 * v, y + 27 * u), (x0 - 36 * v, y + 27 * u)); b.brass(tube([(z[0], TOP + .010, z[1]) for z in q], .0045, 7, closed=True), .15); put_in(S, b)


# ------------------------------------------------------------------ over the picture
F_ = lambda n: os.path.join(ROOT, 'assets/fonts', n); FONT = {'sc': F_('IMFeENsc28P.ttf'), 'it': F_('IMFeENit28P.ttf'), 'rm': F_('IMFeENrm28P.ttf'), 'bl': F_('UnifrakturMaguntia-Book.ttf')}
CREAM, GOLD, BLUE, RED, VIO, DIM = '#f3e8cb', '#f0c672', '#b9cdf2', '#ef8a74', '#cdb4e4', '#b9ab8e'


class Words:
    """letters as the game sets them: IM Fell, a soft dark edge. Drawn at twice the size"""
    def __init__(s, im, k=2): s.k = k; s.im = im.resize((1600 * k, 1000 * k), Image.LANCZOS).convert('RGB') if im.size != (1600 * k, 1000 * k) else im.convert('RGB')
    def font(s, f, z): return ImageFont.truetype(FONT[f], int(z * s.k))
    def put(s, t, x, y, z=20, f='sc', c=CREAM, al='m', edge=3.2, a=1.0):
        """al: l m r; y is the middle of the letters"""
        if '>' in t: return s.arrows(t, x, y, z, f, c, al, edge, a)
        F = s.font(f, z); k = s.k; an = {'l': 'lm', 'm': 'mm', 'r': 'rm'}[al]; L = Image.new('RGBA', s.im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(L); w = F.getlength(t); x0 = {'l': x * k, 'm': x * k - w / 2, 'r': x * k - w}[al]; bx = tuple(int(v) for v in (x0 - 14 * k, (y - z) * k, x0 + w + 14 * k, (y + z) * k))
        L = Image.new('RGBA', (bx[2] - bx[0], bx[3] - bx[1]), (8, 5, 4, 0)); d = ImageDraw.Draw(L); p = (x * k - bx[0], y * k - bx[1]); d.text(p, t, font=F, fill=(8, 5, 4, 255), anchor=an, stroke_width=int(edge * k), stroke_fill=(8, 5, 4, 255)); L = L.filter(ImageFilter.GaussianBlur(1.1 * k)); q = np.asarray(L).copy(); q[..., 3] = np.clip(q[..., 3] * .92 * a, 0, 255); L = Image.fromarray(q)
        d = ImageDraw.Draw(L); c = tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)); M = Image.new('L', L.size, 0); ImageDraw.Draw(M).text(p, t, font=F, fill=int(255 * a), anchor=an); s.im.paste(L, bx[:2], L); s.im.paste(Image.new('RGB', L.size, c), bx[:2], M); return w / k
    def arrows(s, t, x, y, z, f, c, al, edge, a):
        """'0 > +1': the face has no arrow, so one is drawn between the parts"""
        P_ = [q.strip() for q in t.split('>')]; F = s.font(f, z); k = s.k; w = [F.getlength(q) / k for q in P_]; g = z * 1.7; W_ = sum(w) + g * (len(P_) - 1); x0 = {'l': x, 'm': x - W_ / 2, 'r': x - W_}[al]; col_ = tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
        for i, q in enumerate(P_):
            s.put(q, x0, y, z, f, c, 'l', edge, a)
            if i < len(P_) - 1:
                u0, u1, h = x0 + w[i] + g * .22, x0 + w[i] + g * .78, z * .17
                for cc, e in (((8, 5, 4), 2.6), (col_, 0)): d = ImageDraw.Draw(s.im); d.line((u0 * k, (y + 1) * k, (u1 - h) * k, (y + 1) * k), fill=cc, width=int((1.7 + 2 * e) * k)); d.polygon([((u1 + e * 1.4) * k, (y + 1) * k), ((u1 - h * 1.5 - e) * k, (y + 1 - h - e) * k), ((u1 - h * 1.5 - e) * k, (y + 1 + h + e) * k)], fill=cc)
            x0 += w[i] + g
        return W_
    def lines(s, ts, x, y, z=17, f='it', c=CREAM, al='m', gap=1.12):
        for i, t in enumerate(ts): s.put(t, x, y + i * z * gap, z, f, c, al)
    def vial(s, x, y, w, frac, kind):
        """the glass ampoule of the camp's and the floor's pictures: a drawn-out tube of glass, blood or violet in it"""
        k = 4; W, H = int((w + 34) * k), int(26 * k); L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L); cy = 13 * k; r = 7.5 * k; x0, x1 = 3 * k, w * k
        body = [(x0 + r, cy - r), (x1 - r, cy - r), (x1 + 4 * k, cy - 2.2 * k), (x1 + 20 * k, cy - 1.9 * k), (x1 + 20 * k, cy + 1.9 * k), (x1 + 4 * k, cy + 2.2 * k), (x1 - r, cy + r), (x0 + r, cy + r)]
        def shape(dr, g, fill):
            dr.ellipse((x0 - g, cy - r - g, x0 + 2 * r + g, cy + r + g), fill=fill); dr.polygon([(px, py + (g if py > cy else -g)) for px, py in body], fill=fill); dr.ellipse((x1 + 17 * k - g, cy - 3.4 * k - g, x1 + 25 * k + g, cy + 3.4 * k + g), fill=fill)
        shape(d, 1.9 * k, (20, 13, 10, 255)); shape(d, 0, (150, 140, 118, 255)); c = {'hp': ((190, 34, 26), (98, 12, 10)), 'stress': ((142, 100, 184), (72, 42, 98))}[kind]; m = Image.new('L', (W, H), 0); shape(ImageDraw.Draw(m), -1.2 * k, 255); e = Image.new('L', (W, H), 0); ImageDraw.Draw(e).rectangle((0, 0, x0 + (x1 - x0) * frac, H), fill=255)
        yy = np.linspace(0, 1, H)[:, None, None]; g = (np.array(c[0]) * (1 - yy) + np.array(c[1]) * yy).repeat(W, 1).astype(np.uint8); g = Image.fromarray(g); L.paste(g, (0, 0), Image.fromarray(np.minimum(np.asarray(m), np.asarray(e)))); d.line((x0 + r, cy - r * .5, x1 - r * 1.4, cy - r * .5), fill=(255, 250, 235, 120), width=int(1.6 * k)); L = L.resize((int(W * s.k / k), int(H * s.k / k)), Image.LANCZOS); s.im.paste(L, (int(x * s.k), int((y - 13) * s.k)), L)
    def hero(s, x, y, key, name, hp, mx, stress, on=False, note='', w=66):
        p = Image.open(os.path.join(ROOT, 'assets/art/ui/portraits/%s.png' % key)).convert('RGBA'); p = p.resize((int(110 * s.k), int(132 * s.k)), Image.LANCZOS); q = np.asarray(p, np.float32).copy(); q[..., :3] *= (1.0, .93, .82) if on == 1 else ((1.18, 1.06, .88) if on == 2 else (.62, .58, .54)); p = Image.fromarray(np.clip(q, 0, 255).astype(np.uint8))
        if on == 2:      # the one you point at: gilt corners as on every thing the keys stand on, and light behind
            g = np.asarray(s.im, np.float32); H, W = g.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]; d_ = np.hypot((xx / s.k - x - 120) / 170, (yy / s.k - y - 30) / 80); s.im = Image.fromarray(np.clip(g * (1 + .9 * np.clip(1 - d_, 0, 1))[..., None] + np.clip(1 - d_, 0, 1)[..., None] * (34, 22, 9), 0, 255).astype(np.uint8)); d = ImageDraw.Draw(s.im); x0, y0, x1, y1 = x - 4, y - 16, x + 262, y + 70
            for cx, cy, sx, sy in ((x0, y0, 1, 1), (x1, y0, -1, 1), (x0, y1, 1, -1), (x1, y1, -1, -1)): d.line([((cx + 16 * sx) * s.k, cy * s.k), (cx * s.k, cy * s.k), (cx * s.k, (cy + 16 * sy) * s.k)], fill=(232, 191, 98), width=int(2.2 * s.k))
        s.im.paste(p, (int(x * s.k), int((y - 26) * s.k)), p); s.vials(x + 110, y, name, hp, mx, stress, on, note, w)
    def vials(s, x, y, name, hp, mx, stress, on=False, note='', w=66):
        s.put(name, x + 2, y + 4, 21, 'sc', GOLD if on else CREAM, 'l'); s.vial(x, y + 28, w, hp / mx, 'hp'); s.put('%d/%d' % (hp, mx), x + w + 34, y + 28, 17, 'sc', CREAM, 'l'); s.vial(x, y + 52, w, min(1, stress / 200), 'stress'); s.put('%d' % stress, x + w + 34, y + 52, 17, 'sc', VIO, 'l')
        if note: s.put(note, x + 2, y + 76, 16, 'it', RED, 'l')
    def link(s, t, x, y, z=27):
        h = Image.open(os.path.join(ROOT, 'assets/art/ui/ink/hand_l.png')).convert('RGBA'); w = 34 * s.k; h = h.resize((w, int(w * h.height / h.width)), Image.LANCZOS); g = np.asarray(h).copy(); g[..., :3] = (243, 232, 203); h = Image.fromarray(g); s.im.paste(h, (int((x - 44) * s.k), int(y * s.k - h.height / 2)), h); s.put(t, x, y, z, 'it', CREAM, 'l')


def warp_on(im, pic, quad, light=None, sc=1.0):
    """a flat picture (RGBA) laid on the stage quad (four corners, clockwise from its upper left), lit by what the picture under it shows"""
    a = np.asarray(pic.convert('RGBA'), np.float32); h, w = a.shape[:2]; H = cv2.getPerspectiveTransform(np.float32([(0, 0), (w, 0), (w, h), (0, h)]), np.float32(quad) * sc); b = np.asarray(im.convert('RGB'), np.float32); o = cv2.warpPerspective(a, H, (b.shape[1], b.shape[0]), flags=cv2.INTER_AREA); al = o[..., 3:] / 255
    if light is not None: o = o[..., :3] * light
    return Image.fromarray(np.clip(b * (1 - al) + o[..., :3] * al, 0, 255).astype(np.uint8))


def cut(cam, light, id, at, y, m, px=2.0, whole=True):
    """one thing alone on a clear ground, as shoot.py draws it: (picture, its corner in stage px, its size)"""
    J = dict(camera=cam, light=light); pl = dict(at=list(at), y=y, m=m, ground=['plain', '#4a3c2a', None, [0, 0, 0]]); im, sh, w = shoot.quiet(shoot.shoot, J, id, pl, px)
    if not whole:      # only the thing itself, not what has run out of it
        n_, lb, st, _ = cv2.connectedComponentsWithStats((im[..., 3] > 60).astype(np.uint8)); k_ = cv2.dilate((lb == 1 + np.argmax(st[1:, 4])).astype(np.uint8), np.ones((3, 3), np.uint8)); im = np.dstack([im[..., :3], im[..., 3] * k_])
    return Image.fromarray(im), (at[0] + w['o'][0], at[1] + w['o'][1]), w['w']


def ghost(im, c, dx, dy, a, sc=1.0, blur=0.0, ang=0.0, k=1.0, tint=(1, 1, 1)):
    """where a thing was a moment ago: its cut-out, paler, smeared along its way"""
    p, o, w = c; W, H = im.size; z = W / 1600; q = np.asarray(p.resize((max(1, int(w[0] * z * k)), max(1, int(w[1] * z * k))), Image.LANCZOS), np.float32); pad = int((blur + 4) * z); q = np.pad(q, ((pad, pad), (pad, pad), (0, 0))); q[..., :3] *= q[..., 3:] / 255
    if blur: n = int(blur * z) | 1; K = np.zeros((n, n), np.float32); K[n // 2] = 1; K = cv2.warpAffine(K, cv2.getRotationMatrix2D((n / 2 - .5, n / 2 - .5), ang, 1), (n, n)); q = cv2.filter2D(q, -1, K / K.sum())
    x, y = int((o[0] + dx + w[0] * (1 - k) / 2) * z) - pad, int((o[1] + dy + w[1] * (1 - k) / 2) * z) - pad; b = np.asarray(im, np.float32).copy(); h_, w_ = q.shape[:2]; r_ = b[max(0, y):y + h_, max(0, x):x + w_]; q = q[max(0, -y):, max(0, -x):][:r_.shape[0], :r_.shape[1]]; r_[:] = r_ * (1 - q[..., 3:] / 255 * a) + q[..., :3] * np.array(tint) * a
    return Image.fromarray(np.clip(b, 0, 255).astype(np.uint8))


def posed(key, spec='', skip=(), put=None, S=2.0):
    """the hero's rig with its joints turned ('bone=deg,...'), layers whose names hold a word of `skip` left out, and put = {bone: (picture, its grip in px, its scale, degrees)} drawn in that bone's place.
    On the canvas of full.webp's proportions, S px to the unit"""
    import math
    d = json.load(open(os.path.join(ROOT, 'data/rigs_li/%s.json' % key))); B = d['bones']; rot, sh = {}, {}
    for t in filter(None, spec.split(',')): b, a = t.split('='); a = [float(v) for v in a.split(':')] + [0, 0]; rot[b] = a[0]; sh[b] = (a[1], a[2])
    def M(b):
        p = B[b]['parent']; px, py = B[b]['pivot']; dx, dy = sh.get(b, (0, 0)); t = math.radians(rot.get(b, 0)); c, s = math.cos(t), math.sin(t); m = np.array([[c, -s, px - c * px + s * py + dx], [s, c, py - s * px - c * py + dy], [0, 0, 1]]); return m if p is None else M(p) @ m
    W, H = d['canvas']; pad = 60; out = np.zeros((int((H + 24) * S), int((W + 2 * pad) * S), 4), np.float32); T0 = np.array([[S, 0, pad * S], [0, S, 0], [0, 0, 1.]]); done = set()
    def over_(i, m):
        q = np.asarray(i.convert('RGBA'), np.float32).copy(); q[..., :3] *= q[..., 3:] / 255; k = np.hypot(m[0, 0], m[1, 0]); q = cv2.GaussianBlur(q, (0, 0), .42 / k) if k < .8 else q; w = cv2.warpAffine(q, m[:2].astype(np.float32), (out.shape[1], out.shape[0]), flags=cv2.INTER_LINEAR); out[:] = out * (1 - w[..., 3:] / 255) + w
    for l in sorted(d['layers'], key=lambda l: l['z']):
        b = l['bone']; m = M(b) if b in B else np.eye(3)
        if put and b in put:
            if b not in done: i, g, k, a = put[b]; done.add(b); t = np.radians(a); c, s = np.cos(t) * k, np.sin(t) * k; p = B[b]['pivot']; over_(i, T0 @ m @ np.array([[c, -s, p[0] - c * g[0] + s * g[1]], [s, c, p[1] - s * g[0] - c * g[1]], [0, 0, 1]]))
            continue
        if any(w in l['name'] for w in skip): continue
        i = Image.open(os.path.join(ROOT, 'assets/art/rigs_li/%s/%s.webp' % (key, l['name']))).convert('RGBA'); f = os.path.join(ROOT, 'assets/art/rigs_li/%s/%s_s.webp' % (key, l['name']))
        if os.path.exists(f):      # its shading map, with the painted look's key light (shaders/rig_lit.gdshader)
            g = np.asarray(Image.open(f).convert('RGB').resize(i.size), np.float32) / 255; t = -np.arctan2(m[1, 0], m[0, 0]); kx, ky = -.6 * np.cos(t) + .8 * np.sin(t), -.6 * np.sin(t) - .8 * np.cos(t); lit = np.maximum(.15 + .85 * (g[..., 2] * 1.5 + (g[..., 0] * 2 - 1) * kx + (g[..., 1] * 2 - 1) * ky), .14); q = np.asarray(i, np.float32).copy(); q[..., :3] = np.clip((q[..., :3] / 255) ** 2.2 * lit[..., None], 0, 1) ** (1 / 2.2) * 255; i = Image.fromarray(q.astype(np.uint8))
        over_(i, T0 @ m @ np.array([[l['size'][0] / i.width, 0, l['pos'][0]], [0, l['size'][1] / i.height, l['pos'][1]], [0, 0, 1]]))
    a = np.maximum(out[..., 3:], 1e-3); out[..., :3] = np.clip(out[..., :3] / a * 255, 0, 255); return Image.fromarray(out.astype(np.uint8)), d


def figure(im, key, x, y, k, flip=False, fire=(800, 545), amb=(.10, .12, .15), warm=(1.35, .95, .60), power=1.4, reach=330, rim=1.1, shadow=.8, gray=.35, al=1.0):
    """a drawn hero (rigs_li/<key>/full.webp) standing or sitting at the stage place of their feet, lit by a fire at `fire`: the side turned to it is bright"""
    z = im.size[0] / 1600; a = Image.open(os.path.join(ROOT, 'assets/art/rigs_li/%s/full.webp' % key)).convert('RGBA') if isinstance(key, str) else key; b = a.getbbox(); W0 = a.width; a = a.crop((0, 0, W0, b[3])); a = a.transpose(Image.FLIP_LEFT_RIGHT) if flip else a; a = a.resize((int(a.width * k * z), int(a.height * k * z)), Image.LANCZOS)
    q = np.asarray(a, np.float32).copy(); H, W = q.shape[:2]; X = (np.arange(W) / z + x - W / z / 2)[None]; Y = (np.arange(H) / z + y - H / z)[:, None]; d = np.hypot((X - fire[0]) / reach, (Y - fire[1]) / reach); L = 1 / (1 + d ** 2); m = q[..., 3] / 255; n = cv2.GaussianBlur(m, (0, 0), 9 * z); gx, gy = cv2.Sobel(n, cv2.CV_32F, 1, 0), cv2.Sobel(n, cv2.CV_32F, 0, 1)
    ux, uy = (fire[0] - X), (fire[1] - Y); l = np.hypot(ux, uy); side = np.clip(-(gx * ux + gy * uy) / l * 9 * z, -.3, 1); g = q[..., :3].mean(-1, keepdims=True); c = g * gray + q[..., :3] * (1 - gray); lit = np.array(amb) + (power * L)[..., None] * np.array(warm) * .8 + (np.clip(side, 0, 1) * L * rim)[..., None] * np.array(warm); q[..., :3] = np.clip(c * lit, 0, 255)
    if shadow:
        w = (b[2] - b[0]) * k; cx = x + ((b[0] + b[2]) / 2 - W0 / 2) * k * (-1 if flip else 1); s_ = Image.new('L', im.size, 0); ImageDraw.Draw(s_).ellipse(((cx - w * .5) * z, (y - 12) * z, (cx + w * .5) * z, (y + 13) * z), fill=int(255 * shadow)); im.paste((8, 6, 6), (0, 0), s_.filter(ImageFilter.GaussianBlur(8 * z)))
    q[..., 3] *= al; p = Image.fromarray(q.astype(np.uint8)); im.paste(p, (int((x * z) - W / 2), int(y * z - H + 3 * z)), p); return im


def over(bg, S, sc, win=(0, 0, 1600, 1000), spp=1.0):
    """the scene drawn on a clear ground over the picture bg"""
    im = (np.clip(S.shot(sc, win, spp=spp), 0, 1) * 255 + .5).astype(np.uint8); cov = np.asarray(S.g['oid']) >= 0; ink = np.asarray(S.inkA); al = np.where(cov, 1., ink); p = np.dstack([np.where(cov[..., None], im, (render.INK * 255).astype(np.uint8)), (al * 255).astype(np.uint8)]); p = Image.fromarray(p); b = bg.convert('RGB').resize(p.size, Image.LANCZOS); b.paste(p, (0, 0), p); return b


def dim(im, spots, low=.5, soft=60):
    """everything steps back but these rounds (x, y, rx, ry)"""
    W, H = im.size; z = 1600 / (W / 4); y, x = np.mgrid[0:H // 4, 0:W // 4] * z; m = np.zeros(x.shape, np.float32)
    for sx, sy, rx, ry in spots: d = np.hypot((x - sx) / rx, (y - sy) / ry); m = np.maximum(m, np.clip((1.35 - d) / .7, 0, 1))
    m = m * m * (3 - 2 * m); m = cv2.resize(m, (W, H), interpolation=cv2.INTER_LINEAR)[..., None]; return Image.fromarray((np.asarray(im, np.float32) * (low + (1 - low) * m)).astype(np.uint8))


def save(im, f): im.convert('RGB').resize((1600, 1000), Image.LANCZOS).save(f, quality=93); print('saved', f)
