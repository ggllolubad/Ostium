"""Spell voices, second try (2026-12-31). Cole on mumble.py: "it's still too clear what they're saying [...] not like jumbled
stuff", and "this sort of electric, like old computer voice [...] buzziness". So:
- nothing is synthesised. mumble.py took voices apart and rebuilt them with a vocoder: that was the buzz;
- only clean recordings of people. Robot and "AI" voices, radio voices (no lows, no highs) and loudspeakers are out;
- the words are gone for good: a voice is cut into single syllables, none longer than about a quarter of a second, and joined again
  in another order. No syllable is ever followed by the one that followed it in life, and some run backwards;
- joins are laid on the voice's own pulse, so there is no click or stutter, and then the mouth is half closed (a low-pass).

python3 jumble.py SRC_DIR... OUT_DIR
"""
import importlib.util
import json
import os
import sys

import numpy as np
import parselmouth
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
UP = os.path.dirname(HERE)
sys.path[:0] = [UP, os.path.join(UP, "lightning_clean")]
_s = importlib.util.spec_from_file_location("lc", os.path.join(UP, "lightning_clean", "build.py"))
LC = importlib.util.module_from_spec(_s)
_s.loader.exec_module(LC)

SR = 48000
DIRS, OUT = sys.argv[1:-1], sys.argv[-1]


def src(k):
    p = next(p for p in (os.path.join(d, k + ".flac") for d in DIRS) if os.path.exists(p))
    x, _ = sf.read(p)
    m = x.mean(1)
    m = m if np.abs(m).max() > 1e-4 else x[:, 0]
    m = m / np.abs(m).max()
    w = np.hanning(min(int(0.5 * SR), len(m) - 1))                       # quiet phrases brought up to the loud ones
    e = np.sqrt(np.convolve(m ** 2, w / w.sum(), "same") + 1e-9)
    return m * (np.maximum(e, e.max() * 0.03) / e.max()) ** -0.75


def pitch(y, lo=60, hi=480):
    P = parselmouth.Sound(y, SR).to_pitch_ac(time_step=0.005, pitch_floor=lo, pitch_ceiling=hi)
    return P.xs(), P.selected_array["frequency"]


_u = {}


def syllables(ks, r):
    """Every voiced syllable in some recordings, played at speed r: (sound, pitch, where it came from)."""
    key = (tuple(ks), r)
    if key in _u:
        return _u[key]
    U = []
    for k in ks:
        y = LC.speed(src(k)[None], r)[0]
        y = LC.f(y[None], "highpass", 70)[0]
        t, f = pitch(y)
        w = np.hanning(int(0.03 * SR))
        e = np.sqrt(np.convolve(y ** 2, w / w.sum(), "same") + 1e-12)
        T = (t * SR).astype(int).clip(0, len(y) - 1)
        L = e[T] * (f > 0)
        top = L.max()
        used = np.zeros(len(L), bool)
        for j in np.argsort(-L):
            if L[j] < top * 0.06:
                break
            if used[max(0, j - 12):j + 13].any():
                continue
            a = b = j
            while a > 0 and f[a - 1] > 0 and j - a < 27 and L[a - 1] > L[j] * 0.3 and not used[a - 1]:
                a -= 1
            while b < len(f) - 1 and f[b + 1] > 0 and b - j < 27 and L[b + 1] > L[j] * 0.3 and not used[b + 1]:
                b += 1
            used[a:b + 1] = True
            z = y[T[a]:T[b]]
            if len(z) < 0.065 * SR:
                continue
            S = np.abs(np.fft.rfft(z * np.hanning(len(z)))) ** 2
            hz = np.fft.rfftfreq(len(z), 1 / SR)
            if (S * hz).sum() / S.sum() > 2300:   # a hiss, not a vowel
                continue
            z = z / (np.sqrt((z ** 2).mean()) + 1e-9)
            U.append(dict(y=z, f=float(np.median(f[a:b + 1])), at=(k, T[a])))
    U.sort(key=lambda u: u["at"])
    for i, u in enumerate(U):
        u["i"] = i
    med = np.median([u["f"] for u in U])
    U = [u for u in U if 0.55 < u["f"] / med < 1.8]
    _u[key] = (U, med)
    return _u[key]


def tone(z):
    """What the mouth is doing at the start of a sound: 14 bands up to 3.5 kHz, in tens of decibels."""
    z = z[:int(0.045 * SR)]
    S = np.abs(np.fft.rfft(z * np.hanning(len(z)), 4096)) ** 2
    b = np.geomspace(4, 300, 15).astype(int)
    v = np.log10(np.array([S[p:max(p + 1, q)].mean() for p, q in zip(b, b[1:])]) + 1e-6)
    return v - v.mean()


def join(a, b, n):
    """b onto the end of a, moved up to one pulse so that the two waves lie on each other."""
    n = min(n, len(a) - 1, len(b) // 2)
    reach = min(int(0.014 * SR), len(b) - n - 1)
    tail = a[-n:]
    best = max(range(0, max(1, reach), 6), key=lambda q: float(np.dot(tail, b[q:q + n]) / (np.linalg.norm(b[q:q + n]) + 1e-9)))
    b = b[best:]
    w = np.sin(np.linspace(0, np.pi / 2, n)) ** 2
    return np.concatenate([a[:-n], tail * (1 - w) + b[:n] * w, b[n:]])


def jumble(ks, r, seed, secs=0.95, top=1500, tune=(1.0, 1.06, 0.98, 0.92), loud=(0.75, 1.0, 0.9, 0.7)):
    U, med = syllables(ks, r)
    g = np.random.default_rng(seed)
    out, seq = None, []
    while out is None or len(out) < secs * SR:
        at = 0 if out is None else len(out) / (secs * SR)
        want = med * np.interp(at, np.linspace(0, 1, len(tune)), tune)
        c = []
        for u in U:
            if u["i"] in [q for q, _ in seq[-min(4, len(U) // 3):]] or (seq and abs(u["i"] - seq[-1][0]) == 1):
                continue
            for back in (False, True):
                y = u["y"][::-1] if back else u["y"]
                d = 0 if out is None else float(np.abs(tone(y) - tone(out[-int(0.075 * SR):])).mean())
                c.append((abs(np.log(u["f"] / want)) + 0.9 * d + 0.25 * g.random() + 0.25 * sum(q == u["i"] for q, _ in seq), u["i"], back, y, u))
        _, _, back, z, u = min(c, key=lambda q: q[:3])
        z = LC.speed(z[None], float(np.clip(want / u["f"], 0.88, 1.13)))[0]
        z = z * np.interp(at, np.linspace(0, 1, len(loud)), loud)
        seq.append((u["i"], back))
        out = z.copy() if out is None else join(out, z, int(0.075 * SR))
    y = out[:int(secs * SR)]
    y = LC.f(y[None], "lowpass", top, 2)
    y = LC.f(y, "lowpass", top * 2.2, 1)[0]
    w = np.hanning(int(0.05 * SR))                      # no syllable jumps out and none drops away
    for _ in range(2):
        e = np.sqrt(np.convolve(y ** 2, w / w.sum(), "same") + 1e-9)
        y = y * np.clip((np.median(e) / e) ** 0.6, 0.5, 2.2)
    n = len(y)
    a, b = int(0.05 * SR), int(0.24 * SR)
    v = np.ones(n)
    v[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    v[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 1.5
    y = y * v
    return np.stack([y, y]) / np.abs(y).max(), seq


def backwards(k, a, d, r, top=1500):
    """A line as it was really spoken, run backwards with the mouth half shut. Only the gaps between words are taken out."""
    y = LC.speed(src(k)[None, int(a * SR):int((a + d) * SR)], r)[0][::-1]
    w = np.hanning(int(0.03 * SR))
    y = LC.f(y[None], "highpass", 75)[0].copy()
    e = np.sqrt(np.convolve(LC.f(y[None], "lowpass", 1200)[0] ** 2, w / w.sum(), "same") + 1e-12)
    on = (e > np.percentile(e, 90) * 0.22).astype(int)                 # the spoken stretches; the gaps between words go
    ed = np.flatnonzero(np.diff(np.concatenate([[0], on, [0]])))
    out = None
    for p, q in zip(ed[::2], ed[1::2]):
        if q - p > 0.07 * SR:
            z = y[p:q] / np.sqrt((y[p:q] ** 2).mean())
            out = z if out is None else join(out, z, int(0.05 * SR))
    y = LC.f(LC.f(out[None], "lowpass", top), "lowpass", top * 1.4, 1)[0]
    w = np.hanning(int(0.06 * SR))
    for _ in range(3):
        e = np.sqrt(np.convolve(y ** 2, w / w.sum(), "same") + 1e-9)
        y = y * np.clip((np.median(e) / e) ** 0.6, 0.5, 2.2)
    n = len(y); p, q = int(0.05 * SR), int(min(0.24, 0.35 * n / SR) * SR)
    y = y.copy(); y[:p] *= np.sin(np.linspace(0, np.pi / 2, p)) ** 2; y[-q:] *= np.cos(np.linspace(0, np.pi / 2, q)) ** 1.5
    return np.stack([y, y]) / np.abs(y).max()


def crowd(a, d, r, top=2200):
    """People speaking in tongues, as recorded: no words to begin with."""
    y = LC.speed(src("tongues")[None, int(a * SR):int((a + d) * SR)], r)
    y = LC.band(y, 80, top)[0]
    n = len(y); p, q = int(0.08 * SR), int(0.3 * SR)
    y[:p] *= np.linspace(0, 1, p); y[-q:] *= np.cos(np.linspace(0, np.pi / 2, q)) ** 1.5
    return np.stack([y, y]) / np.abs(y).max()


LINE = [("Jumbled", dict()), ("Jumbled, another line", dict(tune=(1.05, .95, 1.03, .92))), ("Jumbled and falling", dict(tune=(1.12, 1.04, .96, .88))), ("Jumbled, lips nearly shut", dict(top=850)),
        ("Jumbled, short", dict(secs=.65))]
BACK = {"bulwark": [("k_god1", .02, .95, 1.0, 1500), ("k_god2", .15, .85, .95, 1500), ("k_god2", 1.30, .85, .95, 900)], "billman": [("k_po", 1.12, .74, .74, 1500), ("k_an1", .0, 1.15, .92, 1500), ("k_po", .15, .66, .74, 1000)],
        "duelist": [("k_bs1", .0, .98, 1.0, 1700), ("k_bs3", .05, .95, .95, 1500), ("k_bs3", .30, .80, .95, 1000)], "pursuivant": [("k_dx", .02, 1.0, .97, 1500), ("k_dx", 3.98, 1.0, .92, 1000), ("k_dx", .10, .80, 1.02, 2000)],
        "alchemist": [("ct_male", .05, .90, .66, 1500), ("ct_male", .90, .90, .66, 1500), ("ct_male", 1.60, .70, .66, 950)], "elementalist": [("k_war", 1.60, .95, .90, 1500), ("k_war", 5.80, .95, .90, 1500), ("k_war", 12.0, .90, .88, 1000)],
        "oracle": [("k_spec", 2.22, 1.55, .82, 1500), ("k_spec", 8.08, .95, .82, 1500)], "hexweaver": [("ct_fem", .05, .70, .72, 1700), ("ct_fem", .45, .70, .72, 1500), ("ct_fem", .25, .70, .66, 1000)]}
SAID = ["Backwards, one real line", "Backwards, another", "Backwards, duller"]
#          recordings, speed
H = {"bulwark": (["k_god1", "k_god2"], .84), "billman": (["k_an1", "k_an2", "k_po"], .84), "duelist": (["k_bs1", "k_bs2", "k_bs3"], .96), "pursuivant": (["k_dx"], .97), "alchemist": (["ct_male"], .62),
     "elementalist": (["k_war"], .90), "oracle": (["k_spec"], .80), "hexweaver": (["ct_fem", "k_spec"], .74)}


def main():
    meta = []

    def put(h, i, text, y, s):
        L = "ABCDEFGHIJ"[i]
        p = "%s_jumble_%s.wav" % (h, L)
        LC.dsp.save(os.path.join(OUT, p), LC.build(y.shape[1] / SR, [(y, 0, 0)], -20, fade=0.02, top=10000, low=60))
        meta.append(dict(hero=h, name=h.capitalize(), sound="cast", take=L, text=text, path=p, src=s))
    for h, (ks, r) in H.items():
        U, med = syllables(ks, r)
        for i, (text, o) in enumerate(LINE):
            y, seq = jumble(ks, r, 11 * i + len(h), **o)
            put(h, i, text, y, ks)
        for i, q in enumerate(BACK[h]):
            put(h, len(LINE) + i, SAID[i], backwards(*q), [q[0]])
        print("%-13s %2d syllables, voice at %d Hz" % (h, len(U), med))
    for i, (text, a, d, r) in enumerate([("A few voices", 3.0, 1.0, 1.0), ("A few voices, later", 7.4, 1.0, 1.0), ("Lower", 11.0, .85, .82), ("Lower, later", 16.2, .85, .82), ("Lowest", 20.2, .70, .70), ("Short", 24.0, .62, .9), ("Longer", 27.5, 1.1, .85)]):
        put("vessel", i, text, crowd(a, d, r), ["tongues"])
    json.dump(meta, open(os.path.join(OUT, "jumbles.json"), "w"), indent=1, ensure_ascii=False)
    print(len(meta), "takes")


if __name__ == "__main__":
    main()
