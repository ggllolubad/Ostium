"""Objective measurements of a sound, so renders can be checked and matched against reference clips without ears.

python3 tools/audio/measure.py file.wav [more.wav ...]            print metrics
python3 tools/audio/measure.py --compare ref.wav cand.wav         print the gaps between two sounds
python3 tools/audio/measure.py --png out.png file.wav [...]       spectrogram + envelope sheet
"""
import argparse
import json
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import dsp  # noqa: E402

SR = dsp.SR
BANDS = [("sub", 20, 80), ("low", 80, 250), ("lowmid", 250, 800), ("mid", 800, 2500), ("presence", 2500, 6000),
         ("air", 6000, 20000)]


def metrics(a: np.ndarray) -> dict:
    mono = a.mean(axis=0)
    n = mono.size
    dur = n / SR
    env = np.abs(mono)
    win = max(1, int(0.005 * SR))
    env_s = np.convolve(env, np.ones(win) / win, mode="same")
    pk = float(env_s.max()) if n else 0.0
    pk_i = int(env_s.argmax()) if n else 0
    attack = decay40 = 0.0
    if pk > 0:
        above10 = np.where(env_s[:pk_i + 1] >= pk * 0.1)[0]
        above90 = np.where(env_s[:pk_i + 1] >= pk * 0.9)[0]
        if above10.size and above90.size:
            attack = (above90[0] - above10[0]) / SR
        after = np.where(env_s[pk_i:] >= pk * 0.01)[0]
        decay40 = (after[-1] / SR) if after.size else 0.0
    spec = np.abs(np.fft.rfft(mono * np.hanning(n))) ** 2 if n > 16 else np.zeros(2)
    freqs = np.fft.rfftfreq(n, 1 / SR) if n > 16 else np.zeros(2)
    tot = spec.sum() + 1e-20
    centroid = float((freqs * spec).sum() / tot)
    cum = np.cumsum(spec) / tot
    rolloff = float(freqs[min(len(freqs) - 1, np.searchsorted(cum, 0.85))])
    bands = {}
    for name, lo, hi in BANDS:
        m = (freqs >= lo) & (freqs < hi)
        bands[name] = round(float(spec[m].sum() / tot * 100), 1)
    mid = (a[0] + a[1]) / 2
    side = (a[0] - a[1]) / 2
    width = float(np.sqrt((side ** 2).mean()) / (np.sqrt((mid ** 2).mean()) + 1e-12))
    rms = float(np.sqrt((mono ** 2).mean())) if n else 0.0
    crest = float(20 * np.log10((np.abs(mono).max() + 1e-12) / (rms + 1e-12)))
    # spectral flatness: 1 = noise-like, 0 = tonal
    flat = float(np.exp(np.mean(np.log(spec[1:] + 1e-20))) / (np.mean(spec[1:]) + 1e-20)) if n > 16 else 0.0
    return {
        "dur_s": round(dur, 3), "lufs": round(dsp.lufs(a), 1), "true_peak_db": round(dsp.true_peak_db(a), 1),
        "attack_ms": round(attack * 1000, 1), "ring_s": round(decay40, 3), "crest_db": round(crest, 1),
        "centroid_hz": round(centroid), "rolloff85_hz": round(rolloff), "flatness": round(flat, 3),
        "width": round(width, 2), "bands_pct": bands,
    }


def compare(ref: dict, cand: dict) -> list:
    """Plain-language gaps from candidate to reference, biggest first."""
    out = []

    def rel(k, label, unit, tol):
        r, c = ref[k], cand[k]
        if r and abs(c - r) / (abs(r) + 1e-9) > tol:
            out.append((abs(c - r) / (abs(r) + 1e-9), "%s: %s%s vs ref %s%s" % (label, c, unit, r, unit)))
    rel("attack_ms", "attack", " ms", 0.5)
    rel("ring_s", "ring-out", " s", 0.3)
    rel("centroid_hz", "brightness (centroid)", " Hz", 0.25)
    rel("width", "stereo width", "", 0.4)
    rel("crest_db", "punch (crest)", " dB", 0.2)
    for name, _, _ in BANDS:
        r, c = ref["bands_pct"][name], cand["bands_pct"][name]
        if abs(c - r) > 6:
            out.append((abs(c - r) / 10, "%s band: %s%% vs ref %s%%" % (name, c, r)))
    out.sort(key=lambda x: -x[0])
    return [t for _, t in out]


def sheet(paths: list, out_png: str) -> None:
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    import librosa
    import librosa.display
    fig, axes = plt.subplots(len(paths), 2, figsize=(12, 2.4 * len(paths)), squeeze=False)
    for i, p in enumerate(paths):
        a = dsp.load(p)
        mono = a.mean(axis=0)
        S = librosa.amplitude_to_db(np.abs(librosa.stft(mono, n_fft=2048, hop_length=256)), ref=np.max)
        librosa.display.specshow(S, sr=SR, hop_length=256, x_axis="time", y_axis="log", ax=axes[i][0], cmap="magma")
        axes[i][0].set_title(os.path.basename(p)[:60], fontsize=8)
        t = np.arange(mono.size) / SR
        axes[i][1].plot(t, 20 * np.log10(np.abs(mono) + 1e-6), lw=0.4)
        axes[i][1].set_ylim(-70, 0)
        m = metrics(a)
        axes[i][1].set_title("LUFS %s  atk %sms  ring %ss  cen %sHz" % (m["lufs"], m["attack_ms"], m["ring_s"], m["centroid_hz"]), fontsize=8)
    fig.tight_layout()
    fig.savefig(out_png, dpi=90)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("files", nargs="+")
    ap.add_argument("--compare", action="store_true", help="first file is the reference")
    ap.add_argument("--png")
    args = ap.parse_args()
    if args.png:
        sheet(args.files, args.png)
        print("wrote", args.png)
        return
    ms = [metrics(dsp.load(f)) for f in args.files]
    if args.compare:
        for f, m in zip(args.files[1:], ms[1:]):
            print(os.path.basename(f))
            for line in compare(ms[0], m) or ["close to the reference on every measure"]:
                print("  ", line)
        return
    for f, m in zip(args.files, ms):
        print(os.path.basename(f), json.dumps(m))


if __name__ == "__main__":
    main()
