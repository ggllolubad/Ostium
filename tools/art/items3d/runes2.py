"""Runes, proposal of 2026-12-30 (not in the game): the stones of gear.py with their marks cut deep and filled with a real stuff instead of a flat glow.
ra_<name>: today's marks. rb_<name>: marks of our own, as masons cut them (the order of the Mother of Courses is a masons' order).
    python3 runes2.py <out.png>      draws both rows beside today's runes, large and at the size of the game"""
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
NOW = dict(iron=[[(-.026, .066), (-.024, -.068)], [(-.026, .058), (.024, .028), (-.024, -.004)]], blood=[[(-.004, .064), (.006, -.062)], [(-.034, .034), (.030, .034)], [(-.026, -.022), (.006, -.062), (.034, -.022)]],
    wrath=[[(-.028, .062), (-.002, .012), (.006, -.012), (.022, -.064)], [(.004, .064), (-.002, .012)], [(.038, .050), (-.002, .012)], [(-.036, -.050), (.006, -.012)], [(-.010, -.062), (.006, -.012)]],
    eye=[[(-.012, .060), (-.034, .004), (-.016, -.060)], [(.014, .050), (.036, -.004), (.004, -.058)], [(.0, .020), (-.002, -.022)]], salt=[[(-.004, .062), (.004, -.062)], [(-.036, .036), (.036, -.036)], [(.034, .040), (-.030, -.036)]],
    ward=[[(0, .060), (.036, .002), (0, -.060), (-.036, .002), (0, .060)], [(0, .020), (0, -.022)]], thorn=[[(-.022, .058), (.006, -.060)], [(-.012, .026), (.032, .0), (-.004, -.030)]], haste=[[(-.034, .050), (-.012, .004), (-.056, -.030)], [(.006, .044), (.030, -.010), (-.018, -.044)]])
# our own: a mason's hammer; three drops one under the other; a flame; a lid with its lashes; a salt crystal, square in square; the abbey's door; a briar with its thorns; a swallow
F_ = lambda *q: ('fill', list(q))
NEW = dict(iron=[F_((-.040, .058), (.030, .062), (.042, .046), (.040, .026), (-.040, .022)), [(.0, .030), (.002, -.066)], [(-.010, -.066), (.014, -.066)]],
    blood=[drop(-.012, .040, 1.0), drop(.020, -.004, .86), drop(-.014, -.046, .72)],
    wrath=[[(.004, -.066), (-.034, -.046), (-.040, -.010), (-.022, .016), (-.016, .064), (.012, .032), (.018, .004), (.032, .020), (.042, -.018), (.034, -.050), (.004, -.066)], F_((.002, -.046), (-.012, -.032), (-.002, .000), (.014, -.030))],
    eye=[arc(0, .004, .040, 200, 340, 12, .62), [(-.025, -.018), (-.034, -.036)], [(0, -.022), (0, -.044)], [(.025, -.018), (.034, -.036)], arc(0, .022, .040, 25, 155, 12, .55)],
    salt=[[(0, .058), (.044, .0), (0, -.058), (-.044, .0), (0, .058)], [(.0, .058), (.0, .014)], [(-.018, .0), (.0, .014), (.018, .0)], [(-.044, .0), (-.018, .0)], [(.044, .0), (.018, .0)]],
    ward=[[(-.029, -.050), (-.029, .014)] + arc(0, .014, .029, 180, 0, 12, 1.25)[1:] + [(.029, -.050), (-.029, -.050)], [(0, .030), (0, -.028)]],
    thorn=[[(-.010, .080), (-.001, .038), (-.005, -.004), (.008, -.040), (.004, -.082)], F_((-.003, .052), (.000, .026), (.034, .062)), F_((-.004, .012), (-.006, -.014), (-.040, .026)), F_((.004, -.026), (.010, -.050), (.042, -.012)), F_((.008, -.052), (.005, -.072), (-.024, -.040))],
    haste=[[(-.080, .012), (-.052, .034), (-.022, .030), (.0, .002), (.022, .030), (.052, .034), (.080, .012)], [(.0, .004), (-.004, -.014), (-.020, -.050)], [(.0, .004), (.004, -.014), (.020, -.050)], F_((-.008, .010), (.0, .034), (.008, .010), (.0, -.016))])



def rune(pre, k, marks, line=.0062):
    line = .0074 if k == 'eye' or (k == 'thorn' and pre == 'ra_') else line
    @model(pre + k, turn=0, size=.62)
    def _(b):
        s = SEED[k]; c = STONE[k]; h = .038; ol = sg.Polygon(tk.ragged(POLY[k], .009, .0026, s)).buffer(0); L = [sg.LineString(P) for P in marks if P[0] != 'fill']; D = [sg.Polygon(P[1]).buffer(0) for P in marks if P[0] == 'fill']; marks_ = [P[1] if P[0] == 'fill' else P for P in marks]
        G = shapely.unary_union([l.buffer(line * (1.12 if i == 0 else .96), cap_style=1, join_style=1) for i, l in enumerate(L)] + D).simplify(.0004); W = G.buffer(.0034)      # the cut is wider at the lip than at its foot: two steps make the slope
        for w, y, cc in ((W, h, c), (G, h - .0045, (mix(c[0], '#141216', .38), mix(c[1], '#141216', .45)))):
            st = (ol if w is W else ol.buffer(-.0030)).difference(w); st = [st] if st.geom_type == 'Polygon' else list(st.geoms)
            for i, q in enumerate(sorted(st, key=lambda q: -q.area)):
                if q.area > 2e-5: b.stone(slab(q, y, .007 if i == 0 else .005, .0016, .0055, s + i, .013 if i == 0 else .0020), cc, shine=.14, ink=1.0 if w is W else .25)
        b.stone(slab(ol.buffer(-.006), h - .016, 0, 0, .012, 2, .002), ('#1c1a1e', '#121114'))
        parts = [G] if G.geom_type == 'Polygon' else list(G.geoms); fill = lambda up=.0072, r=.0010, sh=.0007: [slab(g.buffer(-sh), .006, .0008, r, .0045, s + j, .0022).move(0, h - .006 - up, 0) for j, g in enumerate(parts) if g.buffer(-sh).area > 1e-6]
        q = rng(s * 7 + 1); P = np.concatenate([smooth_path(np.array([(x, 0, z) for x, z in m]), 6) if len(m) > 2 else np.linspace((m[0][0], 0, m[0][1]), (m[1][0], 0, m[1][1]), 9) for m in marks_])
        if k == 'iron':
            for m in fill(.0052, .0009): b.iron(m, .22, ('#9a9ea8', '#7a4a30'), .5)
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
            for m in fill(.0046, .0005): b.gem(m, '#2e62a0', .16)
        elif k == 'thorn':      # old copper gone green, its points standing up
            for m in fill(.0050): b.verdigris(m, .92, ('#8c7a3e', '#5e8a44'))
            for i in range(9): p = P[int((i + .5) / 9 * len(P))]; a = q.random() * 6.28; b.verdigris(lathe([(.0032, 0), (.0020, .005), (.0001, .0125)], 7).rot('x', np.cos(a) * 24).rot('z', np.sin(a) * 24).move(p[0], h - .0045, p[2]), .3, ('#a08a48', '#5e8a44'))
        elif k == 'haste':
            for m in fill(.0046, .0004): b.brass(m, 0, ('#d8aa48', '#8a6a30'))
    return _

for n in POLY: rune('ra_', n, NOW[n]); rune('rb_', n, NEW[n])

if __name__ == '__main__':
    import sheet, shoot
    from PIL import Image, ImageDraw, ImageFont
    J, PL, BG = sheet.J, sheet.PL, sheet.BG; N = list(POLY); px = 4.6; s = 250; F = lambda z: ImageFont.truetype(sheet.R + '/assets/fonts/IMFeENsc28P.ttf', z)
    names = dict(iron='Iron', blood='Blood', wrath='Wrath', eye='The Eye', salt='Salt', ward='Warding', thorn='Thorns', haste='Haste')
    W = Image.new('RGB', (8 * s + 20, 3 * (s + 40) + 130), BG); d = ImageDraw.Draw(W); y = 10
    for t, pre in (('In the game now', 'r_'), ('A. Same marks, cut deep and filled with a real material', 'ra_'), ("B. The same materials, masons' marks of our own", 'rb_')):
        d.text((14, y), t, fill=(236, 222, 190), font=F(26)); 
        for i, n in enumerate(N):
            im, sh, w = shoot.quiet(shoot.shoot, J, pre + n, PL, px); p = Image.fromarray(im); S = Image.fromarray(sh[..., 0]).resize((int(w['sw'][0] * px), int(w['sw'][1] * px)))
            ox, oy = 10 + i * s + s // 2 - int((w['o'][0] + w['w'][0] / 2) * px), y + 36 + s // 2 - int((w['o'][1] + w['w'][1] / 2) * px); L = Image.new('L', W.size, 255); L.paste(S, (ox + int(w['so'][0] * px), oy + int(w['so'][1] * px)))
            W = Image.fromarray((np.asarray(W) * (np.asarray(L)[..., None] / 255.)).astype(np.uint8)); W.paste(p, (ox + int(w['o'][0] * px), oy + int(w['o'][1] * px)), p); d = ImageDraw.Draw(W)
            q = p.copy(); q.thumbnail((46, 46), Image.LANCZOS); W.paste(q, (18 + i * s, y + 36 + s - 40), q)
            if pre == 'r_': d.text((10 + i * s + s // 2 - 30, y + 30), names[n], fill=(236, 222, 190), font=F(20))
        y += s + 80
    W.crop((0, 0, W.width, y)).save(sys.argv[1]); print(W.size)
