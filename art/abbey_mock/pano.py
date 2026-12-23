"""SUPERSEDED 2026-12-22 by yard3d/bake.py (do not run: it would put the old picture back). Bakes the ring yard into one 360-degree cylindrical panorama for the game (Cole, 2026-12-05: pre-rendered ink; the game
reprojects it to a true perspective view at any heading, scripts/abbey_ring.gd). 16 narrow ink renders round the middle
of the yard (ring.js shot 'pano'), each resampled from its flat picture plane onto the cylinder and laid side by side.
    python3 art/abbey_mock/pano.py <work dir> <out.png> [scale] [--mask]
With --mask it bakes the hover mask instead: each building flat in its own colour (ring.js MASK), everything else black,
sampled without blending. The panorama's json also gets each building's plaque anchor (azimuth, row).
Column 0 looks north at the church; azimuth grows to the right (clockwise seen from above). The cylinder's radius is FL
px (760 x scale), so one radian is FL px across; the horizon is row HZ.
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
PARTY = os.path.join(HERE, "..", "party")
N, VW, VH, VHZ, FL0 = 16, 440, 1270, 735, 760.0   # views wider than their 22.5-degree slice, so soft edges (blurred cloud) are never cut at a seam


def bilinear(img, x, y):
    h, w = img.shape[:2]
    x0 = np.clip(np.floor(x).astype(int), 0, w - 2); y0 = np.clip(np.floor(y).astype(int), 0, h - 2)
    fx = np.clip(x - x0, 0, 1)[..., None]; fy = np.clip(y - y0, 0, 1)[..., None]
    a = img[y0, x0] * (1 - fx) + img[y0, x0 + 1] * fx
    b = img[y0 + 1, x0] * (1 - fx) + img[y0 + 1, x0 + 1] * fx
    return a * (1 - fy) + b * fy


PAL = {"church": (255, 0, 0), "sacristy": (0, 255, 0), "chapter": (0, 0, 255), "guesthouse": (255, 255, 0), "infirmarium": (255, 0, 255), "smithy": (0, 255, 255),
       "almonry": (255, 128, 0), "cellarium": (128, 0, 255), "scriptorium": (0, 255, 128), "gate": (128, 128, 128)}


SPLIT_PAD = 8


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    mask = "--mask" in sys.argv
    work, out = args[0], args[1]
    sc = float(args[2]) if len(args) > 2 else 1.0
    shot = "mask" if mask else "pano"
    os.makedirs(work, exist_ok=True)
    subprocess.run(["node", os.path.join(HERE, "ring.js"), work, shot, "0", str(N - 1)], check=True, stdout=subprocess.DEVNULL)
    jobs = []
    for k in range(N):
        n = os.path.join(work, f"{shot}_{k:04d}")
        jobs += [n + ".svg", n + ".png", str(sc)]
    subprocess.run(["node", "scenes/render.js", *jobs], check=True, cwd=PARTY, stdout=subprocess.DEVNULL)
    views = [np.asarray(Image.open(os.path.join(work, f"{shot}_{k:04d}.png")).convert("RGB"), np.float32) for k in range(N)]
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
        if mask:
            img = views[v]; xi = np.clip(np.round(sx).astype(int), 0, img.shape[1] - 1); yi = np.clip(np.round(sy).astype(int), 0, img.shape[0] - 1)
            pano[:, m] = img[yi, xi]
        else:
            pano[:, m] = bilinear(views[v], sx, sy)
    if mask:   # snap every pixel to the nearest building colour or black
        keys = list(PAL); cols = np.array([[0, 0, 0]] + [PAL[k] for k in keys], np.float32)
        d = ((pano[:, :, None, :] - cols[None, None]) ** 2).sum(-1)
        pano = cols[d.argmin(-1)]
    img = np.clip(pano, 0, 255).astype(np.uint8)
    if "--split" in sys.argv:
        # two halves with a few wrapped columns either side (Cole, 2026-12-06: blurred at 2560 x 1440, so the yard is
        # baked at 2x; a whole 2x strip would be wider than some GPUs' 8192 px texture limit): <out>_0.webp, <out>_1.webp
        half, pad = WC // 2, SPLIT_PAD
        for i, x0 in enumerate([0, half]):
            cols = (np.arange(x0 - pad, x0 + (half if i == 0 else WC - half) + pad)) % WC
            Image.fromarray(img[:, cols]).save(os.path.splitext(out)[0] + "_%d" % i + os.path.splitext(out)[1], quality=95, method=6)   # (webp: lossy, q 95)
        print("split", half, "+", WC - half, "pad", pad)
    else:
        Image.fromarray(img).save(out)
    meta = {"fl": fl, "hz": hzc, "width": WC, "height": HC, "views": N}
    if "--split" in sys.argv:
        meta["split"] = {"half": WC // 2, "pad": SPLIT_PAD}
    L = json.load(open(os.path.join(work, f"{shot}_0000.json")))
    if "life" in L:
        meta["life"] = L["life"]
        ks = {}
        for v in range(N):   # the keepers by their doors, seen from whichever view drew them
            for kk in json.load(open(os.path.join(work, f"{shot}_{v:04d}.json"))).get("keepers", []):
                ks[kk["key"]] = kk
        meta["life"]["keepers"] = list(ks.values())
    meta["buildings"] = {}
    for k, (X, Y, Z) in L.get("anchors", {}).items():
        d = float(np.hypot(X, Z)); meta["buildings"][k] = {"az": float(np.arctan2(X, Z)), "v": float(hzc - fl * (Y - 2.4) / d), "colour": list(PAL.get(k, (0, 0, 0)))}
    json.dump(meta, open(os.path.splitext(out)[0] + ".json", "w"), indent=1)
    print("wrote", out, WC, "x", HC)


if __name__ == "__main__":
    main()
