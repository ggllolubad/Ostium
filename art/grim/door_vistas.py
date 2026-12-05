"""The view through each church door (2026-12-04: the doors showed a few flat shapes; Cole wanted depth and detail).
Each door's opening now holds a crop of its own world's most telling room painting (far + mid layers), graded so it
reads as seen through a doorway: a little haze, the edges and floor falling to dark, the light coming from inside.
    python3 art/grim/door_vistas.py <out_dir>     # writes vista_<world>.png (456 x 780) for grim/hub.js
"""
import os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ROOMS = os.path.join(ROOT, "assets", "art", "rooms")
# world: (room, centre of the crop 0..1, zoom: >1 crops tighter on the centre)
VIEW = {
    "drowned": ("throne", 0.50, 1.0), "rime": ("rime_crevasse", 0.50, 1.0), "foundry": ("foundry_floor", 0.50, 1.0),
    "baths": ("baths_pool", 0.50, 1.0), "pits": ("pits_vent", 0.50, 1.0), "pyre": ("pyre_nave", 0.50, 1.0),
    "spire": ("spire_orrery", 0.50, 1.0), "fleet": ("fleet_ice", 0.50, 1.0), "barrow": ("barrow_mound", 0.50, 1.0),
    "silence": ("silence_shrine", 0.50, 1.0), "coast": ("coast_cove", 0.50, 1.0), "hive": ("hive_spires", 0.50, 1.0),
    "sky": ("sky_gate", 0.50, 1.0), "mire": ("mire_bog", 0.50, 1.0), "garden": ("garden_heart", 0.50, 1.0),
}
W, H = 456, 780   # 3x the opening (152 x 260 in the door's 240 x 360 drawing)


def vista(room, cx, zoom):
    base = None
    for l in ("far", "mid"):
        p = os.path.join(ROOMS, f"{room}_{l}.webp")
        if os.path.exists(p):
            im = Image.open(p).convert("RGBA")
            base = im if base is None else Image.alpha_composite(base, im)
    h = int(base.height / zoom)
    w = int(h * W / H)
    x = int(max(0, min(base.width - w, cx * base.width - w / 2)))
    im = base.crop((x, base.height - h, x + w, base.height)).resize((W, H), Image.LANCZOS)
    im = ImageEnhance.Contrast(im).enhance(1.08)
    # depth: the sides and the floor close to the door fall to dark, a soft haze sits over the distance
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).ellipse([-W * 0.25, -H * 0.15, W * 1.25, H * 0.95], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(W * 0.22))
    im.paste(Image.new("RGBA", (W, H), (8, 6, 5, 255)), (0, 0), m.point(lambda v: int((255 - v) * 0.8)))
    floor = Image.linear_gradient("L").resize((W, H)).point(lambda v: int(max(0, v - 150) * 1.5))
    im.paste(Image.new("RGBA", (W, H), (8, 6, 5, 255)), (0, 0), floor)
    return im


def game_vistas(out):
    """The living views (scripts/door_vista.gd): every room of every world, far + mid flattened, at 360 px high."""
    import json
    os.makedirs(out, exist_ok=True)
    worlds = json.load(open(os.path.join(ROOT, "data", "worlds.json")))
    light = {}
    for wk, w in worlds.items():
        for room in w["rooms"]:
            base = None
            for l in ("far", "mid"):
                p = os.path.join(ROOMS, f"{room}_{l}.webp")
                if os.path.exists(p):
                    im = Image.open(p).convert("RGBA")
                    base = im if base is None else Image.alpha_composite(base, im)
            if base is None:
                continue
            s = 360 / base.height
            im = ImageEnhance.Contrast(base.resize((int(base.width * s), 360), Image.LANCZOS)).enhance(1.06).convert("RGB")
            im.save(os.path.join(out, f"{room}.webp"), quality=88)
        if wk in VIEW:
            g = vista(*VIEW[wk]).convert("RGB").resize((24, 40), Image.BILINEAR)
            px = sorted(list(g.getdata()), key=lambda c: -sum(c))[:60]
            light[wk] = "#%02x%02x%02x" % tuple(min(255, int(sum(c[i] for c in px) / len(px) * 1.1)) for i in range(3))
    json.dump(light, open(os.path.join(out, "light.json"), "w"), indent=1)
    print("game vistas", len(os.listdir(out)) - 1)


if __name__ == "__main__":
    if sys.argv[1] == "--game":
        game_vistas(sys.argv[2])
        sys.exit()
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    import json
    cols = {}
    for k, (room, cx, z) in VIEW.items():
        im = vista(room, cx, z)
        im.save(os.path.join(out, f"vista_{k}.png"))
        # the colour of the world's light, for its spill over the threshold: the brightest part of the view, averaged
        g = im.convert("RGB").resize((24, 40), Image.BILINEAR)
        px = sorted(list(g.getdata()), key=lambda c: -sum(c))[:60]
        cols[k] = "#%02x%02x%02x" % tuple(min(255, int(sum(c[i] for c in px) / len(px) * 1.1)) for i in range(3))
    json.dump(cols, open(os.path.join(out, "vista_colors.json"), "w"), indent=1)
    print("vistas", len(VIEW))
