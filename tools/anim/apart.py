#!/usr/bin/env python3
"""Is each move a pose of its own? An outside grader failed five stately foes out of five (2026-12-31): what they held was the way they stand, moved by a few degrees, and the moves of one figure were small versions of
one another. Asked here by the outline alone:
  IDLE   at its height a move leaves too much of the waiting outline as it was   (share of the outline that is new, in hundredths, once the two are laid over each other)
  ALIKE  two moves of one figure have nearly the same outline at the hit and while it is held
  python3 tools/anim/apart.py [-v] foe ..."""
import json, math, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pose
from cover import masks
SC, IDLE, ALIKE = 0.2, 21, 21


def outline(f, P):
    m = masks(f, P); o = np.zeros_like(m[0][2])
    for _, _, x in m: o |= x
    return o


def far(a, b):
    """How much of two outlines differs when one is slid over the other to where it fits best: a step or a lean is not a pose (graded so, 2026-12-31)."""
    h, w = a.shape[0] * 2, a.shape[1] * 2
    inter = np.fft.irfft2(np.fft.rfft2(a.astype(np.float32), (h, w)) * np.conj(np.fft.rfft2(b.astype(np.float32), (h, w))), (h, w)).max()
    return 100.0 * (1.0 - inter / max(a.sum() + b.sum() - inter, 1))


def ask(foe, say=False):
    sc = SC * 800.0 / json.load(open(os.path.join(pose.ROOT, "data/rigs_li", foe + ".json")))["canvas"][1]
    f = pose.Fig(foe, sc); st = pose.load_set("foe_" + foe); own = json.load(open(os.path.join(pose.ROOT, "data/motions", f"foe_{foe}.json")))
    rest = outline(f, f.pose(st, []))
    O = {}
    for c in dict.fromkeys(own["intents"].values()):      # the pose at the hit and the one that is held after it: a good wind-up does not hide a weak hold. What strikes more than once is asked at each
        if c not in own: continue
        at = own[c].get("release", own[c].get("impact", 0.5)) if own[c].get("stand") else own[c].get("impact", 0.5)
        O[c] = [outline(f, f.pose(st, [(own[c], u, 1.0)])) for u in (at, min(at + 0.06, 0.78), min(at + 0.14, 0.78))]
    bad = []
    for c, o in O.items():
        v = float(np.mean([far(x, rest) for x in o]))
        if v < IDLE or say: bad.append(f"{'IDLE ' if v < IDLE else '     '}  {foe:22} {c:12} {v:3.0f}")
    names = list(O)
    for i, a in enumerate(names):
        for b in names[i + 1:]:
            v = float(np.mean([far(x, y) for x, y in zip(O[a], O[b])]))
            if v < ALIKE or say: bad.append(f"{'ALIKE' if v < ALIKE else '     '}  {foe:22} {a} / {b}  {v:3.0f}")
    return bad


if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if x != "-v"]
    for k in a:
        for l in ask(k, "-v" in sys.argv): print(l)
