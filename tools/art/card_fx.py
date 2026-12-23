"""Card presentation textures (2026-11-28): the shared noise pack, the burnt rim of a chip and the ink blots. The card
backs and the upgraded card's flourishes are in tools/art/ui/marks.py since 2026-12-23.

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
    burnt_edge()
    blots()
    print("wrote", sorted(os.listdir(OUT)))
