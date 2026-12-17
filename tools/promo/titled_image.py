"""Frames a screenshot for the itch page description: a gold small-caps title and one italic line above the picture,
on the dark warm ground, with a thin gold frame (the 2026-12-10 description set; rules in docs/PROMOTION.md).
    python3 tools/promo/titled_image.py <screenshot.png> <out.jpg> "<TITLE>" "<one line>"
The screenshot is any 16:10 shot from tests/shot.gd (1600x1000). Out: 1600 wide JPEG, quality 90.
The line shrinks to fit (31 px down to 22 px); keep it to one sentence that the game data backs up."""
import os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FONTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets", "fonts")
GOLD, BONE, INK = (222, 184, 104), (225, 210, 185), (10, 6, 6)


def titled(src, out, title, line):
    S = 2
    W, M, HEAD = 1600 * S, 36 * S, 176 * S
    sc = ImageFont.truetype(os.path.join(FONTS, "IMFeENsc28P.ttf"), 50 * S)
    size = 31
    while True:
        it = ImageFont.truetype(os.path.join(FONTS, "IMFeENit28P.ttf"), size * S)
        if it.getlength(line) <= W - 2 * M or size <= 22:
            break
        size -= 1
    shot = Image.open(src).convert("RGB")
    sw = W - 2 * M
    sh_ = round(shot.height * sw / shot.width)
    H = HEAD + sh_ + M
    bg = Image.new("RGB", (W, H), (14, 12, 11))
    glow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(glow).ellipse([W * 0.1, -H * 0.3, W * 0.9, H * 0.45], fill=150)
    bg = Image.composite(Image.new("RGB", (W, H), (70, 48, 26)), bg, glow.filter(ImageFilter.GaussianBlur(220)))
    shadow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(shadow).rectangle([M + 10, HEAD + 16, M + sw + 10, HEAD + sh_ + 16], fill=200)
    bg = Image.composite(Image.new("RGB", (W, H), (0, 0, 0)), bg, shadow.filter(ImageFilter.GaussianBlur(24)))
    d = ImageDraw.Draw(bg)
    d.rectangle([M - 6, HEAD - 6, M + sw + 5, HEAD + sh_ + 5], outline=(150, 112, 58), width=4)
    bg.paste(shot.resize((sw, sh_), Image.LANCZOS), (M, HEAD))
    d.text((W / 2, 70 * S), title, font=sc, anchor="mm", fill=GOLD, stroke_width=5, stroke_fill=INK)
    d.text((W / 2, 128 * S), line, font=it, anchor="mm", fill=BONE, stroke_width=3, stroke_fill=INK)
    bg.resize((W // S, H // S), Image.LANCZOS).save(out, quality=90)


if __name__ == "__main__":
    titled(*sys.argv[1:5])
