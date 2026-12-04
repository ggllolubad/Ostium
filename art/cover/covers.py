"""Cover-art options for the itch.io page (630 x 500), composed from the game's own art: room paintings (far / mid /
fore layers), the heroes' and creatures' full-body renders (assets/art/rigs_li/<key>/full.webp), the cards, the icon.
    python3 art/cover/covers.py <out_dir>
Writes cover_<name>.png at 630x500 and a contact sheet at full and browse-grid size. Cole, 2026-12-04.
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
A = os.path.join(ROOT, "assets", "art")
F = os.path.join(ROOT, "assets", "fonts")
BL = os.path.join(F, "UnifrakturMaguntia-Book.ttf")
IT = os.path.join(F, "IMFeENit28P.ttf")
SC = os.path.join(F, "IMFeENsc28P.ttf")
CREAM, GOLD = (236, 223, 194), (214, 173, 82)
W, H = 630, 500
SS = 2   # supersample: compose at 1260 x 1000, reduce at the end


def room(name, cx=0.5, zoom=1.0, layers=("far", "mid")):
    """A crop of a room panorama (2960 x 960) at the cover's aspect, centred at cx (0..1), zoom > 1 crops tighter."""
    base = None
    for l in layers:
        p = os.path.join(A, "rooms", f"{name}_{l}.webp")
        if not os.path.exists(p):
            continue
        im = Image.open(p).convert("RGBA")
        base = im if base is None else Image.alpha_composite(base, im)
    h = int(base.height / zoom)
    w = int(h * W / H)
    x = int(max(0, min(base.width - w, cx * base.width - w / 2)))
    y = base.height - h
    return base.crop((x, y, x + w, y + h)).resize((W * SS, H * SS), Image.LANCZOS)


def rig(key, height, flip=False):
    im = Image.open(os.path.join(A, "rigs_li", key, "full.webp")).convert("RGBA")
    bb = im.getbbox()
    im = im.crop(bb)
    s = height * SS / im.height
    im = im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
    return im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im


def put(base, im, cx, foot, shadow=True):
    """Stand `im` with its feet at (cx, foot) in cover pixels, with a soft contact shadow."""
    x, y = int(cx * SS - im.width / 2), int(foot * SS - im.height)
    if shadow:
        sh = Image.new("RGBA", base.size, (0, 0, 0, 0))
        ImageDraw.Draw(sh).ellipse([x + im.width * 0.12, foot * SS - 14 * SS, x + im.width * 0.88, foot * SS + 8 * SS], fill=(0, 0, 0, 150))
        base.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8 * SS)))
    base.alpha_composite(im, (x, y))


def grade(base, dark=0.0, vign=0.55, warm=None):
    if dark:
        base.alpha_composite(Image.new("RGBA", base.size, (8, 6, 4, int(255 * dark))))
    if warm:
        x, y, r, a = warm
        g = Image.new("RGBA", base.size, (0, 0, 0, 0))
        ImageDraw.Draw(g).ellipse([(x - r) * SS, (y - r * 0.7) * SS, (x + r) * SS, (y + r * 0.7) * SS], fill=(255, 170, 70, int(255 * a)))
        base.alpha_composite(g.filter(ImageFilter.GaussianBlur(r * SS * 0.45)))
    m = Image.new("L", base.size, 0)
    ImageDraw.Draw(m).ellipse([-W * SS * 0.2, -H * SS * 0.25, W * SS * 1.2, H * SS * 1.25], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(W * SS * 0.18))
    base.paste(Image.new("RGBA", base.size, (6, 4, 3, 255)), (0, 0), Image.eval(m, lambda v: int((255 - v) * vign)))


def band(base, top=True, h=150, a=0.85):
    """A dark gradient band behind the title, top or bottom."""
    g = Image.new("L", (1, h * SS))
    for i in range(h * SS):
        t = i / (h * SS)
        g.putpixel((0, i), int(255 * a * ((1 - t) if top else t) ** 1.3))
    g = g.resize((W * SS, h * SS))
    base.paste(Image.new("RGBA", (W * SS, h * SS), (6, 4, 3, 255)), (0, 0 if top else (H - h) * SS), g)


def text(base, xy, s, font, size, fill, anchor="mm", glow=8, shadow=0.9, stroke=0):
    f = ImageFont.truetype(font, size * SS)
    lay = Image.new("RGBA", base.size, (0, 0, 0, 0))
    ImageDraw.Draw(lay).text((xy[0] * SS, xy[1] * SS + 3 * SS), s, font=f, fill=(0, 0, 0, int(255 * shadow)), anchor=anchor)
    base.alpha_composite(lay.filter(ImageFilter.GaussianBlur(glow * SS)))
    lay2 = Image.new("RGBA", base.size, (0, 0, 0, 0))
    ImageDraw.Draw(lay2).text((xy[0] * SS, xy[1] * SS), s, font=f, fill=fill, anchor=anchor, stroke_width=stroke * SS, stroke_fill=(10, 7, 5))
    base.alpha_composite(lay2)


def title(base, y=78, size=96, sub="See every blow before it lands", sub_y=None, align="mm", x=W / 2):
    text(base, (x, y), "Ostium", BL, size, CREAM, anchor=align, glow=10)
    if sub:
        text(base, (x, sub_y or y + size * 0.62), sub, IT, 24, GOLD, anchor=align, glow=5)


def finish(base, out):
    im = base.resize((W, H), Image.LANCZOS).convert("RGB")
    im.save(out)
    return im


def cover_standoff(out):
    """The party, shields up, facing the Votive Skull and the bats across the candle vault."""
    b = room("crypt_vault", cx=0.5, zoom=1.0)
    grade(b, dark=0.18, vign=0.0)
    put(b, rig("elementalist", 196), 64, 474)
    put(b, rig("duelist", 204), 168, 478)
    put(b, rig("bulwark", 212), 278, 484)
    put(b, rig("votive_lamp", 270, flip=True), 500, 430, shadow=False)
    grade(b, vign=0.6, warm=(520, 330, 150, 0.28))
    band(b, top=True, h=170)
    title(b)
    return finish(b, out)


def cover_skull(out):
    """The Votive Skull alone, huge, burning in the dark."""
    b = room("crypt_vault", cx=0.62, zoom=1.35)
    grade(b, dark=0.55, vign=0.0)
    sk = rig("votive_lamp", 420)
    grade(b, vign=0.0, warm=(315, 250, 230, 0.45))
    put(b, sk, 330, 440, shadow=False)
    grade(b, vign=0.75)
    band(b, top=False, h=170, a=0.9)
    title(b, y=402, sub_y=458)
    return finish(b, out)


def cover_king(out):
    """The Barrow King on his throne, enormous; the party small before him, seen from behind."""
    b = room("barrow_boss", cx=0.5, zoom=1.0)
    grade(b, dark=0.25, vign=0.0)
    put(b, rig("barrow_king", 400), 380, 470)
    put(b, rig("bulwark", 150), 120, 486)
    put(b, rig("duelist", 140), 60, 482)
    grade(b, vign=0.6, warm=(380, 300, 220, 0.15))
    band(b, top=True, h=160)
    title(b, x=34, align="lm", y=70, sub_y=128)
    return finish(b, out)


def cover_cards(out, spoils_png):
    """Three cards fanned over a dim fight: a deckbuilder at a glance."""
    b = room("crypt_vault", cx=0.5, zoom=1.0)
    grade(b, dark=0.45, vign=0.0)
    put(b, rig("bulwark", 160), 90, 470)
    put(b, rig("votive_lamp", 170, flip=True), 560, 430, shadow=False)
    b = b.filter(ImageFilter.GaussianBlur(2 * SS))
    sp = Image.open(spoils_png).convert("RGBA")
    # the three cards on the spoils screen (1600 x 1000 render, cards at 1.75 x)
    cards = [sp.crop(bx) for bx in [(404, 220, 734, 670), (780, 220, 1110, 670), (1152, 220, 1482, 670)]]
    for i, (c, ang, cx, cy) in enumerate(zip(cards, (-12, 0, 12), (190, 315, 440), (340, 318, 340))):
        c = c.resize((int(c.width * 0.62 * SS), int(c.height * 0.62 * SS)), Image.LANCZOS).rotate(-ang, expand=True, resample=Image.BICUBIC)
        sh = Image.new("RGBA", b.size, (0, 0, 0, 0))
        sh.paste((0, 0, 0, 170), (int(cx * SS - c.width / 2 + 10 * SS), int(cy * SS - c.height / 2 + 14 * SS)), c)
        b.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10 * SS)))
        b.alpha_composite(c, (int(cx * SS - c.width / 2), int(cy * SS - c.height / 2)))
    grade(b, vign=0.5)
    band(b, top=True, h=150)
    title(b, y=66, size=86, sub_y=118)
    return finish(b, out)


def cover_door(out, icon_full):
    """The icon's portal, the hero stepping into the light, full bleed."""
    ic = Image.open(icon_full).convert("RGBA").crop((120, 120, 904, 904))
    b = Image.new("RGBA", (W * SS, H * SS), (12, 8, 5, 255))
    s = H * SS / ic.height * 1.04
    ic = ic.resize((int(ic.width * s), int(ic.height * s)), Image.LANCZOS)
    b.alpha_composite(ic, ((W * SS - ic.width) // 2, H * SS - ic.height + 10 * SS))
    grade(b, vign=0.7)
    band(b, top=True, h=150, a=0.75)
    title(b, y=64, size=88, sub="Every door opens on another world", sub_y=116)
    return finish(b, out)


def cover_titan(out):
    """The Anvil Titan in its foundry, hammer raised, over the Bulwark's shield."""
    b = room("foundry_boss", cx=0.5, zoom=1.0)
    grade(b, dark=0.2, vign=0.0)
    put(b, rig("anvil_titan", 420), 420, 480)
    put(b, rig("bulwark", 170), 140, 488)
    grade(b, vign=0.6, warm=(420, 260, 220, 0.22))
    band(b, top=True, h=160)
    title(b, x=34, align="lm", y=70, sub_y=128)
    return finish(b, out)


# ---------------------------------------------------------------- the second set: ten different approaches

def duotone(im, dark, light):
    """An RGBA image mapped to two colours by its brightness, alpha kept."""
    g = im.convert("L")
    out = Image.merge("RGB", [g.point(lambda v, a=dark[i], b=light[i]: int(a + (b - a) * v / 255)) for i in range(3)])
    out.putalpha(im.getchannel("A"))
    return out


def parchment(w, h, seed=3):
    import random
    rnd = random.Random(seed)
    base = Image.new("RGB", (w, h), (232, 220, 192))
    noise = Image.effect_noise((w // 4, h // 4), 40).resize((w, h), Image.BICUBIC)
    base = Image.blend(base, Image.merge("RGB", [noise.point(lambda v: int(150 + v * 0.35))] * 3), 0.18)
    m = Image.new("L", (w, h), 0)
    ImageDraw.Draw(m).rectangle([w * 0.06, h * 0.06, w * 0.94, h * 0.94], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(min(w, h) * 0.12))
    edge = Image.new("RGB", (w, h), (150, 118, 76))
    return Image.composite(base, edge, m).convert("RGBA")


def intent_plate(base, x, y, name, line):
    """A plate in the game's Ordo style over a foe: its move and where it lands."""
    f1 = ImageFont.truetype(SC, 22 * SS)
    f2 = ImageFont.truetype(IT, 19 * SS)
    w = int(max(f1.getlength(name), f2.getlength(line)) + 40 * SS)
    h = 66 * SS
    x0, y0 = int(x * SS - w / 2), int(y * SS)
    d = ImageDraw.Draw(base)
    d.rectangle([x0 + 5 * SS, y0 + 6 * SS, x0 + w + 5 * SS, y0 + h + 6 * SS], fill=(0, 0, 0, 120))
    d.rectangle([x0, y0, x0 + w, y0 + h], fill=(240, 228, 200), outline=(26, 17, 11), width=3 * SS)
    d.rectangle([x0 + 5 * SS, y0 + 5 * SS, x0 + w - 5 * SS, y0 + h - 5 * SS], outline=(131, 50, 31), width=1 * SS)
    d.text((x0 + w / 2, y0 + 22 * SS), name, font=f1, fill=(26, 17, 11), anchor="mm")
    d.text((x0 + w / 2, y0 + 46 * SS), line, font=f2, fill=(131, 50, 31), anchor="mm")
    return x0, y0, w, h


def cover_intent(out):
    """The mechanic: the Anchor Brute's swing written above it before it lands, the Bulwark bracing for it."""
    b = room("barrow_hall", cx=0.5, zoom=1.0)
    grade(b, dark=0.3, vign=0.0)
    put(b, rig("bulwark", 220), 170, 476)
    put(b, rig("anchor_brute", 300, flip=True), 450, 482)
    grade(b, vign=0.55)
    band(b, top=True, h=150, a=0.8)
    x0, y0, w, h = intent_plate(b, 450, 160, "Swing", "\u2192 Bulwark \u00b7 12 damage")
    d = ImageDraw.Draw(b)
    for t in range(0, 14):   # a dashed red line from the plate down to its target
        t0, t1 = t / 14, (t + 0.55) / 14
        p0 = (450 * SS + (180 - 450) * SS * t0, (226 + (262 - 226) * t0) * SS + 60 * SS * t0 * t0)
        p1 = (450 * SS + (180 - 450) * SS * t1, (226 + (262 - 226) * t1) * SS + 60 * SS * t1 * t1)
        d.line([p0, p1], fill=(196, 64, 40), width=4 * SS)
    title(b, x=30, align="lm", y=64, size=84, sub="See every blow before it lands", sub_y=116)
    return finish(b, out)


def cover_manuscript(out):
    """A manuscript page: light parchment, the Antlered Mother drawn in sepia ink, a red title, a rubric line."""
    b = parchment(W * SS, H * SS)
    beast = rig("antlered_mother", 330)
    ink = duotone(beast, (40, 24, 12), (238, 226, 198))
    put(b, ink, 330, 470, shadow=False)
    d = ImageDraw.Draw(b)
    d.rectangle([16 * SS, 16 * SS, (W - 16) * SS, (H - 16) * SS], outline=(26, 17, 11), width=3 * SS)
    d.rectangle([24 * SS, 24 * SS, (W - 24) * SS, (H - 24) * SS], outline=(131, 50, 31), width=1 * SS)
    text(b, (W / 2, 78), "Ostium", BL, 100, (140, 36, 24), glow=2, shadow=0.15)
    text(b, (W / 2, 136), "Of the doors, and what lies behind them", IT, 22, (60, 40, 24), glow=1, shadow=0.0)
    return finish(b, out)


def cover_doors(out):
    """Fifteen worlds: the church's fifteen doors in a grid, the title on a dark band across them."""
    import glob
    ds = [p for p in sorted(glob.glob(os.path.join(A, "hub", "door_*.png"))) if not p.endswith("door_sel.png")][:15]
    b = Image.new("RGBA", (W * SS, H * SS), (14, 10, 7, 255))
    cw, ch = W * SS / 5, H * SS / 3
    for i, p in enumerate(ds):
        t = Image.open(p).convert("RGBA")
        s = min(cw / t.width, ch / t.height) * 0.96
        t = t.resize((int(t.width * s), int(t.height * s)), Image.LANCZOS)
        b.alpha_composite(t, (int((i % 5) * cw + (cw - t.width) / 2), int((i // 5) * ch + (ch - t.height) / 2)))
    grade(b, vign=0.45)
    stripe = Image.new("RGBA", (W * SS, 150 * SS), (8, 6, 4, 215))
    b.alpha_composite(stripe, (0, int((H / 2 - 75) * SS)))
    text(b, (W / 2, H / 2 - 18), "Ostium", BL, 92, CREAM)
    text(b, (W / 2, H / 2 + 42), "Fifteen doors. Choose one.", IT, 24, GOLD, glow=4)
    return finish(b, out)


def cover_roster(out):
    """The seven callings in a row, like a character select, on a dark floor in a pool of light."""
    b = Image.new("RGBA", (W * SS, H * SS), (16, 12, 9, 255))
    grade(b, vign=0.0, warm=(315, 390, 330, 0.30))
    keys = ["hexweaver", "alchemist", "duelist", "bulwark", "elementalist", "oracle", "vessel"]
    xs = [62, 146, 232, 315, 398, 484, 568]
    hs = [196, 202, 208, 228, 208, 202, 196]
    for k, x, h in zip(keys, xs, hs):
        put(b, rig(k, h), x, 470)
    grade(b, vign=0.5)
    band(b, top=True, h=170, a=0.9)
    title(b, y=70, size=92, sub="Seven callings. One company.", sub_y=126)
    return finish(b, out)


def cover_split(out):
    """A poster split on the diagonal: the Bulwark in cold blue on the left, the Old Sexton in ember red on the right."""
    left = Image.new("RGBA", (W * SS, H * SS), (18, 30, 44, 255))
    right = Image.new("RGBA", (W * SS, H * SS), (60, 14, 8, 255))
    put(left, duotone(rig("bulwark", 400), (10, 18, 30), (196, 216, 236)), 170, 520, shadow=False)
    put(right, duotone(rig("old_sexton", 420, flip=True), (30, 6, 4), (246, 196, 140)), 470, 520, shadow=False)
    m = Image.new("L", (W * SS, H * SS), 0)
    ImageDraw.Draw(m).polygon([(0, 0), (int(W * 0.58 * SS), 0), (int(W * 0.42 * SS), H * SS), (0, H * SS)], fill=255)
    b = Image.composite(left, right, m)
    d = ImageDraw.Draw(b)
    d.line([(int(W * 0.58 * SS), 0), (int(W * 0.42 * SS), H * SS)], fill=(236, 223, 194), width=5 * SS)
    grade(b, vign=0.4)
    band(b, top=True, h=140, a=0.85)
    title(b, y=62, size=90, sub="See every blow before it lands", sub_y=116)
    return finish(b, out)


def cover_silhouette(out):
    """Minimal: the Antlered Mother in black against a huge pale moon, the title in red beneath."""
    b = Image.new("RGBA", (W * SS, H * SS), (0, 0, 0, 255))
    g = Image.new("L", (1, H * SS))
    for y in range(H * SS):
        g.putpixel((0, y), int(255 * y / (H * SS)))
    sky = Image.composite(Image.new("RGBA", b.size, (40, 26, 30, 255)), Image.new("RGBA", b.size, (12, 10, 18, 255)), g.resize(b.size))
    b.alpha_composite(sky)
    moon = Image.new("RGBA", b.size, (0, 0, 0, 0))
    ImageDraw.Draw(moon).ellipse([170 * SS, 40 * SS, 470 * SS, 340 * SS], fill=(236, 226, 204, 255))
    b.alpha_composite(moon.filter(ImageFilter.GaussianBlur(30 * SS)).point(lambda v: v) if False else moon)
    glow = Image.new("RGBA", b.size, (0, 0, 0, 0))
    ImageDraw.Draw(glow).ellipse([130 * SS, 0, 510 * SS, 380 * SS], fill=(236, 226, 204, 70))
    b.alpha_composite(glow.filter(ImageFilter.GaussianBlur(40 * SS)))
    beast = rig("antlered_mother", 330)
    sil = Image.new("RGBA", beast.size, (8, 6, 6, 255))
    sil.putalpha(beast.getchannel("A"))
    ImageDraw.Draw(b).rectangle([0, 398 * SS, W * SS, H * SS], fill=(8, 6, 6, 255))
    put(b, sil, 330, 404, shadow=False)
    text(b, (W / 2, 450), "Ostium", BL, 76, (176, 44, 30), glow=6, shadow=0.6)
    return finish(b, out)


def cover_face(out):
    """The Drowned King's face filling the frame, crowned with antlers, staring out; the title low on the left."""
    k = Image.open(os.path.join(A, "rigs_li", "drowned_king", "full.webp")).convert("RGBA")
    k = k.crop((20, 0, 580, 444))   # the antler crown, the face, the staff's head
    b = Image.new("RGBA", (W * SS, H * SS), (10, 14, 20, 255))
    s = W * SS / k.width * 1.06
    k = k.resize((int(k.width * s), int(k.height * s)), Image.LANCZOS)
    b.alpha_composite(k, ((W * SS - k.width) // 2, -int(6 * SS)))
    b = Image.blend(b, duotone(b, (6, 12, 20), (200, 220, 230)), 0.35)
    grade(b, vign=0.7)
    band(b, top=False, h=180, a=0.9)
    title(b, x=30, align="lm", y=406, size=84, sub="Bring home the Tooth of every king", sub_y=458)
    return finish(b, out)


def cover_type(out):
    """Typographic: the title is the picture. Dark leather, the name huge in gilt, a red wax seal pressed beneath."""
    b = Image.new("RGBA", (W * SS, H * SS), (34, 22, 16, 255))
    n = Image.effect_noise((W, H), 30).resize(b.size, Image.BICUBIC)
    b = Image.blend(b, Image.merge("RGBA", [n.point(lambda v: int(v * 0.4))] * 3 + [Image.new("L", b.size, 255)]), 0.25)
    grade(b, vign=0.6)
    d = ImageDraw.Draw(b)
    d.rectangle([22 * SS, 22 * SS, (W - 22) * SS, (H - 22) * SS], outline=(184, 145, 63), width=2 * SS)
    d.rectangle([30 * SS, 30 * SS, (W - 30) * SS, (H - 30) * SS], outline=(184, 145, 63), width=1 * SS)
    text(b, (W / 2, 210), "Ostium", BL, 170, (226, 190, 110), glow=12, shadow=0.85)
    seal = Image.open(os.path.join(A, "ui", "seal.png")).convert("RGBA").resize((92 * SS, 92 * SS), Image.LANCZOS)
    b.alpha_composite(seal, (int((W / 2 - 46) * SS), int(318 * SS)))
    text(b, (W / 2, 440), "A turn-based roguelike of planned fights and lasting wounds", IT, 21, (214, 190, 140), glow=3)
    return finish(b, out)


def cover_triptych(out, garth_png, church_png):
    """Three panels: a fight in the crypt, the abbey's courtyard, the church of doors."""
    b = Image.new("RGBA", (W * SS, H * SS), (12, 8, 6, 255))
    pw = (W - 4 * 10) / 3
    f = room("crypt_vault", cx=0.55, zoom=1.0)
    put(f, rig("bulwark", 230), 200, 470)
    put(f, rig("votive_lamp", 250, flip=True), 430, 400, shadow=False)
    panels = [f.resize((W, H)), Image.open(garth_png).convert("RGBA"), Image.open(church_png).convert("RGBA")]
    centres = [0.48, 0.5, 0.5]
    for i, (im, c) in enumerate(zip(panels, centres)):
        ph = H - 20 - 120
        s = ph / im.height
        im = im.resize((int(im.width * s), int(ph)), Image.LANCZOS)
        x = int(max(0, min(im.width - pw, c * im.width - pw / 2)))
        crop = im.crop((x, 0, x + int(pw), int(ph))).resize((int(pw * SS), int(ph * SS)), Image.LANCZOS)
        px, py = int((10 + i * (pw + 10)) * SS), int(120 * SS)
        b.alpha_composite(crop, (px, py))
        ImageDraw.Draw(b).rectangle([px, py, px + crop.width, py + crop.height], outline=(184, 145, 63), width=2 * SS)
    title(b, y=52, size=78, sub="Descend. Survive. Come home changed.", sub_y=98)
    return finish(b, out)


def cover_map(out, map_png):
    """The descent map: the threshold and the first rooms of a chart, the route ahead inked on in red to a skull."""
    m = Image.open(map_png).convert("RGBA").crop((70, 170, 1070, 964))
    b = m.resize((W * SS, H * SS), Image.LANCZOS)
    k = W * SS / 1000.0
    pt = lambda x, y: ((x - 70) * k, (y - 170) * k)
    route = [(256, 490), (366, 520), (470, 440), (600, 470), (700, 400), (820, 446), (930, 420), (1060, 440)]
    d = ImageDraw.Draw(b)
    for (x0, y0), (x1, y1) in zip(route, route[1:]):
        for t in range(10):
            a0, a1 = t / 10, (t + 0.55) / 10
            d.line([pt(x0 + (x1 - x0) * a0, y0 + (y1 - y0) * a0), pt(x0 + (x1 - x0) * a1, y0 + (y1 - y0) * a1)], fill=(170, 40, 26), width=5 * SS)
    for x, y in route[1:-1]:
        cx, cy = pt(x, y)
        d.ellipse([cx - 20 * SS, cy - 20 * SS, cx + 20 * SS, cy + 20 * SS], outline=(170, 40, 26), width=3 * SS)
    cx, cy = pt(1046, 440)   # the route's end: the ruler's seal, a red disc with a crown cut out
    d.ellipse([cx - 30 * SS, cy - 30 * SS, cx + 30 * SS, cy + 30 * SS], fill=(150, 32, 20), outline=(26, 17, 11), width=3 * SS)
    d.polygon([(cx - 16 * SS, cy + 10 * SS), (cx - 16 * SS, cy - 10 * SS), (cx - 8 * SS, cy), (cx, cy - 14 * SS), (cx + 8 * SS, cy), (cx + 16 * SS, cy - 10 * SS), (cx + 16 * SS, cy + 10 * SS)], fill=(240, 226, 196))
    grade(b, vign=0.35)
    # on the light chart the title goes in rubric red with a parchment halo, like a cartographer's cartouche
    text(b, (W / 2, 70), "Ostium", BL, 96, (140, 34, 22), glow=6, shadow=0.0)
    lay = Image.new("RGBA", b.size, (0, 0, 0, 0))
    ImageDraw.Draw(lay).text((W / 2 * SS, 70 * SS), "Ostium", font=ImageFont.truetype(BL, 96 * SS), fill=(140, 34, 22), anchor="mm", stroke_width=6 * SS, stroke_fill=(236, 224, 196))
    b.alpha_composite(lay)
    text(b, (W / 2, 128), "Plan the road. Plan every blow.", IT, 24, (70, 46, 26), glow=1, shadow=0.0)
    return finish(b, out)


def main2(out, garth_png, church_png, map_png):
    made = [("intent", cover_intent(os.path.join(out, "cover_intent.png"))),
            ("manuscript", cover_manuscript(os.path.join(out, "cover_manuscript.png"))),
            ("doors", cover_doors(os.path.join(out, "cover_doors.png"))),
            ("roster", cover_roster(os.path.join(out, "cover_roster.png"))),
            ("split", cover_split(os.path.join(out, "cover_split.png"))),
            ("silhouette", cover_silhouette(os.path.join(out, "cover_silhouette.png"))),
            ("face", cover_face(os.path.join(out, "cover_face.png"))),
            ("type", cover_type(os.path.join(out, "cover_type.png"))),
            ("triptych", cover_triptych(os.path.join(out, "cover_triptych.png"), garth_png, church_png)),
            ("map", cover_map(os.path.join(out, "cover_map.png"), map_png))]
    cols = 5
    sheet = Image.new("RGB", (cols * (W // 2 + 15) + 15, 2 * (H // 2 + 40) + 15), (30, 26, 22))
    d = ImageDraw.Draw(sheet)
    f = ImageFont.truetype(SC, 18)
    for i, (n, im) in enumerate(made):
        x, y = 15 + (i % cols) * (W // 2 + 15), 10 + (i // cols) * (H // 2 + 40)
        d.text((x, y), f"{i + 7}. {n}", font=f, fill=(236, 223, 194))
        sheet.paste(im.resize((W // 2, H // 2), Image.LANCZOS), (x, y + 26))
    sheet.save(os.path.join(out, "covers_sheet2.png"))


def main():
    out = sys.argv[1]
    sp = sys.argv[2]
    icon_full = sys.argv[3]
    made = [("standoff", cover_standoff(os.path.join(out, "cover_standoff.png"))),
            ("skull", cover_skull(os.path.join(out, "cover_skull.png"))),
            ("king", cover_king(os.path.join(out, "cover_king.png"))),
            ("cards", cover_cards(os.path.join(out, "cover_cards.png"), sp)),
            ("door", cover_door(os.path.join(out, "cover_door.png"), icon_full)),
            ("titan", cover_titan(os.path.join(out, "cover_titan.png")))]
    sheet = Image.new("RGB", (3 * (W + 20) + 20, 2 * (H + 50) + 20 + 580), (30, 26, 22))
    d = ImageDraw.Draw(sheet)
    f = ImageFont.truetype(SC, 22)
    for i, (n, im) in enumerate(made):
        x, y = 20 + (i % 3) * (W + 20), 20 + (i // 3) * (H + 50)
        d.text((x, y), f"{i + 1}. {n}", font=f, fill=(236, 223, 194))
        sheet.paste(im, (x, y + 30))
    # the browse grid shows covers at about half size: what a scroller sees, two rows of three
    y = 2 * (H + 50) + 30
    d.text((20, y), "at browse-grid size (315 x 250)", font=f, fill=(236, 223, 194))
    for i, (n, im) in enumerate(made):
        sheet.paste(im.resize((315, 250), Image.LANCZOS), (20 + (i % 3) * 335, y + 30 + (i // 3) * 262))
    sheet.save(os.path.join(out, "covers_sheet.png"))


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--set2":
        main2(*sys.argv[2:6])
    else:
        main()
