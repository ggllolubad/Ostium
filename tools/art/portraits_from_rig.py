"""Hero portraits from a Living Ink rig (2026-12-17): the head-and-shoulders crop of the rig's rest pose
(assets/art/rigs_li/<key>/full.webp), written as the two portraits the game shows:
    assets/art/ui/portraits/<key>.png       200 x 240, transparent ground (the Chapter House, the guest book)
    assets/art/ui/portraits/<key>_oval.png  200 x 240, on cream inside the iron oval (ui/portrait.png)
The crop is set from the head bone's pivot (the neck): the neck sits at NECK of the crop's height, the crop is
HEIGHT rig px tall. A calling can nudge its own crop in ADJUST (dx, dy in rig px, height scale).
Usage: python3 tools/art/portraits_from_rig.py pursuivant billman
"""
import json, os, sys
from PIL import Image, ImageDraw

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
W, H = 200, 240
HEIGHT = 190.0
NECK = 0.62
CREAM = (236, 223, 194, 255)
ADJUST = {"pursuivant": (0, -14, 1.08), "billman": (4, 0, 1.0)}


def portraits(key):
    rig = json.load(open(os.path.join(ROOT, "data", "rigs_li", key + ".json")))
    full = Image.open(os.path.join(ROOT, "assets", "art", "rigs_li", key, "full.webp")).convert("RGBA")
    bx, by, bw, bh = rig.get("full_box", [0, 0] + rig["canvas"])
    sx, sy = full.width / float(bw), full.height / float(bh)
    nx, ny = rig["bones"]["head"]["pivot"]
    dx, dy, hs = ADJUST.get(key, (0, 0, 1.0))
    ch = HEIGHT * hs
    cw = ch * W / H
    top = ny + dy - NECK * ch
    left = nx + dx - cw / 2
    box = [(left - bx) * sx, (top - by) * sy, (left + cw - bx) * sx, (top + ch - by) * sy]
    crop = full.crop([int(round(v)) for v in box]).resize((W, H), Image.LANCZOS)
    out = os.path.join(ROOT, "assets", "art", "ui", "portraits")
    crop.save(os.path.join(out, key + ".png"))
    oval = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    mask = Image.new("L", (W, H), 0)
    ImageDraw.Draw(mask).ellipse([16, 16, 184, 224], fill=255)
    ground = Image.new("RGBA", (W, H), CREAM)
    ground.alpha_composite(crop)
    oval.paste(ground, (0, 0), mask)
    frame = Image.open(os.path.join(ROOT, "assets", "art", "ui", "portrait.png")).convert("RGBA")
    oval.alpha_composite(frame)
    oval.save(os.path.join(out, key + "_oval.png"))
    # the figure the cast screens show (assets/art/<key>.png, 520 x 700) and its face box (heroes.json "face")
    fig = Image.new("RGBA", (520, 700), (0, 0, 0, 0))
    ix0, iy0 = max(0.0, (rig["ink"][0] - bx) * sx), max(0.0, (rig["ink"][1] - by) * sy)
    ix1, iy1 = min(full.width, (rig["ink"][2] - bx) * sx), min(full.height, (rig["ink"][3] - by) * sy)
    body = full.crop([int(ix0), int(iy0), int(ix1), int(iy1)])
    k = min(500.0 / body.width, 690.0 / body.height)
    fw, fh = int(body.width * k), int(body.height * k)
    ox, oy = (520 - fw) // 2, 700 - fh
    fig.alpha_composite(body.resize((fw, fh), Image.LANCZOS), (ox, oy))
    fig.save(os.path.join(ROOT, "assets", "art", key + ".png"))
    hx = ox + ((nx - bx) * sx - int(ix0)) * k
    hy = oy + ((ny - by) * sy - int(iy0)) * k
    hw = 62 * k   # about a head's width in rig px
    face = [round((hx - hw / 2) / 520, 2), round((hy - 1.15 * hw) / 700, 2), round(hw / 520, 2), round(1.15 * hw / 700, 2)]
    print("portraits", key, [round(v) for v in box], "face", face)
    return face


if __name__ == "__main__":
    for k in sys.argv[1:]:
        print("set heroes.json", k, "face to", portraits(k))
