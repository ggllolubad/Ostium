"""Spell voices (2026-12-31). Cole: "casting should be mumbles or something, not a scream and not a breath."

A real speaker for each hero, mumbling. The voice is taken apart (pitch, throat, breath) and put back with the mouth
mostly closed: consonants become voice, vowels move about half as far as they did, the top is rolled off. What is left has the
rhythm and tune of somebody speaking and no words. Three depths: "murmur" (mouth half open), "mumble", "hum" (lips shut).

python3 mumble.py SRC_DIR... OUT_DIR      needs pyworld
"""
import importlib.util
import json
import os
import sys

import numpy as np
import pyworld as pw
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
UP = os.path.dirname(HERE)
sys.path[:0] = [UP, os.path.join(UP, "lightning_clean")]
_s = importlib.util.spec_from_file_location("lc", os.path.join(UP, "lightning_clean", "build.py"))
LC = importlib.util.module_from_spec(_s)
_s.loader.exec_module(LC)

SR = 48000
DIRS, OUT = sys.argv[1:-1], sys.argv[-1]
#          vowels flattened, roll-off per octave above, from Hz, consonant hiss kept, dip between syllables kept
DEPTH = {"murmur": (0.40, 7, 1500, 0.25, 0.55), "mumble": (0.62, 10, 1000, 0.08, 0.45), "hum": (0.88, 15, 600, 0.0, 0.30)}


def src(k):
    p = next(p for p in (os.path.join(d, k + ".flac") for d in DIRS) if os.path.exists(p))
    x, _ = sf.read(p)
    m = x.mean(1)
    return m if np.abs(m).max() > 1e-4 else x[:, 0]


def smooth(v, n):
    w = np.hanning(n + 2)[1:-1]
    return np.convolve(np.pad(v, n // 2, "edge"), w / w.sum(), "valid")[:len(v)]


def mumble(k, a, d, depth, pitch, throat=1.0):
    """throat: below 1 a longer one (a bigger body). pitch: where the middle of the voice sits, in Hz."""
    flat, roll, frm, hiss, dip = DEPTH[depth]
    x = src(k)[int(a * SR):int((a + d) * SR)].astype(np.float64)
    x = np.ascontiguousarray(x / np.abs(x).max())
    f0, t = pw.harvest(x, SR, f0_floor=65, f0_ceil=450)
    f0 = pw.stonemask(x, f0, t, SR)
    sp, ap = pw.cheaptrick(x, f0, t, SR), pw.d4c(x, f0, t, SR)
    v = f0 > 0
    e = 10 * np.log10(sp.sum(1) + 1e-12)
    good = v & (e > e.max() - 22)
    i = np.arange(len(f0))
    f = np.exp(np.interp(i, i[good], np.log(f0[good])))
    f = np.exp(smooth(np.log(np.clip(f, np.median(f) * 0.7, np.median(f) * 1.45)), 15))
    f = pitch * (f / np.median(f)) ** 0.85
    L = np.log(sp + 1e-14) - np.log(sp.sum(1, keepdims=True) + 1e-14)      # the shape of the mouth, apart from its loudness
    mean = L[good].mean(0)
    V = np.stack([np.interp(i, i[good], L[good, b]) for b in range(L.shape[1])], 1)
    V = np.apply_along_axis(smooth, 0, V, 13)
    M = (1 - flat) * V + flat * mean
    hz = np.arange(M.shape[1]) * SR / 2 / (M.shape[1] - 1)
    M = np.stack([np.interp(hz / throat, hz, m) for m in M])
    M -= (np.clip(np.log2(np.maximum(hz, 1) / frm), 0, None) * roll * np.log(10) / 10)[None]
    A = np.clip(np.apply_along_axis(smooth, 0, np.stack([np.interp(i, i[good], ap[good, b]) for b in range(ap.shape[1])], 1), 9), 1e-4, 0.55)
    e = np.maximum(np.interp(i, i[good], e[good]), e.max() - 9)               # the voice never stops between syllables
    g = smooth(e, 41)                          # one swell with soft syllables in it
    s = smooth(e, 11)
    g = g + np.clip(s - g, -7, 3) * dip
    y = pw.synthesize(f, np.ascontiguousarray(np.exp(M + g[:, None] * np.log(10) / 10)), np.ascontiguousarray(A), SR)
    if hiss:
        z = LC.f(x[None], "highpass", 1800)[0]
        n = min(len(y), len(z))
        y = y[:n] / (np.abs(y).max() + 1e-9) + hiss * z[:n]
    n = len(y)
    r, q = int(0.05 * SR), int(min(0.24, 0.35 * n / SR) * SR)
    env = np.ones(n)
    env[:r] = np.sin(np.linspace(0, np.pi / 2, r)) ** 2
    env[-q:] *= np.cos(np.linspace(0, np.pi / 2, q)) ** 1.6
    y = y * env
    return np.stack([y, y]) / (np.abs(y).max() + 1e-9)


# hero: (pitch Hz, throat, [(what it is, depth, recording, second, length)])
H = {
 "bulwark": (78, .86, [("A slow, deep mutter", "mumble", "k_god1", .02, .98), ("Lips shut", "hum", "k_god1", .02, .98), ("Lower and longer", "mumble", "k_god2", .10, 1.15), ("Rumble", "hum", "k_god2", 1.20, 1.05), ("Half aloud", "murmur", "k_god1", .10, .85)]),
 "billman": (112, .95, [("Grumbled", "mumble", "k_jc", .20, .90), ("Grumbled, again", "mumble", "k_jc", 1.60, .85), ("Lips shut", "hum", "k_jc", 2.60, .90), ("Another line", "mumble", "k_pr2", 4.10, .90), ("Under his breath, flatter", "mumble", "k_pr2", .80, .90)]),
 "duelist": (150, 1.06, [("Quick mutter", "mumble", "k_bs1", .02, .80), ("Half aloud", "murmur", "k_bs1", .02, .80), ("Quick, again", "mumble", "k_pr3", .14, .75), ("Lips shut", "hum", "k_pr3", 1.32, .75), ("Lighter", "murmur", "k_pr3", 1.32, .80)]),
 "pursuivant": (104, .98, [("Low and even, like a prayer", "mumble", "k_pr1", .30, .95), ("Lips shut", "hum", "k_pr1", 1.60, .95), ("Even, again", "mumble", "k_pr1", 2.90, .95), ("Half aloud", "murmur", "k_pr1", 4.10, .90), ("Another line of it", "mumble", "k_pr1", 5.30, .95)]),
 "alchemist": (142, .93, [("Muttering a recipe", "mumble", "ct_male", .10, .95), ("Muttering, half aloud", "murmur", "ct_male", .10, .95), ("The next line of it", "mumble", "ct_male", 1.30, .95), ("Humming to himself", "hum", "ct_male", 1.10, .90), ("Doubtful", "murmur", "ct_male", 1.45, .90)]),
 "elementalist": (124, .97, [("Recited", "mumble", "k_war", 1.60, 1.0), ("Recited, half aloud", "murmur", "k_war", 1.60, 1.0), ("Another line", "mumble", "k_war", 5.80, 1.0), ("Lips shut", "hum", "k_war", 6.90, 1.0), ("Firmer", "murmur", "k_war", 11.9, .95)]),
 "oracle": (168, .97, [("Quiet, already knowing", "mumble", "k_nf2", .20, .95), ("Lips shut", "hum", "k_nf2", .20, .95), ("Half aloud", "murmur", "k_nf2", .35, .95), ("Another line", "mumble", "k_moth", .30, 1.0), ("Lower", "hum", "k_moth", 1.0, .95)]),
 "hexweaver": (205, 1.03, [("A sly mutter", "mumble", "k_sf1", .10, .95), ("Half aloud", "murmur", "k_sf1", .10, .95), ("The rest of the hex", "murmur", "k_sf1", 1.25, .95), ("Humming it", "hum", "k_sf1", 1.20, .95), ("Lower and closer", "mumble", "k_circ", 14.5, .95)]),
}


def main():
    meta = []
    who = {"bulwark": "Bulwark", "billman": "Billman", "duelist": "Duelist", "pursuivant": "Pursuivant", "alchemist": "Alchemist", "elementalist": "Elementalist", "oracle": "Oracle", "hexweaver": "Hexweaver", "vessel": "Vessel"}

    def put(h, i, text, y, s):
        L = "ABCDEFGHIJ"[i]
        p = "%s_mumble_%s.wav" % (h, L)
        LC.dsp.save(os.path.join(OUT, p), LC.build(y.shape[1] / SR, [(y, 0, 0)], -20, fade=0.02, top=9000, low=60))
        meta.append(dict(hero=h, name=who[h], sound="cast", take=L, text=text, path=p, src=s))
    for h, (pitch, throat, T) in H.items():
        for i, (text, depth, k, a, d) in enumerate(T):
            put(h, i, text, mumble(k, a, d, depth, pitch, throat), [k])
    # the Vessel: several people at once, none of them in step
    V = [("A room of them", [("tongues", 3.0, 1.1, "murmur", 118, 1.0)], True), ("A room of them, lower", [("tongues", 9.0, 1.1, "murmur", 92, .92)], True),
         ("Three mumbling as one", [("k_pr1", .30, 1.1, "mumble", 98, .95), ("k_nf2", .20, 1.1, "mumble", 147, 1.0), ("k_god2", .10, 1.1, "mumble", 73, .9)], False),
         ("Three, lips shut", [("k_war", 6.9, 1.1, "hum", 98, .95), ("k_moth", .30, 1.1, "hum", 147, 1.0), ("k_god2", 1.2, 1.1, "hum", 73, .9)], False),
         ("Two and an echo of a third", [("k_jc", .2, 1.1, "mumble", 87, .92), ("k_sf1", .1, 1.1, "murmur", 174, 1.0), ("k_war", 1.6, 1.1, "hum", 65, .88)], False)]
    for i, (text, parts, raw) in enumerate(V):
        L = []
        for j, (k, a, d, dep, f, th) in enumerate(parts):
            y = mumble(k, a, d, dep, f, th)
            if raw:   # already wordless and already many people: keep them as they are, only darker
                z = LC.band(LC.speed(src(k)[None, int(a * SR):int((a + d) * SR)], th), 70, 2600)[0]
                n = min(len(z), y.shape[1]); w = np.hanning(2 * int(.25 * SR)); q = len(w) // 2
                z = z[:n]; z[:q // 3] *= np.linspace(0, 1, q // 3); z[-q:] *= w[q:]
                y = np.stack([z, z]) / np.abs(z).max() + 0.35 * y[:, :n]
            L.append(y * np.array([[1.0], [[1, .6, .8][j]]] if j != 1 else [[.55], [1.0]]))
        n = min(y.shape[1] for y in L)
        put("vessel", i, text, sum(y[:, :n] for y in L), [p[0] for p in parts])
    json.dump(meta, open(os.path.join(OUT, "mumbles.json"), "w"), indent=1, ensure_ascii=False)
    print(len(meta), "mumbles")


if __name__ == "__main__":
    main()
