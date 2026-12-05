"""Bakes the ring yard into one 360-degree cylindrical panorama for the game (Cole, 2026-12-05: pre-rendered ink; the game
reprojects it to a true perspective view at any heading, scripts/abbey_ring.gd). 16 narrow ink renders round the middle
of the yard (ring.js shot 'pano'), each resampled from its flat picture plane onto the cylinder and laid side by side.
    python3 art/abbey_mock/pano.py <work dir> <out.png> [scale]
Column 0 looks north at the church; azimuth grows to the right (clockwise seen from above). The cylinder's radius is FL
px (760 x scale), so one radian is FL px across; the horizon is row HZ.
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
PARTY = os.path.join(HERE, "..", "party")
N, VW, VH, VHZ, FL0 = 16, 360, 1270, 735, 760.0


def bilinear(img, x, y):
    h, w = img.shape[:2]
    x0 = np.clip(np.floor(x).astype(int), 0, w - 2); y0 = np.clip(np.floor(y).astype(int), 0, h - 2)
    fx = np.clip(x - x0, 0, 1)[..., None]; fy = np.clip(y - y0, 0, 1)[..., None]
    a = img[y0, x0] * (1 - fx) + img[y0, x0 + 1] * fx
    b = img[y0 + 1, x0] * (1 - fx) + img[y0 + 1, x0 + 1] * fx
    return a * (1 - fy) + b * fy


def main():
    work, out = sys.argv[1:3]
    sc = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
    os.makedirs(work, exist_ok=True)
    subprocess.run(["node", os.path.join(HERE, "ring.js"), work, "pano", "0", str(N - 1)], check=True, stdout=subprocess.DEVNULL)
    jobs = []
    for k in range(N):
        n = os.path.join(work, f"pano_{k:04d}")
        jobs += [n + ".svg", n + ".png", str(sc)]
    subprocess.run(["node", "scenes/render.js", *jobs], check=True, cwd=PARTY, stdout=subprocess.DEVNULL)
    views = [np.asarray(Image.open(os.path.join(work, f"pano_{k:04d}.png")).convert("RGB"), np.float32) for k in range(N)]
    fl, hz, vw = FL0 * sc, VHZ * sc, VW * sc
    WC = int(round(2 * np.pi * fl)); HC = int(round(VH * sc * np.cos(np.pi / N) - 2))
    hzc = hz * np.cos(np.pi / N)   # the cylinder is a little shorter than the flat views at their edges
    pano = np.zeros((HC, WC, 3), np.float32)
    step = 2 * np.pi / N
    cols = np.arange(WC)
    a = cols / WC * 2 * np.pi
    k = np.round(a / step).astype(int) % N
    rel = (a - k * step + np.pi) % (2 * np.pi) - np.pi
    rows = np.arange(HC)[:, None]
    for v in range(N):
        m = k == v
        if not m.any():
            continue
        r = rel[m][None, :]
        sx = vw / 2 + fl * np.tan(r) + np.zeros((HC, 1))
        sy = hz + (rows - hzc) / np.cos(r)
        pano[:, m] = bilinear(views[v], sx, sy)
    Image.fromarray(np.clip(pano, 0, 255).astype(np.uint8)).save(out)
    json.dump({"fl": fl, "hz": hzc, "width": WC, "height": HC, "views": N}, open(out[:-4] + ".json", "w"), indent=1)
    print("wrote", out, WC, "x", HC)


if __name__ == "__main__":
    main()
