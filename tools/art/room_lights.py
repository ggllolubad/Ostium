"""Finds the light sources painted into each combat room (2026-11-29) and writes data/rooms/<room>_lights.json.

The room's far and mid layers are composited and read at frame size (1480 x 480). Light sources are what glows in
the painting itself: small hot points (candles, lamps, sparks), warm pools (forges, braziers, furnace mouths, fires)
and cold bright patches (moon, windows, skylights). Each is written with where it sits (u, v in 0..1 of the frame),
its colour, how strong and how far its light reaches, and its kind, so the fight can light the figures from the
same places the painting is lit from. A room with no source gets one soft fill from its brightest region.

    python3 tools/art/room_lights.py                 # every room
    python3 tools/art/room_lights.py barrow_hall ... # just these
    python3 tools/art/room_lights.py --sheet out.png barrow_hall ...   # review sheet with the lights marked
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
ROOMS = os.path.join(ROOT, "assets", "art", "rooms")
OUT = os.path.join(ROOT, "data", "rooms")
W, H = 1480, 480
MAX_LIGHTS = 20


def composite(room):
    ext = "webp" if os.path.exists(os.path.join(ROOMS, room + "_far.webp")) else "png"
    far = Image.open(os.path.join(ROOMS, "%s_far.%s" % (room, ext))).convert("RGBA")
    mid = Image.open(os.path.join(ROOMS, "%s_mid.%s" % (room, ext))).convert("RGBA")
    if mid.size != far.size:
        mid = mid.resize(far.size)
    far.alpha_composite(mid)
    return far.convert("RGB").resize((W, H), Image.LANCZOS)


def components(mask, min_area):
    lab, n = ndi.label(mask)
    out = []
    for i, sl in enumerate(ndi.find_objects(lab), 1):
        if sl is None:
            continue
        m = lab[sl] == i
        area = int(m.sum())
        if area < min_area:
            continue
        ys, xs = np.nonzero(m)
        out.append({"x": float(xs.mean() + sl[1].start), "y": float(ys.mean() + sl[0].start), "area": area,
                    "mask": (sl, m)})
    return out


def mean_col(img, comp, lum):
    sl, m = comp["mask"]
    px = img[sl][m]
    lm = lum[sl][m]
    top = px[lm >= np.percentile(lm, 60)]
    return top.mean(0)


def detect(room):
    img = np.asarray(composite(room)).astype(np.float32) / 255.0
    r, g, b = img[..., 0], img[..., 1], img[..., 2]
    lum = img.max(-1)
    local = ndi.gaussian_filter(lum, 22)
    contrast = lum - local
    warm = np.clip(r - b, 0, 1)
    sat = (img.max(-1) - img.min(-1)) / np.maximum(img.max(-1), 1e-3)
    found = []

    # 1. hot points: small, near white or warm, far brighter than their surroundings (candle and lamp flames).
    # Pale faces, frost and white ink lines are bright too but not this bright against their ground, nor this compact.
    hot = (lum > 0.84) & (contrast > 0.3) & (r >= b - 0.02)
    for c in components(ndi.binary_dilation(hot, iterations=2), 8):
        sl, m = c["mask"]
        hgt, wid = m.shape
        if c["area"] > 500 or c["y"] > H * 0.88 or m.mean() < 0.35 or max(hgt, wid) > 40:
            continue
        col = mean_col(img, c, lum)
        found.append({"x": c["x"], "y": c["y"], "kind": "flame", "col": col,
                      "I": 0.6 + min(0.5, c["area"] / 200.0), "range": 170 + min(120, c["area"] * 0.8)})

    # 2. warm pools: broad orange glow (forges, braziers, furnace mouths, fires)
    glow = ndi.gaussian_filter(warm * lum * (sat > 0.35), 8)
    pool = glow > max(0.06, np.percentile(glow, 98.2))
    # one source per glowing peak: a long pool can hold several forges
    peaks = (glow == ndi.maximum_filter(glow, size=70)) & pool
    for yy, xx in zip(*np.nonzero(peaks)):
        if yy > H * 0.9:
            continue
        lab_area = float((glow[max(0, yy - 40):yy + 40, max(0, xx - 40):xx + 40] > glow[yy, xx] * 0.5).sum())
        found.append({"x": float(xx), "y": float(yy), "kind": "fire", "col": img[max(0, yy - 3):yy + 4, max(0, xx - 3):xx + 4].reshape(-1, 3).mean(0),
                      "I": 0.9 + min(1.0, glow[yy, xx] * 4.0), "range": 240 + min(260, np.sqrt(lab_area) * 4.0)})

    # 3. the moon: a round, very bright, cold disc in the upper half
    cold = (lum > 0.86) & (b >= r - 0.03) & (contrast > 0.3)
    for c in components(ndi.binary_closing(cold, iterations=2), 60):
        sl, m = c["mask"]
        hgt, wid = m.shape
        if c["y"] > H * 0.55 or m.mean() < 0.6 or not 0.7 < hgt / max(wid, 1) < 1.4:
            continue
        col = mean_col(img, c, lum)
        found.append({"x": c["x"], "y": c["y"], "kind": "moon", "col": col, "I": 0.9, "range": 1300})

    # merge sources that sit on top of each other, keeping the stronger
    found.sort(key=lambda f: -f["I"])
    merged = []
    for f in found:
        near = [m for m in merged if (m["x"] - f["x"]) ** 2 + ((m["y"] - f["y"]) * 1.3) ** 2 < 34 ** 2]
        if near:
            m = near[0]
            if f["kind"] == "fire" and m["kind"] == "flame":
                m.update(kind="fire", range=max(m["range"], f["range"]))
            m["I"] = min(2.2, m["I"] + f["I"] * 0.25)
            continue
        merged.append(f)
    merged = merged[:MAX_LIGHTS]

    if not merged:
        # nothing glows: a soft fill from wherever the painting is brightest, high up
        sm = ndi.gaussian_filter(lum, 60)
        yy, xx = np.unravel_index(np.argmax(sm[: H // 2]), sm[: H // 2].shape)
        merged.append({"x": float(xx), "y": float(yy), "kind": "sky", "col": img[yy, xx], "I": 0.6, "range": 1100})

    lights = []
    for f in merged:
        c = np.asarray(f["col"])
        # a pale cold point high in the frame is the moon, not a candle
        if f["kind"] == "flame" and c[2] >= c[0] and f["y"] < H * 0.4:
            f.update(kind="moon", I=0.9, range=1300)
    merged = apply_fixes(room, merged)
    for f in merged:
        col = np.clip(np.asarray(f["col"]), 0.05, 1.0)
        # painted flames are often drawn near white: the light they throw is still candle warm
        if f["kind"] in ("flame", "fire"):
            col = 0.3 * col / max(col.max(), 1e-3) + 0.7 * np.array([1.0, 0.68, 0.38])
        col = col / max(col.max(), 1e-3)                 # hue and saturation only; intensity is separate
        col = 0.25 + 0.75 * col                          # never a pure single-channel light
        lights.append({"u": round(f["x"] / W, 4), "v": round(f["y"] / H, 4), "kind": f["kind"],
                       "col": [round(float(c), 3) for c in col], "I": round(float(f["I"]), 3),
                       "range": round(float(f["range"]), 1)})
    return lights


FIXES = os.path.join(os.path.dirname(__file__), "room_lights_fix.json")


def apply_fixes(room, found):
    """Hand corrections from tools/art/room_lights_fix.json: drop what is not a light, add what the scan missed."""
    if not os.path.exists(FIXES):
        return found
    with open(FIXES) as fh:
        fx = json.load(fh).get(room, {})
    for u, v in fx.get("drop_near", []):
        found = [f for f in found if (f["x"] / W - u) ** 2 + ((f["y"] / H - v) * 0.4) ** 2 > 0.02 ** 2]
    for a in fx.get("add", []):
        found.append({"x": a["u"] * W, "y": a["v"] * H, "kind": a["kind"], "col": np.asarray(a["col"]),
                      "I": a["I"], "range": a["range"]})
    return found


def sheet(rooms, path):
    rows = []
    for room in rooms:
        im = composite(room)
        d = ImageDraw.Draw(im)
        with open(os.path.join(OUT, room + "_lights.json")) as fh:
            data = json.load(fh)
        for l in data["lights"]:
            x, y = l["u"] * W, l["v"] * H
            c = tuple(int(255 * v) for v in l["col"])
            d.ellipse([x - l["range"] * 0.3, y - l["range"] * 0.3, x + l["range"] * 0.3, y + l["range"] * 0.3], outline=c, width=1)
            d.ellipse([x - 6, y - 6, x + 6, y + 6], outline=(255, 0, 255), width=3)
            d.text((x + 8, y - 8), l["kind"], fill=(255, 0, 255))
        d.text((8, 8), room, fill=(255, 0, 255))
        rows.append(im)
    out = Image.new("RGB", (W, H * len(rows)))
    for i, r in enumerate(rows):
        out.paste(r, (0, i * H))
    out.save(path)


def main(argv):
    sheet_path = None
    if argv and argv[0] == "--sheet":
        sheet_path = argv[1]
        argv = argv[2:]
    rooms = argv or sorted({f.rsplit("_", 1)[0] for f in os.listdir(ROOMS) if f.endswith(("_far.webp", "_far.png"))})
    for room in rooms:
        lights = detect(room)
        with open(os.path.join(OUT, room + "_lights.json"), "w") as fh:
            json.dump({"room": room, "lights": lights, "made_by": "tools/art/room_lights.py"}, fh, indent=1)
        print(room, len(lights), sorted({l["kind"] for l in lights}))
    if sheet_path:
        sheet(rooms, sheet_path)


if __name__ == "__main__":
    main(sys.argv[1:])
