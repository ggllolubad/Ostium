"""sign_tex.py: the hanging signboard pieces for in-world notices in the abbey (Cole, 2026-12-02: UI that belongs to
the world, like a board hung from a bracket, not a floating panel).

Writes assets/art/ui/tex/:
  sign_board.png    weathered oak boards with a darker frame and iron nails, 9-slice (margin 28)
  sign_tag.png      a small board for a hanging tag, 9-slice (margin 16)
  sign_tag_hover.png, sign_tag_down.png
  sign_chain.png    an iron chain, tiles vertically
  sign_bracket.png  a wrought-iron wall bracket with a scroll beneath and two rings
Run: python3 tools/art/sign_tex.py
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'art', 'ui', 'tex')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(11)


def noise(w, h, sx, sy=None):
    sy = sy or sx
    acc = np.zeros((h, w))
    amp, tot = 1.0, 0.0
    for o in range(4):
        gx, gy = max(1, int(sx / 2 ** o)), max(1, int(sy / 2 ** o))
        g = rng.random((h // gy + 2, w // gx + 2))
        im = Image.fromarray((g * 255).astype(np.uint8)).resize((w + 2 * gx, h + 2 * gy), Image.BICUBIC)
        acc += amp * np.asarray(im)[gy:gy + h, gx:gx + w] / 255.0
        tot += amp
        amp *= 0.5
    return acc / tot


def wood(w, h, plank_h, base, dark, frame):
    """Horizontal planks: long grain, per-plank tone, dark seams, a darker frame band and worn edges."""
    grain = noise(w, h, 90, 3)                       # long streaks along the boards
    knots = noise(w, h, 22) ** 3
    t = 0.55 * grain + 0.35 * knots + (rng.random((h, w)) - 0.5) * 0.08
    yy, xx = np.mgrid[0:h, 0:w]
    rows = (yy // plank_h)
    tone = rng.uniform(-0.12, 0.12, rows.max() + 2)[rows]
    t = np.clip(t + tone, 0, 1)
    rgb = np.array(base, float) * (1 - t[..., None]) + np.array(dark, float) * t[..., None]
    seam = (yy % plank_h) < 2
    rgb[seam] *= 0.55
    rgb[(yy % plank_h) == 2] *= 1.08                 # a lit lip under each seam
    # the frame: a darker band all round, bevelled
    d = np.minimum(np.minimum(xx, w - 1 - xx), np.minimum(yy, h - 1 - yy))
    band = d < frame
    rgb[band] = rgb[band] * 0.62
    rgb[d == frame] *= 0.5                          # inner edge of the frame
    rgb[d == frame + 1] *= 1.12
    rgb[d < 2] *= 0.6                               # the board's own dark edge
    return rgb


def nails(im, pts, r):
    d = ImageDraw.Draw(im)
    for (x, y) in pts:
        d.ellipse((x - r, y - r, x + r, y + r), fill=(34, 28, 24, 255))
        d.ellipse((x - r + 1, y - r + 1, x + r - 2, y + r - 2), fill=(70, 62, 56, 255))
        d.ellipse((x - r + 2, y - r + 2, x - r + 2 + r * 0.7, y - r + 2 + r * 0.7), fill=(140, 130, 118, 255))


def rough(w, h, r):
    m = Image.new('L', (w, h), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), r, fill=255)
    a = np.asarray(m).astype(float)
    chip = (noise(w, h, 5) < 0.2) & (a < 255)
    a[chip] = 0
    return Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.5))


def board(name, w, h, plank, frame, r, nail_r, base=(176, 138, 92), dark=(104, 72, 42)):
    rgb = wood(w, h, plank, base, dark, frame)
    im = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).convert('RGBA')
    dr = ImageDraw.Draw(im)
    for _ in range(w * h // 900):                    # inked grain streaks and the odd crack along the boards
        x0, y0 = rng.uniform(frame, w - frame), rng.uniform(frame, h - frame)
        ln = rng.uniform(12, 60)
        dr.line((x0, y0, x0 + ln, y0 + rng.uniform(-1.5, 1.5)), fill=(58, 38, 22, int(rng.uniform(60, 150))), width=1)
    dr.rounded_rectangle((0, 0, w - 1, h - 1), r, outline=(43, 29, 18, 255), width=3)   # the ink line round it
    k = frame // 2 + 1
    nails(im, [(k + 2, k + 2), (w - k - 3, k + 2), (k + 2, h - k - 3), (w - k - 3, h - k - 3)], nail_r)
    im.putalpha(rough(w, h, r))
    im.save(os.path.join(OUT, name))


board('sign_board.png', 320, 176, 34, 12, 6, 5)
board('sign_tag.png', 200, 64, 30, 7, 5, 3)
board('sign_tag_hover.png', 200, 64, 30, 7, 5, 3, (196, 158, 108), (122, 86, 52))
board('sign_tag_down.png', 200, 64, 30, 7, 5, 3, (150, 114, 74), (86, 58, 32))

IRON = (38, 34, 32, 255)
IRON_HI = (112, 104, 96, 255)

# the chain: an oval link seen face on, then one seen edge on, repeating every 32 px
cw, ch = 16, 32
chain = Image.new('RGBA', (cw, ch), (0, 0, 0, 0))
d = ImageDraw.Draw(chain)
d.ellipse((2, -2, cw - 3, 18), outline=IRON, width=3)
d.arc((3, -1, cw - 4, 17), 200, 260, fill=IRON_HI, width=1)
d.rounded_rectangle((cw // 2 - 2, 13, cw // 2 + 1, ch + 2), 2, fill=IRON)
d.line((cw // 2 - 1, 16, cw // 2 - 1, ch - 2), fill=IRON_HI, width=1)
chain.save(os.path.join(OUT, 'sign_chain.png'))

# the bracket: a square iron bar out from the wall, a scroll curling under it, a wall plate and two rings
bw, bh = 380, 96
br = Image.new('RGBA', (bw * 2, bh * 2), (0, 0, 0, 0))   # drawn at 2x, then smoothed down
d = ImageDraw.Draw(br)
S = 2
d.rectangle((0, 8 * S, 16 * S, 72 * S), fill=IRON)                     # wall plate
for y in (18, 62):
    d.ellipse((5 * S, (y - 3) * S, 11 * S, (y + 3) * S), fill=IRON_HI)
d.rectangle((14 * S, 14 * S, 366 * S, 22 * S), fill=IRON)             # the arm
d.line((14 * S, 15 * S, 366 * S, 15 * S), fill=IRON_HI, width=S)
d.ellipse((360 * S, 10 * S, 376 * S, 26 * S), fill=IRON)               # a knob at its end
# the scroll: a brace from the plate up to the arm, curling into a spiral
pts = []
for i in range(120):
    t = i / 119
    x = 16 + 150 * t
    y = 64 - 44 * t ** 0.6
    pts.append((x * S, y * S))
d.line(pts, fill=IRON, width=5 * S, joint='curve')
cx, cy = 172, 30
sp = []
for i in range(160):
    a = i / 159 * 4.2 * np.pi
    rr = 22 * (1 - i / 190)
    sp.append(((cx + rr * np.cos(a + np.pi)) * S, (cy + 8 + rr * 0.7 * np.sin(a + np.pi)) * S))
d.line(sp, fill=IRON, width=4 * S, joint='curve')
for x in (60, 300):                                                    # rings the chains hang from
    d.ellipse(((x - 8) * S, 18 * S, (x + 8) * S, 36 * S), outline=IRON, width=3 * S)
br = br.resize((bw, bh), Image.LANCZOS)
br.save(os.path.join(OUT, 'sign_bracket.png'))
print('wrote sign pieces')
