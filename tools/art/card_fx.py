"""Card presentation textures (2026-11-28): the shared noise pack, the card back, the upgrade rubrication and the ink blots.

Everything is drawn at 2x the card's game size (186 x 252), in the Living Ink palette. The frame, cost orb and wax seal are
not here: shaders/card_frame.gdshader draws and lights them procedurally, so every rarity metal comes from uniforms.

    python3 tools/art/card_fx.py        # writes assets/art/ui/card/*.png
"""
import math
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "assets", "art", "ui", "card")
W, H = 372, 504          # 2x the card
INK = (43, 29, 18)
RUBRIC = (156, 61, 43)
PARCH = (217, 199, 160)


def periodic_noise(n, falloff, seed):
    """Tileable noise: white noise filtered in frequency space by 1/f^falloff, normalised to 0..1."""
    rng = np.random.default_rng(seed)
    f = np.fft.fft2(rng.standard_normal((n, n)))
    fx = np.fft.fftfreq(n)[None, :]
    fy = np.fft.fftfreq(n)[:, None]
    r = np.sqrt(fx * fx + fy * fy)
    r[0, 0] = 1.0
    out = np.real(np.fft.ifft2(f / r ** falloff))
    out -= out.min()
    return out / out.max()


def noise_pack():
    """R: fine paper grain. G: low-frequency mottling. B: sparse foxing spots. All tile at 512."""
    n = 512
    grain = periodic_noise(n, 0.35, 11)
    mottle = periodic_noise(n, 1.6, 23)
    fox = np.zeros((n, n))
    rng = np.random.default_rng(37)
    yy, xx = np.mgrid[0:n, 0:n]
    for _ in range(9):
        cx, cy = rng.uniform(0, n, 2)
        rad = rng.uniform(4, 11)
        dx = np.minimum(abs(xx - cx), n - abs(xx - cx))
        dy = np.minimum(abs(yy - cy), n - abs(yy - cy))
        d = np.sqrt(dx * dx + dy * dy)
        fox = np.maximum(fox, np.clip(1 - d / rad, 0, 1) ** 1.6 * rng.uniform(0.5, 1.0))
    img = np.stack([grain, mottle, fox], -1)
    Image.fromarray((img * 255).astype(np.uint8), "RGB").save(os.path.join(OUT, "noise.png"))


def lit_frame(alpha, height, base_a, base_b, grain):
    """Shades a frame mask with a bevel from its own height map: light from the upper left, as the game's key light."""
    gy, gx = np.gradient(height)
    nrm = np.stack([-gx * 3.0, -gy * 3.0, np.ones_like(height)], -1)
    nrm /= np.linalg.norm(nrm, axis=-1, keepdims=True)
    light = np.array([-0.55, -0.62, 0.56])
    light /= np.linalg.norm(light)
    diff = np.clip((nrm * light).sum(-1), 0, 1)
    half = light + np.array([0, 0, 1.0])
    half /= np.linalg.norm(half)
    spec = np.clip((nrm * half).sum(-1), 0, 1) ** 18
    t = (np.mgrid[0:H, 0:W][0] / H + np.mgrid[0:H, 0:W][1] / W) / 2
    base = np.array(base_a)[None, None, :] * (1 - t[..., None]) + np.array(base_b)[None, None, :] * t[..., None]
    base = base * (0.85 + 0.3 * grain[..., None])
    rgb = base * (0.45 + 0.75 * diff[..., None]) + 255 * 0.55 * spec[..., None]
    return np.clip(rgb, 0, 255), alpha


def charred(img):
    """A card back after the Exhaust burn (shaders/card_fx.gdshader: a charred band and an ember edge eat the card from
    its edges inward), for the exhausted pile (scripts/ui_pile.gd, Cole 2026-12-11). The card keeps its shape; what the
    fire did to it is in the damage: notches bitten out of the rim, holes burnt through the face, scorch spreading
    from each, the colour sooted out of it, and ember still showing in runs where the burning stopped. The door in the
    middle is left whole, because the pile's count is written there."""
    w, h = img.size
    arr = np.asarray(img.convert("RGB")).astype(float)
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    half = w * 0.5
    side = max(w, h)

    def noise(falloff, seed, zoom):
        n = (periodic_noise(256, falloff, seed) * 255).astype(np.uint8)
        return np.asarray(Image.fromarray(n).resize((side * zoom, side * zoom)).crop((0, 0, w, h))).astype(float) / 255

    fine, broad, mid = noise(1.6, 41, 1), noise(2.4, 43, 2), noise(2.0, 47, 1)

    def smooth(lo, hi, v):
        t = np.clip((v - lo) / (hi - lo), 0, 1)
        return t * t * (3 - 2 * t)

    # the rim: nibbled all round, with a few notches bitten deeper (x, y on the rim; how far in; how wide)
    edge = np.minimum(np.minimum(xx, yy), np.minimum(w - 1 - xx, h - 1 - yy)) / half
    b = edge + (fine - 0.5) * 0.11 + (broad - 0.5) * 0.04
    for nx, ny, depth, width in [(w - 1, 6, 0.20, 0.17), (44, 0, 0.15, 0.10), (w - 1, 118, 0.13, 0.09),
                                 (0, 160, 0.17, 0.13), (88, h - 1, 0.12, 0.08), (0, 52, 0.09, 0.07)]:
        b = b - depth * np.exp(-(np.hypot(xx - nx, yy - ny) / (w * width)) ** 2)
    # holes burnt through the face (centre, radius), clear of the door; each has a ragged rim of its own
    holes = np.full_like(b, 9.0)
    for hx, hy, hr, sx in [(110, 44, 8.5, 1.35), (27, 128, 6.0, 0.75), (113, 157, 4.0, 1.2), (37, 31, 3.0, 0.8), (97, 177, 2.6, 1.5)]:
        d = (np.hypot((xx - hx) / sx, yy - hy) - hr) / half + (fine - 0.5) * 0.22 + (mid - 0.5) * 0.12
        holes = np.minimum(holes, d + 0.052)
    by_hole = holes < b                           # this part of the burn belongs to a hole, not the rim
    b = np.minimum(b, holes)
    gone = 0.052                                  # eaten through below this
    alpha = smooth(gone - 0.012, gone + 0.012, b)
    grey = arr.mean(axis=2, keepdims=True)
    arr = (arr * 0.55 + grey * 0.45) * 0.76        # soot: colour drained, everything darker
    arr *= (1 - 0.40 * smooth(0.52, 0.74, broad))[..., None]   # scorch patches across the face
    char = np.array([18.0, 9.0, 5.0])              # the shader's char colour
    k = 1 - smooth(gone + 0.02, gone + 0.30, b + (fine - 0.5) * 0.16)
    arr = arr * (1 - 0.94 * k[..., None]) + char * (0.94 * k[..., None])
    # brown scald between the black and the untouched card, so the burn has depth and is not a dark outline
    sc = (1 - smooth(gone + 0.16, gone + 0.50, b + (mid - 0.5) * 0.20)) * (1 - k)
    arr = arr * (1 - 0.45 * sc[..., None]) + np.array([58.0, 34.0, 18.0]) * (0.45 * sc[..., None])
    ember = np.array([168.0, 80.0, 24.0])          # the shader's ember, burnt low
    e = smooth(gone - 0.004, gone + 0.006, b) * (1 - smooth(gone + 0.014, gone + 0.040, b))
    # the ember runs all the way round the rim, broken only by short stretches of plain char, so no side is left
    # black (Cole, 2026-12-11); a hole gets only a glint (a ring of ember round each one read as a drawn circle)
    e *= np.where(by_hole, smooth(0.56, 0.68, mid) * 0.8, 1.0 - 0.92 * smooth(0.60, 0.68, fine) * smooth(0.40, 0.55, mid))
    arr = arr * (1 - 0.85 * e[..., None]) + ember * (0.85 * e[..., None])
    # grey ash where the char is deepest and the ember has gone out
    ash = k * smooth(0.60, 0.78, fine) * (1 - e)
    arr = arr * (1 - 0.30 * ash[..., None]) + np.array([96.0, 92.0, 88.0]) * (0.30 * ash[..., None])
    out = np.dstack([np.clip(arr, 0, 255), alpha * 255]).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


def burnt_edge():
    """A charred rim for a chip on the Ordo strip whose card will exhaust (scripts/ui_slot.gd mark_gone): a nine-patch,
    clear in the middle. Outside in: the rim eaten away unevenly (painted the strip's parchment, since an overlay cannot
    cut the chip), ember in runs where the burning stopped, then char fading to scald. The same colours as charred()."""
    w, h = 160, 120
    yy, xx = np.mgrid[0:h, 0:w].astype(float)

    def noise(falloff, seed, zoom):
        n = (periodic_noise(256, falloff, seed) * 255).astype(np.uint8)
        return np.asarray(Image.fromarray(n).resize((256 * zoom, 256 * zoom)).crop((0, 0, w, h))).astype(float) / 255

    fine, mid = noise(1.6, 51, 1), noise(2.0, 53, 1)

    def smooth(lo, hi, v):
        t = np.clip((v - lo) / (hi - lo), 0, 1)
        return t * t * (3 - 2 * t)

    edge = np.minimum(np.minimum(xx, yy), np.minimum(w - 1 - xx, h - 1 - yy))   # px from the rim
    # a light touch (Cole, 2026-12-11): the rim is nibbled, not eaten, and the char is a dusting that stops short of the art
    b = edge + (fine - 0.5) * 3.0 + (mid - 0.5) * 1.4
    gone = 1.5
    eaten = 1 - smooth(gone - 0.8, gone + 0.8, b)
    char = 1 - smooth(gone + 0.5, gone + 5.5, b + (fine - 0.5) * 2.0)
    scald = (1 - smooth(gone + 3.0, gone + 9.0, b + (mid - 0.5) * 3.0)) * (1 - char)
    em = smooth(gone - 0.3, gone + 0.5, b) * (1 - smooth(gone + 0.8, gone + 2.2, b))
    em *= 1.0 - 0.92 * smooth(0.60, 0.68, fine) * smooth(0.40, 0.55, mid)
    rgb = np.zeros((h, w, 3))
    alpha = np.zeros((h, w))
    for col, a_ in [((58.0, 34.0, 18.0), scald * 0.30), ((18.0, 9.0, 5.0), char * 0.70), ((178.0, 86.0, 26.0), em * 0.85), ((229.0, 215.0, 185.0), eaten)]:
        a_ = np.clip(a_, 0, 1)
        rgb = rgb * (1 - a_[..., None]) + np.array(col) * a_[..., None]
        alpha = alpha * (1 - a_) + a_
    Image.fromarray(np.dstack([np.clip(rgb, 0, 255), np.clip(alpha, 0, 1) * 255]).astype(np.uint8), "RGBA").save(os.path.join(OUT, "burnt_edge.png"))


def card_back(pile=False, belt=False):
    """The card back. pile=True writes pile_back.png for the draw deck and the exhausted cards beside the order
    summary (scripts/ui_pile.gd, 2026-12-11): the same back with the keyhole left out of the door, where the game
    writes how many cards the pile holds. It is drawn with heavier lines and scaled down here to twice its size on
    screen (70 x 95), so the door, the ring and the courses stay crisp instead of thinning to nothing in the game."""
    sw = 2 if pile else 1
    # belt=True (with pile): pile_back_belt.png, the back of the flasks carried on the belt, so their pile is told
    # from the draw deck at a glance: bottle-green in place of brown, and a flask in the ring in place of the door.
    # The count is written in the flask's bulb.
    img = Image.new("RGB", (W, H), (17, 30, 25) if belt else (33, 22, 14))
    d = ImageDraw.Draw(img)
    # crosshatch, two passes like the Living Ink shading
    hatch = [(38, (36, 60, 49), 7), (-52, (26, 44, 36), 9)] if belt else [(38, (59, 42, 26), 7), (-52, (47, 33, 21), 9)]
    for ang, col, step in hatch:
        a = math.radians(ang)
        dx, dy = math.cos(a), math.sin(a)
        for k in range(-H * 2, W * 2, step):
            x0, y0 = k, 0
            d.line([(x0 - dx * 900, y0 - dy * 900), (x0 + dx * 900, y0 + dy * 900)], fill=col, width=2)
    cx, cy = W / 2, 250
    d.ellipse([cx - 112, cy - 112, cx + 112, cy + 112], outline=PARCH, width=3 * sw)
    d.ellipse([cx - 100, cy - 100, cx + 100, cy + 100], outline=(150, 132, 100), width=sw)
    if belt:
        # a flask: a round bulb under a straight neck with a lipped mouth and a cork
        dark = (12, 20, 17)
        bx, by, br = cx, cy + 28, 50
        d.rectangle([cx - 17, cy - 60, cx + 17, by - 30], fill=dark)
        d.ellipse([bx - br, by - br, bx + br, by + br], fill=dark, outline=PARCH, width=3 * sw)
        d.rectangle([cx - 14, cy - 58, cx + 14, by - 38], fill=dark)
        d.line([(cx - 17, by - 41), (cx - 17, cy - 60)], fill=PARCH, width=3 * sw)
        d.line([(cx + 17, by - 41), (cx + 17, cy - 60)], fill=PARCH, width=3 * sw)
        d.line([(cx - 25, cy - 61), (cx + 25, cy - 61)], fill=PARCH, width=4 * sw)
        d.rectangle([cx - 11, cy - 80, cx + 11, cy - 66], fill=(150, 132, 100), outline=PARCH, width=sw)
        d.arc([bx - br + 12, by - br + 12, bx + br - 12, by + br - 12], 20, 160, fill=(150, 132, 100), width=sw)
    else:
        # the door (ostium): a round arch with a keyhole
        d.rectangle([cx - 50, cy - 18, cx + 50, cy + 80], fill=(24, 15, 9))
        d.pieslice([cx - 50, cy - 68, cx + 50, cy + 32], 180, 360, fill=(24, 15, 9))
        d.arc([cx - 50, cy - 68, cx + 50, cy + 32], 180, 360, fill=PARCH, width=3 * sw)
        d.line([(cx - 50, cy - 18), (cx - 50, cy + 80), (cx + 50, cy + 80), (cx + 50, cy - 18)], fill=PARCH, width=3 * sw)
        d.arc([cx - 38, cy - 52, cx + 38, cy + 24], 180, 360, fill=(150, 132, 100), width=sw)
        d.line([(cx - 38, cy - 14), (cx - 38, cy + 80)], fill=(150, 132, 100), width=sw)
        d.line([(cx + 38, cy - 14), (cx + 38, cy + 80)], fill=(150, 132, 100), width=sw)
        if not pile:
            d.ellipse([cx - 9, cy + 3, cx + 9, cy + 21], outline=PARCH, width=3)
            d.polygon([(cx - 5, cy + 20), (cx - 9, cy + 48), (cx + 9, cy + 48), (cx + 5, cy + 20)], outline=PARCH)
    # the six courses round the ring
    cols = [(196, 87, 63), (90, 120, 166), (169, 130, 47), (63, 111, 160), (98, 128, 79), (109, 90, 138)]
    for i, c in enumerate(cols):
        a = -math.pi / 2 + i * math.pi / 3
        px, py = cx + 112 * math.cos(a), cy + 112 * math.sin(a)
        rd = 11 if pile else 7
        d.ellipse([px - rd, py - rd, px + rd, py + rd], fill=c, outline=INK, width=2 * sw)
    font = ImageFont.truetype(os.path.join(ROOT, "assets", "fonts", "UnifrakturMaguntia-Book.ttf"), 52)
    tw = d.textlength("Ostium", font=font)
    d.text((cx - tw / 2, 404), "Ostium", font=font, fill=PARCH)
    # iron frame with corner plates, lit like card_frame.gdshader
    arr = np.asarray(img).astype(float)
    yy, xx = np.mgrid[0:H, 0:W]
    e = np.minimum(np.minimum(xx, yy), np.minimum(W - 1 - xx, H - 1 - yy)).astype(float)
    band = (e < 12).astype(float)
    corner = ((np.minimum(xx, W - 1 - xx) < 24) & (np.minimum(yy, H - 1 - yy) < 24)).astype(float)
    mask = np.clip(band + corner, 0, 1)
    height = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2))
    height = np.asarray(height).astype(float) / 255
    grain = np.asarray(Image.open(os.path.join(OUT, "noise.png")).resize((W, H))).astype(float)[..., 0] / 255
    rgb, a = lit_frame(mask, height + grain * 0.04, (122, 125, 130), (43, 45, 49), grain)
    arr = arr * (1 - mask[..., None]) + rgb * mask[..., None]
    # edge falloff inside the frame
    inner = np.clip((e - 12) / 40, 0, 1)
    arr *= (0.7 + 0.3 * inner)[..., None]
    out = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB")
    if pile:
        small = out.resize((140, 190), Image.LANCZOS)
        if belt:
            small.save(os.path.join(OUT, "pile_back_belt.png"))
        else:
            small.save(os.path.join(OUT, "pile_back.png"))
            charred(small).save(os.path.join(OUT, "pile_back_charred.png"))
    else:
        out.save(os.path.join(OUT, "back.png"))


def leaf(d, x, y, sx, sy, s):
    """A rubric sprig at an inner corner: a curled stem along the rule with two leaves, mirrored by sx and sy."""
    def p(u, v):
        return (x + sx * u * s, y - sy * v * s)
    stem = [p(2 + 40 * t, 3 + 10 * t * t) for t in np.linspace(0, 1, 30)]
    d.line(stem, fill=RUBRIC, width=3 * s // 2)
    for (u0, v0, ln, lift) in [(16, 5, 20, 11), (30, 9, 16, 9)]:
        pts = [p(u0 + ln * t, v0 + lift * math.sin(math.pi * t) + 6 * t) for t in np.linspace(0, 1, 20)]
        pts += [p(u0 + ln * t, v0 + 1.5 * math.sin(math.pi * t) + 6 * t) for t in np.linspace(1, 0, 20)]
        d.polygon(pts, fill=RUBRIC)
    cx, cy = p(43, 14)
    d.ellipse([cx - 3 * s, cy - 3 * s, cx + 3 * s, cy + 3 * s], fill=RUBRIC)


def rubric():
    """The upgraded card's second rule in rubric red (broken by the cost orb) and its leaf flourishes."""
    img = Image.new("RGBA", (W * 2, H * 2), (0, 0, 0, 0))   # drawn at 4x, reduced for clean edges
    d = ImageDraw.Draw(img)
    s = 2
    w = 3
    r = 18.5 * s
    d.line([(80 * s, r), (W * s - r, r)], fill=RUBRIC, width=w)
    d.line([(W * s - r, r), (W * s - r, H * s - r)], fill=RUBRIC, width=w)
    d.line([(W * s - r, H * s - r), (r, H * s - r)], fill=RUBRIC, width=w)
    d.line([(r, H * s - r), (r, 78 * s)], fill=RUBRIC, width=w)
    leaf(d, 21 * s, (H - 21) * s, 1, 1, s)
    leaf(d, (W - 21) * s, (H - 21) * s, -1, 1, s)
    for k in range(3):   # three rubric points under the seal
        a = math.pi / 2 + (k - 1) * 0.5
        d.ellipse([(W - 42 + 14 * math.cos(a)) * s - 5, (68 + 8 * math.sin(a)) * s - 5,
                   (W - 42 + 14 * math.cos(a)) * s + 5, (68 + 8 * math.sin(a)) * s + 5], fill=RUBRIC)
    img.resize((W, H), Image.LANCZOS).save(os.path.join(OUT, "rubric.png"))


def blots():
    """Four ink splatter blots, white so they tint by modulate."""
    for k in range(4):
        rng = np.random.default_rng(100 + k)
        n = 128
        yy, xx = np.mgrid[0:n, 0:n].astype(float)
        f = np.zeros((n, n))
        cx, cy = 64 + rng.uniform(-6, 6), 64 + rng.uniform(-6, 6)
        ang = np.arctan2(yy - cy, xx - cx)
        rad = 24 + sum(rng.uniform(1.0, 3.2) * np.sin(ang * k2 + rng.uniform(0, 6)) for k2 in (2, 3, 5, 7, 11))
        f = np.maximum(f, (np.hypot(xx - cx, yy - cy) < rad).astype(float))
        for _ in range(rng.integers(5, 10)):
            a = rng.uniform(0, 2 * math.pi)
            dist = rng.uniform(34, 56)
            r2 = rng.uniform(2, 6)
            f = np.maximum(f, (np.hypot(xx - cx - dist * math.cos(a), yy - cy - dist * math.sin(a)) < r2).astype(float))
        im = Image.fromarray((f * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
        rgba = Image.new("RGBA", (n, n), (255, 255, 255, 0))
        rgba.putalpha(im)
        rgba.save(os.path.join(OUT, "blot_%d.png" % k))


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    noise_pack()
    card_back()
    card_back(pile=True)
    card_back(pile=True, belt=True)
    burnt_edge()
    rubric()
    blots()
    print("wrote", sorted(os.listdir(OUT)))
