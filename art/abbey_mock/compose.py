"""Abbey mock-ups, composed (Cole, 2026-12-05): the company posed at the camp from the game's own rigs, and the name
plaques the new abbey would show over each door (with a marker where something wants the player: new stock, a hero
hurt). python3 art/abbey_mock/compose.py <scene.png> <layout.json> <rig dir> <out.png>
layout.json comes from the mock script: "heroes": [{rig, x, y, h, flip, clip, i}], "plaques": [{x, y, name, sub,
marker, big}], "fire": [x, y] (the warm rim comes from it)."""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "cover", "paint"))
from pose import pose, motion_key

GAME = os.path.normpath(os.path.join(HERE, "..", ".."))
FONTS = os.path.join(GAME, "assets", "fonts")
SC = os.path.join(FONTS, "IMFeENsc28P.ttf")
IT = os.path.join(FONTS, "IMFeENit28P.ttf")
BL = os.path.join(FONTS, "UnifrakturMaguntia-Book.ttf")
SS = 2  # supersample the plaques


def font(p, s):
    return ImageFont.truetype(p, int(s * SS))


def warm_rim(fig, at, fire, w=3, col=(255, 170, 90), k=0.42):
    a = np.asarray(fig.getchannel("A"), np.float32) / 255
    cx, cy = at[0] + fig.width / 2, at[1] + fig.height / 2
    dx, dy = fire[0] - cx, fire[1] - cy
    L = math.hypot(dx, dy) or 1
    sh = np.roll(np.roll(a, int(round(-dy / L * w)), 0), int(round(-dx / L * w)), 1)
    e = np.clip(a - sh, 0, 1)
    rgb = np.asarray(fig.convert("RGB"), np.float32)
    # the side away from the fire goes cool and dark, the night
    rgb = rgb * 0.82 + np.array([10, 14, 30], np.float32) * 0.18
    near = max(0.0, 1 - L / 420)
    rgb = rgb + e[..., None] * np.array(col, np.float32) * k * (0.5 + near)
    out = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).convert("RGBA")
    out.putalpha(fig.getchannel("A"))
    return out


def hero(base, rig_root, H, fire):
    rig = os.path.join(rig_root, H["rig"])
    key = motion_key("hero_" + H["rig"], H.get("clip", "idle"), i=H.get("i", 0)) if H.get("clip", "idle") else None
    fig, g = pose(rig, key, H.get("extra"), skip=tuple(H.get("skip", [])))
    bb = fig.getbbox()
    fig = fig.crop(bb)
    g = (g[0] - bb[0], min(g[1], bb[3]) - bb[1])
    s = H["h"] / fig.height
    fig = fig.resize((max(1, int(fig.width * s)), max(1, int(fig.height * s))), Image.LANCZOS)
    g = (g[0] * s, g[1] * s)
    if H.get("flip"):
        fig = fig.transpose(Image.FLIP_LEFT_RIGHT)
        g = (fig.width - g[0], g[1])
    at = (int(H["x"] - g[0]), int(H["y"] - g[1]))
    # a shadow on the ground, thrown away from the fire
    sh = Image.new("RGBA", base.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(sh)
    rx = fig.width * 0.45
    ox = (H["x"] - fire[0]) * 0.15 if fire else 0
    d.ellipse([H["x"] - rx + ox, H["y"] - 6, H["x"] + rx + ox, H["y"] + 8], fill=(0, 0, 0, 120))
    base.alpha_composite(sh.filter(ImageFilter.GaussianBlur(3)))
    if fire:
        fig = warm_rim(fig, at, fire)
    base.alpha_composite(fig, at)


def plaque(base, P):
    big = P.get("big")
    nf, sf = font(SC, 30 if big else 21), font(IT, 18 if big else 14)
    name, sub = P["name"], P.get("sub", "")
    d0 = ImageDraw.Draw(Image.new("L", (1, 1)))
    nw = d0.textlength(name, font=nf)
    sw = d0.textlength(sub, font=sf) if sub else 0
    pw = int(max(nw, sw) + 34 * SS)
    ph = int(((44 if big else 32) + (18 if sub and big else 14 if sub else 0)) * SS)
    im = Image.new("RGBA", (pw + 8 * SS, ph + 8 * SS + 10 * SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = 4 * SS, 4 * SS, 4 * SS + pw, 4 * SS + ph
    # a dark slate tablet with a thin gilt rule and a little tongue pointing down at the door
    d.polygon([((x0 + x1) / 2 - 7 * SS, y1 - 1), ((x0 + x1) / 2 + 7 * SS, y1 - 1), ((x0 + x1) / 2, y1 + 9 * SS)], fill=(22, 20, 26, 235), outline=(196, 160, 96, 255))
    d.rounded_rectangle([x0, y0, x1, y1], radius=5 * SS, fill=(22, 20, 26, 235), outline=(196, 160, 96, 255), width=SS)
    d.rounded_rectangle([x0 + 3 * SS, y0 + 3 * SS, x1 - 3 * SS, y1 - 3 * SS], radius=3 * SS, outline=(120, 96, 60, 200), width=1)
    cx = (x0 + x1) / 2
    ny = y0 + (16 if not sub else 14 if not big else 19) * SS + (6 * SS if big and not sub else 0)
    d.text((cx, ny), name, font=nf, fill=(240, 226, 196, 255), anchor="mm")
    if sub:
        d.text((cx, y1 - (12 if big else 9) * SS), sub, font=sf, fill=(196, 170, 120, 255), anchor="mm")
    im = im.resize((im.width // SS, im.height // SS), Image.LANCZOS)
    at = (int(P["x"] - im.width / 2), int(P["y"] - im.height))
    glow = Image.new("RGBA", base.size, (0, 0, 0, 0))
    ImageDraw.Draw(glow).rounded_rectangle([at[0] - 2, at[1] + 2, at[0] + im.width + 2, at[1] + im.height + 4], radius=6, fill=(0, 0, 0, 140))
    base.alpha_composite(glow.filter(ImageFilter.GaussianBlur(4)))
    base.alpha_composite(im, at)
    m = P.get("marker")
    if m:
        col = {"new": (232, 186, 90), "hurt": (200, 60, 50), "vow": (150, 170, 220)}[m]
        glyph = {"new": "!", "hurt": "+", "vow": "?"}[m]
        mx, my, r = at[0] + im.width - 6, at[1] + 4, 11
        mk = Image.new("RGBA", base.size, (0, 0, 0, 0))
        md = ImageDraw.Draw(mk)
        md.ellipse([mx - r - 6, my - r - 6, mx + r + 6, my + r + 6], fill=col + (70,))
        mk = mk.filter(ImageFilter.GaussianBlur(4))
        md = ImageDraw.Draw(mk)
        md.ellipse([mx - r, my - r, mx + r, my + r], fill=col + (255,), outline=(20, 16, 14, 255), width=2)
        md.text((mx, my + 1), glyph, font=ImageFont.truetype(SC, 19), fill=(24, 18, 14, 255), anchor="mm")
        base.alpha_composite(mk)


def banner(base, B):
    """A quarter's name, a ribbon in its colour with swallowtail ends, like a map's legend."""
    f = font(BL, 34)
    tw = ImageDraw.Draw(Image.new("L", (1, 1))).textlength(B["name"], font=f)
    w, h = int(tw + 70 * SS), 44 * SS
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c = tuple(int(B["col"][i:i + 2], 16) for i in (1, 3, 5))
    dk = tuple(int(v * 0.45) for v in c)
    t = 16 * SS
    d.polygon([(0, 6 * SS), (t + 6 * SS, 6 * SS), (t + 6 * SS, h - 2 * SS), (0, h - 2 * SS), (t * 0.6, h / 2 + 2 * SS)], fill=dk + (255,), outline=(20, 16, 14, 255))
    d.polygon([(w, 6 * SS), (w - t - 6 * SS, 6 * SS), (w - t - 6 * SS, h - 2 * SS), (w, h - 2 * SS), (w - t * 0.6, h / 2 + 2 * SS)], fill=dk + (255,), outline=(20, 16, 14, 255))
    d.rectangle([t, 0, w - t, h - 8 * SS], fill=c + (255,), outline=(20, 16, 14, 255), width=SS)
    d.text((w / 2, (h - 8 * SS) / 2), B["name"], font=f, fill=(24, 18, 14, 255), anchor="mm")
    im = im.resize((w // SS, h // SS), Image.LANCZOS)
    base.alpha_composite(im, (int(B["x"] - im.width / 2), int(B["y"] - im.height / 2)))


def main():
    scene, lay, rigs, out = sys.argv[1:5]
    base = Image.open(scene).convert("RGBA")
    L = json.load(open(lay))
    fire = L.get("fire")
    for H in sorted(L.get("heroes", []), key=lambda h: h["y"]):
        hero(base, rigs, H, fire)
    for Bn in L.get("banners", []):
        banner(base, Bn)
    for P in L.get("plaques", []):
        plaque(base, P)
    base.convert("RGB").save(out)
    print("wrote", out, base.size)


if __name__ == "__main__":
    main()
