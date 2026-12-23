"""The brief's checks on one sheet: list sizes (315 and 180 px), greyscale, and a grid of plain stand-in neighbours (our own, not other games' pictures).
    python3 art/cover/hand2/check.py <sheet.jpg> <new 630x500> <old 630x500>"""
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../assets/fonts/"); F = lambda n, z: ImageFont.truetype(R + n, z); sc = "IMFeENsc28P.ttf"
out, new, old = sys.argv[1], Image.open(sys.argv[2]).convert("RGB"), Image.open(sys.argv[3]).convert("RGB")
def fake(i, z=(315, 250)):
    r = np.random.default_rng(40 + i); pal = [((230, 90, 120), (40, 30, 90)), ((120, 200, 240), (250, 240, 200)), ((30, 34, 44), (200, 60, 40)), ((250, 200, 70), (120, 60, 30)), ((40, 90, 60), (180, 220, 120)), ((70, 40, 110), (240, 150, 220)), ((20, 22, 28), (90, 140, 200)), ((200, 60, 50), (250, 220, 180)), ((60, 130, 140), (240, 240, 230)), ((26, 20, 22), (230, 170, 80))][i % 10]
    y, x = np.mgrid[0:250, 0:315] / 250.0; t = np.clip(y + 0.3 * np.sin(x * 3 + i), 0, 1)[..., None]; im = Image.fromarray((np.array(pal[0]) * (1 - t) + np.array(pal[1]) * t).astype(np.uint8)); d = ImageDraw.Draw(im)
    for _ in range(5): a, b, q = r.uniform(0, 315), r.uniform(90, 250), r.uniform(18, 60); c = tuple(int(v) for v in np.array(pal[r.integers(2)]) * r.uniform(0.4, 1.0)); (d.ellipse if r.random() < 0.5 else d.rectangle)([a - q, b - q, a + q, b + q], fill=c)
    d.text((158, 60), ["Blade Loop", "Moss & Mail", "Nightrail", "Sun Barge", "Fernwick", "Pixel Coven", "Deep Nine", "Red Toll", "Tidebound", "Ashen Oath"][i % 10], font=F(sc, 44), fill="white", anchor="mm", stroke_width=3, stroke_fill="black"); return im.resize(z, Image.LANCZOS)
S = Image.new("RGB", (1400, 1560), (34, 34, 38)); d = ImageDraw.Draw(S); f = F(sc, 24); z = lambda im, w: im.resize((w, round(w * 500 / 630)), Image.LANCZOS)
for k, (n, im) in enumerate([("New", new), ("Now on itch", old)]):
    x = 20 + k * 690; d.text((x, 8), n, font=f, fill=(230, 210, 170)); S.paste(im, (x, 40)); S.paste(z(im, 315), (x, 555)); S.paste(z(im, 180), (x + 335, 555)); S.paste(z(im, 315).convert("L").convert("RGB").resize((180, 143), Image.LANCZOS), (x + 335, 705))
d.text((20, 862), "On itch's dark list, 4 across, among plain stand-ins (new in row 1, now in row 2)", font=f, fill=(230, 210, 170))
for i in range(8): S.paste(z(new, 315) if i == 1 else z(old, 315) if i == 6 else fake(i), (20 + (i % 4) * 340, 900 + (i // 4) * 325))
S.save(out, quality=93)
