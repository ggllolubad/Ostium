#!/usr/bin/env python3
"""The cards' own furniture and the fight's small marks, at 4K density (2026-12-23). Run: python3 tools/art/ui/marks.py [name ...]
  card/back.png            the card back: a bound board of dark leather, tooled in worn gilt, the door and the six courses
  card/pile_back.png, pile_back_belt.png, pile_back_charred.png   the same for the three piles of a fight (no keyhole: the count stands in the door)
  card/pile_empty.png      where a pile would lie: a worn hollow with its corners marked
  card/rubric.png          the pen flourishes of an upgraded card, round its words and clear of its picture
  mark/shield.png          the Block badge
  mark/knob.png, mark/knob_hover.png    a slider's bead of wax (its groove: strips.py)
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from kit import *
from PIL import Image, ImageDraw, ImageFont
FONT = os.path.join(ROOT, "..", "..", "fonts", "UnifrakturMaguntia-Book.ttf")
COURSE = ["c4573f", "6f93c4", "c9a24a", "3f7fae", "6a8a52", "7a5aa6"]
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

def density(d): kit.D = d; globals()["D"] = d
def text(w, h, s, cx, cy, size):
    im = Image.new("L", (w, h), 0); f = ImageFont.truetype(FONT, int(size * D)); ImageDraw.Draw(im).text((cx * D, cy * D), s, fill=255, font=f, anchor="mm")
    return np.asarray(im).astype(np.float32) / 255

def tool(p, m, wear, gold=True, a=0.95):
    """pressed into the leather and gilt: a sunk line, shaded above, its gold rubbed"""
    p.ink(np.clip(blur(shift(m, -0.35 * D, -0.45 * D), 0.35 * D) * 1.15 - m * 0.5, 0, 1), 0.7)
    p.over((0.60, 0.50, 0.36), np.clip(shift(m, 0.35 * D, 0.45 * D) - m, 0, 1) * 0.22)
    c = col("cda25a") if gold else col("8d7a5c"); n = 0.84 + 0.22 * grain(*m.shape, 0.8, 3, 9).clip(-1.5, 1.5)
    p.over(np.clip(c[None, None] * n[..., None], 0, 1), m * wear * a)

def board(kind):
    """kind: back, pile, belt. 186 x 252 stage px as a card, drawn at the density set"""
    W, H = 186, 252; p = Pic(W, H); h, w = px(H), px(W); belt = kind == "belt"; big = kind != "back"
    base = "2c3626" if belt else "33231a"
    y, x = np.mgrid[0:h, 0:w].astype(np.float32) / D
    peb = grain(h, w, 0.42 * D, 0.42 * D, 3); gy, gx = np.gradient(peb); v = np.clip(-(gx + gy) * 0.5, -0.5, 0.6)
    lea = col(base)[None, None] * (1 + 0.20 * v + 0.16 * fbm(h, w, 34 * D, 4, 5))[..., None]
    e = np.minimum(np.minimum(x, y), np.minimum(W - x, H - y))
    rub = np.clip(fbm(h, w, 16 * D, 4, 8) + 0.9 * np.exp(-e / 16) - 0.35, 0, 1)
    lea = lea + rub[..., None] * np.array([0.085, 0.055, 0.032]); lea = lea * (0.66 + 0.34 * sm(0, 34, e))[..., None]
    p.over(np.clip(lea, 0, 1), np.ones((h, w), np.float32))
    wear = np.clip(0.80 + 0.45 * fbm(h, w, 11 * D, 4, 12), 0.15, 1)
    cx, cy = W / 2, 131.5 if not belt else 128; wd = 1.5 if big else 1.0
    q = p.pen()      # tooled borders
    for ins, t in ((13.5, 1.0 * wd), (17.0, 0.55 * wd)):
        P = [(ins, ins), (W - ins, ins), (W - ins, H - ins), (ins, H - ins)]; q.line(P, t, 3 + int(ins), 0.12, 0.25, closed=True)
    # a spray in each corner of the panel
    for sx in (1, -1):
        for sy in (1, -1):
            X = lambda a, b: (W / 2 + sx * (a - W / 2), H / 2 + sy * (b - H / 2))
            q.line([X(20, 34), X(22, 27), X(27, 22), X(34, 20)], 0.9 * wd, 5, 0.1, 0.3)
            for a, b, c, d in ((22, 29, 29, 33), (25, 24, 33, 28), (29, 21.6, 39, 23.5)): q.line([X(a, b), X((a + c) / 2 + 1, (b + d) / 2 - 1.4), X(c, d)], 1.5 * wd, 6, 0.05, 0.2, taper=True)
    R = 58; ring = [(cx + np.cos(a) * R, cy + np.sin(a) * R) for a in np.linspace(0, 6.283, 90)]; q.line(ring, 1.25 * wd, 7, 0.12, 0.3, closed=True)
    ring = [(cx + np.cos(a) * (R - 5.5), cy + np.sin(a) * (R - 5.5)) for a in np.linspace(0, 6.283, 90)]; q.line(ring, 0.55 * wd, 8, 0.12, 0.3, closed=True)
    if not big:
        for i in range(72):
            a = i * np.pi / 36; r1 = R - 5.0; r2 = R - (1.2 if i % 6 else 1.0); q.line([(cx + np.cos(a) * r1, cy + np.sin(a) * r1), (cx + np.cos(a) * (r2 - 1.4), cy + np.sin(a) * (r2 - 1.4))], 0.5, i, 0, 0.2)
        for i in range(6):   # rays between the courses
            a = -np.pi / 2 + (i + 0.5) * np.pi / 3; q.line([(cx + np.cos(a) * (R + 5), cy + np.sin(a) * (R + 5)), (cx + np.cos(a) * (R + 13), cy + np.sin(a) * (R + 13))], 1.6, i, 0.05, 0.3, taper=True)
    tool(p, q.get(), wear)
    if belt:
        by, br = 141.0, 26.0; nb = by - 24
        body = [(cx - 8.5, nb - 24)] + [(cx - 8.5, nb - 2)] + [(cx + np.cos(a) * br, by + np.sin(a) * br) for a in np.linspace(np.pi * 1.5 - 0.42, np.pi * 1.5 - 0.42 - 6.283 + 0.84, 44)] + [(cx + 8.5, nb - 2), (cx + 8.5, nb - 24)]
        m = p.pen().poly(body).get(); p.over(col("131a10"), m * 0.92); liq = m * (y > by - 5) ; p.over(col("5c7d3a")[None, None] * (0.7 + 0.5 * np.exp(-((x - cx + 9) ** 2 + (y - by - 2) ** 2) / 180))[..., None], liq * 0.9)
        q = p.pen().line(body, 1.9, 21, 0.1, 0.25, closed=True).line([(cx - 13, nb - 24.5), (cx + 13, nb - 24.5)], 2.6, 22, 0.1, 0.2); q.line([(cx - 16, by - 11), (cx - 19.5, by - 2), (cx - 18, by + 8)], 1.3, 23, 0.1, 0.3, taper=True)
        q.poly([(cx - 5.5, nb - 35), (cx + 5.5, nb - 35), (cx + 6.5, nb - 26), (cx - 6.5, nb - 26)]); tool(p, q.get(), np.maximum(wear, 0.75))
    else:
        dw, top, bot = 25.0, cy - 9, cy + 40        # the door: a round arch, planks behind it
        arch = [(cx - dw, bot)] + [(cx - np.cos(a) * dw, top - np.sin(a) * dw) for a in np.linspace(0, np.pi, 30)] + [(cx + dw, bot)]
        m = p.pen().poly(arch).get(); d, fc = rim(m)
        if big: p.over(col("120b07"), m)
        else:
            wd_ = wood(h, w, 31, "4a3120", False); pl = np.abs(((x - cx + 100) % 10) - 5); p.over(np.clip(wd_ * (0.95 - 0.75 * (pl > 4.55))[..., None] * (0.55 + 0.45 * sm(0, 7, d))[..., None], 0, 1), m)
            q = p.pen()
            for yy in (cy - 6, cy + 24): q.poly([(cx - dw, yy - 1.7), (cx + 11, yy - 1.2), (cx + 16, yy - 3.3), (cx + 20, yy), (cx + 16, yy + 3.3), (cx + 11, yy + 1.2), (cx - dw, yy + 1.7)])
            s = q.get(); p.ink(blur(shift(s, 0.6 * D, 0.8 * D), 0.4 * D) * m, 0.7); p.over(np.clip(iron(h, w, 33, "5a5c62", 0.6), 0, 1), s * m); p.ink(np.clip(blur(s, 0.3 * D) * 1.7, 0, 1) * (1 - s) * m, 0.7)
            q = p.pen().circle(cx + 14.5, cy + 9, 5.0); s = q.get(); p.over(col("6b6d72")[None, None] * (1 - 0.35 * ((y - cy - 9) / 5))[..., None], s); p.ink(p.pen().line([(cx + 14.5 + np.cos(a) * 5, cy + 9 + np.sin(a) * 5) for a in np.linspace(0, 6.283, 30)], 0.9, 3, 0, 0.3, closed=True).get(), 0.95)
            p.ink(p.pen().circle(cx + 14.5, cy + 7.8, 1.5).poly([(cx + 13.7, cy + 8), (cx + 15.3, cy + 8), (cx + 16.2, cy + 12.2), (cx + 12.8, cy + 12.2)]).get(), 1)
        q = p.pen(); q.line(arch, 2.0 * wd, 24, 0.1, 0.25, closed=True)
        a2 = [(cx - dw - 5, bot)] + [(cx - np.cos(a) * (dw + 5), top - np.sin(a) * (dw + 5)) for a in np.linspace(0, np.pi, 34)] + [(cx + dw + 5, bot)]; q.line(a2, 0.8 * wd, 25, 0.1, 0.25); q.line([(cx - dw - 8, bot + 0.6), (cx + dw + 8, bot + 0.6)], 2.2 * wd, 26, 0.1, 0.25)
        tool(p, q.get(), np.maximum(wear, 0.7))
        for i in range(0 if big else 9):      # the arch's stones
            a = np.pi * (i + 0.5) / 9; q = p.pen().line([(cx - np.cos(a) * (dw + 1.4), top - np.sin(a) * (dw + 1.4)), (cx - np.cos(a) * (dw + 4.6), top - np.sin(a) * (dw + 4.6))], 0.55, i, 0, 0.2); tool(p, q.get(), wear, a=0.8)
    for i, c in enumerate(COURSE):      # the courses, set as stones in the ring
        a = -np.pi / 2 + i * np.pi / 3; gx_, gy_ = cx + np.cos(a) * R, cy + np.sin(a) * R; r = 7.6 if big else 5.4
        s = p.pen().circle(gx_, gy_, r + 1.9).get(); d, fc = rim(s); p.ink(blur(shift(s, 0.5 * D, 0.9 * D), 0.6 * D), 0.6)
        p.over(np.clip(col("a98a4e")[None, None] * (0.72 + 0.6 * fc * np.exp(-d / 1.2))[..., None], 0, 1), s)
        g = p.pen().circle(gx_, gy_, r).get(); k = np.hypot(x - gx_ + r * 0.35, y - gy_ + r * 0.4) / r
        p.over(np.clip(col(c)[None, None] * (1.12 - 0.62 * np.clip(k, 0, 1.3))[..., None] + 0.55 * np.exp(-(k / 0.22) ** 2)[..., None], 0, 1), g)
        p.ink(p.pen().line([(gx_ + np.cos(t) * r, gy_ + np.sin(t) * r) for t in np.linspace(0, 6.283, 36)], 1.0, i, 0, 0.3, closed=True).get(), 0.95); p.ink(p.pen().line([(gx_ + np.cos(t) * (r + 1.9), gy_ + np.sin(t) * (r + 1.9)) for t in np.linspace(0, 6.283, 36)], 0.9, i + 9, 0, 0.3, closed=True).get(), 0.95)
    tool(p, text(w, h, "Ostium", cx, 218 if not big else 219, 27 if not big else 31), np.maximum(wear, 0.62))
    # the iron edge and its corner plates
    o = p.pen().poly([(0, 0), (W, 0), (W, H), (0, H)]).get(); inn = p.pen().poly([(6, 6), (W - 6, 6), (W - 6, H - 6), (6, H - 6)]).get(); fr = o * (1 - inn)
    for sx in (0, 1):
        for sy in (0, 1):
            X = lambda a, b: (a if not sx else W - a, b if not sy else H - b); fr = np.maximum(fr, p.pen().poly([X(0, 0), X(20, 0), X(20, 6), X(13, 9), X(9, 13), X(6, 20), X(0, 20)]).get())
    d, fc = rim(np.pad(fr, 2)[2:-2, 2:-2]); ir = iron(h, w, 41, "5d6068", 0.45)
    p.ink(np.clip(blur(shift(fr, 0.8 * D, 1.2 * D), 1.0 * D) - fr, 0, 1), 0.75)
    d2 = np.minimum(d, e); p.over(np.clip(ir * (1 + 0.55 * np.exp(-np.maximum(e, 0) / 1.1) * ((x < y * W / H) | (y < 6)) * (x < W - 6) - 0.45 * np.exp(-d / 1.3) * (fc < 0))[..., None], 0, 1), fr)
    p.ink(np.clip(blur(fr, 0.42 * D) * 2.2 - 0.25, 0, 1) * (1 - fr), 0.9); p.ink((e < 0.75).astype(np.float32), 0.9)
    for sx in (0, 1):
        for sy in (0, 1):
            X = lambda a, b: (a if not sx else W - a, b if not sy else H - b); c = X(8, 8); s = p.pen().circle(*c, 2.5).get(); p.ink(blur(shift(s, .5 * D, .8 * D), .4 * D), .8); d, fc = rim(s); p.over(np.clip(col("8b8e96")[None, None] * (0.75 + 0.8 * fc * np.exp(-d))[..., None], 0, 1), s); p.ink(p.pen().line([(c[0] + np.cos(t) * 2.5, c[1] + np.sin(t) * 2.5) for t in np.linspace(0, 6.283, 20)], 0.75, 5, 0, 0.2, closed=True).get(), 0.95)
    return p

def pile(kind):
    # shown at 70 x 95 times 1.2: drawn for a card of 186 x 252 and brought down
    density(4.0); p = board(kind); im = np.dstack([p.rgb, p.a]); density(2.5)
    return cv2.resize(im, (350, 475), interpolation=cv2.INTER_AREA)

def put(im, rel):
    f = os.path.join(ROOT, rel); os.makedirs(os.path.dirname(f), exist_ok=True)
    cv2.imwrite(f, cv2.cvtColor((np.clip(im, 0, 1) * 255 + 0.5).astype(np.uint8), cv2.COLOR_RGBA2BGRA)); print("wrote", rel, im.shape[1], im.shape[0])

def charred(im):
    """burnt as an exhausted card burns (shaders/card_fx): bitten rim, holes, char, scald, an ember where it stopped"""
    h, w = im.shape[:2]; y, x = np.mgrid[0:h, 0:w].astype(np.float32); s = w / 140.0; half = w * 0.5
    fine = 0.5 + 0.26 * fbm(h, w, 7 * s, 4, 41); broad = 0.5 + 0.3 * fbm(h, w, 26 * s, 3, 43); mid = 0.5 + 0.28 * fbm(h, w, 13 * s, 4, 47)
    b = np.minimum(np.minimum(x, y), np.minimum(w - 1 - x, h - 1 - y)) / half + (fine - 0.5) * 0.12 + (broad - 0.5) * 0.04
    for nx, ny, dep, wi in ((140, 6, .20, .17), (44, 0, .15, .10), (140, 118, .13, .09), (0, 160, .17, .13), (88, 190, .12, .08), (0, 52, .09, .07)): b = b - dep * np.exp(-(np.hypot(x - nx * s, y - ny * s) / (w * wi)) ** 2)
    ho = np.full_like(b, 9.0)
    for hx, hy, hr, sx in ((112, 42, 8.0, 1.35), (24, 130, 6.0, .75), (113, 160, 4.0, 1.2), (34, 31, 3.0, .8), (97, 178, 2.6, 1.5)): ho = np.minimum(ho, (np.hypot((x - hx * s) / sx, y - hy * s) - hr * s) / half + (fine - .5) * .22 + .052)
    byh = ho < b; b = np.minimum(b, ho); g = 0.052; a = im[..., :3].copy(); al = sm(g - .010, g + .010, b)
    gr = a.mean(2, keepdims=True); a = (a * .6 + gr * .4) * .8 * (1 - .4 * sm(.56, .80, broad))[..., None]
    k = 1 - sm(g + .02, g + .26, b + (fine - .5) * .2); a = a * (1 - .94 * k[..., None]) + col("120905") * (.94 * k[..., None])
    sc = (1 - sm(g + .16, g + .46, b + (mid - .5) * .24)) * (1 - k); a = a * (1 - .5 * sc[..., None]) + col("3f2412") * (.5 * sc[..., None])
    e = sm(g - .004, g + .004, b) * (1 - sm(g + .012, g + .034, b)) * np.where(byh, sm(.5, .66, mid) * .8, 1 - .9 * sm(.58, .68, fine) * sm(.4, .55, mid)); a = a * (1 - .9 * e[..., None]) + col("c05c1c") * (.9 * e[..., None])
    ash = k * sm(.62, .82, fine) * (1 - e); a = a * (1 - .3 * ash[..., None]) + col("605c58") * (.3 * ash[..., None])
    return np.dstack([a, al])

def empty():
    """a hollow worn into the table's dark by the cards that lie there, its corners marked with a knife"""
    density(4.17); W, H = 84, 114; p = Pic(W, H); h, w = px(H), px(W); m = p.pen().poly([(3, 3), (W - 3, 3), (W - 3, H - 3), (3, H - 3)]).get(); d, fc = rim(m)
    p.over((0.02, 0.014, 0.01), m * (0.30 + 0.30 * np.exp(-d / 5.0) * np.clip(fc + .35, 0, 1)) * (0.85 + 0.3 * fbm(h, w, 12 * D, 3, 4)))
    q = p.pen()
    for sx in (0, 1):
        for sy in (0, 1):
            X = lambda a, b: (a if not sx else W - a, b if not sy else H - b); q.line([X(3, 19), X(3.2, 3), X(17, 3)], 1.25, 3 + sx + 2 * sy, 0.3, 0.6).line([X(6, 13), X(6, 6), X(12, 6)], 0.5, 9 + sx, 0.2, 0.5)
    for i, t in enumerate((0.36, 0.5, 0.64)): q.line([(3, H * t), (3, H * t + 5)], 0.6, i, 0.1, 0.4, 0.8).line([(W - 3, H * t), (W - 3, H * t + 5)], 0.6, i + 5, 0.1, 0.4, 0.8)
    s = q.get(); p.ink(shift(s, 0.5 * D, 0.6 * D), 0.7); p.over(np.clip(col("b9a988")[None, None] * (0.8 + 0.3 * grain(h, w, .8, .8, 6))[..., None], 0, 1), s * 0.62); p.save("card/pile_empty.png"); density(2.5)

def rubric():
    density(4.0); W, H = 186, 252; p = Pic(W, H); q = p.pen(); RED = np.array([0.60, 0.13, 0.085], np.float32)
    x0, x1, y0, y1 = 9.4, W - 9.4, 133.0, H - 8.7
    for sx in (1, -1):
        X = lambda a: a if sx == 1 else W - a; s = 40 + sx
        # the side stroke: begins in a curl beside the type line, ends in the foot flourish
        q.line([(X(x0 + 5.5), y0 + 1.5), (X(x0 + 4.4), y0 - 1.8), (X(x0 + 1.4), y0 - 1.2), (X(x0 + .2), y0 + 3), (X(x0), y0 + 12), (X(x0 + .1), y1 - 22), (X(x0), y1 - 9)], 0.95, s, 0.15, 0.4)
        q.line([(X(x0), y1 - 12), (X(x0 + .6), y1 - 4), (X(x0 + 4), y1 - .4), (X(x0 + 14), y1)], 0.95, s + 2, 0.1, 0.35)
        # foot: two leaves and a curl, inside the corner
        leaf = lambda P, w: q.line(P, w, s + int(P[0][0]), 0.05, 0.15, taper=True)
        leaf([(X(x0 + 1), y1 - 6), (X(x0 + 4.2), y1 - 9), (X(x0 + 5.2), y1 - 14)], 2.5); leaf([(X(x0 + 4), y1 - 1.6), (X(x0 + 8.6), y1 - 4.6), (X(x0 + 14), y1 - 5)], 2.5)
        q.line([(X(x0 + 3), y1 - 3.5), (X(x0 + 6.6), y1 - 6.4), (X(x0 + 9.4), y1 - 8), (X(x0 + 9.6), y1 - 10.4), (X(x0 + 7.8), y1 - 10.6)], 0.7, s + 4, 0.05, 0.3); q.circle(X(x0 + 7.9), y1 - 10.4, 0.85)
        for i in range(3): q.circle(X(x0 + 17.5 + i * 3.2), y1, 0.75 - i * .15)
    q.line([(x0 + 28, y1), (W / 2 - 7, y1 + .1)], 0.75, 60, 0.12, 0.4, taper=False).line([(W / 2 + 7, y1 + .1), (x1 - 28, y1)], 0.75, 61, 0.12, 0.4)
    q.poly([(W / 2 - 3.6, y1), (W / 2, y1 - 2.6), (W / 2 + 3.6, y1), (W / 2, y1 + 2.6)])
    m = q.get(); h, w = m.shape; p.over(np.clip(RED[None, None] * (0.92 + 0.16 * fbm(h, w, 5 * D, 3, 7))[..., None], 0, 1), m * (0.90 + 0.12 * grain(h, w, 1, 1, 3).clip(-1, 1))); p.save("card/rubric.png"); density(2.5)

def shield():
    density(5.0); W, H = 34, 38; p = Pic(W, H); h, w = px(H), px(W); c = W / 2
    side = [(15.0, 0), (15.2, 8), (14.4, 16), (11.6, 23.5), (6.5, 29.6), (0, 33.6)]; T = 2.6
    pts = [(c + a, T + b) for a, b in side] + [(c - a, T + b) for a, b in side[::-1][1:]] + [(c - 7, T + 1.3), (c, T - .3), (c + 7, T + 1.3)]
    m = p.pen().poly(pts).get(); p.over((.02, .014, .01), blur(shift(m, .8 * D, 1.5 * D), 1.1 * D) * .6); d, fc = rim(m); y, x = np.mgrid[0:h, 0:w].astype(np.float32) / D
    p.over(np.clip(iron(h, w, 5, "7b7f88", .35) * (1 + .7 * np.exp(-d / .9) * np.clip(fc, 0, 1) - .5 * np.exp(-d / 1.4) * np.clip(-fc, 0, 1))[..., None], 0, 1), m)
    f = (d > 3.1).astype(np.float32); f = blur(f, .25 * D); fd = d - 3.1; bl = col("35506f")[None, None] * (1.1 + .12 * fbm(h, w, 7 * D, 4, 6) - .22 * (y / H) + .10 * (x < c) - .42 * np.exp(-np.maximum(fd, 0) / 1.3) * np.clip(fc + .2, 0, 1))[..., None]
    p.over(np.clip(bl, 0, 1), f); p.ink(np.exp(-((d - 3.1) / .42) ** 2), .8); p.ink(p.pen().line(pts, 1.5, 3, 0, .35, closed=True).get(), .96)
    for a, b in ((-12.4, 5.2), (12.4, 5.2), (-9.8, 21), (9.8, 21), (0, 31.4)): p.over(col("c3c6cc"), p.pen().circle(c + a, b + .6, .8).get()); p.ink(p.pen().line([(c + a + np.cos(t) * .95, b + .6 + np.sin(t) * .95) for t in np.linspace(0, 6.283, 12)], .4, 4, 0, .2, closed=True).get(), .9)
    hp = p.pen(); hatch(hp, c + 11, 12, c + 3, 30, 11, -4.6, 1.4, 8, .5); p.ink(hp.get() * f, .45); p.save("mark/shield.png"); density(2.5)

def armour():
    """the front of a breastplate, for the Armor on a vial's neck: light rim, neck, arm holes, a ridge and the waist's flare"""
    density(8.0); W, H = 22, 26; p = Pic(W, H); h, w = px(H), px(W); c = W / 2
    side = [(3.6, 2.4), (4.6, 1.6), (7.4, 2.6), (6.2, 6.4), (7.0, 9.6), (9.0, 11.6), (8.6, 15.0), (6.8, 18.4), (8.0, 23.2), (4.2, 24.0), (0, 24.4)]
    pts = [(c + a, b) for a, b in side] + [(c - a, b) for a, b in side[::-1][1:]] + [(c - 2.2, 4.8), (c, 5.6), (c + 2.2, 4.8)]
    m = p.pen().poly(pts).get(); p.over((.02, .014, .01), blur(shift(m, .5 * D, .9 * D), .8 * D) * .7); p.ink(np.clip(blur(m, .45 * D) * 2.4, 0, 1), .97); d, fc = rim(m); y, x = np.mgrid[0:h, 0:w].astype(np.float32) / D
    p.over(np.clip(iron(h, w, 5, "a7abb3", .12) * (1.06 - .030 * (x - c) + .45 * np.exp(-d / .8) * np.clip(fc, 0, 1) - .38 * np.exp(-d / 1.2) * np.clip(-fc, 0, 1))[..., None], 0, 1), m)
    p.ink(p.pen().line([(c, 6.4), (c + .2, 17.6)], .9, 3, 0, .2).line([(c - 6.6, 18.6), (c, 19.8), (c + 6.6, 18.6)], 1.1, 4, 0, .2).get() * m, .85); p.over((1, 1, 1), p.pen().line([(c - .9, 7), (c - .8, 17)], .8, 5, 0, .2).get() * m * .55); p.save("mark/armour.png"); density(2.5)

def slider():
    density(5.0)
    for name, k in (("knob", 1.0), ("knob_hover", 1.2)):
        S = 26; p = Pic(S, S); h = px(S); c = S / 2; a = np.linspace(0, 6.283, 50); pts = [(c + np.cos(t) * (9.2 + .35 * np.sin(5 * t)), c + np.sin(t) * (9.2 + .3 * np.cos(4 * t))) for t in a]; m = p.pen().poly(pts).get(); p.over((.02, .012, .01), blur(shift(m, .6 * D, 1.4 * D), 1.0 * D) * .55)
        y, x = np.mgrid[0:h, 0:h].astype(np.float32) / D; q = np.hypot(x - c + 3, y - c + 3.4) / 12; p.over(np.clip(col("9a1d14")[None, None] * k * (1.25 - .75 * q)[..., None] + .55 * np.exp(-((np.hypot(x - c + 3.4, y - c + 3.8) / 1.7) ** 2))[..., None], 0, 1), m)
        p.ink(p.pen().line([(c + np.cos(t) * 5.6, c + np.sin(t) * 5.6) for t in a], .6, 3, .1, .4, closed=True).get(), .5); hp = p.pen(); hatch(hp, c + 6.4, c + 2, c + 1, c + 7, 6, -2.6, -.6, 5, .45); p.ink(hp.get(), .6); p.ink(p.pen().line(pts, 1.35, 3, 0, .35, closed=True).get(), .96); p.save("mark/%s.png" % name)
    density(2.5)

if __name__ == "__main__":
    def back(): density(4.0); board("back").save("card/back.png"); density(2.5)
    def piles(): a = pile("pile"); put(a, "card/pile_back.png"); put(charred(a), "card/pile_back_charred.png"); put(pile("belt"), "card/pile_back_belt.png")
    J = {"back": back, "piles": piles, "empty": empty, "rubric": rubric, "shield": shield, "armour": armour, "slider": slider}
    for w in sys.argv[1:] or J: J[w]()
