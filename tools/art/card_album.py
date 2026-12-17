#!/usr/bin/env python3
"""Card album art (2026-12-17): the horn-pocket album in Brother Lucan's Scriptorium.

Draws every picture the album screen (scripts/card_album.gd) uses into assets/art/ui/album/:
  desk.jpg         the scriptorium desk the album lies open on (1x, painted past the 1600x1000 stage)
  album.png        the open album: tooled leather boards, brass corners, page block, two vellum pages with
                   eighteen sewn horn pockets, the gutter and the bookmark ribbons (2x)
  horn.png         one horn pane, laid over whatever is in a pocket (2x)
  pencil.png       Lucan's pencil outline of a card not yet set down, inside an empty pocket (2x)
  note.png         the sealed note tucked into the pocket of a card still to be earned (2x)
  tab.png / tab_on.png   a leather index tongue on the fore-edge, at rest and opened (2x)
  curl_l.png / curl_r.png  the lifted bottom corner of each page, to turn it (2x)
  coin_<k>.png     the rarity tokens, struck in the card frames' own metals (2x)
  slip.png         the vellum slip that holds a card's record when it is lifted out (2x)
  emblem_<k>.png   tab emblems for the non-calling sections (2x)
  closed.png       the album shut, on the Scriptorium desk, the way into it (2x)
  ring.png         the iron ring that closes the album (2x)
Layout numbers here are the album's stage coordinates and must match scripts/card_album.gd (L_* constants).
Light: the game's key light (data/lighting.json key_dir), from the upper left, toward the viewer.
Run: python3 tools/art/card_album.py   (needs numpy, opencv, cairocffi)
"""
import math, os, sys
import numpy as np
import cv2
import cairocffi as cairo

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "assets", "art", "ui", "album")
S = 2                                  # pixels per stage px for the crisp pieces
LIGHT = np.array([-0.55, -0.62, 0.56]); LIGHT /= np.linalg.norm(LIGHT)
RNG = np.random.default_rng(1217)

# ---------------------------------------------------------------- layout (stage px), shared with card_album.gd
BOOK = (112, 92, 1392, 888)            # boards
SPINE = 752
PAGE_L = (132, 110, 744, 870)
PAGE_R = (760, 110, 1372, 870)
POCKET = (152, 204)                    # pocket (horn pane) size
POCKET_STEP = (164, 216)
POCKETS_L0 = (192, 168)
POCKETS_R0 = (832, 168)
CARD_IN_POCKET = (10, 6, 132, 179)     # where a card sits in its pocket (x, y, w, h): inside the stitching
CANVAS = (88, 70, 1424, 920)           # album.png covers this stage rect

# ---------------------------------------------------------------- helpers
def fbm(h, w, scale, oct=5, seed=None, aniso=(1.0, 1.0)):
    rng = np.random.default_rng(seed) if seed is not None else RNG
    out = np.zeros((h, w), np.float32); amp = 1.0; tot = 0.0
    for o in range(oct):
        sh = max(2, int(h / (scale * aniso[1]) * 2 ** o) + 2)
        sw = max(2, int(w / (scale * aniso[0]) * 2 ** o) + 2)
        n = rng.random((sh, sw)).astype(np.float32)
        out += cv2.resize(n, (w, h), interpolation=cv2.INTER_CUBIC) * amp
        tot += amp; amp *= 0.5
    out /= tot
    return (out - out.min()) / (np.ptp(out) + 1e-6)

def shade(height, strength=1.0, light=LIGHT):
    gx = cv2.Sobel(height, cv2.CV_32F, 1, 0, ksize=3) * strength
    gy = cv2.Sobel(height, cv2.CV_32F, 0, 1, ksize=3) * strength
    n = np.dstack([-gx, -gy, np.ones_like(height)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    return np.clip((n * light).sum(axis=2), 0, 1)

def mask_from(draw, w, h):
    surf = cairo.ImageSurface(cairo.FORMAT_A8, w, h)
    ctx = cairo.Context(surf)
    ctx.set_antialias(cairo.ANTIALIAS_BEST)
    draw(ctx)
    a = np.frombuffer(surf.get_data(), np.uint8).reshape(h, surf.get_stride())[:, :w]
    return a.astype(np.float32) / 255.0

def rrect(ctx, x, y, w, h, r):
    ctx.new_sub_path()
    ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
    ctx.arc(x + r, y + r, r, math.pi, 3 * math.pi / 2)
    ctx.close_path()

def over(dst, rgb, a):
    """composite colour rgb (HxWx3 or 3) with alpha a (HxW) over dst RGBA float image"""
    a = np.clip(a, 0, 1)[..., None]
    if np.ndim(rgb) == 1:
        rgb = np.array(rgb, np.float32)[None, None, :]
    da = dst[..., 3:4]
    oa = a + da * (1 - a)
    dst[..., :3] = np.where(oa > 1e-5, (rgb * a + dst[..., :3] * da * (1 - a)) / np.maximum(oa, 1e-5), dst[..., :3])
    dst[..., 3:4] = oa

def save_png(img, name):
    os.makedirs(OUT, exist_ok=True)
    u8 = (np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)
    bgra = cv2.cvtColor(u8, cv2.COLOR_RGBA2BGRA)
    cv2.imwrite(os.path.join(OUT, name), bgra, [cv2.IMWRITE_PNG_COMPRESSION, 6])
    print("wrote", name, img.shape[1], "x", img.shape[0])

def col(hexs):
    hexs = hexs.lstrip("#")
    return np.array([int(hexs[i:i + 2], 16) / 255.0 for i in (0, 2, 4)], np.float32)

def blur(a, r):
    k = int(r) * 2 + 1
    return cv2.GaussianBlur(a, (k, k), r / 2.0)

# ---------------------------------------------------------------- materials
def leather(h, w, base, seed):
    mott = fbm(h, w, 90 * S, 5, seed)
    fine = fbm(h, w, 6 * S, 2, seed + 1)
    pores = (fbm(h, w, 1.6 * S, 1, seed + 2) > 0.72).astype(np.float32)
    crease = np.abs(fbm(h, w, 40 * S, 4, seed + 3) - 0.5)
    crease = np.clip(1 - crease * 18, 0, 1) ** 5
    height = mott * 0.6 + fine * 0.25 - pores * 0.12 - crease * 0.2
    rgb = base[None, None, :] * (0.72 + 0.5 * mott[..., None]) * (0.9 + 0.2 * fine[..., None])
    rgb = rgb * (1 - 0.16 * crease[..., None]) * (1 - 0.15 * pores[..., None])
    return rgb, height

def vellum(h, w, seed):
    base = col("ecd8ae")
    mott = fbm(h, w, 160 * S, 5, seed)
    stain = np.clip((fbm(h, w, 90 * S, 4, seed + 1) - 0.66) * 3, 0, 1)
    fib = fbm(h, w, 2.2 * S, 2, seed + 2, aniso=(2.2, 0.8)) * 0.6 + fbm(h, w, 2.2 * S, 2, seed + 4, aniso=(0.8, 2.2)) * 0.4
    rgb = base[None, None, :] * (0.9 + 0.14 * mott[..., None])
    rgb = rgb * (1 - 0.12 * stain[..., None] * np.array([0.6, 0.85, 1.2])[None, None, :])
    rgb = rgb * (0.985 + 0.03 * fib[..., None])
    # foxing: small rusty spots, few
    fox = np.zeros((h, w), np.float32)
    for _ in range(int(h * w / (220000 * S * S)) + 3):
        x, y = RNG.integers(0, w), RNG.integers(0, h)
        r = RNG.uniform(1.0, 3.2) * S
        cv2.circle(fox, (int(x), int(y)), int(r), 1.0, -1, cv2.LINE_AA)
    fox = blur(fox, 1.2 * S) * (0.25 + 0.5 * mott)
    rgb = rgb * (1 - fox[..., None] * np.array([0.25, 0.45, 0.6])[None, None, :])
    return rgb, mott * 0.4 + fib * 0.08

def wood(h, w, seed, scale=1):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    warp = fbm(h, w, 220 * scale, 4, seed) * 60 * scale
    plank = 210 * scale
    idx = (y // plank)
    grain = np.sin((y + warp + idx * 37) / (3.2 * scale) + fbm(h, w, 60 * scale, 3, seed + 1) * 9)
    grain = (grain * 0.5 + 0.5) ** 2 * 0.45 + fbm(h, w, 3 * scale, 2, seed + 3, aniso=(8, 0.6)) * 0.55
    seams = np.clip(1 - np.abs((y % plank) - 1) / (2.0 * scale), 0, 1)
    tone = fbm(h, w, 400 * scale, 3, seed + 2)
    ptone = (np.sin(idx * 12.9898) * 43758.5453) % 1.0
    base = col("3a2618")
    rgb = base[None, None, :] * (0.65 + 0.35 * tone[..., None] + 0.2 * ptone[..., None]) * (0.86 + 0.2 * grain[..., None])
    rgb = rgb * (1 - 0.6 * seams[..., None])
    return rgb

def metal(h, w, a, b, height, spec=1.0, exp=18.0, grain=0.12, seed=7):
    n = shade(height, 3.0)
    gr = fbm(h, w, 2.5 * S, 2, seed)
    d = np.clip(n, 0, 1)
    base = b[None, None, :] + (a - b)[None, None, :] * d[..., None]
    r = np.array([0, 0, 1.0]) * 2 * 0 + 0
    # specular from the half vector of light and view (view straight down)
    hv = LIGHT + np.array([0, 0, 1.0]); hv /= np.linalg.norm(hv)
    gx = cv2.Sobel(height, cv2.CV_32F, 1, 0, ksize=3) * 3.0
    gy = cv2.Sobel(height, cv2.CV_32F, 0, 1, ksize=3) * 3.0
    nn = np.dstack([-gx, -gy, np.ones_like(height)]); nn /= np.linalg.norm(nn, axis=2, keepdims=True)
    sp = np.clip((nn * hv).sum(axis=2), 0, 1) ** exp * spec
    rgb = base * (1 - grain + grain * 2 * gr[..., None]) + sp[..., None] * 0.9
    return np.clip(rgb, 0, 1)

def stitch_line(ctx, pts, step, gap, width, thread=(0.86, 0.80, 0.66), dark=(0.18, 0.12, 0.08)):
    """sewn running stitch along a polyline, with holes at each end and a shaded thread"""
    segs = []
    for i in range(len(pts) - 1):
        x0, y0 = pts[i]; x1, y1 = pts[i + 1]
        L = math.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0) / L, (y1 - y0) / L
        t = 0.0
        while t + step <= L:
            segs.append((x0 + ux * t, y0 + uy * t, x0 + ux * (t + step), y0 + uy * (t + step)))
            t += step + gap
    for (ax, ay, bx, by) in segs:
        for (hx, hy) in ((ax, ay), (bx, by)):
            ctx.set_source_rgba(*dark, 0.75)
            ctx.arc(hx, hy, width * 0.62, 0, 2 * math.pi); ctx.fill()
        ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        ctx.set_source_rgba(*dark, 0.55); ctx.set_line_width(width * 1.25)
        ctx.move_to(ax + 0.6 * S, ay + 0.8 * S); ctx.line_to(bx + 0.6 * S, by + 0.8 * S); ctx.stroke()
        ctx.set_source_rgba(*thread, 1.0); ctx.set_line_width(width)
        ctx.move_to(ax, ay); ctx.line_to(bx, by); ctx.stroke()
        ctx.set_source_rgba(1, 0.97, 0.88, 0.55); ctx.set_line_width(width * 0.35)
        ctx.move_to(ax - 0.25 * width, ay - 0.35 * width); ctx.line_to(bx - 0.25 * width, by - 0.35 * width); ctx.stroke()

def rgba_from_cairo(surf, w, h):
    a = np.frombuffer(surf.get_data(), np.uint8).reshape(h, surf.get_stride() // 4, 4)[:, :w].astype(np.float32) / 255.0
    # cairo ARGB32 premultiplied, little endian BGRA
    al = a[..., 3:4]
    rgb = np.where(al > 0, a[..., [2, 1, 0]] / np.maximum(al, 1e-6), 0)
    return np.concatenate([rgb, al], axis=2)

def cairo_layer(w, h, draw):
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h)
    ctx = cairo.Context(surf); ctx.set_antialias(cairo.ANTIALIAS_BEST)
    draw(ctx)
    surf.flush()
    return rgba_from_cairo(surf, w, h)

def comp(dst, layer):
    over(dst, layer[..., :3], layer[..., 3])

# ---------------------------------------------------------------- the open album
def to_px(x, y):
    return ((x - CANVAS[0]) * S, (y - CANVAS[1]) * S)

def pocket_rects():
    out = []
    for (x0, y0) in (POCKETS_L0, POCKETS_R0):
        for j in range(3):
            for i in range(3):
                out.append((x0 + i * POCKET_STEP[0], y0 + j * POCKET_STEP[1], POCKET[0], POCKET[1]))
    return out

def page_path(ctx, page, left):
    x0, y0, x1, y1 = page
    gx = x1 if left else x0          # gutter side
    ox = x0 if left else x1          # outer side
    dip, lift = 7, 4
    p = lambda x, y: to_px(x, y)
    ctx.move_to(*p(ox, y0 + 1))
    # top edge bows down toward the gutter, where the leaves curve into the sewing
    ctx.curve_to(*p(ox + (gx - ox) * 0.55, y0 - 1), *p(gx - (gx - ox) * 0.08, y0 + 1), *p(gx, y0 + dip))
    ctx.line_to(*p(SPINE, y0 + dip + 2))
    ctx.line_to(*p(SPINE, y1 - lift - 2))
    ctx.line_to(*p(gx, y1 - lift))
    ctx.curve_to(*p(gx - (gx - ox) * 0.08, y1 - 1), *p(ox + (gx - ox) * 0.55, y1 + 1), *p(ox, y1 - 1))
    ctx.close_path()

def album():
    W = (CANVAS[2] - CANVAS[0]) * S; H = (CANVAS[3] - CANVAS[1]) * S
    img = np.zeros((H, W, 4), np.float32)
    bx0, by0 = to_px(BOOK[0], BOOK[1]); bx1, by1 = to_px(BOOK[2], BOOK[3])
    board = mask_from(lambda c: (rrect(c, bx0, by0, bx1 - bx0, by1 - by0, 12 * S), c.fill()), W, H)
    # contact shadow on the desk: a wide soft one and a tight dark one under the boards
    sh = blur(np.roll(np.roll(board, 14 * S, 0), 9 * S, 1), 22 * S) * 0.75
    sh2 = blur(np.roll(np.roll(board, 4 * S, 0), 2 * S, 1), 4 * S) * 0.6
    over(img, col("050302"), np.maximum(sh, sh2))
    # ---- boards: oxblood calf over oak, bevelled, with a blind-tooled double fillet
    rgb, hgt = leather(H, W, col("4b1d16"), 11)
    dist = cv2.distanceTransform((board > 0.5).astype(np.uint8), cv2.DIST_L2, 5).astype(np.float32)
    bevel = np.clip(dist / (7.0 * S), 0, 1) ** 0.6
    tool = np.zeros((H, W), np.float32)
    for inset in (9, 14):
        m = mask_from(lambda c, i=inset: (rrect(c, bx0 + i * S, by0 + i * S, bx1 - bx0 - 2 * i * S, by1 - by0 - 2 * i * S, 8 * S), c.set_line_width(1.6 * S), c.stroke()), W, H)
        tool = np.maximum(tool, m)
    height = hgt * 0.5 + bevel * 3.0 - blur(tool, 0.8 * S) * 1.1
    lit = shade(height, 1.4)
    wear = np.clip(1 - dist / (5.0 * S), 0, 1) * fbm(H, W, 8 * S, 3, 19)
    brgb = rgb * (0.45 + 0.85 * lit[..., None]) + wear[..., None] * col("8a5a40") * 0.35
    brgb = brgb * (1 - 0.35 * tool[..., None])
    over(img, brgb, board)
    # ---- brass corner pieces, riveted through the leather (under the leaves: only their rims show round the pages)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    cm = np.zeros((H, W), np.float32)
    cl = 66
    corners = [(BOOK[0], BOOK[1], 1, 1), (BOOK[2], BOOK[1], -1, 1), (BOOK[0], BOOK[3], 1, -1), (BOOK[2], BOOK[3], -1, -1)]
    def cshape(c, x, y, sx, sy, ins=0.0):
        c.move_to(*to_px(x + sx * ins, y + sy * ins))
        c.line_to(*to_px(x + sx * (cl - ins * 2.2), y + sy * ins))
        c.curve_to(*to_px(x + sx * (cl * 0.55), y + sy * (12 + ins)), *to_px(x + sx * (16 + ins), y + sy * (cl * 0.45)),
                   *to_px(x + sx * ins, y + sy * (cl - ins * 2.2)))
        c.close_path()
    for (x, y, sx, sy) in corners:
        cm = np.maximum(cm, mask_from(lambda c, x=x, y=y, sx=sx, sy=sy: (cshape(c, x, y, sx, sy), c.fill()), W, H))
    cdist = cv2.distanceTransform((cm > 0.5).astype(np.uint8), cv2.DIST_L2, 5).astype(np.float32) / S
    ch = np.clip(cdist / 3.0, 0, 1) ** 0.7 * 3.0
    eng = np.zeros((H, W), np.float32)
    for (x, y, sx, sy) in corners:
        eng = np.maximum(eng, mask_from(lambda c, x=x, y=y, sx=sx, sy=sy: (cshape(c, x, y, sx, sy, 6), c.set_line_width(1.0 * S), c.stroke()), W, H))
    rivet = np.zeros((H, W), np.float32)
    for (x, y, sx, sy) in corners:
        for (a, b) in ((14, 14), (40, 10), (10, 40)):
            px, py = to_px(x + sx * a, y + sy * b)
            d = np.sqrt((xx - px) ** 2 + (yy - py) ** 2) / S
            rivet = np.maximum(rivet, np.clip(1 - (d / 4.2) ** 2, 0, 1))
    ch = ch - blur(eng, 0.7 * S) * 0.9 + np.sqrt(rivet) * 2.5 + fbm(H, W, 9 * S, 2, 41) * 0.35
    brass = metal(H, W, col("c9a35a"), col("3d2a0c"), ch, spec=0.9, exp=28, grain=0.05)
    patina = fbm(H, W, 14 * S, 3, 43)
    brass = brass * (1 - 0.25 * np.clip(patina - 0.55, 0, 1)[..., None] * 3) + np.clip(patina - 0.7, 0, 1)[..., None] * col("3d5a3a") * 0.6
    csh = blur(np.roll(np.roll(cm, 3 * S, 0), 2 * S, 1), 2.5 * S) * 0.6
    over(img, col("120a05"), csh * board)
    over(img, brass, cm)
    # ---- page blocks: the edges of the leaves below each top page
    for page, left in ((PAGE_L, True), (PAGE_R, False)):
        for k in range(9, 0, -1):
            dx = (-1.35 if left else 1.35) * k * S; dy = 1.2 * k * S
            def pg(c, dx=dx, dy=dy, page=page, left=left):
                c.translate(dx, dy); page_path(c, page, left); c.fill()
            m = mask_from(pg, W, H)
            edge = mask_from(lambda c, dx=dx, dy=dy, page=page, left=left: (c.translate(dx, dy), page_path(c, page, left), c.set_line_width(0.7 * S), c.stroke()), W, H)
            tone = col("cdb88e") * (0.8 + 0.025 * (9 - k)) * (0.94 + 0.06 * (k % 2))
            over(img, tone, m)
            over(img, col("5f4a30"), edge * 0.7)
    # ---- the two top leaves
    vrgb, vh = vellum(H, W, 23)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    spx = (SPINE - CANVAS[0]) * S
    u = np.abs(xx - spx) / S                       # stage px from the spine
    rise = 1 - np.exp(-u / 46.0)                   # the leaf climbs out of the gutter and flattens
    cockle = fbm(H, W, 110 * S, 3, 29) * 0.5
    height = rise * 14.0 + cockle * 2.0 + vh * 0.6
    lit = shade(height, 1.0)
    lit = 0.62 + 0.5 * lit
    gutter = 1 - 0.62 * np.exp(-u / 20.0) - 0.18 * np.exp(-u / 70.0)
    for page, left in ((PAGE_L, True), (PAGE_R, False)):
        m = mask_from(lambda c, page=page, left=left: (page_path(c, page, left), c.fill()), W, H)
        dist = cv2.distanceTransform((m > 0.5).astype(np.uint8), cv2.DIST_L2, 5).astype(np.float32) / S
        grime = np.clip(1 - dist / 14.0, 0, 1) ** 2 * (0.6 + 0.4 * fbm(H, W, 20 * S, 3, 31))
        prgb = vrgb * lit[..., None] * gutter[..., None]
        prgb = prgb * (1 - 0.22 * grime[..., None] * np.array([0.7, 0.85, 1.0])[None, None, :])
        over(img, prgb, m)
    # ---- what Lucan ruled and pricked on each leaf, and the pressed bed of every pocket
    def ruling(c):
        for page, left in ((PAGE_L, True), (PAGE_R, False)):
            x0, y0, x1, y1 = page
            ix0 = x0 + (60 if left else 72) - 12; ix1 = x1 - (72 if left else 60) + 12
            for yv in (156, 160, 812, 816):
                c.set_source_rgba(0.55, 0.12, 0.09, 0.62); c.set_line_width(0.9 * S)
                c.move_to(*to_px(ix0, yv)); c.line_to(*to_px(ix1, yv)); c.stroke()
            ox = x0 + 24 if left else x1 - 24
            for k in range(26):
                yv = 168 + k * 24.6
                c.set_source_rgba(0.25, 0.17, 0.1, 0.55)
                c.arc(*to_px(ox + RNG.uniform(-0.6, 0.6), yv), 0.9 * S, 0, 2 * math.pi); c.fill()
    comp(img, cairo_layer(W, H, ruling))
    bed = np.zeros((H, W), np.float32)
    for (x, y, w, h) in pocket_rects():
        m = mask_from(lambda c, x=x, y=y, w=w, h=h: (rrect(c, *to_px(x + 2, y + 6), (w - 4) * S, (h - 8) * S, 3 * S), c.fill()), W, H)
        bed = np.maximum(bed, m)
    bedsh = blur(bed, 3 * S) - blur(np.roll(np.roll(bed, 2 * S, 0), 2 * S, 1), 2 * S) * 0.0
    over(img, col("3b2a18"), blur(bed, 2.5 * S) * 0.10)
    # ---- the sewing in the gutter and the headbands
    def sewing(c):
        for yv in (190, 330, 490, 650, 790):
            c.set_source_rgba(0.1, 0.06, 0.03, 0.8); c.arc(*to_px(SPINE, yv - 9), 1.1 * S, 0, 6.3); c.fill()
            c.arc(*to_px(SPINE, yv + 9), 1.1 * S, 0, 6.3); c.fill()
            c.set_source_rgba(0.82, 0.76, 0.6, 0.95); c.set_line_width(1.5 * S); c.set_line_cap(cairo.LINE_CAP_ROUND)
            c.move_to(*to_px(SPINE, yv - 9)); c.line_to(*to_px(SPINE, yv + 9)); c.stroke()
        c.set_source_rgba(0.06, 0.03, 0.02, 0.85); c.set_line_width(1.6 * S)
        c.move_to(*to_px(SPINE, 118)); c.line_to(*to_px(SPINE, 864)); c.stroke()
        for yb in (111, 867):
            # the headband: a little roll of silk worked over a core, red and gold, sitting proud of the leaves
            x0, x1 = SPINE - 13, SPINE + 13
            rrect(c, *to_px(x0, yb - 3.2), (x1 - x0) * S, 6.4 * S, 3.2 * S)
            c.set_source_rgba(0.12, 0.05, 0.03, 1); c.fill()
            c.save(); rrect(c, *to_px(x0 + 0.6, yb - 2.6), (x1 - x0 - 1.2) * S, 5.2 * S, 2.6 * S); c.clip()
            for k in range(14):
                xk = x0 + k * 2.0
                c.set_source_rgba(*((0.6, 0.12, 0.08) if k % 2 == 0 else (0.78, 0.6, 0.26)), 1)
                c.move_to(*to_px(xk, yb + 3)); c.line_to(*to_px(xk + 2.0, yb + 3)); c.line_to(*to_px(xk + 3.6, yb - 3)); c.line_to(*to_px(xk + 1.6, yb - 3)); c.close_path(); c.fill()
            g = cairo.LinearGradient(0, to_px(0, yb - 3)[1], 0, to_px(0, yb + 3)[1])
            g.add_color_stop_rgba(0, 1, 0.95, 0.8, 0.45); g.add_color_stop_rgba(0.45, 1, 1, 1, 0.0); g.add_color_stop_rgba(1, 0, 0, 0, 0.5)
            c.rectangle(*to_px(x0, yb - 3.2), (x1 - x0) * S, 6.4 * S); c.set_source(g); c.fill()
            c.restore()
    comp(img, cairo_layer(W, H, sewing))
    # ---- the two ribbons, out of the gutter's foot, over the board edge and onto the desk
    def ribbon(c, x_top, x_bot, y_end, rgbc, w=11):
        c.save()
        c.move_to(*to_px(x_top - w / 2, 846)); c.curve_to(*to_px(x_top - w / 2, 880), *to_px(x_bot - w / 2, 884), *to_px(x_bot - w / 2, y_end))
        c.line_to(*to_px(x_bot, y_end - 9)); c.line_to(*to_px(x_bot + w / 2, y_end))
        c.curve_to(*to_px(x_bot + w / 2, 884), *to_px(x_top + w / 2, 880), *to_px(x_top + w / 2, 846)); c.close_path()
        c.set_source_rgba(*rgbc, 1); c.fill_preserve()
        c.set_source_rgba(0, 0, 0, 0.55); c.set_line_width(0.9 * S); c.stroke()
        c.restore()
    rl = cairo_layer(W, H, lambda c: (ribbon(c, SPINE - 5, SPINE - 24, 912, (0.5, 0.08, 0.06)), ribbon(c, SPINE + 6, SPINE + 19, 905, (0.66, 0.5, 0.16))))
    rm = rl[..., 3]
    ribh = fbm(H, W, 2 * S, 1, 51, aniso=(0.2, 6)) * 0.5 + blur(rm, 2 * S) * 2.0
    rl[..., :3] *= (0.55 + 0.6 * shade(ribh, 1.0))[..., None]
    rsh = blur(np.roll(np.roll(rm, 4 * S, 0), 3 * S, 1), 3 * S) * 0.55
    over(img, col("080403"), rsh * (1 - rm))
    comp(img, rl)
    # ---- the candle's light falls from the upper left across the whole book
    fall = 1.06 - 0.26 * np.clip(np.sqrt(((xx - 0) / W) ** 2 + ((yy - 0) / H) ** 2) / 1.3, 0, 1)
    img[..., :3] *= fall[..., None]
    save_png(img, "album.png")


# ---------------------------------------------------------------- pieces laid over the pages
def grid(h, w):
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    return xx, yy

def make_horn():
    """One horn pane sewn on three sides; the top is the open lip a card slides under."""
    w, h = POCKET[0] * S, POCKET[1] * S
    img = np.zeros((h, w, 4), np.float32)
    lip = 32                               # the opening sits just under a card's title bar, so name and cost stay clear
    pane = mask_from(lambda c: (rrect(c, 2 * S, lip * S, w - 4 * S, h - (lip + 2) * S, 5 * S), c.fill()), w, h)
    xx, yy = grid(h, w)
    streak = fbm(h, w, 3 * S, 3, 61, aniso=(0.12, 5.0))
    cloud = fbm(h, w, 40 * S, 3, 62)
    fleck = np.clip((fbm(h, w, 2 * S, 1, 63) - 0.86) * 8, 0, 1)
    a = (0.13 + 0.11 * streak + 0.06 * cloud + 0.25 * fleck) * pane
    over(img, col("c79a52") * 0.95, a)
    # the light lies across the pane in a soft diagonal band (key light, upper left)
    d = (xx * 0.83 + yy * 0.55) / S
    band = np.exp(-((d - 70) / 18.0) ** 2) * 0.30 + np.exp(-((d - 104) / 6.0) ** 2) * 0.16 + np.exp(-((d - 190) / 30.0) ** 2) * 0.08
    over(img, col("fff4dc"), band * pane * (0.6 + 0.4 * streak))
    # the cut edge of the horn: lit on the top and left, dark below and right
    dist = cv2.distanceTransform((pane > 0.5).astype(np.uint8), cv2.DIST_L2, 5).astype(np.float32) / S
    rim = np.clip(1 - dist / 2.6, 0, 1) * pane
    gx = cv2.Sobel(dist, cv2.CV_32F, 1, 0, ksize=5); gy = cv2.Sobel(dist, cv2.CV_32F, 0, 1, ksize=5)
    facing = np.clip((gx * 0.7 + gy * 0.7) / (np.hypot(gx, gy) + 1e-5), -1, 1)   # +1: edge on the top/left
    over(img, col("fff0d0"), rim * np.clip(facing, 0, 1) * 0.65)
    over(img, col("3a230e"), rim * np.clip(-facing, 0, 1) * 0.45)
    # the lip is a little proud of the card under it: a bright line, and its shadow just below
    lipl = mask_from(lambda c: (c.move_to(6 * S, (lip + 0.6) * S), c.curve_to(w * 0.3, (lip - 0.8) * S, w * 0.7, (lip - 0.4) * S, w - 6 * S, (lip + 0.6) * S), c.set_line_width(1.3 * S), c.stroke()), w, h)
    over(img, col("2a1808"), blur(np.roll(lipl, int(3 * S), 0), 2.2 * S) * 0.75)
    ink = mask_from(lambda c: (c.move_to(6 * S, (lip + 1.6) * S), c.curve_to(w * 0.3, (lip + 0.2) * S, w * 0.7, (lip + 0.6) * S, w - 6 * S, (lip + 1.6) * S), c.set_line_width(0.9 * S), c.stroke()), w, h)
    over(img, col("2b1d12"), ink * 0.8)
    over(img, col("fff6e2"), lipl * 0.85)
    # sewn to the leaf with linen down both sides and across the foot; bar tacks hold the lip's corners
    def sew(c):
        stitch_line(c, [(6 * S, (lip + 10) * S), (6 * S, h - 7 * S), (w - 6 * S, h - 7 * S), (w - 6 * S, (lip + 10) * S)], 6.5 * S, 3.6 * S, 1.5 * S)
        for x in (6, POCKET[0] - 6):
            for k in range(3):
                c.set_source_rgba(0.86, 0.8, 0.66, 1); c.set_line_width(1.4 * S)
                c.move_to((x - 2.5) * S, (lip + 2 + k * 2.2) * S); c.line_to((x + 2.5) * S, (lip + 2.6 + k * 2.2) * S); c.stroke()
    comp(img, cairo_layer(w, h, sew))
    save_png(img, "horn.png")

def make_pencil():
    """Lucan's pencil sketch of a card not yet set down, where it will go in the pocket: a wobbly doubled frame,
    the cost roundel, the title bar, the art window cross-hatched as a scribe marks a space left for the limner,
    unwritten lines, and a thumb's smudge of graphite."""
    w, h = POCKET[0] * S, POCKET[1] * S
    cw, ch = CARD_IN_POCKET[2], CARD_IN_POCKET[3]
    ox, oy = CARD_IN_POCKET[0], CARD_IN_POCKET[1]
    rng = np.random.default_rng(321)
    def wob(c, pts, jit=0.7, closed=False):
        P = [(x * S, y * S) for (x, y) in pts]
        if closed:
            P.append(P[0])
        c.move_to(*P[0])
        for (x0, y0), (x1, y1) in zip(P[:-1], P[1:]):
            n = max(2, int(math.hypot(x1 - x0, y1 - y0) / (9 * S)))
            for i in range(1, n + 1):
                t = i / n
                c.line_to(x0 + (x1 - x0) * t + rng.uniform(-jit, jit) * S, y0 + (y1 - y0) * t + rng.uniform(-jit, jit) * S)
    def draw(c):
        g = (0.2, 0.19, 0.2)
        c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
        frame = [(ox + 3, oy + 6), (ox + 6, oy + 3), (ox + cw - 6, oy + 3), (ox + cw - 3, oy + 6), (ox + cw - 3, oy + ch - 6),
                 (ox + cw - 6, oy + ch - 3), (ox + 6, oy + ch - 3), (ox + 3, oy + ch - 6)]
        for k, (a_, lw) in enumerate(((0.85, 1.1), (0.5, 0.8), (0.3, 0.6))):
            c.set_source_rgba(*g, a_); c.set_line_width(lw * S)
            wob(c, [(x + rng.uniform(-0.8, 0.8), y + rng.uniform(-0.8, 0.8)) for (x, y) in frame], 0.6 + k * 0.3, True); c.stroke()
        # the title bar, under the name Lucan wrote in
        c.set_source_rgba(*g, 0.6); c.set_line_width(0.9 * S)
        wob(c, [(ox + 8, oy + 36), (ox + cw - 8, oy + 36)], 0.4); c.stroke()
        # the art window, hatched both ways
        ax0, ay0, ax1, ay1 = ox + 9, oy + 42, ox + cw - 9, oy + 104
        c.set_source_rgba(*g, 0.7); c.set_line_width(0.9 * S)
        wob(c, [(ax0, ay0), (ax1, ay0), (ax1, ay1), (ax0, ay1)], 0.5, True); c.stroke()
        c.save(); c.rectangle(ax0 * S, ay0 * S, (ax1 - ax0) * S, (ay1 - ay0) * S); c.clip()
        for d_, a_ in ((1, 0.28), (-1, 0.16)):
            c.set_source_rgba(*g, a_); c.set_line_width(0.55 * S)
            for t in range(-24, 40):
                x = (ax0 + t * 4.6) * S
                c.move_to(x + rng.uniform(-0.6, 0.6) * S, ay1 * S); c.line_to(x + d_ * (ay1 - ay0) * 0.85 * S, ay0 * S); c.stroke()
        c.restore()
        # unwritten lines
        for (y, x1, a_) in ((oy + 116, ox + cw - 14, 0.5), (oy + 127, ox + cw - 20, 0.45), (oy + 138, ox + cw - 34, 0.45)):
            c.set_source_rgba(*g, a_); c.set_line_width(0.7 * S)
            wob(c, [(ox + 12, y), (x1, y)], 0.5); c.stroke()
    img = cairo_layer(w, h, draw)
    # a smudge where Lucan's hand dragged through the graphite
    xx, yy = grid(h, w)
    sm = np.exp(-(((xx - (ox + cw * 0.7) * S) / (16 * S)) ** 2 + ((yy - (oy + ch * 0.8) * S) / (8 * S)) ** 2)) * 0.12
    sm *= fbm(h, w, 3 * S, 2, 323)
    over(img, np.array([0.22, 0.21, 0.22], np.float32), sm)
    save_png(img, "pencil.png")

def deckle(w, h, margin, seed, rough=1.6):
    """a sheet of vellum with torn, uneven edges"""
    xx, yy = grid(h, w)
    n1 = fbm(h, w, 6 * S, 3, seed) - 0.5
    d = np.minimum.reduce([xx - margin, yy - margin, (w - margin) - xx, (h - margin) - yy]) / S
    return np.clip((d + n1 * rough * 2.4) * 1.2, 0, 1)

def make_note():
    """the sealed note tucked into the pocket of a card still to be earned"""
    w, h = 124 * S, 92 * S
    img = np.zeros((h, w, 4), np.float32)
    m = deckle(w, h, 6 * S, 71)
    sh = blur(np.roll(np.roll(m, 3 * S, 0), 2 * S, 1), 3 * S) * 0.5
    over(img, col("140a04"), sh)
    vrgb, vh = vellum(h, w, 73)
    xx, yy = grid(h, w)
    fold = np.clip(1 - np.abs(xx - w * 0.5 - (yy - h * 0.5) * 0.08) / (1.2 * S), 0, 1)
    side = np.where(xx < w * 0.5 + (yy - h * 0.5) * 0.08, 0.98, 0.9)
    vrgb = vrgb * side[..., None] * (1 - 0.12 * fold[..., None])
    over(img, vrgb * 0.98, m)
    # the seal, pressed over the fold on the right edge
    sx, sy, r = w - 20 * S, h * 0.56, 11.5 * S
    seal = mask_from(lambda c: (c.arc(sx, sy, r, 0, 6.3), c.fill()), w, h)
    blob = np.clip(seal + blur(seal, 2 * S) * fbm(h, w, 3 * S, 2, 75) * 0.9 - 0.25, 0, 1)
    d = np.sqrt((xx - sx) ** 2 + (yy - sy) ** 2) / r
    ring = np.clip(1 - np.abs(d - 0.62) * 14, 0, 1)
    hgt = np.clip(1 - d, 0, 1) ** 0.5 * 3 - ring * 1.2 + fbm(h, w, 2 * S, 2, 77) * 0.2
    wax = metal(h, w, col("b02818"), col("3a0806"), hgt, spec=0.6, exp=16, grain=0.03)
    over(img, col("0c0402"), blur(np.roll(blob, 2 * S, 0), 2 * S) * 0.6)
    over(img, wax, blob)
    save_png(img, "note.png")

def tab_shape(c, w, h, glue):
    r = h * 0.38
    c.move_to(0, 4 * S); c.line_to(w - r, 2 * S)
    c.curve_to(w - r * 0.2, 2 * S, w - 2 * S, h * 0.22, w - 2 * S, h * 0.5)
    c.curve_to(w - 2 * S, h * 0.78, w - r * 0.2, h - 2 * S, w - r, h - 2 * S)
    c.line_to(0, h - 4 * S); c.close_path()

def make_tab():
    """a leather index tongue glued to the fore-edge, with a sunken vellum roundel for the section's emblem"""
    for name, on in (("tab.png", False), ("tab_on.png", True)):
        w, h = 100 * S, 80 * S
        glue = 18 * S
        img = np.zeros((h + 8 * S, w + 8 * S, 4), np.float32)
        H2, W2 = img.shape[:2]
        m = mask_from(lambda c: (tab_shape(c, w, h, glue)), W2, H2) if False else mask_from(lambda c: (tab_shape(c, w, h, glue), c.fill()), W2, H2)
        over(img, col("070302"), blur(np.roll(np.roll(m, 4 * S, 0), 3 * S, 1), 3 * S) * 0.65)
        rgb, hgt = leather(H2, W2, col("6a4a32") if on else col("4a2a1a"), 81 if on else 83)
        dist = cv2.distanceTransform((m > 0.5).astype(np.uint8), cv2.DIST_L2, 5).astype(np.float32) / S
        bevel = np.clip(dist / 4.0, 0, 1) ** 0.6
        xx, yy = grid(H2, W2)
        cx, cy, rr = 62 * S, h * 0.5, 27 * S
        dd = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
        well = np.clip((rr + 3 * S - dd) / (3 * S), 0, 1)
        glued = np.clip((glue - xx) / (2 * S), 0, 1)
        height = hgt * 0.4 + bevel * 2.4 - well * 2.0 - glued * 0.8
        lit = shade(height, 1.3)
        trgb = rgb * (0.5 + 0.8 * lit[..., None]) * (1 - 0.25 * glued[..., None])
        over(img, trgb, m)
        # sunken roundel of vellum, inked round its rim
        disc = np.clip((rr - dd) / (1.2 * S), 0, 1)
        vrgb, _ = vellum(H2, W2, 85)
        inner = np.clip((dd - rr * 0.55) / rr, 0, 1)
        over(img, vrgb * (0.92 - 0.25 * inner[..., None]), disc)
        ink = np.clip(1 - np.abs(dd - rr) / (1.3 * S), 0, 1)
        over(img, col("1d120a"), ink * 0.9)
        def sew(c):
            c.save(); tab_shape(c, w, h, glue); c.clip()
            stitch_line(c, [(glue + 4 * S, 9 * S), (w - h * 0.42, 8 * S)], 5 * S, 3 * S, 1.2 * S, thread=(0.83, 0.68, 0.36) if on else (0.7, 0.6, 0.45))
            stitch_line(c, [(glue + 4 * S, h - 9 * S), (w - h * 0.42, h - 8 * S)], 5 * S, 3 * S, 1.2 * S, thread=(0.83, 0.68, 0.36) if on else (0.7, 0.6, 0.45))
            c.restore()
            if on:   # a gilt line tooled round the tongue: the section open now
                c.save(); c.translate(0, 0)
                c.set_source_rgba(0.85, 0.66, 0.28, 0.95); c.set_line_width(1.3 * S)
                c.arc(cx, cy, rr + 5 * S, 0, 6.3); c.stroke(); c.restore()
        comp(img, cairo_layer(W2, H2, sew))
        save_png(img, name)

def make_curl():
    """the bottom outer corner of a leaf, lifted and curling toward the reader: pull it to turn the page"""
    w = h = 104 * S
    img = np.zeros((h, w, 4), np.float32)
    a = 40 * S                                  # the fold runs from (a, h) to (w, a)
    tip = (44 * S, 44 * S)                      # the lifted tip leans up and in
    xx, yy = grid(h, w)
    vrgb, _ = vellum(h, w, 91)
    dfold = ((xx + yy) - (a + w)) / (np.sqrt(2) * S)    # <0 inside the flap side
    under = mask_from(lambda c: (c.move_to(a, h), c.line_to(w, a), c.line_to(w, h), c.close_path(), c.fill()), w, h)
    # the next leaf, uncovered where the corner lifts, in the flap's shadow
    over(img, vrgb * (0.6 + 0.3 * np.clip(dfold / 26.0, 0, 1))[..., None], under)
    def edges(c):
        for k in range(1, 6):
            c.set_source_rgba(0.38, 0.29, 0.18, 0.4); c.set_line_width(0.6 * S)
            c.move_to(a + k * 3 * S, h); c.line_to(w, a + k * 3 * S); c.stroke()
    comp(img, cairo_layer(w, h, edges))
    def flap_path(c):
        c.move_to(a, h); c.curve_to(a + 2 * S, h - 30 * S, tip[0] + 4 * S, tip[1] + 24 * S, *tip)
        c.curve_to(tip[0] + 24 * S, tip[1] + 4 * S, w - 30 * S, a + 2 * S, w, a); c.close_path()
    flap = mask_from(lambda c: (flap_path(c), c.fill()), w, h)
    over(img, col("0a0503"), blur(np.roll(np.roll(flap, 6 * S, 0), 6 * S, 1), 5 * S) * 0.6 * (1 - flap))
    # the back of the leaf: lit where it rises from the fold, darker as it curls over toward the tip
    t = np.clip(-dfold / 40.0, 0, 1)
    back = vrgb * (1.06 - 0.42 * t[..., None] ** 0.8)
    back = back * (1 - 0.18 * np.exp(-(np.abs(dfold) / 3.0) ** 2)[..., None])   # the crease of the curl
    over(img, back, flap)
    def ink(c):
        flap_path(c); c.set_source_rgba(0.17, 0.11, 0.07, 0.85); c.set_line_width(1.1 * S); c.stroke()
        c.move_to(a + 6 * S, h - 4 * S); c.curve_to(a + 10 * S, h - 26 * S, tip[0] + 10 * S, tip[1] + 22 * S, tip[0] + 6 * S, tip[1] + 8 * S)
        c.set_source_rgba(1, 0.97, 0.88, 0.45); c.set_line_width(1.0 * S); c.stroke()
    comp(img, cairo_layer(w, h, ink))
    save_png(img, "curl_r.png")
    save_png(img[:, ::-1].copy(), "curl_l.png")

# ---------------------------------------------------------------- tokens, slip, emblems, ring, closed album, desk
COIN_METAL = {"S": ("6a6d72", "141517"), "C": ("a39f94", "3c3a35"), "U": ("b07c44", "3a2312"), "R": ("f2f5f8", "5a6069"),
              "X": ("b07c44", "3a2312"), "L": ("5a463a", "140d0a")}

def coin_glyph(c, k, cx, cy, r):
    """the raised mark struck on each token: the abbey door for the starting cards, pips for the plain tiers,
    the forked road for path cards and a flame for the legendary"""
    if k == "S":
        w, h = r * 0.62, r * 0.95
        c.move_to(cx - w / 2, cy + h / 2); c.line_to(cx - w / 2, cy - h / 2 + w / 2)
        c.arc(cx, cy - h / 2 + w / 2, w / 2, math.pi, 0); c.line_to(cx + w / 2, cy + h / 2); c.close_path(); c.fill()
    elif k in "CUR":
        n = "CUR".index(k) + 1
        for i in range(n):
            a = -math.pi / 2 + i * 2 * math.pi / n
            d = 0 if n == 1 else r * 0.36
            c.arc(cx + math.cos(a) * d, cy + math.sin(a) * d + (r * 0.06 if n == 3 else 0), r * 0.2, 0, 6.3); c.fill()
    elif k == "X":
        c.set_line_width(r * 0.2); c.set_line_cap(cairo.LINE_CAP_ROUND)
        c.move_to(cx, cy + r * 0.62); c.line_to(cx, cy + r * 0.05)
        c.curve_to(cx, cy - r * 0.2, cx - r * 0.38, cy - r * 0.3, cx - r * 0.45, cy - r * 0.6); c.stroke()
        c.move_to(cx, cy + r * 0.05); c.curve_to(cx, cy - r * 0.2, cx + r * 0.38, cy - r * 0.3, cx + r * 0.45, cy - r * 0.6); c.stroke()
    elif k == "L":
        c.move_to(cx, cy - r * 0.72)
        c.curve_to(cx + r * 0.15, cy - r * 0.3, cx + r * 0.55, cy - r * 0.1, cx + r * 0.42, cy + r * 0.3)
        c.curve_to(cx + r * 0.32, cy + r * 0.62, cx - r * 0.32, cy + r * 0.62, cx - r * 0.42, cy + r * 0.3)
        c.curve_to(cx - r * 0.52, cy - r * 0.02, cx - r * 0.12, cy - r * 0.25, cx, cy - r * 0.72); c.close_path(); c.fill()

def make_coins():
    for k, (a, b) in COIN_METAL.items():
        d = 60 * S; pad = 8 * S
        w = h = d + pad * 2
        img = np.zeros((h, w, 4), np.float32)
        xx, yy = grid(h, w)
        cx = cy = h / 2; r = d / 2
        dd = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
        disc = np.clip((r - dd) / (1.0 * S), 0, 1)
        over(img, col("080402"), blur(np.roll(np.roll(disc, 3 * S, 0), 2 * S, 1), 3 * S) * 0.7)
        rim = np.clip(1 - np.abs(dd - r * 0.86) / (r * 0.12), 0, 1)
        dome = np.clip(1 - (dd / r) ** 2, 0, 1) * 0.6
        glyph = mask_from(lambda c: coin_glyph(c, k, cx, cy, r * 0.62), w, h)
        wear = fbm(h, w, 4 * S, 3, 101 + ord(k))
        hgt = rim * 2.4 + dome + blur(glyph, 1.0 * S) * 3.2 + blur(wear, 1.5 * S) * 0.05
        mrgb = metal(h, w, col(a), col(b), hgt, spec=1.3, exp=22, grain=0.08, seed=103)
        if k == "L":   # the legendary metal is dark, with ember worked into the strike
            mrgb = mrgb + glyph[..., None] * col("b2561a") * 0.85 * (0.6 + 0.4 * wear[..., None])
        edge = np.clip(blur(glyph, 1.6 * S) - glyph, 0, 1) * 2.0   # dirt settles round the struck mark, so it reads
        grime = np.clip(1 - np.abs(dd - r * 0.72) / (r * 0.08), 0, 1) * 0.35 + edge * 0.45 + (1 - glyph) * np.clip(0.55 - wear, 0, 1) * 0.2
        mrgb = mrgb * (1 - grime[..., None])
        over(img, mrgb, disc)
        save_png(img, "coin_%s.png" % k)

def make_slip():
    """the vellum slip a card's record is written on when it is lifted out of its pocket"""
    w, h = 440 * S, 620 * S
    img = np.zeros((h, w, 4), np.float32)
    m = deckle(w, h, 10 * S, 111, rough=3.0)
    over(img, col("060302"), blur(np.roll(np.roll(m, 10 * S, 0), 6 * S, 1), 12 * S) * 0.7)
    vrgb, vh = vellum(h, w, 113)
    xx, yy = grid(h, w)
    # a flat sheet (Cole, 2026-12-17: no fold creases under the numbers, and only a faint cockle in the vellum)
    hgt = vh * 0.4 + fbm(h, w, 140 * S, 2, 115) * 1.6
    lit = 0.86 + 0.16 * shade(hgt, 1.0)
    dist = cv2.distanceTransform((m > 0.5).astype(np.uint8), cv2.DIST_L2, 5).astype(np.float32) / S
    grime = np.clip(1 - dist / 22.0, 0, 1) ** 2
    over(img, vrgb * lit[..., None] * (1 - 0.25 * grime[..., None]), m)
    def rules(c):
        c.set_source_rgba(0.55, 0.12, 0.09, 0.7); c.set_line_width(1.0 * S)
        for (x0, y0, x1, y1) in ((34, 92, 406, 92), (34, 96, 406, 96), (34, 560, 406, 560), (34, 564, 406, 564)):
            c.move_to(x0 * S, y0 * S); c.line_to(x1 * S, y1 * S); c.stroke()
        c.set_source_rgba(0.55, 0.12, 0.09, 0.45); c.set_line_width(0.8 * S)
        c.move_to(34 * S, 96 * S); c.line_to(34 * S, 560 * S); c.stroke()
        c.move_to(406 * S, 96 * S); c.line_to(406 * S, 560 * S); c.stroke()
    comp(img, cairo_layer(w, h, rules))
    sx, sy, r = w / 2, 22 * S, 21 * S
    seal = mask_from(lambda c: (c.arc(sx, sy, r, 0, 6.3), c.fill()), w, h)
    blob = np.clip(seal + blur(seal, 3 * S) * fbm(h, w, 5 * S, 2, 117) * 1.1 - 0.3, 0, 1)
    d = np.sqrt((xx - sx) ** 2 + (yy - sy) ** 2) / r
    door = mask_from(lambda c: coin_glyph(c, "S", sx, sy, r * 0.6), w, h)
    ring = np.clip(1 - np.abs(d - 0.8) * 16, 0, 1)
    hgt = np.clip(1 - d, 0, 1) ** 0.5 * 3 - ring * 1.0 - blur(door, 0.8 * S) * 1.4 + fbm(h, w, 2 * S, 2, 119) * 0.2
    wax = metal(h, w, col("b52a1a"), col("3a0806"), hgt, spec=0.6, exp=16, grain=0.03)
    over(img, col("0c0402"), blur(np.roll(blob, 3 * S, 0), 3 * S) * 0.6)
    over(img, wax, blob)
    save_png(img, "slip.png")

def inked(c, path_fn, fill, line=(0.11, 0.07, 0.04), lw=1.4):
    path_fn(c); c.set_source_rgba(*fill, 1); c.fill_preserve()
    c.set_source_rgba(*line, 1); c.set_line_width(lw * S); c.stroke()

def emblem_finish(img, w, h, seed):
    """volume, hatching on the shadow side and grain, so an emblem sits in the house's ink-and-wash look:
    each colour region is bevelled from its own edges and lit by the key light"""
    xx, yy = grid(h, w)
    # regions are the shapes the ink lines enclose (a gradient inside one shape stays one shape)
    lum = img[..., :3].mean(axis=2)
    open_ = ((lum > 0.16) & (img[..., 3] > 0.5)).astype(np.uint8)
    n, lab = cv2.connectedComponents(open_)
    hgt = np.zeros((h, w), np.float32)
    for v in range(1, n):
        reg = (lab == v).astype(np.uint8)
        if reg.sum() < 30:
            continue
        hgt += np.clip(cv2.distanceTransform(reg, cv2.DIST_L2, 3).astype(np.float32) / (3.0 * S), 0, 1) ** 0.7
    hgt = blur(hgt, 0.8 * S) + fbm(h, w, 2.5 * S, 2, seed + 1) * 0.25
    lit = shade(hgt, 2.0)
    img[..., :3] *= (0.62 + 0.6 * lit)[..., None]
    hatch = (np.sin((xx + yy) / (1.6 * S)) > 0.55).astype(np.float32)
    shadeside = np.clip((xx / w * 0.8 + yy / h * 0.6) - 0.55, 0, 1) * 1.6
    img[..., :3] *= (1 - 0.35 * hatch[..., None] * shadeside[..., None])
    img[..., :3] *= (0.9 + 0.2 * fbm(h, w, 3 * S, 2, seed))[..., None]
    return img

def make_emblems():
    w = h = 100 * S
    def door(c):
        cx, top, bot, hw = w * 0.5, h * 0.12, h * 0.9, w * 0.27
        def arch(c, inset=0.0):
            c.move_to(cx - hw + inset, bot); c.line_to(cx - hw + inset, top + hw)
            c.arc(cx, top + hw, hw - inset, math.pi, 0); c.line_to(cx + hw - inset, bot); c.close_path()
        inked(c, lambda c: arch(c, -5 * S), (0.42, 0.38, 0.33), lw=1.6)
        c.set_source_rgba(0.04, 0.03, 0.03, 1); arch(c, 1 * S); c.fill()
        c.save(); arch(c, 1 * S); c.clip()
        g = cairo.LinearGradient(cx + hw * 0.3, 0, cx + hw, 0); g.add_color_stop_rgba(0, 0.82, 0.86, 0.88, 0.9); g.add_color_stop_rgba(1, 0.4, 0.5, 0.55, 0.0)
        c.rectangle(cx + hw * 0.2, top, hw, bot - top); c.set_source(g); c.fill()
        c.move_to(cx - hw + 1 * S, bot); c.line_to(cx - hw + 1 * S, top + hw * 0.35)
        c.curve_to(cx - hw * 0.4, top, cx + hw * 0.2, top + hw * 0.4, cx + hw * 0.25, top + hw * 0.9)
        c.line_to(cx + hw * 0.32, bot); c.close_path()
        c.set_source_rgba(0.45, 0.28, 0.15, 1); c.fill_preserve(); c.set_source_rgba(0.11, 0.07, 0.04, 1); c.set_line_width(1.3 * S); c.stroke()
        for x in (cx - hw * 0.62, cx - hw * 0.2):
            c.move_to(x, top + hw * 0.5); c.line_to(x + hw * 0.08, bot); c.set_line_width(0.8 * S); c.stroke()
        for (x, y) in ((cx - hw * 0.8, top + hw * 0.9), (cx - hw * 0.8, bot - hw * 0.5), (cx + hw * 0.0, top + hw * 1.0), (cx + hw * 0.05, bot - hw * 0.45)):
            c.set_source_rgba(0.12, 0.1, 0.09, 1); c.arc(x, y, 2.6 * S, 0, 6.3); c.fill()
            c.set_source_rgba(0.75, 0.72, 0.66, 0.7); c.arc(x - 0.7 * S, y - 0.7 * S, 0.9 * S, 0, 6.3); c.fill()
        c.restore()
    save_png(emblem_finish(cairo_layer(w, h, door), w, h, 121), "emblem_worlds.png")
    def lantern(c):
        cx = w * 0.5
        c.set_line_width(1.6 * S); c.set_source_rgba(0.11, 0.07, 0.04, 1)
        c.arc(cx, h * 0.16, w * 0.07, math.pi, 0); c.stroke()
        inked(c, lambda c: (c.move_to(cx - w * 0.22, h * 0.32), c.line_to(cx, h * 0.2), c.line_to(cx + w * 0.22, h * 0.32), c.close_path()), (0.26, 0.24, 0.22))
        g = cairo.RadialGradient(cx, h * 0.55, 2 * S, cx, h * 0.55, w * 0.24)
        g.add_color_stop_rgba(0, 1, 0.88, 0.55, 1); g.add_color_stop_rgba(0.5, 0.9, 0.58, 0.22, 1); g.add_color_stop_rgba(1, 0.45, 0.25, 0.1, 1)
        c.rectangle(cx - w * 0.18, h * 0.32, w * 0.36, h * 0.44); c.set_source(g); c.fill()
        c.move_to(cx, h * 0.44); c.curve_to(cx + w * 0.05, h * 0.52, cx + w * 0.04, h * 0.6, cx, h * 0.62)
        c.curve_to(cx - w * 0.04, h * 0.6, cx - w * 0.05, h * 0.52, cx, h * 0.44); c.set_source_rgba(1, 0.97, 0.85, 1); c.fill()
        c.set_source_rgba(0.11, 0.07, 0.04, 1); c.set_line_width(1.5 * S)
        c.rectangle(cx - w * 0.18, h * 0.32, w * 0.36, h * 0.44); c.stroke()
        for x in (-0.06, 0.06):
            c.move_to(cx + w * x, h * 0.32); c.line_to(cx + w * x, h * 0.76); c.set_line_width(1.0 * S); c.stroke()
        c.move_to(cx - w * 0.18, h * 0.54); c.line_to(cx + w * 0.18, h * 0.54); c.stroke()
        inked(c, lambda c: (c.rectangle(cx - w * 0.23, h * 0.76, w * 0.46, h * 0.08)), (0.26, 0.24, 0.22))
    save_png(emblem_finish(cairo_layer(w, h, lantern), w, h, 123), "emblem_neutral.png")
    def bell(c):
        cx = w * 0.5
        def shape(c):
            c.move_to(cx - w * 0.08, h * 0.2); c.curve_to(cx - w * 0.24, h * 0.22, cx - w * 0.22, h * 0.52, cx - w * 0.3, h * 0.72)
            c.curve_to(cx - w * 0.34, h * 0.78, cx - w * 0.36, h * 0.8, cx - w * 0.34, h * 0.82)
            c.line_to(cx + w * 0.34, h * 0.82); c.curve_to(cx + w * 0.36, h * 0.8, cx + w * 0.34, h * 0.78, cx + w * 0.3, h * 0.72)
            c.curve_to(cx + w * 0.22, h * 0.52, cx + w * 0.24, h * 0.22, cx + w * 0.08, h * 0.2); c.close_path()
        g = cairo.LinearGradient(cx - w * 0.3, 0, cx + w * 0.3, 0)
        g.add_color_stop_rgba(0, 0.75, 0.58, 0.32, 1); g.add_color_stop_rgba(0.45, 0.52, 0.36, 0.18, 1); g.add_color_stop_rgba(1, 0.22, 0.14, 0.07, 1)
        inked(c, lambda c: (c.arc(cx, h * 0.15, w * 0.07, math.pi, 0), c.close_path()), (0.4, 0.28, 0.14))
        shape(c); c.set_source(g); c.fill_preserve(); c.set_source_rgba(0.11, 0.07, 0.04, 1); c.set_line_width(1.6 * S); c.stroke()
        c.set_source_rgba(0.3, 0.22, 0.1, 0.6); c.set_line_width(1.0 * S)
        c.move_to(cx - w * 0.3, h * 0.74); c.curve_to(cx - w * 0.1, h * 0.77, cx + w * 0.1, h * 0.77, cx + w * 0.3, h * 0.74); c.stroke()
        c.set_source_rgba(0.08, 0.05, 0.03, 1); c.set_line_width(1.4 * S)
        c.move_to(cx + w * 0.05, h * 0.82); c.line_to(cx + w * 0.02, h * 0.68); c.line_to(cx + w * 0.09, h * 0.58)
        c.line_to(cx + w * 0.04, h * 0.44); c.line_to(cx + w * 0.08, h * 0.36); c.stroke()
        c.set_source_rgba(0.1, 0.07, 0.05, 1); c.arc(cx - w * 0.03, h * 0.86, w * 0.045, 0, 6.3); c.fill()
    save_png(emblem_finish(cairo_layer(w, h, bell), w, h, 125), "emblem_grim.png")

def make_ring():
    w = h = 92 * S
    img = np.zeros((h, w, 4), np.float32)
    xx, yy = grid(h, w)
    cx, cy = w / 2, h * 0.56
    d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / S
    ring = np.clip(1 - np.abs(d - 26) / 6.0, 0, 1)
    plate = mask_from(lambda c: (rrect(c, cx - 14 * S, 4 * S, 28 * S, 24 * S, 4 * S), c.fill()), w, h)
    m = np.maximum(np.clip(ring * 4, 0, 1), plate)
    over(img, col("050302"), blur(np.roll(np.roll(m, 4 * S, 0), 3 * S, 1), 3 * S) * 0.7)
    hgt = np.sqrt(np.clip(ring, 0, 1)) * 3 + plate * 1.5 + fbm(h, w, 3 * S, 2, 131) * 0.3
    rivet = np.clip(1 - (np.sqrt((xx - cx) ** 2 + (yy - 13 * S) ** 2) / (4 * S)) ** 2, 0, 1)
    hgt += np.sqrt(rivet) * 1.6
    irgb = metal(h, w, col("8a8d92"), col("1d1e21"), hgt, spec=1.0, exp=18, grain=0.14, seed=133)
    rust = np.clip(fbm(h, w, 6 * S, 3, 135) - 0.58, 0, 1) * 2.2
    irgb = irgb * (1 - rust[..., None] * 0.5) + rust[..., None] * col("6a3416") * 0.5
    over(img, irgb, m)
    save_png(img, "ring.png")

def make_closed():
    """the album shut, on Lucan's desk: index tongues at its fore-edge, brass corners, a strap and buckle"""
    w, h = 170 * S, 212 * S
    img = np.zeros((h, w, 4), np.float32)
    bx, by, bw, bh = 14 * S, 12 * S, 130 * S, 182 * S
    board = mask_from(lambda c: (rrect(c, bx, by, bw, bh, 6 * S), c.fill()), w, h)
    block = mask_from(lambda c: (rrect(c, bx + 4 * S, by + 4 * S, bw + 4 * S, bh - 4 * S, 4 * S), c.fill()), w, h)
    over(img, col("050302"), blur(np.roll(np.roll(np.maximum(board, block), 8 * S, 0), 5 * S, 1), 8 * S) * 0.75)
    over(img, col("cdb88e") * 0.85, block)
    def tabs(c):
        for k in range(9):
            rrect(c, bx + bw - 6 * S, by + (16 + k * 19) * S, 18 * S, 15 * S, 4 * S)
            c.set_source_rgba(*((0.29, 0.17, 0.1) if k != 3 else (0.42, 0.29, 0.19)), 1); c.fill_preserve()
            c.set_source_rgba(0.08, 0.05, 0.03, 1); c.set_line_width(0.9 * S); c.stroke()
    comp(img, cairo_layer(w, h, tabs))
    rgb, hgt = leather(h, w, col("4b1d16"), 141)
    dist = cv2.distanceTransform((board > 0.5).astype(np.uint8), cv2.DIST_L2, 5).astype(np.float32)
    bevel = np.clip(dist / (5.0 * S), 0, 1) ** 0.6
    def tooling(c):
        rrect(c, bx + 9 * S, by + 9 * S, bw - 18 * S, bh - 18 * S, 4 * S); c.set_line_width(1.4 * S); c.stroke()
        rrect(c, bx + 14 * S, by + 14 * S, bw - 28 * S, bh - 28 * S, 3 * S); c.stroke()
        c.move_to(bx + bw / 2, by + bh * 0.3); c.line_to(bx + bw * 0.72, by + bh / 2); c.line_to(bx + bw / 2, by + bh * 0.7); c.line_to(bx + bw * 0.28, by + bh / 2); c.close_path(); c.stroke()
    tool = mask_from(tooling, w, h)
    hh = hgt * 0.5 + bevel * 3 - blur(tool, 0.8 * S) * 1.1
    over(img, rgb * (0.45 + 0.85 * shade(hh, 1.4)[..., None]) * (1 - 0.3 * tool[..., None]), board)
    xx, yy = grid(h, w)
    cm = np.zeros((h, w), np.float32)
    for (x, y, sx, sy) in ((bx, by, 1, 1), (bx + bw, by, -1, 1), (bx, by + bh, 1, -1), (bx + bw, by + bh, -1, -1)):
        cm = np.maximum(cm, mask_from(lambda c, x=x, y=y, sx=sx, sy=sy: (c.move_to(x, y), c.line_to(x + sx * 26 * S, y), c.curve_to(x + sx * 14 * S, y + sy * 6 * S, x + sx * 6 * S, y + sy * 14 * S, x, y + sy * 26 * S), c.close_path(), c.fill()), w, h))
    boss = np.clip(1 - (np.sqrt((xx - (bx + bw / 2)) ** 2 + (yy - (by + bh / 2)) ** 2) / (11 * S)) ** 2, 0, 1)
    m = np.maximum(cm, (boss > 0).astype(np.float32))
    cd = cv2.distanceTransform((cm > 0.5).astype(np.uint8), cv2.DIST_L2, 5).astype(np.float32) / S
    hh = np.clip(cd / 2.5, 0, 1) * 2 + np.sqrt(boss) * 3 + fbm(h, w, 8 * S, 2, 143) * 0.3
    brass = metal(h, w, col("c9a35a"), col("3d2a0c"), hh, spec=0.9, exp=28, grain=0.05)
    over(img, col("120a05"), blur(np.roll(np.roll(m, 2 * S, 0), 2 * S, 1), 2 * S) * 0.6)
    over(img, brass, m)
    strap = mask_from(lambda c: (c.rectangle(bx + bw * 0.62, by + bh * 0.47, bw * 0.48, 13 * S), c.fill()), w, h)
    srgb, sh_ = leather(h, w, col("2e1a10"), 145)
    sd = cv2.distanceTransform((strap > 0.5).astype(np.uint8), cv2.DIST_L2, 5).astype(np.float32) / S
    over(img, col("050302"), blur(np.roll(strap, 2 * S, 0), 2 * S) * 0.6)
    over(img, srgb * (0.55 + 0.7 * shade(sh_ * 0.4 + np.clip(sd / 2, 0, 1) * 2, 1.3)[..., None]), strap)
    buckle = mask_from(lambda c: (rrect(c, bx + bw * 0.66, by + bh * 0.47 - 3 * S, 14 * S, 19 * S, 2 * S), c.set_line_width(2.6 * S), c.stroke()), w, h)
    over(img, metal(h, w, col("c9a35a"), col("3d2a0c"), blur(buckle, 1 * S) * 3, spec=1.0, exp=24, grain=0.05), buckle)
    save_png(img, "closed.png")

def make_desk():
    """Lucan's desk under the album, painted past the stage so any window shape is filled"""
    w, h = 2400, 1500
    rgb = wood(h, w, 151, 1)
    xx, yy = grid(h, w)
    lx, ly = 400 + 60, 250 + 70        # candle light from the upper left, just off the album's corner
    d = np.sqrt((xx - lx) ** 2 + (yy - ly) ** 2)
    d2 = np.sqrt(((xx - 1200) / 1.6) ** 2 + (yy - 1190) ** 2)
    light = 0.28 + 0.95 * np.exp(-(d / 760.0) ** 2) + 0.2 * np.exp(-(d / 180.0) ** 2) + 0.42 * np.exp(-(d2 / 420.0) ** 2)
    rgb = rgb * light[..., None] * np.array([1.0, 0.86, 0.66])[None, None, :]
    vig = np.clip(1 - ((xx - w / 2) / (w * 0.62)) ** 2 - ((yy - h / 2) / (h * 0.7)) ** 2, 0, 1) ** 0.6
    rgb = rgb * (0.3 + 0.7 * vig[..., None])
    u8 = (np.clip(rgb, 0, 1) * 255).astype(np.uint8)
    os.makedirs(OUT, exist_ok=True)
    cv2.imwrite(os.path.join(OUT, "desk.jpg"), cv2.cvtColor(u8, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 90])
    print("wrote desk.jpg", w, "x", h)

if __name__ == "__main__":
    which = sys.argv[1:] or ["all"]
    for name, fn in list(globals().items()):
        if name.startswith("make_") or name == "album":
            pass
    targets = {"album": album}
    targets.update({k[5:]: v for k, v in globals().items() if k.startswith("make_")})
    for k, fn in targets.items():
        if "all" in which or k in which:
            fn()
