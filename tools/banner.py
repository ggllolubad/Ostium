"""The README banner and the repository's social preview, cut from the abbey yard's panorama (Cole, 2026-12-05: an
updated view of the abbey). The yard is baked as one 360-degree strip (art/abbey_mock/yard3d/bake.py ->
assets/art/hub/ring/yard_0/1.webp), so a long stretch of it is already a wide view of the abbey round its yard, the church
in it; the title is set over the night sky beside the church.
    python3 tools/banner.py            # writes docs/media/banner.jpg (1920x600) and docs/media/social_preview.jpg (1280x640)
"""
import json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
PANO = os.path.join(ROOT, "assets/art/hub/ring/yard")   # yard_0.webp + yard_1.webp, the 2x strip in halves
FONTS = os.path.join(ROOT, "assets/fonts")
CREAM, GOLD = (243, 230, 200), (226, 196, 120)


def strip(church_at, cols, rows):
    """`cols` panorama columns (wrapping round) with the church's column at the fraction `church_at` across, rows 0..rows (of
    the strip at 760 px a radian)."""
    meta = json.load(open(PANO + ".json"))
    pad = meta.get("split", {}).get("pad", 0)
    im = np.concatenate([np.asarray(Image.open(PANO + "_%d.webp" % i).convert("RGB"))[:, pad:-pad or None] for i in (0, 1)], 1)
    if meta["fl"] > 1000:   # baked denser: back to the 1x scale this cut is sized in
        im = np.asarray(Image.fromarray(im).resize((round(im.shape[1] * 760 / meta["fl"]), round(im.shape[0] * 760 / meta["fl"])), Image.LANCZOS))
    W = im.shape[1]
    c0 = int(round(meta["buildings"]["church"]["az"] / (2 * np.pi) * W))
    idx = (np.arange(cols) + c0 - int(church_at * cols)) % W
    return Image.fromarray(im[:rows, idx])


def shade(img, title_box):
    """The night falling in at the frame's edges and a soft dark under the title, so it reads over the stars."""
    w, h = img.size
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    v = 1.0 - 0.55 * np.clip(np.hypot((x - w / 2) / (w * 0.62), (y - h * 0.45) / (h * 0.85)) - 0.55, 0, 1)
    v *= 1.0 - 0.35 * np.clip((y - h * 0.82) / (h * 0.18), 0, 1)   # the near ground darker
    cx, cy, rx, ry = title_box
    v *= 1.0 - 0.45 * np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2))
    a = np.asarray(img, np.float32) * v[..., None]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def text(img, xy, s, font, fill, glow=10, shadow=(3, 4)):
    """Centred text with a dark glow and a drop shadow, like the title screen's lettering."""
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.text((xy[0] + shadow[0], xy[1] + shadow[1]), s, font=font, fill=(0, 0, 0, 255), anchor="mm")
    layer = layer.filter(ImageFilter.GaussianBlur(glow))
    img = Image.alpha_composite(img.convert("RGBA"), layer)
    img = Image.alpha_composite(img, layer)
    d = ImageDraw.Draw(img)
    d.text((xy[0] + 2, xy[1] + 2), s, font=font, fill=(10, 8, 6, 230), anchor="mm")
    d.text(xy, s, font=font, fill=fill, anchor="mm")
    return img


def make(size, church_at, title_at, ostium_px, lines, out):
    w, h = size
    rows = 1000
    cols = int(round(rows * w / h))
    img = strip(church_at, cols, rows).resize(size, Image.LANCZOS)
    tx, ty = int(title_at[0] * w), int(title_at[1] * h)
    img = shade(img, (tx, ty + ostium_px * 0.35, ostium_px * 2.6, ostium_px * 1.1))
    img = text(img, (tx, ty), "Ostium", ImageFont.truetype(os.path.join(FONTS, "UnifrakturMaguntia-Book.ttf"), ostium_px), CREAM, glow=14)
    y = ty + ostium_px * 0.78
    for s, px, f, col in lines:
        img = text(img, (tx, int(y)), s, ImageFont.truetype(os.path.join(FONTS, f), px), col, glow=8, shadow=(2, 3))
        y += px * 1.35
    img.convert("RGB").save(out, quality=92)
    print("wrote", out, size)


if __name__ == "__main__":
    media = os.path.join(ROOT, "docs/media")
    make((1920, 600), 0.66, (0.3, 0.27), 150, [("The Abbey of the Threshold", 46, "IMFeENit28P.ttf", GOLD)], os.path.join(media, "banner.jpg"))
    make((1280, 640), 0.68, (0.3, 0.26), 128, [("The Abbey of the Threshold", 40, "IMFeENit28P.ttf", GOLD),
                                              ("A turn-based roguelike deckbuilder", 28, "IMFeENit28P.ttf", CREAM)], os.path.join(media, "social_preview.jpg"))
