"""The light each combat room casts on the figures standing in it, read off the painting (Cole, 2026-12-07: characters
lit by the scene's lights). Writes data/rooms/<room>_lights.json for scripts/room_light.gd.

The painting is the light: where the room is brighter than its own average (a window, a fire, the lit end of a hall,
the sky over a field) light comes from there onto the figures, in that place's colour, and the room's average colour
and brightness are the ambient everything else is lit by. The far and mid layers are composited at frame size
(1480 x 480), blurred and read on a coarse grid, so no single bright speck (a brass fitting, a skull, a highlight on
snow) is taken for a lamp, which is what the older point-light scan (tools/art/room_lights.py) kept doing. Warm,
strong cells flicker like fire. The room's own painted light stays as it is (the rooms are not relit); only the
figures, their shadows and the effects' lights use this.

    python3 tools/art/room_probe.py                       # every room
    python3 tools/art/room_probe.py barrow_hall ...       # just these
    python3 tools/art/room_probe.py --sheet out.png [rooms]   # review sheet: each room with its lights marked
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from room_lights import composite, ROOMS, OUT, W, H   # noqa: E402

GX, GY = 16, 6          # the grid the painting is read on
MAX_LIGHTS = 10
RANGE = 1600.0          # frame px: wide, soft pools
REF = 0.10              # a room of this mean linear luminance lights its figures as painted


def lin(c):
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def probe(room):
    img = lin(np.asarray(composite(room)).astype(np.float32) / 255.0)
    img = np.stack([ndi.gaussian_filter(img[..., c], 24) for c in range(3)], -1)
    lum = img @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    mean = float(lum.mean())
    cw, ch = W // GX, H // GY
    cells = []
    for gy in range(GY):
        for gx in range(GX):
            sl = (slice(gy * ch, (gy + 1) * ch), slice(gx * cw, (gx + 1) * cw))
            l = float(lum[sl].mean())
            if gy >= GY - 2:   # the floor: what it gives back is a weak bounce, not where the light comes from
                l = mean + (l - mean) * 0.35
            if l > mean * 1.2:
                c = img[sl].reshape(-1, 3).mean(0)
                cells.append({"x": (gx + 0.5) * cw, "y": (gy + 0.5) * ch, "w": l - mean, "col": c / max(float(c.max()), 1e-4), "l": l})
    cells.sort(key=lambda c: -c["w"])
    cells = cells[:MAX_LIGHTS]
    # how bright the room is as a whole sets how brightly its figures are lit (a dark crypt keeps its figures dim)
    level = float(np.clip((mean / REF) ** 0.3, 0.7, 1.2))   # (figures stay legible in the darkest rooms)
    tot = sum(c["w"] for c in cells) or 1.0
    lights = []
    for c in cells:
        col = c["col"]
        warm = col[0] - col[2]
        kind = "fire" if warm > 0.35 and c["l"] > mean * 2.0 else "sky"
        lights.append({"u": round(c["x"] / W, 4), "v": round(c["y"] / H, 4), "kind": kind,
                       "col": [round(float(v), 3) for v in col], "I": round(1.9 * level * c["w"] / tot, 3), "range": RANGE})
    # light from overhead as well, in the room's own colour: an even room (snow, fog) has no cell brighter than its
    # average and would leave its figures lit by the ambient alone, darker than the room round them
    top = img[:H // 3].reshape(-1, 3).mean(0)
    lights.append({"u": 0.5, "v": 0.02, "kind": "sky", "fill": True, "col": [round(float(v), 3) for v in top / max(float(top.max()), 1e-4)],
                   "I": round(0.5 * level, 3), "range": 2400.0})
    amb = img.reshape(-1, 3).mean(0)
    amb = amb / max(float(amb.max()), 1e-4)
    amb = 0.5 * amb + 0.5 * np.array([0.82, 0.84, 0.9])
    return {"room": room, "lights": lights, "ambient": {"col": [round(float(v), 3) for v in amb], "level": round(0.34 * level, 3)},
            "made_by": "tools/art/room_probe.py"}


def sheet(rooms, path):
    tiles = []
    for room in rooms:
        im = composite(room).resize((W // 2, H // 2))
        d = ImageDraw.Draw(im)
        data = json.load(open(os.path.join(OUT, room + "_lights.json")))
        for l in data["lights"]:
            x, y = l["u"] * W / 2, l["v"] * H / 2
            r = 4 + 30 * l["I"]
            c = tuple(int(255 * v) for v in l["col"])
            d.ellipse([x - r, y - r, x + r, y + r], outline=c, width=3)
            d.ellipse([x - 3, y - 3, x + 3, y + 3], fill=(255, 0, 255) if l["kind"] == "fire" else (0, 255, 255))
        a = data["ambient"]
        d.rectangle([4, 4, 60, 24], fill=tuple(int(255 * v * min(1, a["level"] * 2)) for v in a["col"]))
        d.text((66, 8), room, fill=(255, 0, 255))
        tiles.append(im)
    cols = 3
    out = Image.new("RGB", (cols * W // 2, ((len(tiles) + cols - 1) // cols) * H // 2))
    for i, t in enumerate(tiles):
        out.paste(t, ((i % cols) * W // 2, (i // cols) * H // 2))
    out.save(path)


def main(argv):
    sheet_path = None
    if argv and argv[0] == "--sheet":
        sheet_path, argv = argv[1], argv[2:]
    rooms = argv or sorted({f.rsplit("_", 1)[0] for f in os.listdir(ROOMS) if f.endswith(("_far.webp", "_far.png"))})
    for room in rooms:
        data = probe(room)
        with open(os.path.join(OUT, room + "_lights.json"), "w") as fh:
            json.dump(data, fh, indent=1)
        print(room, len(data["lights"]), data["ambient"]["level"])
    if sheet_path:
        sheet(rooms, sheet_path)


if __name__ == "__main__":
    main(sys.argv[1:])
