#!/usr/bin/env python3
"""depth.py <key> : heights and surface directions for every layer of a rig, out of its drawing script's own forms (hook.js passes).
Runs by itself; hands_<key>.json may hold {"z": {bone: depth}} where the guess of the skeleton's depth is wrong."""
import json, re, sys, os, glob, time
import numpy as np, cv2, numba as nb
from PIL import Image
T0 = time.time(); key = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)) + "/"; W_ = HERE + f"work/{key}/"; R = "/home/claude/ostium/"
rig = json.load(open(R + f"data/rigs_li/{key}.json")); A = R + f"assets/art/rigs_li/{key}/"
P = {m: glob.glob(W_ + f"{m}/out/rig/*/*{key}/")[0] if glob.glob(W_ + f"{m}/out/rig/*/*{key}/") else glob.glob(W_ + f"{m}/out/rig/*{key}/")[0] for m in ("ids", "alb", "hatch")}
rj = json.load(open(P["ids"] + "rig.json")); items = json.load(open(W_ + "ids/items.json"))["items"]; G = np.fromfile(W_ + "ids/grids.bin", np.float32)
PD = {m: json.load(open(P[m] + "rig.json"))["pad"] for m in P}; CW, CH = rj["canvas"]; pl, pt, pr, pb = [max(PD[m][i] for m in P) for i in range(4)]; FW, FH = CW + pl + pr, CH + pt + pb; flip = rj["flip"]; S = rig["scale"]
X = (lambda x: pl + CW - x) if flip else (lambda x: pl + x)

def ld(m, n):   # one layer of one pass, in the frame all passes share (each measured its own margins)
    q = PD[m]; im = Image.open(P[m] + n + ".png").convert("RGBA"); o = Image.new("RGBA", (FW, FH)); o.paste(im, (pl - q[0], pt - q[1])); return o

@nb.njit(cache=True)
def poisson(m, it):
    h, w = m.shape; u = np.zeros((h, w), np.float32)
    for _ in range(it):
        for c in (0, 1):
            for y in range(1, h - 1):
                for x in range(1 + (y + c) % 2, w - 1, 2):
                    if m[y, x]: u[y, x] += 1.9 * (0.25 * (u[y - 1, x] + u[y + 1, x] + u[y, x - 1] + u[y, x + 1]) + 0.7 - u[y, x])
    return u

def inflate(m):   # a shape blown up: a strip becomes a half round tube, a disc a dome
    h, w = m.shape; k = max(1., max(h, w) / 110); q = cv2.resize(m.astype(np.uint8), (max(4, int(w / k)), max(4, int(h / k))), interpolation=cv2.INTER_AREA); q = np.pad(q, 1)
    u = poisson(q, 130)[1:-1, 1:-1]; u = np.sqrt(np.clip(cv2.resize(u, (w, h), interpolation=cv2.INTER_CUBIC), 0, None)) * k
    if k > 1.2: u = cv2.GaussianBlur(u, (0, 0), .9 * k)
    return u * m

def flat(d):   # path -> polygons
    out, cur = [], []; tok = re.findall(r"([MLCQZz])([^MLCQZz]*)", d)
    for c, a in tok:
        v = [float(t) for t in re.findall(r"-?\d+(?:\.\d+)?", a)]
        if c == "M": cur = [v[:2]]; out.append(cur); v = v[2:]; c = "L"
        if c == "L": cur += [v[i:i + 2] for i in range(0, len(v) - 1, 2)]
        if c == "C":
            for i in range(0, len(v) - 5, 6):
                p0 = cur[-1]; q = v[i:i + 6]
                for t in (.25, .5, .75, 1): s = 1 - t; cur.append([s**3 * p0[j] + 3 * s * s * t * q[j] + 3 * s * t * t * q[2 + j] + t**3 * q[4 + j] for j in (0, 1)])
    return [np.array([[X(p[0]), p[1] + pt] for p in o]) for o in out if len(o) > 1]

def ids_of(n):
    a = np.asarray(ld("ids", n)).astype(np.int32); c = a[..., :3]; ok = (a[..., 3] == 255) & ((c % 8 == 4).all(-1)); n = (c[..., 0] >> 3) << 10 | (c[..., 1] >> 3) << 5 | c[..., 2] >> 3; return np.where(ok & (n <= len(items)), n, 0)

polys = {}
def layer(k):   # height (canvas px) and slopes of one layer of the drawing, before it is set at its depth
    nm = rj["layers"][k]["name"]; M = ids_of(nm); al = np.asarray(ld("alb", alname[k])); lum = al[..., :3].astype(np.float32).mean(-1) / 255; cov = al[..., 3] > 8
    Z = np.full((FH, FW), np.nan, np.float32); gx = np.zeros((FH, FW), np.float32); gy = gx.copy(); done = np.zeros((FH, FW), bool)
    present = np.bincount(M.ravel(), minlength=len(items) + 1); hp = cv2.GaussianBlur(lum, (0, 0), 1.6) - cv2.GaussianBlur(lum, (0, 0), 9)
    for i in np.nonzero(present[1:] > 3)[0] + 1:
        it = items[i - 1]
        if it["kind"] == "mass" and not it["d"]: ps = [np.array([[X(p[0]), p[1] + pt] for p in it["pts"]])]
        else: ps = flat(it["d"])
        r = it.get("w", 0) if it["kind"] == "tube" else 0; q = np.concatenate(ps); x0, y0 = np.floor(q.min(0) - r / 2 - 4).astype(int); x1, y1 = np.ceil(q.max(0) + r / 2 + 5).astype(int); x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, FW), min(y1, FH)
        if x1 - x0 < 3 or y1 - y0 < 3: continue
        m = np.zeros((y1 - y0, x1 - x0), np.uint8); o = [np.round((p - [x0, y0]) * 16).astype(np.int32) for p in ps]
        if r: cv2.polylines(m, o, False, 1, max(1, int(round(r))), cv2.LINE_8, 4)
        else: cv2.fillPoly(m, o, 1, cv2.LINE_8, 4)
        sl = np.s_[y0:y1, x0:x1]; vis = M[sl] == i; m = (m > 0) | vis; own = M[sl] >= i; area = m.sum()
        if it["kind"] == "mass":
            s0, nx, ny, a0, b0, st = it["g"]; g = G[s0:s0 + nx * ny].reshape(ny, nx); xs = np.arange(x0, x1) + .5; xs = (pl + CW - xs) if flip else xs - pl; ys = np.arange(y0, y1) + .5 - pt
            mx, my = np.meshgrid(((xs - a0) / st).astype(np.float32), ((ys - b0) / st).astype(np.float32)); h = cv2.remap(np.maximum(g, -4), mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
            h = cv2.GaussianBlur(h, (0, 0), max(1.2, .95 * st))
            if area > .3 * cov.sum() and area > 9000:   # the one great body of a layer: an egg drawn for its shading ends at nothing above and below; a trunk goes on
                t = .62 * inflate(m); d_ = h - t; h = np.where(d_ > 0, h, t) + np.maximum(14 - np.abs(d_), 0) ** 2 / 56
        else:
            h = inflate(m)
            if it["kind"] == "part" and area > 900: h = .8 * cv2.GaussianBlur(np.pad(h, 12, mode='edge'), (0, 0), 7)[12:-12, 12:-12] + 15 * hp[sl] * m          # its locks and folds, from the dark lines drawn on it
            elif it["kind"] == "plate": h = np.minimum(.55 * h, 5) + 3 * (np.arange(y1 - y0)[:, None] / (y1 - y0))   # a plate stands off at its foot
            else: h = .9 * h
        u = Z[sl]; has = np.isfinite(u) & m; ov = has.sum() / max(area, 1); top = float(np.percentile(h[m], 96)); base = 0.
        if ov > .55 and (it["kind"] != "mass" or area < .55 * np.isfinite(Z).sum()):
            yy, xx = np.nonzero(has); q = slice(None, None, max(1, len(xx) // 1500)); yy, xx = yy[q], xx[q]; n = lambda x, y: np.stack([np.ones_like(x), x, y, x * x, x * y, y * y][:6 if len(xx) > 60 else 3], -1).astype(np.float64); c = np.array([(x1 - x0) / 2, (y1 - y0) / 2]); sc = max(x1 - x0, y1 - y0)
            co = np.linalg.lstsq(n((xx - c[0]) / sc, (yy - c[1]) / sc), u[yy, xx], rcond=None)[0]; Y_, X_ = np.mgrid[0:y1 - y0, 0:x1 - x0]; f = n((X_ - c[0]) / sc, (Y_ - c[1]) / sc) @ co; lo, hi = np.nanpercentile(u[has], [1, 99]); h = np.clip(f, lo - 6, hi + 6) + h * (.75 if it["kind"] == "mass" else 1) + 1.
        elif ov > .02: base = max(0., float(np.percentile((u - h)[has], 60)) + 2)
        h = (h + base).astype(np.float32); dx = cv2.Sobel(h, cv2.CV_32F, 1, 0, ksize=3) / 8; dy = cv2.Sobel(h, cv2.CV_32F, 0, 1, ksize=3) / 8
        if it["kind"] == "part" and area > 900: q_ = 1 + .9 * np.hypot(dx, dy); dx, dy = dx / q_, dy / q_   # fur and hair stand up along their edge: it never turns quite away
        w = m & own; Z[sl] = np.where(w, h, Z[sl]); gx[sl] = np.where(vis, dx, gx[sl]); gy[sl] = np.where(vis, dy, gy[sl]); done[sl] |= vis
    # ink and paint past the bodies' edges take the nearest body's surface
    if done.any():
        lab = cv2.distanceTransformWithLabels((~done).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)[1]; lut = np.zeros(lab.max() + 1, np.int64); fl = np.arange(FH * FW).reshape(FH, FW); lut[lab[done]] = fl[done]; src = lut[lab]; Z, gx, gy = [v.ravel()[src] for v in (Z, gx, gy)]
    else: Z = np.zeros((FH, FW), np.float32)
    k_ = cov & ~done; gx[k_] *= .5; gy[k_] *= .5
    # small grain of the drawing itself (mail, hair, bark): dark lines lie in
    d = cv2.GaussianBlur(lum, (0, 0), .9); gx += np.clip(cv2.Sobel(d, cv2.CV_32F, 1, 0) / 8 * 1.6, -.25, .25); gy += np.clip(cv2.Sobel(d, cv2.CV_32F, 0, 1) / 8 * 1.6, -.25, .25)
    return Z, gx, gy, cov, al

alr = json.load(open(P["alb"] + "rig.json"))["layers"]; names = [l for l in alr if l["bone"] != "root"]; assert [l["bone"] for l in names] == [l["bone"] for l in rj["layers"]]
alname = [l["name"] for l in names]; hname = [l["name"] for l in rj["layers"]]; N = len(names); B = rj["bones"]
L = [layer(k) for k in range(N)]; print("forms", round(time.time() - T0, 1), "s")

# ---- the layers at their depth. The skeleton's: near limbs toward us, far ones away, by how broad the trunk is; then whatever is drawn over
# something else is pushed out until it lies on it, and what hangs between two joints runs from the one's depth to the other's
hands = json.load(open(HERE + f"hands_{key}.json")) if os.path.exists(HERE + f"hands_{key}.json") else {}
piv = lambda b: np.array([pl + B[b]["pivot"][0], pt + B[b]["pivot"][1]]); tr = [k for k in range(N) if names[k]["bone"] == "torso"]; wd = 1.
if tr: c = L[tr[0]][3]; wd = np.median(c.sum(1)[c.any(1)])
else: wd = .25 * FW
chain = lambda b: [b] + (chain(B[b]["parent"]) if B.get(b) and B[b]["parent"] else [])
def nominal(b):
    for q in chain(b):
        if q in hands.get("z", {}): return hands["z"][q]
        leg = q.split("_")[0] in ("thigh", "shin", "foot", "leg")
        if q.endswith("_n") or "_n_" in q: return wd * (.12 if leg else .2)
        if q.endswith("_f") or "_f_" in q: return -wd * (.12 if leg else .26)
    return 0.
zb = {b: nominal(b) for b in B}; kids = {}
for b in B: kids.setdefault(B[b]["parent"], []).append(b)
first = {}   # a second layer of one bone (cape behind, mantle before) stands for itself
push = np.zeros(N); comp = np.full((FH, FW), -1e4, np.float32); YY, XX = np.mgrid[0:FH, 0:FW].astype(np.float32)
def zfield(k):
    b = names[k]["bone"]; z = zb[b]; c = [q for q in kids.get(b, []) if any(n["bone"] == q for n in names) and q.split("_")[0] in ("forearm", "hand", "shin", "foot")]
    if c: p, q = piv(b), piv(c[0]); d = q - p; t = np.clip(((XX - p[0]) * d[0] + (YY - p[1]) * d[1]) / max(d @ d, 1), 0, 1.15); return z + (zb[c[0]] - z) * t
    return np.full((FH, FW), z, np.float32)
behind = [k for k in range(N) if k < N * .35 and names[k]["bone"] in ("cape", "cloak", "tail", "train", "wings", "back")]
def place(final=False):
    comp = np.full((FH, FW), -1e4, np.float32); out = []
    for k in range(N):
        Z, _, _, cov, _ = L[k]; f = zfield(k) + push[k]
        if k in behind: f = f - wd * .28 - float(np.percentile(Z[cov], 90))
        z = Z + f; ov = cov & (comp > -9e3)
        if ov.sum() > 60 and not final:
            # how far it must come out to lie on what is under it: mostly over it, not at every point
            need = float(np.percentile((comp - z)[ov], 72)) + 2
            if need > 0:
                b = names[k]["bone"]
                if b.split("_")[0] in ("hand", "foot", "forearm", "shin") and b not in hands.get("z", {}): zb[b] += need
                else: push[k] += need
                z = z + need
        if final:   # what is drawn over a thing lies on it at every point, tips and hems too
            u = np.where(comp > -9e3, comp, z); u = cv2.GaussianBlur(u.astype(np.float32), (0, 0), 1.5); z = np.where(ov, np.maximum(z, np.minimum(u + 2, z + 60)), z).astype(np.float32)
        comp = np.where(cov, np.maximum(z, comp) if not final else z, comp); out.append(z)
    return out, comp
for _ in range(4): place()
for b in B:   # what hangs from a held thing hangs at that thing's depth
    p = B[b]["parent"]; ks = [k for k in range(N) if names[k]["bone"] == b]; kp = [k for k in range(N) if names[k]["bone"] == p]
    if p and ks and kp and chain(p)[0].split("_")[0] not in ("torso", "pelvis", "root", "head", "upperarm", "forearm", "hand", "thigh", "shin", "foot", "cape", "skirt"):
        c = piv(b).astype(int); q = kp[-1]; w = np.s_[max(c[1] - 14, 0):c[1] + 15, max(c[0] - 14, 0):c[0] + 15]; m = L[q][3][w]
        if m.any():
            for k in ks: push[k] = float(np.median((L[q][0] + zfield(q) + push[q])[w][m])) - zb[b] - 6
Zs, comp = place(True); print({b: round(v) for b, v in zb.items()}); print({names[k]["name"]: round(p) for k, p in enumerate(push) if p}); print("depth", comp[comp > -9e3].min(), comp.max())

# ---- into the game's own layers: <layer>_d.png: slopes, height over the mesh, hatching; <layer>_a.png colour without the painted light; mesh
O = HERE + f"out/{key}/"; os.makedirs(O, exist_ok=True); meta = {}; dens = rig.get("px", 1)
seq = [l for l in rig["layers"] if l["name"][:2].isdigit() and l["bone"] != "root"]; assert [l["bone"] for l in seq] == [n["bone"] for n in names], "layers differ"
full = np.zeros((FH, FW, 3), np.float32)
CELL = 6.  # grid units
def save(l, k, rim=False):
    im = np.asarray(Image.open(A + l["name"] + ".webp").convert("RGBA")); h, w = im.shape[:2]; mx = (l["pos"][0] + (np.arange(w) + .5) / w * l["size"][0]) / S + pl - .5; my = (l["pos"][1] + (np.arange(h) + .5) / h * l["size"][1]) / S + pt - .5; mx, my = np.meshgrid(mx.astype(np.float32), my.astype(np.float32)); rm = lambda a, i=cv2.INTER_LINEAR: cv2.remap(a, mx, my, i, borderMode=cv2.BORDER_REPLICATE)
    Z, gx, gy, cov, al = L[k]; z = rm(Zs[k]) * S; nx, ny = -rm(gx), -rm(gy); n = np.sqrt(nx * nx + ny * ny + 1); nx, ny = nx / n, ny / n
    hz = rm(cv2.GaussianBlur(np.asarray(ld("hatch", hname[k]).convert("RGB"))[..., 0], (0, 0), .55))
    a = im[..., 3] > 20
    # the mesh: a square net with the smooth depth at its corners; the picture carries what is left over
    gw, gh = max(1, int(np.ceil(l["size"][0] / CELL))), max(1, int(np.ceil(l["size"][1] / CELL))); aw = a.astype(np.float32); sg = CELL * dens * .7
    zz = cv2.GaussianBlur(z * aw, (0, 0), sg) / np.maximum(cv2.GaussianBlur(aw, (0, 0), sg), 1e-3); far = cv2.GaussianBlur(aw, (0, 0), sg) < 1e-3
    if far.any() and a.any(): zz[far] = np.median(z[a])
    vx = np.linspace(0, w - 1, gw + 1).astype(np.float32); vy = np.linspace(0, h - 1, gh + 1).astype(np.float32); V = cv2.remap(zz, *np.meshgrid(vx, vy), cv2.INTER_LINEAR); keep = cv2.dilate(a.astype(np.uint8), np.ones((5, 5)))
    # the net's own surface, read back at each point of the picture
    back = cv2.remap(V, *np.meshgrid((np.arange(w) / max(w - 1, 1) * gw).astype(np.float32), (np.arange(h) / max(h - 1, 1) * gh).astype(np.float32)), cv2.INTER_LINEAR); res = np.clip((z - back) / 64 + .5, 0, 1)
    cells = [[i, j] for j in range(gh) for i in range(gw) if keep[int(vy[j]):int(vy[j + 1]) + 1, int(vx[i]):int(vx[i + 1]) + 1].any()]
    Image.fromarray((np.stack([nx * .5 + .5, ny * .5 + .5, res, hz / 255.], -1) * 255 + .5).astype(np.uint8), "RGBA").save(O + l["name"] + "_d.png")
    if not rim:
        c = al.astype(np.float32); ca = c[..., 3:] / 255; c = np.concatenate([c[..., :3] * ca, ca], -1); c = cv2.resize(c, None, fx=1, fy=1); c = rm(cv2.GaussianBlur(c, (0, 0), .35), cv2.INTER_CUBIC); ca = np.clip(c[..., 3:], 1e-3, 1); q = np.clip(c[..., :3] / ca, 0, 255); thin = c[..., 3] < .15; q[thin] = im[..., :3][thin]
        Image.fromarray(np.dstack([q, im[..., 3]]).round().astype(np.uint8), "RGBA").save(O + l["name"] + "_a.png")
    meta[l["name"]] = {"gw": gw, "gh": gh, "v": [round(float(t), 2) for t in V.ravel()], "cells": [c[1] * gw + c[0] for c in cells]}
for k, l in enumerate(seq): save(l, k)
for l in rig["layers"]:
    if l not in seq and l["bone"] != "root": save(l, next(k for k in reversed(range(N)) if names[k]["bone"] == l["bone"]), True)
cx = float(np.mean([piv(b)[0] for b in ("pelvis", "torso") if b in B]) - pl) * S if "pelvis" in B else rig["canvas"][0] / 2
json.dump({"layers": meta, "cx": round(cx, 1), "range": [float(comp[comp > -9e3].min() * S), float(comp.max() * S)]}, open(O + "depth.json", "w"), separators=(",", ":"))
np.savez_compressed(W_ + "comp.npz", comp=comp)
# a look: depth, and the surface under a side light
gxx = np.zeros((FH, FW), np.float32); gyy = gxx.copy(); alb = np.zeros((FH, FW, 3), np.float32) + 90
for k in range(N): c = L[k][3]; gxx[c] = L[k][1][c]; gyy[c] = L[k][2][c]; aa = L[k][4][..., 3:] / 255.; alb = alb * (1 - aa) + L[k][4][..., :3] * aa
v = comp > -9e3; d = np.where(v, (comp - comp[v].min()) / np.ptp(comp[v]), 0); n = np.sqrt(gxx**2 + gyy**2 + 1); lam = (-gxx * -.62 - gyy * -.48 + .62) / n; lam = np.where(v, np.clip(lam, 0, 1), .35)
sh = np.concatenate([np.dstack([d * 255] * 3), np.dstack([lam * 255] * 3), alb * np.clip(lam * 1.5, .15, 1.5)[..., None]], 1); Image.fromarray(np.clip(sh, 0, 255).astype(np.uint8)).save(W_ + "look.jpg", quality=92)
print("all", round(time.time() - T0, 1), "s")
