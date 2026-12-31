#!/usr/bin/env python3
"""A figure as a whole, large, with a grid in its own units (rig px): the first thing to look at before animating anyone (docs/ANIMATION_LESSONS.md, step 1).
Every loose thing on it is listed in loose.py; those are drawn as boxes, red the edge they hang from.
  python3 tools/anim/whole.py out.png key [key ...]"""
import json, os, sys
from PIL import Image, ImageDraw
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))


def picture(key, sc):
    j = json.load(open(f"{ROOT}/data/rigs_li/{key}.json"))
    c = Image.new("RGBA", (int(j["canvas"][0] * sc), int(j["canvas"][1] * sc)), (118, 118, 112, 255))
    for l in sorted(j["layers"], key=lambda l: l["z"]):
        p = f"{ROOT}/assets/art/rigs_li/{key}/{l['name']}.webp"
        if os.path.exists(p):
            im = Image.open(p).convert("RGBA").resize((max(1, round(l["size"][0] * sc)), max(1, round(l["size"][1] * sc))), Image.LANCZOS)
            c.alpha_composite(im, (max(0, int(l["pos"][0] * sc)), max(0, int(l["pos"][1] * sc))))
    return j, c


if __name__ == "__main__":
    try:
        from loose import LOOSE
    except ImportError:
        LOOSE = {}
    out, keys = sys.argv[1], sys.argv[2:]
    pics = []
    for k in keys:
        sc = float(os.environ.get("SC", 1.45))
        j, c = picture(k, sc)
        d = ImageDraw.Draw(c)
        for v in range(0, max(j["canvas"]) + 1, 50):
            d.line([(v * sc, 0), (v * sc, c.height)], fill=(255, 255, 255, 60) if v % 100 else (255, 255, 0, 110)); d.line([(0, v * sc), (c.width, v * sc)], fill=(255, 255, 255, 60) if v % 100 else (255, 255, 0, 110))
            if v % 100 == 0:
                d.text((v * sc + 2, 2), str(v), fill="yellow"); d.text((2, v * sc + 2), str(v), fill="yellow")
        for p in LOOSE.get(k, []):
            col = (0, 230, 255, 255)
            if "line" in p:
                x0, y0, x1, y1 = [q * sc for q in p["line"]]; w = p["w"] * sc
                import math
                a = math.atan2(y1 - y0, x1 - x0) + math.pi / 2; ox, oy = math.cos(a) * w, math.sin(a) * w
                d.polygon([(x0 - ox, y0 - oy), (x1 - ox, y1 - oy), (x1 + ox, y1 + oy), (x0 + ox, y0 + oy)], outline=col); d.line([(x0 - ox, y0 - oy), (x0 + ox, y0 + oy)], fill="red", width=3)
            elif "box" in p:
                x0, y0, x1, y1 = [q * sc for q in p["box"]]
                d.rectangle([x0, y0, x1, y1], outline=col); d.line([x0, y0, x1, y0], fill="red", width=3)
            else:
                x, y, rx, ry = [q * sc for q in p["round"]]; x0, y1 = x - rx, y
                d.ellipse([x - rx, y - ry, x + rx, y + ry], outline=col)
            d.text((min(x0, x1) + 2, y1 - 10), p["name"], fill=col)
        bx = c.getbbox() if not j.get("ink") else [max(0, int((j["ink"][0] - 20) * sc)), max(0, int((j["ink"][1] - 20) * sc)), int((j["ink"][2] + 20) * sc), c.height]
        pics.append(c.crop(bx))
    w = sum(p.width for p in pics); h = max(p.height for p in pics)
    o = Image.new("RGB", (w, h)); x = 0
    for p in pics:
        o.paste(p.convert("RGB"), (x, 0)); x += p.width
    o.save(out)
