"""Foe voices (from 2026-12-31): how each foe sounds when it strikes, is hurt and dies. One animal or creature per foe, never shared.

A voice is one recording of one breath, played slower for a bigger body or faster for a smaller one. Nothing is glued together,
reversed or run through a pitch shifter. Batches: 1 hounds and bears.

python3 build.py SRC_DIR OUT_DIR      (sel.json: key to file)
"""
import importlib.util
import json
import os
import sys

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
UP = os.path.dirname(HERE)
sys.path[:0] = [UP, os.path.join(UP, "lightning_clean"), os.path.join(UP, "hits")]
_s = importlib.util.spec_from_file_location("lc", os.path.join(UP, "lightning_clean", "build.py"))
LC = importlib.util.module_from_spec(_s)
_s.loader.exec_module(LC)

SR = 48000
LUFS = {"attack": -17, "hurt": -19, "death": -17}
_c = {}


def env(y, ms):
    w = np.hanning(int(ms / 1000 * SR))
    return np.sqrt(np.convolve((LC.band(y, 80, 9000) ** 2).mean(0), w / w.sum(), "same") + 1e-9)


def swells(y, rise=6, near=14):
    """How many separate cries are heard: the loudness (70 ms) climbs back by `rise` dB. The flutter inside one growl does not count."""
    e = 20 * np.log10(env(np.pad(y, ((0, 0), (2400, 2400))), 70)[::240])
    top, c, d, up, out = e.max(), -200, 200, True, 0
    for v in e:
        if up:
            c = max(c, v)
            if v < c - rise:
                out += c > top - near
                up, d = False, v
        else:
            d = min(d, v)
            if v > d + rise:
                up, c = True, v
    return out + (up and c > top - near)


def single(y, most=10):
    """One swell: where the voice sags and comes back it is held level, so it is heard as one breath."""
    for _ in range(3):
        e = env(y, 70)
        p = int(np.argmax(e))
        t = np.concatenate([np.maximum.accumulate(e[:p]), np.maximum.accumulate(e[p:][::-1])[::-1]])
        g = np.minimum(t / e, 10 ** (most / 20))
        y = y * np.convolve(np.pad(g, 720, "edge"), np.ones(1441) / 1441, "valid")[None]
    return y


def share(y, below):
    X = (np.abs(np.fft.rfft(y.mean(0))) ** 2)
    f = np.fft.rfftfreq(y.shape[1], 1 / SR)
    return X[f < below].sum() / X.sum()


def tame(y, most=0.4, at=230):
    """Rumble that small speakers cannot play is turned down until at most `most` of the sound is under `at` Hz."""
    if share(y, at) <= most:
        return y
    X = np.fft.rfft(y)
    f = np.fft.rfftfreq(y.shape[1], 1 / SR)
    lo = 1 / (1 + (f / at) ** 6)
    a, b = 0.02, 1.0
    for _ in range(18):
        g = (a + b) / 2
        a, b = (g, b) if share(np.fft.irfft(X * (1 - (1 - g) * lo), y.shape[1]), at) < most else (a, g)
    return np.fft.irfft(X * (1 - (1 - a) * lo), y.shape[1])


def cut(k, a, d, r=1.0, out=None, rise=None, lo=55, hi=11000):
    if k not in _c:
        x, _ = sf.read(os.path.join(SRC, k + ".flac"), always_2d=True)
        x = x.T.astype(np.float64)
        m = x[0] if len(x) > 1 and np.abs(x[1]).max() < 1e-4 else x.mean(0)
        _c[k] = np.stack([m, m])   # it stands in one place; the game puts it there
    y = _c[k][:, max(0, int(a * SR)):int((a + d) * SR)]
    y = LC.band(LC.speed(y, r), lo, hi)
    if swells(y) > 1:
        y = single(y)
    if swells(y) > 1:
        y = single(y, 20)
    e = env(y, 40)
    y = y[:, max(0, int(np.argmax(e > e.max() * 0.22)) - 960):]   # no quiet lead-in: it speaks when it moves
    n = y.shape[1]
    f = min(n, int((out if out else min(0.16, 0.4 * n / SR)) * SR))
    u = int((rise or 0.012) * SR)
    e = np.ones(n)
    e[:u] = np.sin(np.linspace(0, np.pi / 2, u)) ** 2
    e[-f:] *= np.cos(np.linspace(0, np.pi / 2, f)) ** 1.5
    y = y * e
    return y / (np.abs(y).max() + 1e-9)


# foe: (name, how it sounds, {sound: [(what it is, recording, second, length, speed, fade out, fade in)]})
F = json.load(open(os.path.join(HERE, "foes.json")))
# judged before tame() existed: these stay exactly as he heard them
JUDGED = {h for r in ("57", "58", "59") for h in json.load(open(os.path.join(HERE, "picks.json"))).get(r, {})}


def main():
    global SRC
    SRC, OUT = sys.argv[1:3]
    only = sys.argv[3:]
    meta, bad, used = [], [], {}
    for h, q in F.items():
        for s, takes in q["sounds"].items():
            for i, t in enumerate(takes):

                if only and h not in only:
                    continue
                y = cut(*t[1:])
                if h not in JUDGED:
                    y = tame(y)
                    for q2 in (10, 20):
                        if swells(y) > 1:
                            y = single(y, q2)
                n = y.shape[1] / SR
                L = "ABCDEFGHIJKL"[i]
                p = "%s_%s_%s.wav" % (h, s, L)
                z = LC.build(n, [(y, 0, 0)], LUFS[s], fade=0.02, top=11000, low=45)
                LC.dsp.save(os.path.join(OUT, p), z)
                c = swells(z)
                if c != 1:
                    bad.append("%s %d" % (p[:-4], c))
                e = env(z, 40)
                meta.append(dict(foe=h, name=q["name"], who=q["who"], say=q.get("say"), sound=s, take=L, text=t[0], path=p, src=[t[1]], dur=round(n, 2),
                                 peak_ms=int(np.argmax(e) / SR * 1000), onset_ms=int(np.argmax(e > e.max() * 0.25) / SR * 1000)))
    json.dump(meta, open(os.path.join(OUT, "meta.json"), "w"), indent=1, ensure_ascii=False)
    print(len(meta), "takes;", len(bad), "with a second cry:", "; ".join(bad))


if __name__ == "__main__":
    main()
