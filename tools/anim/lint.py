#!/usr/bin/env python3
"""Fast logic lint of the hero motion sets, before anything is rendered (the in-engine audit is tests/motion_audit.gd).

Samples every clip at 30 fps exactly as scripts/motion.gd does (per-channel tracks, rest at the ends, the same eases),
adds the idle, and checks with forward kinematics:
  fold   an elbow or knee bent the wrong way or folded through itself
  skull  a held prop's tip (or the hand holding it) inside the head
  floor  a prop's tip below the floor
  aim    a melee clip whose weapon tip is not well in front of the torso at impact
python3 lint.py [hero ...]
"""
import json, math, os, sys
import numpy as np
from PIL import Image
from fk import Rig, ROOT

EASE = {
    "lin": lambda x: x,
    "in": lambda x: x ** 3,
    "out": lambda x: 1 - (1 - x) ** 3,
    "snap": lambda x: 1 - (1 - x) ** 4,
    "back": lambda x: 1 + 2.9 * (x - 1) ** 3 + 1.9 * (x - 1) ** 2,
    "hold": lambda x: 0.0 if x < 1 else 1.0,
    "io": lambda x: x * x * (3 - 2 * x),
}


def tracks(c):
    tr = {}
    for k in c["keys"]:
        for b, v in k.get("b", {}).items():
            tr.setdefault(b, []).append((k["t"], v, k.get("e", "io")))
    for b in tr:
        tr[b].sort()
        if not c.get("loop"):
            if tr[b][0][0] > 0:
                tr[b].insert(0, (0.0, 0.0, "io"))
            if tr[b][-1][0] < 1:
                tr[b].append((1.0, 0.0, "io"))
    return tr


def at(tr, u, loop=False):
    if len(tr) == 1:
        return tr[0][1]
    if loop:
        u %= 1.0
        if u < tr[0][0] or u >= tr[-1][0]:
            t0, t1 = tr[-1][0], tr[0][0] + 1
            uu = u if u >= tr[-1][0] else u + 1
            x = (uu - t0) / max(1e-4, t1 - t0)
            return tr[-1][1] + (tr[0][1] - tr[-1][1]) * EASE.get(tr[0][2], EASE["io"])(min(1, max(0, x)))
    u = min(1, max(0, u))
    for i in range(1, len(tr)):
        if u <= tr[i][0]:
            a, b = tr[i - 1], tr[i]
            x = (u - a[0]) / max(1e-4, b[0] - a[0])
            return a[1] + (b[1] - a[1]) * EASE.get(b[2], EASE["io"])(min(1, max(0, x)))
    return tr[-1][1]


def layer_box(key, j, bone):
    lo, hi = [1e9, 1e9], [-1e9, -1e9]
    for l in j["layers"]:
        if l["bone"] != bone:
            continue
        a = np.array(Image.open(os.path.join(ROOT, "assets/art/rigs_li", key, l["name"] + ".webp")).convert("RGBA"))[:, :, 3]
        ys, xs = np.nonzero(a > 128)
        ys, xs = ys / j.get("px", 1.0), xs / j.get("px", 1.0)   # pictures may be denser than the rig's grid (tools/art/figures_dense.py)
        if len(xs):
            lo = [min(lo[0], xs.min() + l["pos"][0]), min(lo[1], ys.min() + l["pos"][1])]
            hi = [max(hi[0], xs.max() + l["pos"][0]), max(hi[1], ys.max() + l["pos"][1])]
    return lo, hi


def far_tip(key, j, bone):
    piv = j["bones"][bone]["pivot"]
    best, bd = tuple(piv), -1
    for l in j["layers"]:
        if l["bone"] != bone:
            continue
        a = np.array(Image.open(os.path.join(ROOT, "assets/art/rigs_li", key, l["name"] + ".webp")).convert("RGBA"))[:, :, 3]
        ys, xs = np.nonzero(a > 128)
        ys, xs = ys / j.get("px", 1.0), xs / j.get("px", 1.0)   # pictures may be denser than the rig's grid (tools/art/figures_dense.py)
        if not len(xs):
            continue
        X, Y = xs + l["pos"][0], ys + l["pos"][1]
        d = (X - piv[0]) ** 2 + (Y - piv[1]) ** 2
        i = d.argmax()
        if d[i] > bd:
            bd, best = d[i], (float(X[i]), float(Y[i]))
    return best


def lint(hero):
    d = json.load(open(os.path.join(ROOT, "data/motions", f"hero_{hero}.json")))
    r = Rig(hero)
    j, B = r.j, r.B
    rest = r.pose({})
    chains = [(u + s, f + s, h + s) for s in "nf" for (u, f, h) in (("upperarm_", "forearm_", "hand_"), ("thigh_", "shin_", "foot_"))
              if all(x + s in B for x in (u[:-1] if False else u, f, h))]
    chains = [c for c in chains if all(x in B for x in c)]
    rest_bend = {c[1]: Rig.bend(rest, *c) for c in chains}
    props = [b for b in B if B[b]["parent"] and B[b]["parent"].startswith("hand") and b not in ("hand_n", "hand_f")]
    tips = {b: far_tip(hero, j, b) for b in props}
    hlo, hhi = layer_box(hero, j, "head")
    shrink = (hhi[0] - hlo[0]) * 0.15
    hbox = (hlo[0] + shrink, hlo[1] + shrink, hhi[0] - shrink, hhi[1] - shrink)
    hpiv = B["head"]["pivot"]
    rest_in = set()
    for b in props:
        t = tips[b]
        if hbox[0] <= t[0] <= hbox[2] and hbox[1] <= t[1] <= hbox[3]:
            rest_in.add(b)
    idle = d.get("idle")
    itr = tracks(idle) if idle else {}
    out = []
    for cn, c in d.items():
        if not isinstance(c, dict) or "keys" not in c or cn.startswith("idle") or cn == "step":
            continue
        tr = tracks(c)
        n = int(math.ceil(c["dur"] * 30))
        imp = int(round(c.get("impact", -1) * c["dur"] * 30))
        worst = {}
        for i in range(n + 1):
            u = i / (c["dur"] * 30)
            if cn == "death" and u > 0.4:
                break
            ang = {b: at(t, u) for b, t in tr.items()}
            for b, t in itr.items():
                ang[b] = ang.get(b, 0) + at(t, i / 30 / idle["dur"], True) * (1 - c.get("still", 0.6) * math.sin(math.pi * min(1, u)))
            p = r.pose(ang)
            # head transform: map a point into the head's rest frame
            hr, ht = r.xform("head", ang, {})
            def to_head(pt):
                x, y = pt[0] - ht[0], pt[1] - ht[1]
                cs, sn = math.cos(-hr), math.sin(-hr)
                return (x * cs - y * sn, x * sn + y * cs)
            for ch in chains:
                if ch[0].startswith("thigh"):
                    continue   # legs are planted by IK in the engine
                b = Rig.bend(p, *ch)
                r0 = rest_bend[ch[1]]
                bad = (abs(r0) > 4 and math.copysign(1, b) != math.copysign(1, r0) and abs(b) > 8) or abs(b) > 172
                if bad:
                    worst.setdefault("fold", (i, ch[1], round(b)))
            for b in props:
                t = r.apply(b, ang, tips[b])
                q = to_head(t)
                if b not in rest_in and hbox[0] <= q[0] <= hbox[2] and hbox[1] <= q[1] <= hbox[3]:
                    worst.setdefault("skull", (i, b))
                if t[1] > j["ground"] + 6 and cn != "death":
                    worst.setdefault("floor", (i, b, round(t[1] - j["ground"])))
            if i == imp and c.get("fx") in ("melee", "pierce"):
                body = p["torso"][0] if "torso" in p else 180
                best = max((r.apply(b, ang, tips[b])[0] for b in props), default=max(p["hand_n"][0], p["hand_f"][0]))
                if best - body < 60:
                    worst["aim"] = (i, round(best - body))
        if worst:
            out.append((cn, worst))
    return out


if __name__ == "__main__":
    heroes = sys.argv[1:] or ["duelist", "bulwark", "alchemist", "elementalist", "hexweaver", "oracle", "vessel"]
    total = 0
    for h in heroes:
        for cn, w in lint(h):
            total += 1
            print(h, cn, w)
    print("lint:", total, "clips flagged")
