"""Bakes the rebuilt abbey interiors for the game (Cole, 2026-12-05: the new interiors in the abbey, replacing the old
grim rooms). For each room its ink script (art/abbey_mock/interior*.js, built on room.js) draws the view at rest twice:
the picture, and a mask with the keeper flat magenta over black (whatever stands in front of them cuts it). Both are
drawn 1.2x the stage on every side (1920 x 1200 round the 1600 x 1000 middle) so the room fills a wider window and can
drift a little with the mouse.
    python3 art/abbey_mock/room_bake.py [room ...]        (no rooms: all eight)
Writes assets/art/hub/rooms/<room>/: room.webp, hover/keeper_outline.png (the keeper's lit rim, shown on hover), and
room.json (the keeper's click polygon in stage px, their label; scripts/hub.gd show_room reads it).
"""
import json, os, subprocess, sys, tempfile, glob
import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "..")
PARTY = os.path.join(HERE, "..", "party")
OUT = os.path.join(ROOT, "assets/art/hub/rooms")
OLD = os.path.join(ROOT, "assets/art/hub/int")
SCALE = 1.2
SCRIPT = {"almonry": "interior.js", "smithy": "interior_smithy.js", "cellarium": "interior_cellarium.js", "infirmarium": "interior_infirmarium.js",
          "guesthouse": "interior_guesthouse.js", "scriptorium": "interior_scriptorium.js", "sacristy": "interior_sacristy.js", "chapter": "interior_chapter.js"}


def render(room, mode, work):
    d = os.path.join(work, mode)
    os.makedirs(d, exist_ok=True)
    env = dict(os.environ, ROOM_MODE=mode, ROOM_SCALE=str(SCALE))
    subprocess.run(["node", os.path.join(HERE, SCRIPT[room]), d, "0", "0"], check=True, env=env, cwd=HERE, stdout=subprocess.DEVNULL)
    svg = glob.glob(os.path.join(d, "*.svg"))[0]
    png = svg[:-4] + ".png"
    subprocess.run(["node", "scenes/render.js", svg, png, "1"], check=True, cwd=PARTY, stdout=subprocess.DEVNULL)
    return Image.open(png).convert("RGB")


def hull(pts):
    """Convex hull (monotone chain) of integer points."""
    pts = sorted(set(map(tuple, pts)))
    if len(pts) < 3:
        return pts
    def cross(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, hi = [], []
    for p in pts:
        while len(lo) >= 2 and cross(lo[-2], lo[-1], p) <= 0:
            lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(hi) >= 2 and cross(hi[-2], hi[-1], p) <= 0:
            hi.pop()
        hi.append(p)
    return lo[:-1] + hi[:-1]


def outline(mask):
    """The keeper's rim as the old rooms drew it: a warm white line just outside the silhouette with a soft glow."""
    m = Image.fromarray((mask * 255).astype(np.uint8))
    m = m.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9))   # closed: no specks where the picture is thin
    mask = np.asarray(m, np.float32) / 255
    grown = np.asarray(m.filter(ImageFilter.MaxFilter(7)), np.float32) / 255
    line = np.clip(grown - mask, 0, 1)
    halo = np.asarray(Image.fromarray((line * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4)), np.float32) / 255
    a = np.clip(np.maximum(line, halo * 1.4), 0, 1)
    rgba = np.zeros(mask.shape + (4,), np.uint8)
    rgba[..., 0], rgba[..., 1], rgba[..., 2] = 255, 236, 200
    rgba[..., 3] = (a * 255).astype(np.uint8)
    return Image.fromarray(rgba)


def bake(room):
    work = tempfile.mkdtemp(prefix="room_" + room + "_")
    pic = render(room, "still", work)
    msk = np.asarray(render(room, "mask", work), np.int16)
    W, H = pic.size
    ox, oy = (W - 1600) / 2, (H - 1000) / 2
    # magenta however the room's washes darkened it (the chapter's haze lies over Aldric): red and blue well over green
    r, g, bl = msk[..., 0], msk[..., 1], msk[..., 2]
    keeper = ((r - g > 45) & (bl - g > 45) & (np.abs(r - bl) < 0.5 * np.maximum(r, bl))).astype(np.float32)
    d = os.path.join(OUT, room)
    os.makedirs(os.path.join(d, "hover"), exist_ok=True)
    pic.save(os.path.join(d, "room.webp"), quality=94, method=6)
    outline(keeper).save(os.path.join(d, "hover", "keeper_outline.png"), optimize=True)
    ys, xs = np.nonzero(keeper[::2, ::2])
    poly = [[round(x * 2 - ox, 1), round(y * 2 - oy, 1)] for x, y in hull(np.stack([xs, ys], 1).tolist())]
    old = json.load(open(os.path.join(OLD, room, "room.json")))
    who = old["hotspots"]["keeper"]["label"]
    work_label = old["hotspots"][old["panel"]]["label"]
    J = {"room": room, "still": "room.webp", "size": [W, H],
         "hotspots": {"keeper": {"label": "%s  ·  %s" % (who, work_label), "poly": poly}},
         "panel": "keeper"}
    json.dump(J, open(os.path.join(d, "room.json"), "w"), indent=1)
    print("baked", room, W, "x", H, "keeper px", int(keeper.sum()))


if __name__ == "__main__":
    for r in sys.argv[1:] or list(SCRIPT):
        bake(r)
