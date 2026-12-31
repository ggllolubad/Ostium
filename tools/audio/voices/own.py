"""Spell voices in each hero's own voice (2026-12-31). Cole on round 55: "think of the voices that I chose for the rest of the
hero sound effects and try to have the cast be a similar tone of voice [...] so they all sound similar within a hero."

For the six heroes he had not picked a cast for, and the Pursuivant, whose picks sit furthest from his other sounds. The syllables come first of all from the performer he already chose for that
hero's strikes and hurts; the second kind borrows a speaker's, always backwards, for more variety. Either way the result is
tuned to the pitch of his picks and given their colour (a plain equaliser curve drawn from the picks themselves). Joined as in
jumble.py, slower: he called the Duelist's "too fast".

python3 own.py SRC_DIR... OUT_DIR      (after build.py: it reads the picked takes from OUT_DIR)
"""
import json
import os
import sys

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import jumble as J  # noqa: E402

LC, SR, OUT = J.LC, J.SR, sys.argv[-1]
PICKED = {"pursuivant": ["hurt_A", "hurt_B", "death_B", "attack_D"], "duelist": ["hurt_A", "hurt_B", "attack_E", "attack_C"], "alchemist": ["attack_A", "attack_C", "hurt_D"], "elementalist": ["attack_C", "attack_D", "hurt_D"],
          "vessel": ["attack_B", "attack_D", "hurt_A", "hurt_C", "death_B"], "oracle": ["attack_A", "attack_D", "hurt_B", "hurt_D", "death_A"], "hexweaver": ["attack_B", "attack_C", "hurt_A", "hurt_B"]}
#  own: (recording, speed, from, length); lent: the same, a speaker; pitch in Hz
H = {
 "pursuivant": dict(pitch=150, own=[("gm1_gasp", .74, 0, 41), ("gm1_gasp", .90, 0, 41)], lent=[("k_dx", 1.30, 0, 8)]),
 "duelist": dict(pitch=172, own=[("lf_pk", .92, 0, .4), ("lf_jl", .92, 0, .4), ("lf_cr1", .95, 0, .4), ("lf_cr10", .98, 0, .4), ("brit", .85, 0, .4), ("ca_pow", 1.18, 0, 1.3)], lent=[("k_bs1", .74, 0, 1.1), ("k_bs3", .62, 0, 1.4), ("k_bs2", .5, 0, .7)]),
 "alchemist": dict(pitch=205, own=[("po_laff", .90, 0, 1.7), ("po_laff", .80, 0, 1.7), ("po_gasp", .95, 0, .5), ("po_gasp", .85, 0, .5), ("po_cough", 1.1, .7, .7)], lent=[("k_po", .78, 0, 2.1)]),
 "elementalist": dict(pitch=132, own=[("ca_pow", 1.0, 0, 1.4), ("ca_pow", 1.1, 0, 1.4), ("ca_pow", .9, 0, 1.4), ("david", .62, 0, .55), ("david", 1.3, .5, .6)], lent=[("k_war", .92, 1.5, 13)]),
 "vessel": dict(pitch=200, own=[("mb_death", .95, 1.9, 3.0), ("mb_death", .80, 1.9, 3.0), ("mb_death", .55, 0, .6)], lent=[("mb_death", .72, 1.9, 3.0), ("mb_shout", 1.4, .1, .5)]),
 "oracle": dict(pitch=248, own=[("gf1_hit", .70, 0, 50), ("det_idle", 1.0, 0, .5), ("det_die", .70, 0, .5), ("det_die", 1.0, 1.1, .5)], lent=[("k_spec", .84, 0, 18)]),
 "hexweaver": dict(pitch=262, own=[("gf3_jump", .74, 0, 60), ("gf3_jump", .95, 0, 60)], lent=[("ct_fem", .60, 0, 1.8), ("gf3_jump", .84, 0, 60)]),
}


def units(L, back):
    U = []
    for k, r, a, d in L:
        x = J.src(k)[int(a * SR):int((a + d) * SR)]
        y = LC.f(LC.speed(x[None], r), "highpass", 70)[0]
        t, f = J.pitch(y, 60, 560)
        w = np.hanning(int(0.03 * SR))
        e = np.sqrt(np.convolve(y ** 2, w / w.sum(), "same") + 1e-12)
        T = (t * SR).astype(int).clip(0, len(y) - 1)
        E = e[T] * (f > 0)
        used = np.zeros(len(E), bool)
        for j in np.argsort(-E):
            if E[j] < E.max() * 0.05:
                break
            if used[max(0, j - 14):j + 15].any():
                continue
            p = q = j
            while p > 0 and f[p - 1] > 0 and j - p < 32 and E[p - 1] > E[j] * 0.25 and not used[p - 1] and abs(np.log(f[p - 1] / f[p])) < 0.12:
                p -= 1
            while q < len(f) - 1 and f[q + 1] > 0 and q - j < 32 and E[q + 1] > E[j] * 0.25 and not used[q + 1] and abs(np.log(f[q + 1] / f[q])) < 0.12:
                q += 1
            used[p:q + 1] = True
            z = y[T[p]:T[q]]
            if len(z) < 0.08 * SR:
                continue
            z = z / (np.sqrt((z ** 2).mean()) + 1e-9)
            U.append(dict(y=z[::-1] if back else z, f=float(np.median(f[p:q + 1])), k=(k, r), at=T[p] * r, both=not back))
    for i, u in enumerate(U):
        u["i"] = i
    return U


def held(z, secs):
    """A short syllable held as long as one is in slow speech: it goes on into its own mirror image, laid on its own pulse."""
    y, m = z, z
    while len(y) < secs * SR:
        m = m[::-1]
        n = min(int(0.045 * SR), len(m) // 3)
        y = J.join(y, m, n)
    return y[:int(max(secs * SR, min(len(z), 0.34 * SR)))]


def line(U, pitch, seed, secs, tune, stretch=0.80):
    """Slower than jumble.py: whole syllables, held to about a quarter of a second, and no two alike near each other."""
    A = U
    while True:   # near the hero's own pitch if there are enough syllables there, else a little further off
        U = [u for u in A if stretch < pitch / u["f"] < 1 / stretch]
        if len(U) >= 6 or stretch < 0.66:
            break
        stretch -= 0.03
    last = min(5, len(U) // 2)
    g = np.random.default_rng(seed)
    out, seq = None, []
    while out is None or len(out) < secs * SR:
        at = 0 if out is None else len(out) / (secs * SR)
        want = pitch * np.interp(at, np.linspace(0, 1, len(tune)), tune)
        c = []
        for u in U:
            if last and u["i"] in seq[-last:]:
                continue
            for back in ((False, True) if u["both"] else (False,)):
                y = u["y"][::-1] if back else u["y"]
                d = 0 if out is None else float(np.abs(J.tone(y) - J.tone(out[-int(0.075 * SR):])).mean())
                c.append((1.5 * abs(np.log(u["f"] / want)) + 0.8 * d + 0.35 * g.random() + 0.3 * seq.count(u["i"]) + 0.45 * max(0, 0.24 - len(y) / SR) / 0.1, u["i"], back, y, u))
        _, i, back, z, u = min(c, key=lambda q: q[:3])
        z = LC.speed(z[None], float(np.clip(want / u["f"], stretch, 1 / stretch)))[0]
        z = held(z, 0.27 + 0.09 * g.random())
        seq.append(i)
        out = z.copy() if out is None else J.join(out, z, int(0.075 * SR))
    RATE.append(len(seq) / (len(out) / SR))
    return out[:int(secs * SR)], len(U)


RATE = []


def ltas(y):
    n = 4096
    S = np.zeros(n // 2 + 1)
    e = np.sqrt((y ** 2).mean())
    for i in range(0, max(1, len(y) - n), n // 4):
        z = y[i:i + n]
        if len(z) == n and np.sqrt((z ** 2).mean()) > e * 0.5:
            S += np.abs(np.fft.rfft(z * np.hanning(n))) ** 2
    hz = np.fft.rfftfreq(n, 1 / SR)
    c = np.geomspace(90, 9000, 28)
    v = np.array([10 * np.log10(S[(hz > q / 1.25) & (hz < q * 1.25)].mean() + 1e-12) for q in c])
    return c, v - v.max()


def colour(y, want, most=14):
    """Equalised to the average of the takes he picked, then the mouth a little closed."""
    c, have = ltas(y)
    g = want - have
    g = np.clip(g - np.average(g, weights=10 ** (have / 20)), -most, most)
    n = 2048
    hz = np.fft.rfftfreq(n, 1 / SR)
    G = np.interp(np.log(np.maximum(hz, 1)), np.log(c), g)
    G -= np.clip(np.log2(np.maximum(hz, 1) / 1800), 0, None) * 5
    h = np.fft.irfft(10 ** (G / 20))
    h = np.roll(h, n // 2) * np.hanning(n)
    return np.convolve(y, h)[n // 2:n // 2 + len(y)]


def shape(y):
    y = LC.band(y[None], 80, 5500)[0]
    w = np.hanning(int(0.07 * SR))
    for _ in range(2):
        e = np.sqrt(np.convolve(y ** 2, w / w.sum(), "same") + 1e-9)
        y = y * np.clip((np.median(e) / e) ** 0.55, 0.5, 2.0)
    n = len(y); a, b = int(0.06 * SR), int(0.28 * SR)
    v = np.ones(n); v[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2; v[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 1.5
    return y * v / np.abs(y).max()


def chord(y):
    """The Vessel's strikes and hurts are one throat sounding as three, a fourth either side. So is this."""
    b = np.stack([y, y])
    for i, q in enumerate((0.75, 1.335)):
        z = LC.speed(np.concatenate([y, y[::-1]])[None], q)[0][:len(y)]
        b += np.stack([z, z]) * 10 ** (-5 / 20) * np.array([[1.0], [.5]] if i else [[.5], [1.0]])
    return b


SAY = [("own", "In their own voice", 1.10, (1.0, 1.05, .98, .90), 1), ("own", "In their own voice, another", 1.10, (1.05, .95, 1.04, .90), 1), ("own", "In their own voice, falling", 1.05, (1.10, 1.02, .94, .85), 1),
       ("own", "In their own voice, lower", 1.15, (1.0, 1.04, .97, .92), .88), ("own", "In their own voice, short", .75, (1.03, 1.0, .9), 1),
       ("lent", "Closer to speech", 1.10, (1.0, 1.05, .98, .90), 1), ("lent", "Closer to speech, another", 1.15, (1.04, .96, 1.03, .9), 1), ("lent", "Closer to speech, lower", 1.10, (1.05, 1.0, .95, .88), .9)]


def main():
    meta = []
    for h, o in H.items():
        ref = []
        for p in PICKED[h]:
            x, _ = sf.read(os.path.join(OUT, "%s_%s.wav" % (h, p)))
            ref.append(ltas(x.mean(1))[1])
        want = np.mean(ref, 0)
        P = {"own": units(o["own"], False), "lent": units(o["lent"], True)}
        n = {}
        for i, (kind, text, secs, tune, low) in enumerate(SAY):
            U = P[kind] if kind == "own" else P["lent"] + (P["own"] if h in ("vessel", "alchemist", "duelist") else [])
            for q, u in enumerate(U):
                u["i"] = q
            y, n[kind] = line(U, o["pitch"] * low, 101 * i + 7 * len(h), secs, tune)
            y = shape(colour(colour(y, want), want))
            y = chord(y) if h == "vessel" else np.stack([y, y])
            L = "ABCDEFGH"[i]
            f = "%s_own_%s.wav" % (h, L)
            LC.dsp.save(os.path.join(OUT, f), LC.build(y.shape[1] / SR, [(y / np.abs(y).max(), 0, 0)], -20, fade=0.02, top=10000, low=60))
            meta.append(dict(hero=h, name=h.capitalize(), sound="cast", take=L, text=text.replace("their", "her" if h in ("oracle", "hexweaver") else "its" if h == "vessel" else "his"), path=f, src=sorted({q[0] for q in o[kind]})))
        r, RATE[:] = list(RATE), []
        print("%4.1f syllables a second, own; %4.1f, speech " % (np.mean(r[:5]), np.mean(r[5:])), end="")
        print("%-13s (of %d and %d) syllables: own %d, lent %d" % (h, len(P["own"]), len(P["lent"]), n["own"], n["lent"]))
    json.dump(meta, open(os.path.join(OUT, "own.json"), "w"), indent=1, ensure_ascii=False)


if __name__ == "__main__":
    main()
