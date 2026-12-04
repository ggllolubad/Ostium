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
    main()
