#!/usr/bin/env python3
"""hands_sheet.py: every hand of every rigged figure, cut out large with wrist, forearm and what it holds, on contact sheets.
     hands_sheet.py <outdir> [--per 10] [--tile 350] [--name hands] [--root <repo>] [key ...]      all figures, or only the named ones
     hands_sheet.py <outdir> --single [--tile 800] [--zoom 1] key[:hand] ...                   one large picture a hand (to look closer, or after a fix)
   A row of a sheet is the whole figure (boxes: blue = hand_n, orange = hand_f) and its hands. Figures without hand bones have their boxes in EXTRA below, in canvas units.
   The picture is put together from the rig's layers, as the game does, so it shows what is played even where full.webp is older. Prints how many figures and hands."""
import json, os, re, sys, glob
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); A = sys.argv[1:]
def opt(n, d, f=int):
    if n in A: i = A.index(n); v = f(A[i + 1]); del A[i:i + 2]; return v
    return d
single = '--single' in A; A = [a for a in A if a != '--single']
R = opt('--root', os.path.abspath(HERE + '/../../..'), str) + '/'; PER = opt('--per', 10); NAME = opt('--name', 'hands', str); T = opt("--tile", 800 if single else 350); ZOOM = opt("--zoom", 1.0, float)
BG = (150, 148, 142); COL = {'n': (40, 90, 220), 'f': (225, 110, 20)}
EXTRA = json.load(open(HERE + '/hands_extra.json')) if os.path.exists(HERE + '/hands_extra.json') else {}   # key: [[name, x, y, half side], ...]
F = lambda s: ImageFont.truetype(R + 'assets/fonts/IMFeENrm28P.ttf', s)
def rig(k): return json.load(open(R + f'data/rigs_li/{k}.json'))
def assemble(k, d, S):
    """the whole figure; grown past its canvas where a part hangs over the edge (the game draws those too): then d's numbers are moved along"""
    ls = [l for l in d['layers'] if os.path.exists(R + f"assets/art/rigs_li/{k}/{l['name']}.webp")]; W, H = d['canvas']
    px, py = max([0] + [-l['pos'][0] for l in ls]), max([0] + [-l['pos'][1] for l in ls]); W = max([W] + [l['pos'][0] + l['size'][0] for l in ls]) + px; H = max([H] + [l['pos'][1] + l['size'][1] for l in ls]) + py
    if px or py:
        for b in d['bones'].values(): b['pivot'] = [b['pivot'][0] + px, b['pivot'][1] + py]
        for l in ls: l['pos'] = [l['pos'][0] + px, l['pos'][1] + py]
        d['ink'] = [v + (py if i % 2 else px) for i, v in enumerate(d['ink'])]; d['moved'] = (px, py)
    o = Image.new('RGBA', (int(W * S) + 1, int(H * S) + 1), BG + (255,))
    for l in sorted(ls, key=lambda l: l['z']):
        i = Image.open(R + f"assets/art/rigs_li/{k}/{l['name']}.webp").convert('RGBA'); w, h = max(1, round(l['size'][0] * S)), max(1, round(l['size'][1] * S)); x, y = max(0, round(l['pos'][0] * S)), max(0, round(l['pos'][1] * S))
        if (w, h) != i.size: i = i.resize((w, h), Image.LANCZOS)
        i = i.crop((0, 0, min(w, o.width - x), min(h, o.height - y))); o.alpha_composite(i, (x, y))
    return o.convert('RGB')
def hands(k, d):
    """[name, side n|f, centre x, y, half side of the crop] in canvas units: forearm length sets the size, so all hands come out alike"""
    B = d['bones']; P = lambda b: B[b]['pivot']; out = []
    for b in B:
        if not re.search(r'(^|_)hand(_\w{1,2})?$', b) or b in ('hand_hour', 'hand_min', 'hand_sec'): continue
        if k in EXTRA and b in [n for n, *_ in EXTRA[k]]: continue
        e = B[b]['parent']
        if not e or e not in B: continue
        dist = lambda a, c: ((a[0] - c[0]) ** 2 + (a[1] - c[1]) ** 2) ** .5
        seg = [dist(P(b), P(e))]; tw = re.sub(r'n(a?)$', r'@\1', b) if re.search(r'n(a?)$', b) else re.sub(r'f(a?)$', r'n\1', b); tw = tw.replace('@', 'f')
        if tw in B and B[tw]['parent'] in B: seg.append(dist(P(tw), P(B[tw]['parent'])))
        L = max(max(seg), 0.055 * (d['ink'][3] - d['ink'][1]) if len([x for x in B if 'hand' in x]) < 3 else 0); w, el = P(b), P(e); n = max(seg[0], 1)
        ux, uy = (w[0] - el[0]) / n, (w[1] - el[1]) / n
        out.append([b, 'n' if re.search(r'n[a]?$', b) else 'f', w[0] + ux * .36 * L, w[1] + uy * .36 * L, L * .84])
    mx, my = d.get('moved', (0, 0))
    for n, x, y, h in EXTRA.get(k, []): out.append([n, 'n' if n.endswith('n') else 'f', x + mx, y + my, h])
    return out
def crop(im, S, h, t):
    x, y, r = h[2] * S, h[3] * S, h[4] * S / ZOOM; b = [round(v) for v in (x - r, y - r, x + r, y + r)]
    o = Image.new('RGB', (b[2] - b[0], b[3] - b[1]), BG); c = [max(0, b[0]), max(0, b[1]), min(im.width, b[2]), min(im.height, b[3])]
    if c[2] > c[0] and c[3] > c[1]: o.paste(im.crop(c), (max(0, -b[0]), max(0, -b[1])))
    return o.resize((t, t), Image.LANCZOS)
def native(k, d):
    l = max(d['layers'], key=lambda l: l['size'][1]); p = R + f"assets/art/rigs_li/{k}/{l['name']}.webp"
    return min(3.0, Image.open(p).height / l['size'][1]) if os.path.exists(p) else 1.5
if __name__ == '__main__':
    out = A.pop(0); os.makedirs(out, exist_ok=True)
    if single:
        for a in A:
            k, _, only = a.partition(':'); d = rig(k); S = native(k, d); im = assemble(k, d, S)
            H = [h for h in hands(k, d) if not only or h[0] == only]; o = Image.new('RGB', (T * len(H), T), BG)
            for i, h in enumerate(H): o.paste(crop(im, S, h, T), (i * T, 0)); ImageDraw.Draw(o).text((i * T + 8, 4), f'{k} {h[0]}', font=F(26), fill=(0, 0, 0))
            o.save(f"{out}/{k}{'_' + only if only else ''}.jpg", quality=92)
        sys.exit()
    keys = A or sorted(os.path.basename(p)[:-5] for p in glob.glob(R + 'data/rigs_li/*.json')); cells = []; nh = 0; none = []
    FW = int(T * .72); LH = 26; CW = FW + 2 * T + 10
    fig = 0; page = []; n = 0
    def flush():
        global page, n
        if not page: return
        rows = (len(page) + 1) // 2; o = Image.new('RGB', (2 * CW, rows * (T + LH)), (30, 28, 26))
        for i, c in enumerate(page): o.paste(c, ((i % 2) * CW, (i // 2) * (T + LH)))
        n += 1; o.save(f'{out}/{NAME}_{n:02d}.jpg', quality=90); page = []
    for k in keys:
        d = rig(k); H = hands(k, d)
        if not H: none.append(k); continue
        S = native(k, d); im = assemble(k, d, S); H = hands(k, d); fig += 1; nh += len(H); x0, y0, x1, y1 = [v * S for v in d['ink']]
        for g in range(0, len(H), 2):
            G = H[g:g + 2]; c = Image.new('RGB', (CW - 8, T + LH - 6), (30, 28, 26)); x0, y0 = max(0, x0), max(0, y0); w = im.crop([int(x0), int(y0), int(max(x0 + 9, min(im.width, x1))), int(max(y0 + 9, min(im.height, y1)))]); q = min(FW / w.width, T / w.height)
            w = w.resize((int(w.width * q), int(w.height * q)), Image.LANCZOS); D = ImageDraw.Draw(w)
            for h in G: X, Y, r = (h[2] * S - x0) * q, (h[3] * S - y0) * q, h[4] * S * q; D.rectangle([X - r, Y - r, X + r, Y + r], outline=COL[h[1]], width=2)
            c.paste(w, (0, LH - 4))
            for i, h in enumerate(G): c.paste(crop(im, S, h, T), (FW + i * (T + 3), LH - 4))
            D = ImageDraw.Draw(c); D.text((4, 0), k, font=F(20), fill=(240, 225, 190))
            for i, h in enumerate(G): D.text((FW + i * (T + 3) + 120, 0), h[0], font=F(20), fill=tuple(min(255, v + 90) for v in COL[h[1]]))
            page.append(c)
            if len(page) == PER: flush()
    flush(); print(f'{fig} figures, {nh} hands, {n} sheets; without hands ({len(none)}): ' + ' '.join(none))
