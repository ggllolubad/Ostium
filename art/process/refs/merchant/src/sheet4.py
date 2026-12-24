"""sheet4.py <game table shot 1920x1200> <out folder>: merchant4_mockups.jpg and each man's singles, from ../m4"""
import os, sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); M = H + '/../m4/'; F = H + '/../../../../../assets/fonts/'; bg, S = sys.argv[1], sys.argv[2] + '/'
FO = lambda n, s: ImageFont.truetype(F + f'IMFeEN{n}28P.ttf', s); FB = lambda s: ImageFont.truetype(F + 'UnifrakturMaguntia-Book.ttf', s)
cr, br, rd = (236, 222, 192), (196, 176, 138), (214, 120, 88)
NAME = dict(M='The mix', N='The Carrier, nearer to a man', O='The Tent', P='The Way Through')
SUB = dict(M='5A 4B 2C 2D 5G: the mix I would have built', N='5 with the inside of 3, and the inside is him', O='3, with the door as the ridge of the tent', P='the door on his back opens into him')
T = dict(M=[('shape', 'bent double under his load (5A)'), ('head', 'a deep hood, and no one in it (4B)'), ('opening', 'laced shut over a candle and the hand that keeps it (2C)'), ('hands', 'too long, a joint too many (2D)'), ('light', 'the candle, and the gap of the door'), ('cloth', 'felt, brocade with a fringe, sailcloth'), ('carries', 'the door, ajar; one hinge is a rope (5G)')],
         N=[('shape', 'bent, broad, almost a man'), ('head', 'a chin and a shut mouth, no more'), ('opening', 'his stock in rows; it hangs on sinew, one finger still wears its ring, a small hand puts a ring back'), ('hands', 'wrapped in rags'), ('light', 'the gap of the door'), ('cloth', 'sheepskin, oilskin, a quilt, a striped blanket'), ('carries', 'the door, slipping')],
         O=[('shape', 'the tent of 3, hung from the lintel'), ('head', 'a small hood, far in'), ('opening', 'shelves that are ribs; teeth where buttons go; one of the jars looks at you'), ('hands', 'a man\u2019s, black to the knuckles'), ('light', 'the door, over his head'), ('cloth', 'cloaks out of many worlds, tied to the frame'), ('carries', 'the door is his ridge pole')],
         P=[('shape', 'bent; hands inside hold him open'), ('head', 'the same door, far back in the hood'), ('opening', 'the light of the door behind his ribs, his stock hung on them; the lining is sewn to skin'), ('hands', 'two that were never a pair, stitched on'), ('light', 'the world shines through him'), ('cloth', 'sheepskin, a fringed sail, oilskin, brocade'), ('carries', 'the door, and something behind it holds it')])
def fit(im, w, h, top=.5): k = max(w / im.width, h / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); x = (im.width - w) // 2; y = int((im.height - h) * top); return im.crop((x, y, x + w, y + h))
def table(N):
    """him over the game's own table, as the camera leaves him: hands, and the foot of what he keeps open"""
    B = np.asarray(Image.open(bg).convert('RGB').resize((1920, 1200))).astype(np.float32); t = Image.open(M + N + '_table.webp').convert('RGBA'); t = np.asarray(t.resize((1560, 624), Image.LANCZOS)).astype(np.float32); a = np.zeros(B.shape[:2], np.float32); c = np.zeros_like(B); a[:624, 180:1740] = t[..., 3] / 255; c[:624, 180:1740] = t[..., :3]
    a = a * np.minimum(np.clip((np.arange(1920) - 470) / 70, 0, 1), np.clip((1300 - np.arange(1920)) / 50, 0, 1))[None].astype(np.float32)      # his sides go into the dark
    sh = cv2.GaussianBlur(np.roll(a, (12, 7), (0, 1)), (0, 0), 9) * .62; q = cv2.resize(np.roll(a, (40, 10), (0, 1)), (480, 300), interpolation=cv2.INTER_AREA); sh2 = cv2.resize(cv2.GaussianBlur(q, (0, 0), 10.5), (1920, 1200)) * .55
    B = B * (1 - np.maximum(sh, sh2) * (1 - a))[..., None]; o = B * (1 - a[..., None]) + np.clip(c * 1.12, 0, 255) * a[..., None]; return Image.fromarray(np.clip(o, 0, 255).astype(np.uint8))
def wrap(d, tx, f, w):
    r = ['']
    for q in tx.split(' '):
        if r[-1] and d.textlength(r[-1] + ' ' + q, font=f) > w: r.append(q)
        else: r[-1] = (r[-1] + ' ' + q).strip()
    return r
pad, fw, fh, ow, oh = 34, 1180, 1254, 600, 825; hh = fh - oh - 14; cw = fw + 14 + ow; th, wh, txt = 620, 400, 262; bh = fh + 14 + th + 14 + wh + txt; W = 2 * cw + 3 * pad; HH = 176 + 2 * (bh + pad); sh = Image.new('RGB', (W, HH), (19, 16, 15)); d = ImageDraw.Draw(sh); K = dict(fill=cr, stroke_width=4, stroke_fill=(10, 8, 7))
d.text((pad, 18), 'The merchant, mixed', font=FO('sc', 66), fill=cr); d.text((pad, 104), 'M is my own mix; N, O and P are built from your words. The letters still mix, for instance: NA PB OC. The light in the gap of his door is the world you are in.', font=FO('it', 40), fill=br)
for i, N in enumerate('MNOP'):
    x = pad + (i % 2) * (cw + pad); y = 176 + (i // 2) * (bh + pad); im = lambda k: Image.open(M + f'{N}_{k}.jpg'); sh.paste(fit(im('figure'), fw, fh, .8), (x, y)); G = lambda q, k: q.point(lambda v: min(255, int(v * k))); sh.paste(G(fit(im('opening'), ow, oh), 1.3 if N == 'N' else 1.), (x + fw + 14, y)); sh.paste(G(fit(im('hands'), ow, hh, 1.), 1.6 if N == 'O' else 1.15), (x + fw + 14, y + oh + 14))
    t = table(N); t.save(S + f'merchant4_{N}_table.jpg', quality=93); [im(k).save(S + f'merchant4_{N}_{k}.jpg', quality=94) for k in ('figure', 'opening', 'hands')]
    yy = y + fh + 14; sh.paste(t.crop((60, 0, 1860, int(1800 * th / cw))).resize((cw, th), Image.LANCZOS), (x, yy)); d.text((x + 14, yy + 8), 'over the table, once the camera is down', font=FO('it', 36), **K); yy += th + 14; w3 = (cw - 28) // 3
    for j, wn in enumerate(('the Drowned Kingdom', 'the Boiling Baths', 'the White Silence')): sh.paste(fit(im(f'w{j}'), w3, wh, .7), (x + j * (w3 + 14), yy)); d.text((x + j * (w3 + 14) + 12, yy + wh - 46), wn, font=FO('it', 34), **K)
    d.text((x + 18, y + 6), N, font=FB(130), fill=cr, stroke_width=5, stroke_fill=(10, 8, 7)); nx = x + (185 if N == 'M' else 150); d.text((nx, y + 26), NAME[N], font=FO('sc', 52), **K); d.text((nx + 2, y + 88), SUB[N], font=FO('it', 38), **K)
    for tx, xx, y_ in ((f'{N}C', x + fw + 26, y + 8), (f'{N}D', x + fw + 26, y + oh + 20)): d.text((xx, y_), tx, font=FO('sc', 46), **K)
    yy += wh + 16; col = [yy, yy]
    for j, (k, tx) in enumerate(T[N]):
        c = 0 if j < 4 else 1; xx = x + c * (cw // 2 + 30)
        d.text((xx, col[c]), N + 'ABCDEFG'[j], font=FO('sc', 42), fill=rd); d.text((xx + 88, col[c]), k, font=FO('sc', 38), fill=br)
        for q in wrap(d, tx, FO('it', 37), cw // 2 - 250): d.text((xx + 246, col[c]), q, font=FO('it', 37), fill=cr); col[c] += 42
        col[c] += 8
    print(N, 'text ends', max(col) - y - bh)
sh.save(S + 'merchant4_mockups.jpg', quality=90); print(sh.size, os.path.getsize(S + 'merchant4_mockups.jpg') // 1024, 'KB')
