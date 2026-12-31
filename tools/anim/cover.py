#!/usr/bin/env python3
"""Three faults an outside grader found in the rulers' blows (2026-12-31), looked for on every figure before anybody films it:
  FACE   a hand, an arm or what it holds lies over its own face for longer than it should (a clip can say "covers": true: eating, lips, a visor)
  GAP    the backdrop shows at a joint where the figure was whole
  AIR    one that stays where it is strikes, and nothing goes over to whoever it strikes (no "send", no "carry")
  python3 tools/anim/cover.py [foe ...]      (all that revamp_rulers.py and revamp_common.py write, if none is named)"""
import json, math, os, sys
import cv2
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pose

SC, N = 0.25, 24
ROOT = pose.ROOT
CH = json.load(open(os.path.join(ROOT, "data/motions/character.json")))["rigs"]
ARMISH = ("upperarm", "forearm", "hand")


def masks(f, P, z={}):
    """Each layer's own shape in this pose, back to front: [(z, bone, mask)]."""
    W, H = (int(v * f.sc) + 160 for v in f.j["canvas"])
    c, out = {}, []
    foot = np.array([f.j["canvas"][0] / 2, f.j["ground"]])
    L = pose.R(math.radians(P["lean"]))
    for l in sorted(f.j["layers"], key=lambda l: z.get(l["name"], z.get("@" + l["bone"], l["z"]))):
        if l["name"] not in f.pic: continue
        a, t = f.xf(l["bone"], P, c) if l["bone"] in f.B else (0.0, np.zeros(2))
        M = L @ pose.R(a); T = L @ (t - foot) + foot + P["off"]
        T = (M @ np.array(l["pos"], float) + T) * f.sc + 80
        out.append((l["bone"], l["name"], cv2.warpAffine(f.pic[l["name"]][..., 3], np.column_stack([M, T]), (W, H)) > 0.5))
    return out


def under(B, b, top):
    while b is not None:
        if b == top: return True
        b = B[b]["parent"] if b in B else None
    return False


def check(key):
    f = pose.Fig(key, SC); st = pose.load_set("foe_" + key); B = f.B; face = pose.faces(key)
    head = "head" if "head" in B else None
    said = []
    rest = f.pose(st, [], face)
    M0 = masks(f, rest)
    whole0 = np.logical_or.reduce([m for _, _, m in M0])
    foot = np.array([f.j["canvas"][0] / 2, f.j["ground"]])
    armish = {b for b in B if b.split("_")[0] in ARMISH} | {b for b in B if any(under(B, B[b]["parent"], h) for h in B if h.startswith("hand"))}
    def where(b, P):
        L = pose.R(math.radians(P["lean"]))
        q = f.at(b, np.array(B[b]["pivot"], float), P)
        return (L @ (q - foot) + foot + P["off"]) * SC + 80
    def solid(m, p, r):
        y0, y1, x0, x1 = int(p[1] - r), int(p[1] + r + 1), int(p[0] - r), int(p[0] + r + 1)
        if y0 < 0 or x0 < 0 or y1 >= m.shape[0] or x1 >= m.shape[1]: return 1.0
        return float(m[y0:y1, x0:x1].mean())
    R0 = max(3, int(0.022 * f.j["ground"] * SC))
    joints = [b for b in B if B[b]["parent"] and B[B[b]["parent"]]["parent"] is not None or b.startswith(("head", "neck", "upperarm", "jaw"))]
    whole_at = {b: solid(whole0, np.array(B[b]["pivot"]) * SC + 80, R0) for b in joints}
    def faced(M, P=None):
        """How much of the front half of its head can be seen."""
        hm = [(i, m) for i, (b, n, m) in enumerate(M) if b == head and "rim" not in n]
        if not hm: return None
        full = np.logical_or.reduce([m for _, m in hm])
        if P is not None:      # its face, not its antlers: what is near the neck
            q = where(head, P); r = 0.17 * f.j["ground"] * SC; yy, xx = np.ogrid[:full.shape[0], :full.shape[1]]
            near = full & ((xx - q[0]) ** 2 + (yy - q[1]) ** 2 < r * r)
            if near.sum() > 20: full = near
        ys, xs = np.nonzero(full)
        if len(xs) < 20: return None
        cut = np.quantile(xs, 0.55); full = full & ((np.arange(full.shape[1]) < cut) if face < 0 else (np.arange(full.shape[1]) > cut))[None, :]
        over = np.zeros_like(full)
        for i, (b, n, m) in enumerate(M):
            if i > hm[0][0] and b in armish: over |= m
        return float((full & over).sum()) / max(1, full.sum())
    f0 = faced(M0, rest) if head else None
    # where its head and trunk are joined to what they stand on: the line the two pictures share, which must not open
    seams = {}
    k3 = np.ones((3, 3), np.uint8)
    for b in B:
        if B[b]["parent"] and b.split("_")[0] in ("head", "neck", "torso", "spine"):
            kid = np.logical_or.reduce([m for q, _, m in M0 if q == b] or [whole0 & False]); par = np.logical_or.reduce([m for q, _, m in M0 if q == B[b]["parent"]] or [whole0 & False])
            line = cv2.dilate(kid.astype(np.uint8), k3) & cv2.dilate(par.astype(np.uint8), k3) & cv2.erode(whole0.astype(np.uint8), k3)
            ys, xs = np.nonzero(line)
            if len(xs) > 12: seams[b] = np.column_stack([xs, ys]).astype(float)[:: max(1, len(xs) // 160)]
    def opened(b, P, w):
        a, t = f.xf(B[b]["parent"], P, {}); L = pose.R(math.radians(P["lean"]))
        q = (seams[b] - 80) / SC
        q = ((L @ (pose.R(a) @ q.T + t[:, None] - foot[:, None])).T + foot + P["off"]) * SC + 80
        x, y = q[:, 0].round().astype(int), q[:, 1].round().astype(int)
        ok = (x >= 0) & (y >= 0) & (x < w.shape[1]) & (y < w.shape[0])
        return float((~w[y[ok], x[ok]]).mean()) if ok.any() else 0.0
    for nm in dict.fromkeys(st.get("intents", {}).values()):
        c = st[nm]; cov, gap = [], {}
        for i in range(N):
            u = (i + 0.5) / N
            P = f.pose(st, [(c, u, 1.0)], face)
            z = next((q[2] for q in c.get("z", []) if q[0] <= u <= q[1]), {})
            M = masks(f, P, z)
            if f0 is not None: cov.append((u, faced(M, P) or 0.0))
            w = np.logical_or.reduce([m for _, _, m in M])
            for b in joints:
                if whole_at[b] > 0.95:
                    s = solid(w, where(b, P), R0)
                    if s < 0.8 and s < gap.get(b, (1, 0))[0]: gap[b] = (round(s, 2), round(u, 2))
            for b in seams:
                o = opened(b, P, w)
                if o > 0.14 and o > 1 - gap.get(b + " (its edge)", (1, 0))[0]: gap[b + " (its edge)"] = (round(1 - o, 2), round(u, 2))
        bad = [u for u, v in cov if v > max(0.30, (f0 or 0) + 0.25)]
        secs = len(bad) / N * float(c["dur"])
        if secs >= 0.16 and not c.get("covers"): said.append(("FACE", nm, f"{max(v for _, v in cov):.0%} covered for {secs:.1f}s, from {bad[0]:.2f}"))
        for b, (s, u) in gap.items(): said.append(("GAP", nm, f"{b}: {1 - s:.0%} open at {u}"))
        if CH.get(key, {}).get("temper") == "rooted" and c.get("fx") in ("melee", "crush", "pierce", "bolt") and not any(q["do"] in ("send", "carry") for q in c.get("cues", [])): said.append(("AIR", nm, "nothing goes over to them"))
    return said


if __name__ == "__main__":
    keys = sys.argv[1:]
    if not keys:
        import revamp_common, revamp_rulers
        keys = list(revamp_rulers.SETS) + list(revamp_common.SETS)
    n = {}
    for k in keys:
        try: got = check(k)
        except Exception as e: print(k, "could not be looked at:", repr(e)); continue
        for w, c, t in got: print(f"{k:24s} {w:5s} {c}: {t}"); n[w] = n.get(w, 0) + 1
    print(len(keys), "figures:", n or "clean")
