"""Checks that the music doesn't all sound alike (Cole, 2026-12-03: "be careful to not get too locked into one
sound"). For every rendered music event: tonal centre (chroma), timbre (MFCC means), brightness, pulse density and
tempo. Reports the closest pairs across different places, and how spread each feature is.

python3 tools/audio/music_variety.py [--top 25]
"""
import argparse
import json
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import config  # noqa: E402


def features(path):
    import librosa
    y, sr = librosa.load(path, sr=22050, mono=True, duration=60)
    chroma = librosa.feature.chroma_cqt(y=y, sr=sr).mean(1)
    chroma = chroma / (np.linalg.norm(chroma) + 1e-9)
    mf = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13)
    cen = float(librosa.feature.spectral_centroid(y=y, sr=sr).mean())
    on = librosa.onset.onset_detect(y=y, sr=sr)
    return {"chroma": chroma, "mfcc": mf.mean(1)[1:], "mfcc_sd": mf.std(1)[1:], "centroid": cen,
            "onsets_per_s": len(on) / (len(y) / sr)}


def place(ev):
    parts = ev.split(".")
    return parts[2] if len(parts) > 2 and parts[1] != "ruler" else ev


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--top", type=int, default=25)
    a = ap.parse_args()
    inv = json.load(open(config.EVENTS_JSON))["events"]
    evs = [k for k, v in inv.items() if k.startswith("mus.") and v.get("files")]
    F = {}
    for ev in evs:
        F[ev] = features(os.path.join(config.GAME_AUDIO_DIR, inv[ev]["files"][0]))
    keys = sorted(F)
    X = []
    for k in keys:
        f = F[k]
        X.append(np.concatenate([f["chroma"] * 3, f["mfcc"] / 40.0, f["mfcc_sd"] / 40.0,
                                 [f["centroid"] / 1000.0, f["onsets_per_s"] / 2.0]]))
    X = np.array(X)
    X = (X - X.mean(0)) / (X.std(0) + 1e-9)
    D = np.sqrt(((X[:, None, :] - X[None, :, :]) ** 2).sum(-1))
    pairs = []
    for i in range(len(keys)):
        for j in range(i + 1, len(keys)):
            same_world = keys[i].split(".")[-1] == keys[j].split(".")[-1]
            pairs.append((D[i, j], keys[i], keys[j], same_world))
    pairs.sort()
    print("closest pairs from different worlds or places (distance; median pair %.2f):" % np.median(D[np.triu_indices(len(keys), 1)]))
    n = 0
    for d, x, y, same in pairs:
        if same:
            continue
        print("  %.2f  %s  ~  %s" % (d, x, y))
        n += 1
        if n >= a.top:
            break
    cen = np.array([F[k]["centroid"] for k in keys])
    ons = np.array([F[k]["onsets_per_s"] for k in keys])
    print("brightness (centroid Hz): min %.0f  median %.0f  max %.0f" % (cen.min(), np.median(cen), cen.max()))
    print("pulse (onsets per s):     min %.2f  median %.2f  max %.2f" % (ons.min(), np.median(ons), ons.max()))
    # which tonal centre each piece leans on
    names = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"]
    tops = {}
    for k in keys:
        tops.setdefault(names[int(np.argmax(F[k]["chroma"]))], []).append(k)
    print("strongest pitch class:", {n: len(v) for n, v in sorted(tops.items(), key=lambda kv: -len(kv[1]))})


if __name__ == "__main__":
    main()
