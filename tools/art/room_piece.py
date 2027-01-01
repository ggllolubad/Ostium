#!/usr/bin/env python3
"""One hanging thing out of its sheet, on grey, three times its size, in four lengths side by side: crumbs, gaps and frayed edges show at once.
    python3 tools/art/room_piece.py <room> <name> <out.jpg>"""
import json, os, sys
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."); room, name, out = sys.argv[1:4]
im = Image.open(f"{R}/assets/art/rooms/{room}_hang.webp").convert("RGBA"); bg = Image.new("RGBA", im.size, (150, 160, 170, 255)); bg.alpha_composite(im)
c = [e for e in json.load(open(f"{R}/tools/art/room_hangs.json"))[room] if e["name"] == name][0]["cut"]; q = bg.crop((c[0], c[1], c[0] + c[2], c[1] + c[3]))
n = 4; h = q.height // n + 1; o = Image.new("RGB", (n * (q.width + 20) * 3, h * 3))
for i in range(n): o.paste(q.crop((0, i * h, q.width, i * h + h)).resize((q.width * 3, h * 3)).convert("RGB"), (i * (q.width + 20) * 3, 0))
o.save(out)
