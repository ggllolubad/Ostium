"""Cuts a foe's two versions out of the recordings it is cast with (cast.json), so a whole batch can be cast by naming animals.

A version is a recording and a speed: two strikes (its loudest calls), a hurt (a shorter one) and a death (its longest, slower, let fall
away). Where a recording has no separate calls (a swarm, a slither), it is cut at its loudest moments and given one swell.

python3 auto.py SRC_DIR       writes the takes into foes.json (A B / A / A is version 1, C D / B / B version 2)
"""
import json
import os
import sys

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfiltfilt

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = sys.argv[1]
R = 7      # dB a call has to fall and rise again to count as the next one
H = 0.005


def calls(k):
    x, sr = sf.read(os.path.join(SRC, k + ".flac"), always_2d=True)
    m = x[:, 0] if x.shape[1] > 1 and np.abs(x[:, 1]).max() < 1e-4 else x.mean(1)
    b = sosfiltfilt(butter(2, [80, 9000], "bandpass", fs=sr, output="sos"), m)
    w = np.hanning(int(0.06 * sr))
    e = 10 * np.log10(np.convolve(b ** 2, w / w.sum(), "same")[::int(H * sr)] + 1e-10)
    top, up, c, d, ct, dt, V, P = e.max(), True, -200, 200, 0, 0, [0], []
    for t, v in enumerate(e):
        if up:
            if v > c:
                c, ct = v, t
            elif v < c - R:
                up, d, dt = False, v, t
                P.append((ct, c))
        elif v < d:
            d, dt = v, t
        elif v > d + R:
            up, c, ct = True, v, t
            V.append(dt)
    if up:
        P.append((ct, c))
    V.append(len(e) - 1)
    out = []
    for (p, l), a, z in zip(P, V, V[1:]):
        if l < top - 14:
            continue
        s = q = p
        while s > a and e[s] > l - 22:
            s -= 1
        while q < z and e[q] > l - 22:
            q += 1
        if (q - s) * H >= 0.09:
            out.append(dict(t=s * H, d=(q - s) * H, p=(p - s) * H, l=l - top))
    return out, len(m) / sr


def crop(c, most, lead=0.35):
    """At most `most` seconds of a call, kept round its loudest moment."""
    if c["d"] <= most:
        return c["t"], c["d"]
    s = max(c["t"], c["t"] + c["p"] - most * lead)
    return min(s, c["t"] + c["d"] - most), most


FLOW = {"slime_l", "sb_g164", "bz_crabat", "psit", "flam", "feed", "corm2", "corm1", "tent", "macaw_v", "tgrot", "seqss", "barnchain", "woodtree", "chainwood", "bubbig", "jingle", "icefreeze", "iceblock", "crank", "wreck", "cannon", "marble"}   # a patter of tiny sounds: cut as one short run of them


def flow(k, r):
    C, n = calls(k)
    L = sorted(C, key=lambda c: -c["l"])
    pk = lambda c: c["t"] + c["p"]
    at = lambda p, d: [round(max(0, min(p - 0.25 * d, n - d)), 2), round(min(d, n), 2)]
    b = next((c for c in L if abs(pk(c) - pk(L[0])) > 0.5 * r and c["l"] > -9), None)
    c = next((c for c in L if c is not b and abs(pk(c) - pk(L[0])) > 0.3 * r and c["l"] > -11), L[0])
    q = round(r * 0.74, 2)
    return ([at(pk(L[0]), 0.55 * r) + [r, 0.2, 0.02], at(pk(b or L[0]), 0.62 * r) + [r if b else round(r * 0.84, 2), 0.25, 0.02]],
            at(pk(c), 0.32 * r) + [round(r * 1.06, 2), 0.14, 0.015], at(pk(b or L[0]), 0.95 * r) + [q, 0.8, 0.03])


def version(k, r):
    if k in FLOW:
        return flow(k, r)
    C, n = calls(k)
    L = sorted(C, key=lambda c: -(c["l"] + (0 if 0.16 <= c["d"] else -8)))
    if not L:
        L = [dict(t=0, d=n, p=n / 2, l=0)]
    a1 = L[0]
    rest = [c for c in L[1:] if c["l"] > -9 and c["d"] >= 0.16]
    if rest:
        a2 = max(rest[:5], key=lambda c: c["l"] * 0.5 + min(c["d"], 0.8) * 4)
        t2, d2, r2 = *crop(a2, 0.85 * r), r
    elif a1["d"] > 2.2 * r:      # one long call: the second strike comes from another part of it
        a2 = a1
        far = a1["t"] + (0.08 if a1["p"] > a1["d"] / 2 else a1["d"] - 0.9 * r)
        t2, d2, r2 = far, 0.8 * r, r
    else:
        a2 = a1
        t2, d2, r2 = *crop(a1, 0.85 * r), r * 0.86
    t1, d1 = crop(a1, 0.9 * r)
    H1 = [c for c in L if c is not a1 and c is not a2 and c["l"] > -11 and 0.1 <= c["d"] <= 0.7]
    h = H1[0] if H1 else a1
    th, dh = crop(h, 0.38 * r, 0.25)
    D = [c for c in L if c["l"] > -10]
    g = max(D, key=lambda c: min(c["d"], 1.3) - 0.15 * (c is a1))
    td, dd = crop(g, 1.15 * r, 0.3)
    rd = r * 0.74
    z = lambda t, d, q, out, up=None: [round(float(t), 2), round(float(d), 2), round(float(q), 2), round(float(out), 2)] + ([up] if up else [])
    up = lambda t, c: 0.05 if t > c["t"] + 0.03 else None   # begun inside a longer call: let it swell in
    f = lambda d, q, s: min(s, 0.5 * d / q)
    return ([z(t1, d1, r, f(d1, r, .3), up(t1, a1)), z(t2, d2, r2, f(d2, r2, .3), up(t2, a2))], z(th, dh, r * 1.06, f(dh, r * 1.06, .16), up(th, h)),
            z(td, dd, rd, min(1.1, 0.75 * dd / rd), up(td, g)))


def main():
    P = os.path.join(HERE, "foes.json")
    F = json.load(open(P))
    picked = {h for r in json.load(open(os.path.join(HERE, "picks.json"))).values() for h in r}
    for h, q in json.load(open(os.path.join(HERE, "cast.json"))).items():
        if h in picked:      # judged: its takes stay as he heard them
            continue
        s = dict(attack=[], hurt=[], death=[])
        for i, (k, r, say) in enumerate(q["versions"]):
            A, u, d = version(k, r)
            s["attack"] += [["Strike", k] + A[0], ["Second strike", k] + A[1]]
            s["hurt"].append(["Hurt", k] + u)
            s["death"].append(["Dies", k] + d)
        F[h] = dict(name=q["name"], who=q["who"], say=[v[2] for v in q["versions"]], sounds=s)
    json.dump(F, open(P, "w"), indent=1, ensure_ascii=False)


if __name__ == "__main__":
    main()
