"""The eight runes (Cole, 2026-12-30: "I like row B"): cut stones with masons' marks of our own (the order of the Mother of Courses is a masons' order), each cut filled with a real stuff:
iron a hammer; blood three drops; wrath a flame; the eye a lid with its lashes; salt a crystal; warding the abbey's door; thorns a briar; haste a swallow.
    python3 runes.py <out.png>          all eight, large and at the size of the game
Where they are seen (smithy, merchant, floor, camp, icons) they are put in by addto.py."""
from kit import *
import kit, sys, os
import numpy as np, shapely, shapely.geometry as sg
import table_kit as tk
from geo import *

C = lambda *a: list(a)
def arc(cx, cz, r, a0, a1, n=14, sq=1.0): t = np.linspace(np.radians(a0), np.radians(a1), n); return [(cx + r * np.cos(q), cz + r * sq * np.sin(q)) for q in t]

POLY = dict(iron=[(-.058, .098), (.052, .100), (.062, .080), (.060, -.084), (.048, -.100), (-.050, -.098), (-.062, -.080), (-.060, .076)],
    blood=[(-.050, .080), (-.012, .100), (.034, .092), (.058, .050), (.062, -.030), (.050, -.090), (.0, -.100), (-.050, -.090), (-.062, -.030), (-.062, .040)],
    wrath=[(-.062, .070), (.040, .098), (.066, .080), (.070, .020), (.050, -.066), (.0, -.098), (-.058, -.074), (-.074, -.036), (-.056, .020)],
    eye=[(np.cos(a) * .078, np.sin(a) * .084) for a in np.linspace(0, 6.2832, 15)[:-1]],
    salt=[(-.050, .072), (-.004, .096), (.052, .070), (.068, .006), (.056, -.080), (.008, -.096), (-.046, -.088), (-.054, -.050), (-.066, -.010)],
    ward=[(-.046, .076), (.0, .098), (.050, .074), (.068, .0), (.056, -.070), (.004, -.098), (-.052, -.070), (-.066, .0)],
    thorn=[(-.034, .070), (-.012, .104), (.016, .092), (.046, .020), (.054, -.040), (.034, -.092), (-.006, -.102), (-.034, -.080), (-.046, -.010), (-.050, .040)],
    haste=[(-.100, .000), (-.070, .056), (.0, .078), (.066, .054), (.098, .0), (.070, -.054), (.0, -.076), (-.070, -.046)])
SEED = dict(iron=3, blood=5, wrath=7, eye=9, salt=11, ward=13, thorn=15, haste=17)
STONE = dict(iron=('#696c74', '#4a4c54'), blood=('#8a7866', '#5e5246'), wrath=('#4a403c', '#2c2624'), eye=('#5a5666', '#3e3a4c'), salt=('#7a7c78', '#565852'), ward=('#767e86', '#525a62'), thorn=('#66644e', '#464636'), haste=('#8c7c5c', '#625640'))
def drop(x, z, k): return ('fill', [(x + k * a, z + k * b) for a, b in [(.001, .030), (.0045, .016), (.0115, .002), (.0140, -.0085), (.0100, -.0175), (0, -.0205), (-.0100, -.0175), (-.0140, -.0085), (-.0115, .002), (-.0040, .016)]])
# our own: a mason's hammer; three drops one under the other; a flame; a lid with its lashes; a salt crystal, square in square; the abbey's door; a briar with its thorns; a swallow
F_ = lambda *q: ('fill', list(q))
MARKS = dict(iron=[F_((-.040, .058), (.030, .062), (.042, .046), (.040, .026), (-.040, .022)), [(.0, .030), (.002, -.066)], [(-.010, -.066), (.014, -.066)]],
    blood=[drop(-.012, .040, 1.0), drop(.020, -.004, .86), drop(-.014, -.046, .72)],
    wrath=[[(.004, -.066), (-.034, -.046), (-.040, -.010), (-.022, .016), (-.016, .064), (.012, .032), (.018, .004), (.032, .020), (.042, -.018), (.034, -.050), (.004, -.066)], F_((.002, -.046), (-.012, -.032), (-.002, .000), (.014, -.030))],
    eye=[arc(0, .004, .040, 200, 340, 12, .62), [(-.025, -.018), (-.034, -.036)], [(0, -.022), (0, -.044)], [(.025, -.018), (.034, -.036)], arc(0, .022, .040, 25, 155, 12, .55)],
    salt=[[(-.006, .072), (.026, .036), (.030, -.020), (.004, -.066), (-.030, -.034), (-.032, .026), (-.006, .072)], [(-.006, .070), (-.002, .014), (.004, -.064)], [(-.032, .026), (-.002, .014), (.026, .036)]],
    ward=[[(-.029, -.050), (-.029, .014)] + arc(0, .014, .029, 180, 0, 12, 1.25)[1:] + [(.029, -.050), (-.029, -.050)], [(0, .030), (0, -.028)]],
    thorn=[[(-.012, .072), (-.003, .034), (-.006, -.004), (.006, -.038), (.003, -.074)], F_((-.008, .050), (-.004, .018), (.033, .054)), F_((-.004, .006), (-.004, -.026), (-.040, .014)), F_((.004, -.034), (.005, -.064), (.036, -.026))],
    haste=[F_((-.074, -.026), (-.046, .012), (-.018, .030), (.0, .024), (.018, .030), (.046, .012), (.074, -.026), (.040, -.004), (.014, .004), (.009, -.016), (.026, -.056), (.0, -.030), (-.026, -.056), (-.009, -.016), (-.014, .004), (-.040, -.004)), F_((-.009, .024), (-.007, .040), (.0, .056), (.007, .040), (.009, .024))])





def rune(pre, k, marks, line=.0062):
    line = .0074 if k == 'eye' or False else line
    @model(pre + k, turn=0, size=.62)
    def _(b):
        s = SEED[k]; c = STONE[k]; h = .034; ol = sg.Polygon(tk.ragged(POLY[k], .009, .0026, s)).buffer(0); L = [sg.LineString(P) for P in marks if P[0] != 'fill']; D = [sg.Polygon(P[1]).buffer(0) for P in marks if P[0] == 'fill']; marks_ = [P[1] if P[0] == 'fill' else P for P in marks]
        G = shapely.unary_union([l.buffer(line * (1.12 if i == 0 else .96), cap_style=1, join_style=1) for i, l in enumerate(L)] + D).simplify(.0004); W = G.buffer(.0034)      # the cut is wider at the lip than at its foot: two steps make the slope
        for w, y, cc in ((W, h, c), (G, h - .0045, (mix(c[0], '#141216', .38), mix(c[1], '#141216', .45)))):
            st = (ol if w is W else ol.buffer(-.0030)).difference(w); st = [st] if st.geom_type == 'Polygon' else list(st.geoms)
            for i, q in enumerate(sorted(st, key=lambda q: -q.area)):
                if q.area > 2e-5: b.stone(slab(q, y, .007 if i == 0 else .005, .0016, .0055, s + i, .013 if i == 0 else .0020), cc, shine=.14, ink=1.0 if w is W else .25)
        b.stone(slab(ol.buffer(-.006), h - .016, 0, 0, .012, 2, .002), ('#1c1a1e', '#121114'))
        g_ = rng(s * 13 + 4); free = ol.buffer(-.010).difference(W.buffer(.007)); x0, z0, x1, z1 = ol.bounds; spots = []
        while len(spots) < dict(iron=3, blood=9, wrath=6, eye=4, salt=7, ward=4, thorn=6, haste=8)[k]:
            p = (g_.uniform(x0, x1), g_.uniform(z0, z1))
            if free.contains(sg.Point(p)): spots.append(p)
            elif g_.random() < .004: break
        for i, (px_, pz_) in enumerate(spots):
            r_ = g_.uniform(.0022, .0052); q_ = tk.ragged([(px_ + r_ * np.cos(a) * (1 + .3 * np.sin(a * 2 + i)), pz_ + r_ * .8 * np.sin(a)) for a in np.linspace(0, 6.283, 9)[:-1]], .004, .0006, i + s)
            if k in ('thorn', 'ward') and i % 2: b.add(slab(sg.Polygon(q_).buffer(.0016), .0012, 0, .0004, .003, i, .001).move(0, h + .0002, 0), 'plain', '#8a9464' if k == 'thorn' else '#9aa38c', '#5e6844', ink=.25, shadow=False)      # lichen
            else: b.add(slab(sg.Polygon(q_).buffer(0), .0008, 0, .0003, .003, i, .001).move(0, h + .0001, 0), 'plain', mix(c[1], '#0e0c10', .45), ink=.2, shadow=False)      # a pit
        parts = [G] if G.geom_type == 'Polygon' else list(G.geoms); fill = lambda up=.0072, r=.0010, sh=.0007: [slab(g.buffer(-sh), .006, .0008, r, .0045, s + j, .0022).move(0, h - .006 - up, 0) for j, g in enumerate(parts) if g.buffer(-sh).area > 1e-6]
        q = rng(s * 7 + 1); P = np.concatenate([smooth_path(np.array([(x, 0, z) for x, z in m]), 6) if len(m) > 2 else np.linspace((m[0][0], 0, m[0][1]), (m[1][0], 0, m[1][1]), 9) for m in marks_])
        if k == 'iron':
            for m in fill(.0052, .0009): b.iron(m, .16, ('#a4b0c6', '#6a4a3a'), .7)
        elif k == 'blood':      # dried in the cut, wet where it stood deepest, one run over the lip
            for m in fill(.0066): b.add(m, 'plain', '#7e1610', '#4a0a08', (0, 0, 0), shine=.9, gloss=18, ink=.5)
            x, z = min(((p[0], p[2]) for p in P), key=lambda e: e[1]); b.add(tube([(x, h - .003, z), (x + .002, h + .0005, z - .010), (x + .0005, h - .001, z - .021)], [.0036, .0026, .0014], 7), 'plain', '#7e1610', None, (0, 0, 0), shine=1.0, gloss=20, ink=.4)
        elif k == 'wrath':      # it still burns at the bottom of the cut
            for m in fill(.0100, .0016): b.add(m, 'emit', '#a82c06', None, (.80,), shadow=False, ink=.35)
            for g in parts: 
                g2 = g.buffer(-.0036)
                for u in ([g2] if g2.geom_type == 'Polygon' else list(getattr(g2, 'geoms', []))):
                    if u.area > 4e-6: b.add(slab(u, .004, 0, .0008, .004, s, .001).move(0, h - .0082, 0), 'emit', '#f07a18', None, (.95,), shadow=False, ink=0)
        elif k == 'eye':
            for m in fill(.0050, .0006): b.gem(m, '#7a50b0', .28)
        elif k == 'salt':       # crusted white, crystals standing out of the cut
            for m in fill(.0056, .0016): b.add(m, 'sheet', '#e4ded0', '#bdb6a6', (0, .5, 0, .3), shine=.2, ink=.4)
            for i in range(26): p = P[q.integers(len(P))]; t = q.uniform(.0022, .0046); b.add(rbox(t, t, t, t * .12).rot('x', q.random() * 60).rot('y', q.random() * 90).move(p[0] + q.normal() * .0026, h - .003 + t * .2, p[2] + q.normal() * .0026), 'plain', '#f2ede0', None, (0, 0, 0), shine=.8, gloss=20, ink=.45)
        elif k == 'ward':
            for m in fill(.0046, .0005): b.gem(m, '#1f58b4', .24)
        elif k == 'thorn':      # old copper gone green, its points standing up
            for m in fill(.0050): b.add(m, 'plain', '#5f9a3e', '#3c6a30', (0, 0, 0), shine=.35, gloss=10, ink=.5)
            for i in range(9): p = P[int((i + .5) / 9 * len(P))]; a = q.random() * 6.28; b.verdigris(lathe([(.0032, 0), (.0020, .005), (.0001, .0125)], 7).rot('x', np.cos(a) * 24).rot('z', np.sin(a) * 24).move(p[0], h - .0045, p[2]), .3, ('#a08a48', '#5e8a44'))
        elif k == 'haste':
            for m in fill(.0046, .0004): b.brass(m, 0, ('#e0a828', '#7a5410'))
    return _

for n in POLY: rune('r_', n, MARKS[n])

if __name__ == '__main__':
    import sheet, shoot
    from PIL import Image
    J, PL, N = sheet.J, sheet.PL, list(POLY)
    def pic(n, px): im, sh, w = shoot.quiet(shoot.shoot, J, 'r_' + n, PL, px); return Image.fromarray(im), Image.fromarray(255 - sh[..., 0]).resize((int(w['sw'][0] * px), int(w['sw'][1] * px))), w
    def laid_(n, size, long, px=None):
        """on a clear square: the stone and the shadow it throws"""
        p, s, w = pic(n, 4.0); k = 4.0 * long / max(p.size); p, s, w = pic(n, k); W = Image.new('RGBA', (size, size)); ox, oy = (size - p.width) // 2, (size - p.height) // 2 - size // 60
        S = Image.new('L', W.size, 0); S.paste(s, (ox + int((w['so'][0] - w['o'][0]) * k), oy + int((w['so'][1] - w['o'][1]) * k))); D = Image.new('RGBA', W.size, (12, 9, 8, 255)); D.putalpha(S.point(lambda v: int(v * .8))); W.alpha_composite(D); L = Image.new('RGBA', W.size); L.paste(p, (ox, oy)); W.alpha_composite(L); return W
    W = Image.new('RGB', (8 * 260, 330), sheet.BG)
    for i, n in enumerate(N): a = laid_(n, 260, 216); W.paste(a, (i * 260, 0), a); t = a.resize((58, 58), Image.LANCZOS); W.paste(t, (i * 260 + 100, 262), t)
    W.save(sys.argv[1])
