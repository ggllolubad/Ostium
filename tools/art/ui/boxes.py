#!/usr/bin/env python3
"""Sheets and slips of paper for scripts/ink_box.gd (2026-12-23). Each is a frame of corners and long edges laid over a
seamless leaf, so a panel of any size keeps its paper, its torn edge and its ink line at their own scale (the old panels
were one small picture stretched to 1500 px). The edge's tremor comes to nothing at every quarter of its length, so the
edges can be cut there without a step. Run: python3 tools/art/ui/boxes.py [name ...]
  box/leaf.png, box/leaf_s.png    the paper inside (512 and 256 stage px, seamless)
  box/<kind>.png                  the frame: G outside + corner C + edge L + corner C + G outside, square, stage px * D
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

G = 8   # stage px outside the box: its shadow and the ragged parts of the edge

KINDS = {
    "sheet": dict(C=36, L=240, amp=1.15, ink=1.5, brown=0.34, reach=9, base="e6d5ae", seed=3, tears=3, hatch=1.0, shadow=0.55),
    "slip": dict(C=14, L=160, amp=0.6, ink=1.25, brown=0.26, reach=4.5, base="eaddba", seed=11, tears=1, hatch=0.7, shadow=0.42),
    "slip_hover": dict(C=14, L=160, amp=0.6, ink=1.3, brown=0.2, reach=4.5, base="f6e6bd", seed=11, tears=1, hatch=0.7, shadow=0.5, rule=[(3.4, 0.9, 0.85)]),
    "slip_down": dict(C=14, L=160, amp=0.6, ink=1.35, brown=0.42, reach=8, base="cbb78a", seed=11, tears=1, hatch=0.7, shadow=0.2, sunk=1),
    "slip_off": dict(C=14, L=160, amp=0.6, ink=1.0, brown=0.12, reach=4.5, base="cfc5ab", seed=11, tears=1, hatch=0.5, shadow=0.2, inka=0.5),
    "slip_sel": dict(C=14, L=160, amp=0.6, ink=1.35, brown=0.24, reach=4.5, base="f1e0b8", seed=11, tears=1, hatch=0.6, shadow=0.5, rule=[(3.2, 1.35, 0.92), (5.6, 0.6, 0.8)]),
    "field": dict(C=14, L=160, amp=0.5, ink=1.3, brown=0.5, reach=6, base="d3c096", seed=11, tears=0, hatch=0.0, shadow=0.0, sunk=1),
}
RUBRIC = (0.60, 0.115, 0.075)

def side_noise(L, seed, step=0.8):
    """a side's edge: 0 at every quarter of L (stage px)"""
    n = int(L / step); t = np.linspace(0, L, n)
    o = wob(n, step, 13, seed) * 0.75 + wob(n, step, 4.5, seed + 1) * 0.38
    return t, o * np.clip(np.abs(np.sin(np.pi * 4 * t / L)) * 1.7, 0, 1) ** 0.8

def outline(k, S):
    C, L, amp = k["C"], k["L"], k["amp"]; a0, a1 = G, S - G; ln = a1 - a0
    r = np.random.default_rng(k["seed"]); sides = []
    for i, (o, u, v) in enumerate([((a0, a0), (1, 0), (0, -1)), ((a1, a0), (0, 1), (1, 0)), ((a1, a1), (-1, 0), (0, 1)), ((a0, a1), (0, -1), (-1, 0))]):
        nick = r.uniform(0.9, 2.4) * (0.6 + amp * 0.5)      # the corner is worn off
        t, w = side_noise(L, k["seed"] * 7 + i * 3)
        T = np.concatenate([[nick, nick * 2.2 + 1], np.linspace(nick * 2.2 + 3, C - 1, 6), C + t, np.linspace(C + L + 1, ln - nick * 2.2 - 2, 5), [ln - nick]])
        w2 = np.zeros(len(T)); w2[8:8 + len(t)] = w; w2[2:7] = r.uniform(-0.35, 0.35, 5)
        w2 = np.clip(w2 * amp, -2.2 * amp, 1.6)
        sides.append([(o[0] + u[0] * q + v[0] * z, o[1] + u[1] * q + v[1] * z) for q, z in zip(T, w2)])
    return sides

def frame(name):
    k = KINDS[name]; C, L = k["C"], k["L"]; S = 2 * G + 2 * C + L; seed = k["seed"]; N = px(S)
    p = Pic(S, S); sides = outline(k, S)
    m = p.pen().poly([q for s in sides for q in s]).get()
    if k["shadow"]:
        p.over((0.03, 0.02, 0.012), blur(shift(m, 1.3 * D, 2.6 * D), 1.9 * D) * k["shadow"])
    l = px(L); d, face = rim(m)
    rgb = repeat(paper(l, l, seed, k["base"]), N, px(C + G), l)
    # browned and handled toward the edge, unevenly
    un = 0.75 + 0.5 * np.clip(0.5 + 0.5 * repeat(fbm(l, l, 14 * D, 3, seed + 2), N, px(C + G), l), 0, 1)
    br = k["brown"] * un * np.exp(-d / k["reach"])
    rgb = rgb * (1 - br[..., None] * np.array([0.55, 0.78, 1.08], np.float32))
    up, dn = np.clip(face, 0, 1), np.clip(-face, 0, 1)
    if k.get("sunk"):   # pressed into the sheet: shaded above and left
        rgb = rgb * (1 - 0.34 * np.exp(-d / 5.0) * up + 0.14 * np.exp(-d / 1.6) * dn)[..., None]
    else:
        rgb = rgb * (1 + 0.16 * np.exp(-np.maximum(d - 1.0, 0) / 1.1) * up - 0.30 * np.exp(-np.maximum(d - 0.6, 0) / 2.0) * dn)[..., None]
    p.over(rgb, m)
    ia = k.get("inka", 1.0)
    # the pen: thin where the light falls, heavy on the side away from it
    n = p.pen()
    for i in range(4):
        n.line(sides[i] + [sides[(i + 1) % 4][0]], k["ink"] * (0.85 if i in (0, 3) else 1.35), seed + i, 0.0, 0.5, even=(C, L / 4))
    p.ink(n.get(), 0.93 * ia)
    e = S - G - 1.6; ln = 4.6 if C < 20 else 8.0
    if k["hatch"]:   # short strokes up from the lower edge and in from the right one, in groups, never across a quarter
        h = p.pen(); r = np.random.default_rng(seed + 50)
        for qn in range(4):
            for side in (0, 1):
                if r.random() < 0.3: continue
                a = C + G + L / 4 * qn + r.uniform(3, L / 4 * 0.4); b = a + r.uniform(L / 4 * 0.25, L / 4 * 0.5); cnt = max(3, int((b - a) / 2.3))
                if side == 0: hatch(h, a, e, b, e, cnt, ln * 0.35, -ln, seed + qn * 9, 0.6, 1)
                else: hatch(h, e, a, e, b, cnt, -ln, -ln * 0.3, seed + qn * 9 + 4, 0.6, 1)
        hatch(h, e - C * 0.62, e, e - 1, e, int(C / 3.2), -ln * 0.2, -ln * 0.9, seed + 77, 0.65, 1)   # the darkest corner
        p.ink(h.get() * m, 0.42 * k["hatch"] * ia)
    r = np.random.default_rng(seed + 90)
    for i in range(k["tears"]):   # small tears, where the edge was pulled
        t = C + G + L / 4 * (i + 0.5) + r.uniform(-6, 6); tl = r.uniform(3.5, 8) * (0.55 if C < 20 else 1); y = G + 0.4
        tp = [(t, y - 0.6), (t + r.uniform(-1, 1), y + tl * 0.5), (t + r.uniform(-1.8, 1.8), y + tl)]
        if i % 2: tp = [(b, a) for a, b in tp]
        p.ink(p.pen().line(tp, 0.95, seed + i, 0.1, 0.4, 1, taper=True).get(), 0.8 * ia)
    for inset, w, a in k.get("rule", []):   # ruled lines that cross a little at the corners, as a scribe leaves them
        n = p.pen(); a0, a1, o = G + inset, S - G - inset, 1.1
        for i, (q0, q1) in enumerate([((a0 - o, a0), (a1 + o, a0)), ((a1, a0 - o), (a1, a1 + o)), ((a1 + o, a1), (a0 - o, a1)), ((a0, a1 + o), (a0, a0 - o))]):
            n.line([q0, q1], w, seed + 5 + i, 0.0, 0.3, even=(C - inset + o, L / 4))
        p.over(RUBRIC, n.get() * a)
    # the middle thins to nothing: the leaf under it shows
    keep = 1 - np.clip((d - C * 0.5) / (C * 0.45), 0, 1); keep = keep * keep * (3 - 2 * keep)
    p.a = np.where(m > 0.5, p.a * keep, p.a)
    p.save("box/%s.png" % name)

def leaf(name, P, base, seed):
    n = px(P); p = Pic(P, P); p.rgb = paper(n, n, seed, base); p.a[:] = 1
    r = np.random.default_rng(seed); q = p.pen()
    for i in range(int(P / 26)):   # a few long fibres
        x, y = r.uniform(12, P - 24, 2); a = r.uniform(0, 3.14); l = r.uniform(3, 9)
        x2, y2 = np.clip(x + np.cos(a) * l, 4, P - 4), np.clip(y + np.sin(a) * l, 4, P - 4)
        q.line([(x, y), ((x + x2) / 2 + r.uniform(-1, 1), (y + y2) / 2), (x2, y2)], 0.35, i, 0.2, 0.3, 1, taper=True)
    p.over((0.45, 0.33, 0.18), q.get() * 0.32)
    p.save("box/%s.png" % name)

if __name__ == "__main__":
    for w in sys.argv[1:] or ["leaf", "leaf_s"] + list(KINDS):
        if w == "leaf": leaf("leaf", 512, "e6d5ae", 5)
        elif w == "leaf_s": leaf("leaf_s", 256, "eaddba", 6)
        else: frame(w)
