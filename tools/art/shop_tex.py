"""shop_tex.py: the abbey shops' own controls (2026-12-02 UI pass), each made of what that keeper works with, in the
Living Ink look of ui_tex.py.

Writes assets/art/ui/shop/*.png:
  plate[_hover|_down|_off].png   an iron plate with an engraved border and four rivets (the smithy, the sacristy, the
                                 chapter house), 9-slice margin 20
  tag[_hover|_down|_off].png     a parchment price tag, its punched hole and twine at the left (the almonry, the
                                 infirmarium, the scriptorium, the guest book), 9-slice margins 34 / 16
  slate[_hover|_down|_off].png   a chalk slate in a worn wooden frame (the cellarium), 9-slice margin 18
  wafer.png                      an ostia wafer stamped with the order's cross, the coin every price is counted in
  light.png                      a soft warm pool of light, for the keeper's lamp over a panel
Run: python3 tools/art/shop_tex.py
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, os.path.dirname(__file__))
import ui_tex as U

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'art', 'ui', 'shop')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(11)
INK = (30, 20, 12, 255)


def to_im(rgb):
    return Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).convert('RGBA')


def bevel(rgb, hi=0.22, lo=0.35, w=5):
    """Lit top-left edge, shaded bottom-right: the piece has thickness."""
    h, wd = rgb.shape[:2]
    yy, xx = np.mgrid[0:h, 0:wd]
    top = np.clip(1 - np.minimum(yy, xx) / w, 0, 1)
    bot = np.clip(1 - np.minimum(h - 1 - yy, wd - 1 - xx) / w, 0, 1)
    return rgb * (1 - lo * bot[..., None]) + 255 * hi * top[..., None] * (1 - bot[..., None])


def rivet(d, x, y, r, lit=(200, 196, 186), dark=(40, 36, 32)):
    d.ellipse((x - r - 1, y - r - 1, x + r + 1, y + r + 1), fill=INK)
    d.ellipse((x - r, y - r, x + r, y + r), fill=(96, 92, 86, 255))
    d.ellipse((x - r * 0.7, y - r * 0.8, x + r * 0.2, y - r * 0.05), fill=lit + (255,))
    d.arc((x - r, y - r, x + r, y + r), 20, 160, fill=dark + (255,), width=2)


def scratches(im, n, col, box):
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = box
    for _ in range(n):
        x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
        a, L = rng.uniform(-0.6, 0.6), rng.uniform(4, 14)
        d.line([(x, y), (x + L * np.cos(a), y + L * np.sin(a))], fill=col, width=1)


# ------------------------------------------------------------------ iron plate
def plate(name, base, dark, edge_col, glow=None, sunk=False):
    w, h = 260, 52
    rgb = U.surface(w, h, base, dark, 0.6, 22, 0.55, 0.16)
    rgb = bevel(rgb, 0.12 if sunk else 0.26, 0.45 if not sunk else 0.2, 6)
    if sunk:
        rgb[:6] *= 0.7
    im = to_im(rgb)
    scratches(im, 6, (210, 204, 190, 26), (30, 4, w - 30, 10))
    scratches(im, 6, (210, 204, 190, 26), (30, h - 10, w - 30, h - 4))
    # rust blooms in the corners
    for cx, cy in [(14, h - 12), (w - 18, 12), (w - 30, h - 10)]:
        r = Image.new('L', (w, h), 0)
        ImageDraw.Draw(r).ellipse((cx - 14, cy - 8, cx + 14, cy + 8), fill=90)
        r = r.filter(ImageFilter.GaussianBlur(4))
        im = Image.composite(Image.new('RGBA', (w, h), (110, 56, 30, 255)), im, r)
    d = ImageDraw.Draw(im)
    U.ink_border(im, 2, 3, INK, jitter=0.6)
    U.ink_border(im, 7, 1, edge_col, jitter=0.4)   # the engraved line
    for x, y in [(12, h // 2), (w - 13, h // 2)]:
        rivet(d, x, y, 4.2)
    if glow:   # the hover: heat in the metal, as if just out of the fire
        g = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        ImageDraw.Draw(g).rounded_rectangle((8, 8, w - 8, h - 8), 10, outline=glow, width=5)
        im = Image.alpha_composite(im, g.filter(ImageFilter.GaussianBlur(5)))
    a = Image.new('L', (w, h), 0)
    ImageDraw.Draw(a).rounded_rectangle((1, 1, w - 2, h - 2), 7, fill=255)
    im.putalpha(a)
    im.save(os.path.join(OUT, name))


plate('plate.png', (104, 98, 90), (44, 40, 36), (200, 170, 110, 110))
plate('plate_hover.png', (124, 112, 98), (54, 46, 40), (240, 190, 110, 180), glow=(255, 140, 50, 220))
plate('plate_down.png', (70, 66, 62), (30, 28, 26), (170, 150, 100, 120), sunk=True)
plate('plate_off.png', (52, 50, 48), (30, 28, 27), (90, 84, 76, 70))


# ------------------------------------------------------------------ parchment tag
def tag(name, base, dark, border, sunk=False, dim=False):
    w, h = 260, 56
    rgb = U.surface(w, h, base, dark, 0.55, 26, 0.5, 0.12)
    if sunk:
        rgb *= 0.9
    im = to_im(rgb)
    # foxing spots and a fold crease
    d = ImageDraw.Draw(im)
    for _ in range(8):
        x, y, r = (rng.uniform(34, 56) if rng.random() < 0.5 else rng.uniform(w - 30, w - 8)), rng.uniform(6, h - 6), rng.uniform(1.0, 2.2)   # at the ends, clear of the words
        d.ellipse((x - r, y - r, x + r, y + r), fill=(150, 110, 60, 34))
    
    U.ink_border(im, 3, 2, border, jitter=0.9)
    # the tag shape: the left end cut to a blunt point, a punched hole with a ring of reinforcement, deckled edges
    m = Image.new('L', (w, h), 0)
    dm = ImageDraw.Draw(m)
    dm.polygon([(18, 1), (w - 2, 1), (w - 2, h - 2), (18, h - 2), (1, h / 2 + 10), (1, h / 2 - 10)], fill=255)
    a = np.asarray(m).astype(float)
    a *= np.clip(1.0 - (U.noise(w, h, 5) < 0.16) * (a < 255) * 1.0, 0, 1)
    m = Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.5))
    hx, hy = 18, h // 2
    dr = ImageDraw.Draw(im)
    dr.ellipse((hx - 9, hy - 9, hx + 9, hy + 9), fill=(196, 170, 120, 255), outline=INK, width=2)   # reinforcement ring
    ImageDraw.Draw(m).ellipse((hx - 4, hy - 4, hx + 4, hy + 4), fill=0)                             # the hole itself
    # twine through the hole, out to the left edge (it is tied to whatever is for sale)
    dr.line([(hx - 3, hy - 2), (6, hy - 14), (0, hy - 20)], fill=(120, 96, 60, 255), width=3)
    dr.line([(hx - 3, hy + 2), (4, hy + 12), (0, hy + 20)], fill=(100, 80, 50, 255), width=3)
    ImageDraw.Draw(m).line([(hx - 3, hy - 2), (6, hy - 14), (0, hy - 20)], fill=255, width=3)
    ImageDraw.Draw(m).line([(hx - 3, hy + 2), (4, hy + 12), (0, hy + 20)], fill=255, width=3)
    if dim:
        im = Image.blend(im, Image.new('RGBA', (w, h), (170, 160, 140, 255)), 0.35)
    im.putalpha(m)
    im.save(os.path.join(OUT, name))


tag('tag.png', (240, 226, 196), (196, 170, 124), INK)
tag('tag_hover.png', (250, 238, 210), (214, 186, 136), (138, 26, 20, 255))
tag('tag_down.png', (222, 206, 172), (176, 150, 106), INK, sunk=True)
tag('tag_off.png', (214, 206, 188), (180, 170, 150), (140, 128, 110, 255), dim=True)


# ------------------------------------------------------------------ chalk slate
def slate(name, base, chalk, frame=(88, 62, 40), sunk=False):
    w, h = 240, 52
    rgb = U.surface(w, h, base, tuple(c * 0.55 for c in base), 0.5, 20, 0.4, 0.14)
    im = to_im(rgb)
    d = ImageDraw.Draw(im)
    # rubbed-out chalk ghosts
    for _ in range(4):
        x, y = rng.uniform(16, 40), rng.uniform(14, h - 14)
        d.line([(x, y), (x + rng.uniform(6, 14), y + rng.uniform(-2, 2))], fill=chalk + (14,), width=3)
    # the frame: worn wood with a lit top
    fr = U.surface(w, h, frame, (40, 26, 16), 0.6, 18, 0.2, 0.2)
    fim = to_im(fr)
    fm = Image.new('L', (w, h), 255)
    ImageDraw.Draw(fm).rectangle((7, 7, w - 8, h - 8), fill=0)
    im = Image.composite(fim, im, fm)
    d = ImageDraw.Draw(im)
    d.line([(3, 3), (w - 4, 3)], fill=(170, 130, 90, 255), width=1)
    d.rectangle((7, 7, w - 8, h - 8), outline=(14, 10, 6, 255), width=2 if not sunk else 4)
    U.ink_border(im, 1, 2, INK, jitter=0.5)
    for x, y in [(5, 5), (w - 6, 5), (5, h - 6), (w - 6, h - 6)]:
        d.ellipse((x - 2, y - 2, x + 2, y + 2), fill=(40, 36, 32, 255))
    im.putalpha(U.rough_alpha(w, h, 3))
    im.save(os.path.join(OUT, name))


slate('slate.png', (54, 60, 58), (230, 230, 220))
slate('slate_hover.png', (66, 74, 70), (240, 240, 230), frame=(110, 78, 48))
slate('slate_down.png', (44, 48, 46), (200, 200, 190), sunk=True)
slate('slate_off.png', (60, 62, 60), (150, 150, 145), frame=(70, 56, 44))


# ------------------------------------------------------------------ ostia wafer
def wafer():
    S = 4
    w = 48 * S
    im = Image.new('RGBA', (w, w), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c = w / 2
    d.ellipse((2 * S, 4 * S, w - 2 * S, w - 0 * S), fill=(30, 20, 12, 120))              # its shadow
    d.ellipse((2 * S, 2 * S, w - 4 * S, w - 4 * S), fill=(232, 220, 190, 255), outline=INK, width=int(1.6 * S))
    d.ellipse((7 * S, 7 * S, w - 9 * S, w - 9 * S), outline=(170, 150, 110, 255), width=int(1.2 * S))   # the stamped ring
    cx, cy = c - S, c - S
    for dx, dy in [(0, -1), (0, 1), (-1, 0), (1, 0)]:   # a cross pattée pressed into it
        pts = [(cx + dx * 3 * S - dy * 2 * S, cy + dy * 3 * S - dx * 2 * S), (cx + dx * 12 * S - dy * 5 * S, cy + dy * 12 * S - dx * 5 * S),
               (cx + dx * 12 * S + dy * 5 * S, cy + dy * 12 * S + dx * 5 * S), (cx + dx * 3 * S + dy * 2 * S, cy + dy * 3 * S + dx * 2 * S)]
        d.polygon(pts, fill=(176, 150, 104, 255))
    d.ellipse((cx - 3 * S, cy - 3 * S, cx + 3 * S, cy + 3 * S), fill=(176, 150, 104, 255))
    d.arc((2 * S, 2 * S, w - 4 * S, w - 4 * S), 200, 300, fill=(255, 250, 235, 255), width=int(1.2 * S))  # lit rim
    im = im.resize((48, 48), Image.LANCZOS)
    im.save(os.path.join(OUT, 'wafer.png'))


wafer()

# ------------------------------------------------------------------ a pool of lamplight
L = 512
yy, xx = np.mgrid[0:L, 0:L]
r = np.hypot(xx - L / 2, yy - L / 2) / (L / 2)
a = np.clip(1 - r, 0, 1) ** 1.8
light = np.zeros((L, L, 4), np.uint8)
light[..., 0], light[..., 1], light[..., 2] = 255, 196, 120
light[..., 3] = (a * 255).astype(np.uint8)
Image.fromarray(light).save(os.path.join(OUT, 'light.png'))
print('wrote', sorted(os.listdir(OUT)))
