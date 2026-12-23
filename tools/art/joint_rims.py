"""Ink on the hidden edge of a joint (2026-12-23).

A limb is drawn once and shared out to its bones, each keeping a disk of it round the joint so the joint stays closed when
it bends. The disk's edge is cut through the drawing and carries no ink: bent far enough, an elbow ended in a pale round
slab with no outline. Here each bone gets a small layer of its own, <bone>_rim, drawn beneath both: an ink line just outside its
cut edge, only where the other one's paint covers it at rest. The still figure is unchanged, and a bent elbow has a contour.

Usage: python3 tools/art/joint_rims.py key ...      (the pictures in the game; figures_dense.py --redrawn also runs it on every new one)
"""
import json, os, re, sys
import numpy as np
from PIL import Image
import scipy.ndimage as ndi

INK = (20, 15, 12)


def is_rim(name):
    """one of this tool's own layers (<bone>_rim, <bone>_rim2), not a drawn one that happens to be called so (02_wheel_rim: the Ice-Wed Captain lost his wheel, 2026-12-23)"""
    return bool(re.search(r"_rim\d*(\.webp)?$", name)) and not name[:2].isdigit()


def rims(root, key, pairs, px=None, width=2.3):
    """Works on root/data/rigs_li/<key>.json and its pictures. px: picture pixels per unit of the numbers in the json (None: the
    json's own "px", its numbers being on the rig's grid; 1 when they are already in picture pixels, as in figures_dense)."""
    jp = os.path.join(root, "data", "rigs_li", key + ".json")
    rig = json.load(open(jp))
    rig["layers"] = [l for l in rig["layers"] if not is_rim(l["name"])]
    k = float(rig.get("px", 1)) if px is None else 1.0
    dens = k if px is None else px
    d = os.path.join(root, "assets", "art", "rigs_li", key)
    L = sorted(rig["layers"], key=lambda l: l["z"])
    f = lambda n: os.path.join(d, n + ".webp")
    ims = {l["name"]: Image.open(f(l["name"])).convert("RGBA") for l in L}
    at = {l["name"]: [round(l["pos"][0] * k), round(l["pos"][1] * k)] for l in L}
    ox, oy = 12 - min(p[0] for p in at.values()), 12 - min(p[1] for p in at.values())
    W = max(at[n][0] + ims[n].width for n in at) + ox + 12
    H = max(at[n][1] + ims[n].height for n in at) + oy + 12
    r = max(1.4, width * dens)
    q = int(np.ceil(r))
    st = np.hypot(*np.mgrid[-q:q + 1, -q:q + 1]) <= r + 0.2
    done = 0
    for f_ in os.listdir(d):
        if f_.endswith(".webp") and is_rim(f_):
            os.remove(os.path.join(d, f_))

    def full(n):
        a = np.zeros((H, W), np.uint8)
        x, y = at[n][0] + ox, at[n][1] + oy
        a[y:y + ims[n].height, x:x + ims[n].width] = np.asarray(ims[n].getchannel("A"))
        return a
    gy, gx = np.ogrid[0:H, 0:W]
    for par, ch in pairs:
        A, B = [l for l in L if l["bone"] == par], [l for l in L if l["bone"] == ch]
        if not A or not B:
            continue
        P = {b: np.max([full(l["name"]) for l in ls], 0) for b, ls in ((par, A), (ch, B))}
        z = min(l["z"] for l in A + B) - (0.4 if A[0]["z"] < B[0]["z"] else 0.3)
        J = [rig["bones"][ch]["pivot"][0] * k + ox, rig["bones"][ch]["pivot"][1] * k + oy]
        for b, o in ((par, ch), (ch, par)):
            own = P[b] > 110
            if own.sum() < 60 or not (P[o] > 235).any():
                continue
            R = 0.75 * np.sqrt(own.sum()) + 14 * dens   # the joint's surroundings, not the limb's far end
            big = ndi.binary_opening(own, iterations=2)   # not round every hair and tatter
            hid = ndi.binary_erosion(np.maximum(P[o], P[b]) > 235, iterations=2)
            rim = ndi.binary_dilation(big, structure=st) & ~big & (P[o] > 235) & hid & (np.hypot(gx - J[0], gy - J[1]) < R)
            lab, n = ndi.label(rim, structure=np.ones((3, 3)))
            if not n:
                continue
            idx = np.arange(1, n + 1)
            size = ndi.sum(np.ones_like(lab), lab, index=idx)
            rim = np.isin(lab, idx[size > 14 * dens * r])
            if not rim.any():
                continue
            # run in under the limb's own edge a little, so no light shows between
            soft = np.clip(ndi.gaussian_filter((rim | (big & ndi.binary_dilation(rim, iterations=2))).astype(np.float32), 0.6) * 1.2, 0, 1) * hid
            ys, xs = np.nonzero(soft > 0.02)
            x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
            a = np.zeros((y1 - y0, x1 - x0, 4), np.uint8)
            a[..., :3] = INK
            a[..., 3] = (soft[y0:y1, x0:x1] * 255).astype(np.uint8)
            name = f"{b}_rim"
            name = name if not os.path.exists(f(name)) else f"{b}_rim2"
            Image.fromarray(a, "RGBA").save(f(name), quality=90, method=6, exact=True)
            rig["layers"].append({"name": name, "bone": b, "z": round(z, 2), "pos": [round((x0 - ox) / k, 2), round((y0 - oy) / k, 2)],
                                  "size": [round((x1 - x0) / k, 2), round((y1 - y0) / k, 2)]})
            done += 1
    json.dump(rig, open(jp, "w"), indent=0)
    return done


if __name__ == "__main__":
    import limb_dedupe as D
    for key in sys.argv[1:]:
        b = json.load(open(os.path.join(D.ROOT, "data", "rigs_li", key + ".json")))["bones"]
        print(key, rims(D.ROOT, key, [(p, c) for p, c, _ in D.pairs_of(b)]), "joints inked", flush=True)
