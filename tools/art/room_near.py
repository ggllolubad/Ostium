#!/usr/bin/env python3
"""What stands in the near picture of a room (<room>_fore.webp), before the fighters: each loose piece of it with its number and its box, so that what hangs there can be written into NEAR
(room_hang.py) and hung in the game's hands. Only looks, writes nothing into the game.

    python3 tools/art/room_near.py out.jpg <room> [room ...] [--box x0,y0,x1,y1]        # on rose, with a grid of 50 units; the yellow frame is what a fight shows"""
import os, sys
import numpy as np, cv2
from PIL import Image, ImageDraw
Image.MAX_IMAGE_PIXELS = None; R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")) + "/"; S = 3.5


def main():
    a = sys.argv[1:]; box = None
    if "--box" in a: i = a.index("--box"); box = [float(v) for v in a[i + 1].split(",")]; del a[i:i + 2]
    out = []
    for room in a[1:]:
        p = f"{R}assets/art/rooms/{room}_fore.webp"
        if not os.path.exists(p): print(room, "has none"); continue
        im = Image.open(p).convert("RGBA"); al = np.array(im)[..., 3]; n, lab, st, _ = cv2.connectedComponentsWithStats((cv2.resize(al, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA) > 60).astype(np.uint8)); g = Image.new("RGBA", im.size, (205, 125, 125, 255)); g.alpha_composite(im); d = ImageDraw.Draw(g); H = im.height / S
        for x in range(0, 1480, 50): d.line([(x * S, 0), (x * S, im.height)], fill=(255, 255, 255, 255) if x % 100 == 0 else (230, 170, 170, 255), width=2)
        for y in range(0, int(H), 50): d.line([(0, y * S), (im.width, y * S)], fill=(255, 255, 255, 255) if y % 100 == 0 else (230, 170, 170, 255), width=2)
        d.rectangle([280 * S, 0, 1200 * S, im.height - 1], outline=(255, 230, 0, 255), width=6)
        for i in range(1, n):
            x, y, w, h, c = st[i] * 2 / S
            if st[i][4] < 300: continue
            d.rectangle([x * S, y * S, (x + w) * S, (y + h) * S], outline=(0, 90, 255, 255), width=4); print(room, i, "box", [round(float(v), 1) for v in (x, y, x + w, y + h)], "points", int(st[i][4]))
        g = g.convert("RGB")
        if box: g = g.crop([int(v * S) for v in box])
        k = 1480 / g.width if not box else min(1480 / g.width, 1000 / g.height); g = g.resize((int(g.width * k), int(g.height * k)), Image.LANCZOS); ImageDraw.Draw(g).text((6, 4), room, fill=(0, 0, 0)); out.append(np.array(g))
    w = max(o.shape[1] for o in out); Image.fromarray(np.vstack([np.pad(o, ((0, 6), (0, w - o.shape[1]), (0, 0))) for o in out])).save(a[0])


if __name__ == "__main__": main()
