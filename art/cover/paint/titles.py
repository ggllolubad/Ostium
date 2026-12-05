"""Title-only covers (Cole, 2026-12-05: "a cover art of just the title"). Three treatments of the word, 630 x 500:
  gilt      gold letters struck into black stone, lit from above, a pointed arch scored round them
  light     the word cut clean through a dark oak door, a living world's light pouring out through the letters
  vellum    a manuscript page: black fraktur, a red rubricated initial, ruled lines, a wash of age
    python3 art/cover/paint/titles.py <out dir>
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from covers import BL, IT, SC, W, H

SS = 2
WW, HH = W * SS, H * SS
rng = np.random.default_rng(5)


def font(path, size):
    return ImageFont.truetype(path, int(size * SS))


def mask_text(s, path, size, cy, cx=WW / 2, anchor="mm"):
    m = Image.new("L", (WW, HH), 0)
    ImageDraw.Draw(m).text((cx, cy), s, font=font(path, size), fill=255, anchor=anchor)
    return m


def noise(scale, octaves=4):
    out = np.zeros((HH, WW), np.float32)
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        s = max(2, int(scale / 2 ** o))
        n = rng.random((HH // s + 2, WW // s + 2)).astype(np.float32)
        n = np.array(Image.fromarray((n * 255).astype(np.uint8)).resize((WW + s, HH + s), Image.BICUBIC))[:HH, :WW] / 255.0
        out += n * amp
        tot += amp
        amp *= 0.5
    return out / tot


def arr(im):
    return np.asarray(im, np.float32) / 255.0


def to_img(a):
    return Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8))


def vignette(a, k=0.75, cy=0.5):
    y, x = np.mgrid[0:HH, 0:WW].astype(np.float32)
    r = np.sqrt(((x - WW / 2) / (WW * 0.62)) ** 2 + ((y - HH * cy) / (HH * 0.7)) ** 2)
    return a * (1 - k * np.clip(r - 0.35, 0, 1) ** 1.4)[..., None]


def emboss(m, light=(-1, -1), blur=3):
    """Height from a mask: returns (lit, shaded) edge strengths for a bevel."""
    h = arr(m.filter(ImageFilter.GaussianBlur(blur * SS)))
    gy, gx = np.gradient(h)
    d = -(gx * light[0] + gy * light[1])
    return np.clip(d * 40, 0, 1), np.clip(-d * 40, 0, 1)


def arch_path(cx, base, hw, apex, n=60):
    hgt = base - apex
    Rr = (hw * hw + hgt * hgt) / (2 * hw)
    cl, cr = cx - hw + Rr, cx + hw - Rr
    at = np.arctan2(hgt, cx - cl)
    pts = [(cx - hw, HH + 10)]
    for i in range(n + 1):
        a = np.pi + (at - np.pi) * i / n
        pts.append((cl + Rr * np.cos(a), base - Rr * np.sin(a)))
    for i in range(1, n + 1):
        a = (np.pi - at) * (1 - i / n)
        pts.append((cr + Rr * np.cos(a), base - Rr * np.sin(a)))
    pts.append((cx + hw, HH + 10))
    return pts


# ------------------------------------------------------------------ gilt
def gilt(out):
    stone = noise(60) * 0.6 + noise(8, 2) * 0.4
    base = np.stack([0.075 + stone * 0.05, 0.065 + stone * 0.045, 0.06 + stone * 0.04], -1)
    # the scored arch, faint, and a ring of rivets along it
    am = Image.new("L", (WW, HH), 0)
    d = ImageDraw.Draw(am)
    pts = arch_path(WW / 2, HH * 0.62, WW * 0.36, HH * 0.06)
    d.line(pts, fill=255, width=3 * SS)
    pts2 = arch_path(WW / 2, HH * 0.62, WW * 0.36 - 14 * SS, HH * 0.06 + 18 * SS)
    d.line(pts2, fill=150, width=1 * SS)
    a2 = arr(am)[..., None]
    base = base * (1 - 0.6 * a2) + np.array([0.42, 0.32, 0.18]) * 0.6 * a2
    # light falling from above onto the word
    y, x = np.mgrid[0:HH, 0:WW].astype(np.float32)
    pool = np.exp(-(((x - WW / 2) / (WW * 0.42)) ** 2 + ((y - HH * 0.46) / (HH * 0.34)) ** 2))
    base = base * (1 + pool[..., None] * np.array([1.6, 1.25, 0.8]))
    # the letters: cut into the stone (a dark shadow inside the top-left), then gold laid in
    cy = HH * 0.46
    m = mask_text("Ostium", BL, 150, cy)
    ma = arr(m)
    cut = arr(m.filter(ImageFilter.GaussianBlur(2 * SS)))
    base = base * (1 - 0.7 * cut[..., None])
    # gold: a vertical metallic ramp with a bright band, noise for hammered leaf
    t = (y - (cy - 70 * SS)) / (140 * SS)
    ramp = np.interp(t, [0, 0.3, 0.42, 0.52, 0.7, 1], [0.55, 1.0, 1.25, 0.6, 0.85, 0.45])
    leaf = 0.85 + 0.3 * noise(6, 2)
    gold = np.stack([0.95 * ramp, 0.72 * ramp, 0.34 * ramp], -1) * leaf[..., None]
    lit, shd = emboss(m, (-0.6, -1), 2.2)
    gold = gold + lit[..., None] * np.array([1.0, 0.9, 0.6]) * 0.9 - shd[..., None] * 0.55
    base = base * (1 - ma[..., None]) + gold * ma[..., None]
    # glow round the gilding
    g = arr(m.filter(ImageFilter.GaussianBlur(18 * SS)))
    base = base + g[..., None] * np.array([0.35, 0.22, 0.08]) * 0.5
    # the line beneath: small capitals, worn into the stone
    sm = mask_text("SEE EVERY BLOW BEFORE IT LANDS", SC, 22, HH * 0.735)
    sa = arr(sm)[..., None]
    base = base * (1 - sa) + np.array([0.78, 0.62, 0.36]) * sa
    # two rules with a lozenge between, under the subtitle
    rl = Image.new("L", (WW, HH), 0)
    d = ImageDraw.Draw(rl)
    yy = HH * 0.79
    d.line([(WW * 0.3, yy), (WW * 0.47, yy)], fill=200, width=SS)
    d.line([(WW * 0.53, yy), (WW * 0.7, yy)], fill=200, width=SS)
    d.polygon([(WW / 2, yy - 6 * SS), (WW / 2 + 6 * SS, yy), (WW / 2, yy + 6 * SS), (WW / 2 - 6 * SS, yy)], fill=230)
    ra = arr(rl)[..., None]
    base = base * (1 - ra) + np.array([0.78, 0.6, 0.3]) * ra
    # dust in the light
    for _ in range(140):
        px, py = rng.uniform(0.15, 0.85) * WW, rng.uniform(0.05, 0.9) * HH
        r = rng.uniform(0.6, 2.2) * SS
        yy0, xx0 = int(py), int(px)
        base[max(0, yy0 - 3):yy0 + 3, max(0, xx0 - 3):xx0 + 3] += pool[yy0, xx0] * 0.15 * rng.uniform(0.3, 1)
    base = vignette(base, 0.85, 0.48)
    to_img(base).resize((W, H), Image.LANCZOS).save(out)


# ------------------------------------------------------------------ light
def light(out):
    y, x = np.mgrid[0:HH, 0:WW].astype(np.float32)
    # the door: vertical oak planks, grain, iron straps
    pw = WW / 5
    plank = np.floor(x / pw)
    grain = noise(30, 3)
    streak = 0.5 + 0.5 * np.sin((x * 0.06 + grain * 9 + plank * 3.1 + y * 0.002))
    wood = 0.62 + 0.3 * streak + 0.08 * noise(3, 1)
    base = np.stack([0.20 * wood, 0.12 * wood, 0.07 * wood], -1)
    seam = (np.abs((x % pw) - pw) < 2 * SS) | ((x % pw) < 2 * SS)
    base[seam] *= 0.25
    for sy in (0.16, 0.84):
        band = np.abs(y - HH * sy) < 13 * SS
        base[band] = np.array([0.09, 0.09, 0.1]) * (0.8 + 0.3 * noise(5, 2)[band])[..., None]
        edge = np.abs(np.abs(y - HH * sy) - 13 * SS) < 1.2 * SS
        base[edge] = 0.02
        for k in range(1, 12):
            cx = WW * k / 12
            r = np.hypot(x - cx, y - HH * sy) < 4 * SS
            base[r] = [0.45, 0.45, 0.48]
    # the world beyond, seen through the letters: a sunset sky, sun, hills
    sky = np.stack([np.interp(y / HH, [0, 0.4, 0.6, 1], [0.95, 1.0, 1.0, 0.9]),
                    np.interp(y / HH, [0, 0.4, 0.6, 1], [0.55, 0.78, 0.92, 0.7]),
                    np.interp(y / HH, [0, 0.4, 0.6, 1], [0.25, 0.42, 0.7, 0.4])], -1)
    sun = np.exp(-(((x - WW * 0.55) ** 2 + (y - HH * 0.52) ** 2) / (2 * (60 * SS) ** 2)))
    sky = sky + sun[..., None] * 0.6
    hill = y > HH * 0.58 + np.sin(x / WW * 9) * 10 * SS + noise(40, 2) * 20 * SS
    sky[hill] = sky[hill] * np.array([0.55, 0.7, 0.45])
    m = mask_text("Ostium", BL, 168, HH * 0.47)
    ma = arr(m)
    # the cut's walls: the thickness of the door showing at each letter's lower right
    sh = ImageChops.offset(m, 5 * SS, 6 * SS)
    wall = np.clip(arr(sh) - ma, 0, 1)
    out_a = base.copy()
    out_a = out_a * (1 - ma[..., None]) + sky * ma[..., None]
    # light spilling out: a bloom over the door, rays falling down and toward us
    bloom = arr(m.filter(ImageFilter.GaussianBlur(26 * SS)))
    bloom2 = arr(m.filter(ImageFilter.GaussianBlur(6 * SS)))
    out_a = out_a + (bloom * 0.9 + bloom2 * 0.4)[..., None] * np.array([1.0, 0.72, 0.38]) * (1 - ma[..., None])
    rays = np.zeros((HH, WW), np.float32)
    for k in range(1, 14):
        rays += arr(ImageChops.offset(m, 0, int(k * 5 * SS)).filter(ImageFilter.GaussianBlur(3 * SS))) * (1 - k / 14)
    out_a = out_a + (rays / 5)[..., None] * np.array([1.0, 0.75, 0.4]) * 0.35 * (1 - ma[..., None])
    out_a = out_a * (1 - wall[..., None]) + wall[..., None] * np.array([0.3, 0.17, 0.08])
    # the line beneath, in light too
    sm = mask_text("See every blow before it lands", IT, 26, HH * 0.73)
    sa = arr(sm)
    sb = arr(sm.filter(ImageFilter.GaussianBlur(6 * SS)))
    out_a = out_a + sb[..., None] * np.array([0.6, 0.4, 0.15]) * 0.6
    out_a = out_a * (1 - sa[..., None]) + np.array([1.0, 0.86, 0.6]) * sa[..., None]
    out_a = vignette(out_a, 0.8, 0.5)
    to_img(out_a).resize((W, H), Image.LANCZOS).save(out)


# ------------------------------------------------------------------ vellum
def vellum(out):
    y, x = np.mgrid[0:HH, 0:WW].astype(np.float32)
    n = noise(50, 4)
    fib = noise(3, 1)
    page = np.stack([0.89 - n * 0.12, 0.82 - n * 0.13, 0.66 - n * 0.14], -1) * (0.96 + 0.06 * fib[..., None])
    # age: foxing spots and darker edges
    for _ in range(26):
        cx, cy, r = rng.uniform(0, WW), rng.uniform(0, HH), rng.uniform(4, 22) * SS
        f = np.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * r * r))
        page = page * (1 - f[..., None] * np.array([0.12, 0.18, 0.26]))
    edge = np.minimum(np.minimum(x, WW - x), np.minimum(y, HH - y)) / (60 * SS)
    page = page * (0.72 + 0.28 * np.clip(edge, 0, 1) ** 0.6)[..., None]
    # ruled lines, faint, in pricked margins
    rl = Image.new("L", (WW, HH), 0)
    d = ImageDraw.Draw(rl)
    for k in range(-4, 9):
        yy = HH * 0.47 + k * 26 * SS
        d.line([(WW * 0.12, yy), (WW * 0.88, yy)], fill=70, width=1)
    d.line([(WW * 0.12, 0), (WW * 0.12, HH)], fill=90, width=1)
    d.line([(WW * 0.88, 0), (WW * 0.88, HH)], fill=90, width=1)
    ra = arr(rl)[..., None]
    page = page * (1 - ra * 0.35 * np.array([0.6, 0.8, 1.0]))
    INK_C = np.array([0.08, 0.06, 0.06])
    RED = np.array([0.62, 0.1, 0.07])
    GOLD = np.array([0.86, 0.66, 0.28])
    # the rubricated initial: a red O in a gold square with vine-work, then "stium" in black
    O_box = (int(WW * 0.14), int(HH * 0.21), int(WW * 0.38), int(HH * 0.66))
    bx = Image.new("L", (WW, HH), 0)
    ImageDraw.Draw(bx).rectangle(O_box, fill=255)
    ba = arr(bx)[..., None]
    page = page * (1 - ba) + (GOLD * (0.85 + 0.3 * noise(5, 2)[..., None])) * ba
    inner = (O_box[0] + 7 * SS, O_box[1] + 7 * SS, O_box[2] - 7 * SS, O_box[3] - 7 * SS)
    ib = Image.new("L", (WW, HH), 0)
    ImageDraw.Draw(ib).rectangle(inner, fill=255)
    ia = arr(ib)[..., None]
    page = page * (1 - ia) + np.array([0.12, 0.16, 0.32]) * ia
    # white-line filigree: a thin inner border and corner leaves on the blue ground
    fl = Image.new("L", (WW, HH), 0)
    df = ImageDraw.Draw(fl)
    g = 6 * SS
    df.rectangle((inner[0] + g, inner[1] + g, inner[2] - g, inner[3] - g), outline=255, width=SS)
    for (cx, cy, sx, sy) in ((inner[0] + g, inner[1] + g, 1, 1), (inner[2] - g, inner[1] + g, -1, 1), (inner[0] + g, inner[3] - g, 1, -1), (inner[2] - g, inner[3] - g, -1, -1)):
        df.arc((cx - 14 * SS if sx < 0 else cx, cy - 14 * SS if sy < 0 else cy, cx + (0 if sx < 0 else 14 * SS), cy + (0 if sy < 0 else 14 * SS)), 0, 360, fill=255, width=SS)
    va = arr(fl)[..., None] * ia
    page = page * (1 - va) + np.array([0.85, 0.85, 0.9]) * va
    cxo = (O_box[0] + O_box[2]) / 2
    om = mask_text("O", BL, 168, (O_box[1] + O_box[3]) / 2 + 6 * SS, cx=cxo)
    oa = arr(om)[..., None]
    ol = arr(om.filter(ImageFilter.MaxFilter(5)))[..., None]
    page = page * (1 - ol) + np.array([0.95, 0.9, 0.78]) * ol
    page = page * (1 - oa) + RED * oa
    ink = Image.new("L", (WW, HH), 0)
    ImageDraw.Draw(ink).text((O_box[2] + 10 * SS, HH * 0.47), "stium", font=font(BL, 150), fill=255, anchor="lm")
    # ink pools: a touch heavier at the bottom of strokes
    ia2 = arr(ink)
    bleed = arr(ink.filter(ImageFilter.GaussianBlur(1.2 * SS)))
    page = page * (1 - (bleed * 0.25)[..., None]) * (1 - ia2[..., None]) + (INK_C * (0.9 + 0.3 * noise(3, 1)[..., None])) * ia2[..., None]
    # the rubric beneath, in red, and a scatter of ink
    sm = mask_text("See every blow before it lands", IT, 26, HH * 0.75)
    sa = arr(sm)[..., None]
    page = page * (1 - sa) + RED * sa
    for _ in range(4):
        cx, cy = rng.uniform(0.82, 0.94) * WW, rng.uniform(0.84, 0.94) * HH
        r = rng.uniform(1, 3) * SS
        f = ((x - cx) ** 2 + (y - cy) ** 2) < r * r
        page[f] = INK_C
    to_img(page).resize((W, H), Image.LANCZOS).save(out)


# the vortex cover's title (c_vortex.js)
def vortex_title(src, out):
    """Big chunky gilt fraktur with a heavy ink outline and a drop shadow, over the middle of the vortex painting."""
    b = Image.open(src).convert("RGB")
    assert b.size == (WW, HH), b.size
    base = arr(b)
    base[:10] = base[10:11]   # the frame's top edge: a stray row of rig marks
    cy = HH * 0.43
    m = mask_text("Ostium", BL, 132, cy)
    ma = arr(m)
    thick = m.filter(ImageFilter.MaxFilter(2 * 4 + 1)).filter(ImageFilter.MaxFilter(2 * 3 + 1))
    ta = arr(thick)
    shadow = arr(ImageChops.offset(thick, 4 * SS, 7 * SS).filter(ImageFilter.GaussianBlur(5 * SS)))
    glowa = arr(thick.filter(ImageFilter.GaussianBlur(24 * SS)))
    base = base * (1 - 0.75 * shadow[..., None])
    base = base + glowa[..., None] * np.array([0.5, 0.3, 0.1]) * 0.6
    base = base * (1 - ta[..., None]) + np.array([0.06, 0.03, 0.04]) * ta[..., None]
    y = np.mgrid[0:HH, 0:WW][0].astype(np.float32)
    t = (y - (cy - 62 * SS)) / (124 * SS)
    ramp = np.interp(t, [0, 0.25, 0.45, 0.55, 0.8, 1], [1.15, 1.05, 1.2, 0.72, 0.88, 0.6])
    gold = np.stack([1.0 * ramp, 0.78 * ramp, 0.3 * ramp], -1) * (0.9 + 0.2 * noise(6, 2))[..., None]
    lit, shd = emboss(m, (-0.5, -1), 1.6)
    gold = gold + lit[..., None] * 0.8 - shd[..., None] * 0.45
    base = base * (1 - ma[..., None]) + gold * ma[..., None]
    # the line beneath on a dark ribbon
    sm = mask_text("See every blow before it lands", IT, 25, HH * 0.585)
    st = sm.filter(ImageFilter.MaxFilter(7))
    base = base * (1 - arr(st.filter(ImageFilter.GaussianBlur(3 * SS)))[..., None] * 0.85)
    sa = arr(sm)[..., None]
    base = base * (1 - sa) + np.array([1.0, 0.88, 0.62]) * sa
    to_img(base).resize((W, H), Image.LANCZOS).save(out)


if __name__ == "__main__":
    if sys.argv[1] == "vortex":
        vortex_title(sys.argv[2], sys.argv[3])
        sys.exit()
    o = sys.argv[1]
    os.makedirs(o, exist_ok=True)
    for fn in (gilt, light, vellum):
        fn(os.path.join(o, f"cover_title_{fn.__name__}.png"))
        print("made", fn.__name__)


