"""The Hand: the itch.io cover from art/cover/paint/c_the_hand.js, with every deliverable of the brief.
    python3 art/cover/paint/the_hand.py <cards dir from tests/card_shots.gd at scale 1.32> <out dir>
Writes ostium_cover_630x500.png, ostium_cover_1260x1000.png (2x master), the same without the title, ostium_social_1280x640.jpg
(GitHub social preview, under 1 MB), ostium_cover_layers.svg (layered source, Inkscape layers) and ostium_cover_layers.ora
(the same layers as images, for Krita or GIMP), and check.png (list sizes and greyscale)."""
import os, subprocess, sys, zipfile, io
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
CARDS, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
JS, PNG = os.path.join(HERE, "c_the_hand.js"), os.path.join(HERE, "svg_png.js")
LAYERS = ["background", "king", "haze", "card light", "left hand", "right hand", "embers", "grade", "title"]


def svg(out, *args, only=None):
    env = dict(os.environ, **({"ONLY": only} if only else {}))
    subprocess.run(["node", JS, out, CARDS, *args], check=True, env=env, stdout=subprocess.DEVNULL)


def render(pairs):
    subprocess.run(["node", PNG, *[f"{a}={b}" for a, b in pairs]], check=True, stdout=subprocess.DEVNULL)


p = lambda n: os.path.join(OUT, n)
svg(p("ostium_cover_layers.svg"))
svg(p("_notitle.svg"), "cover", "notitle")
svg(p("_social.svg"), "social")
render([(p("ostium_cover_layers.svg"), p("ostium_cover_1260x1000.png")), (p("_notitle.svg"), p("ostium_cover_notitle_1260x1000.png")), (p("_social.svg"), p("_social.png"))])
for big, small in [("ostium_cover_1260x1000.png", "ostium_cover_630x500.png"), ("ostium_cover_notitle_1260x1000.png", "ostium_cover_notitle_630x500.png")]:
    Image.open(p(big)).convert("RGB").resize((630, 500), Image.LANCZOS).save(p(small), optimize=True)
Image.open(p("_social.png")).convert("RGB").save(p("ostium_social_1280x640.jpg"), quality=90, optimize=True)
assert os.path.getsize(p("ostium_social_1280x640.jpg")) < 1_000_000

# the layered raster (OpenRaster): each layer rendered alone on transparency, bottom to top
stack, files = [], {}
for i, name in enumerate(LAYERS):
    f = p(f"_l{i}.svg")
    svg(f, "cover", only=name)
    render([(f, p(f"_l{i}.png"))])
    files[f"data/{i:02d}_{name.replace(' ', '_')}.png"] = p(f"_l{i}.png")
    stack.insert(0, f'<layer name="{name}" src="data/{i:02d}_{name.replace(" ", "_")}.png" x="0" y="0" opacity="1.0" visibility="visible"/>')
merged = Image.open(p("ostium_cover_1260x1000.png")).convert("RGBA")
with zipfile.ZipFile(p("ostium_cover_layers.ora"), "w") as z:
    z.writestr(zipfile.ZipInfo("mimetype"), "image/openraster", compress_type=zipfile.ZIP_STORED)
    z.writestr("stack.xml", f'<?xml version="1.0" encoding="UTF-8"?><image version="0.0.5" w="1260" h="1000"><stack>{"".join(stack)}</stack></image>')
    for arc, src in files.items():
        z.write(src, arc, compress_type=zipfile.ZIP_DEFLATED)
    b = io.BytesIO(); merged.save(b, "PNG"); z.writestr("mergedimage.png", b.getvalue())
    t = merged.copy(); t.thumbnail((256, 256)); b = io.BytesIO(); t.save(b, "PNG"); z.writestr("Thumbnails/thumbnail.png", b.getvalue())

# checks: list sizes and greyscale
c = merged.convert("RGB")
a, m, g = c.resize((315, 250), Image.LANCZOS), c.resize((180, 143), Image.LANCZOS), c.resize((315, 250), Image.LANCZOS).convert("L").convert("RGB")
sh = Image.new("RGB", (315 * 2 + 180 + 60, 270), (240, 240, 240))
sh.paste(a, (10, 10)); sh.paste(m, (345, 10)); sh.paste(g, (545, 10))
sh.save(p("check.png"))
for f in os.listdir(OUT):
    if f.startswith("_"):
        os.remove(p(f))
print("\n".join(sorted(f"{f}  {os.path.getsize(p(f)) // 1024} KB" for f in os.listdir(OUT))))
