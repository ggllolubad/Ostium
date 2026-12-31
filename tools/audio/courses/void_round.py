"""Puts the second-pass void takes first in round 48's void rows. python3 void_round.py OUT_DIR LISTEN_DIR"""
import json, os, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import dsp, measure  # noqa: E402
out, W = sys.argv[1:3]
parts, n, vs = [], 0, {}
for t in json.load(open(os.path.join(out, "meta.json"))):
    x = dsp.load(os.path.join(out, os.path.basename(t["path"]))); q = measure.metrics(x)
    vs.setdefault(t["event"], []).append(dict(name=t["name"], text=t["text"], file="audio/r51.flac#%.5f,%.5f" % (n / 48000, x.shape[1] / 48000),
                   dur=round(x.shape[1] / 48000, 3), lufs=q["lufs"], attack_ms=q["attack_ms"], centroid=q["centroid_hz"], ring=0))
    parts += [x, np.zeros((2, 4800))]; n += x.shape[1] + 4800
sf.write(os.path.join(W, "audio/r51.flac"), np.concatenate(parts, 1).T, 48000, format="FLAC", subtype="PCM_16")
NOTE = {"hit.void": "Deep 1 and 2 are New 1 with a lower pull. New 1 to 6 follow the new effect: it bursts outward, drags everything in and snaps shut. A to E are the first tries.",
        "cast.void": "New 1 to 3 are the hole held in his hand, drawing air in. A to D are the first tries.",
        "travel.void": "New 1 to 3 are the hole crossing the room. A to C are the first tries."}
R = json.load(open(os.path.join(W, "rounds.json")))
for e in next(r for r in R if r["id"] == "48")["events"]:
    if e["id"] in vs:
        vs[e["id"]].sort(key=lambda v: not v["name"].startswith("Deep"))
        e["variants"] = vs[e["id"]] + [v for v in e["variants"] if not v["name"].startswith(("New ", "Deep "))]
        e["note"] = NOTE[e["id"]]
json.dump(R, open(os.path.join(W, "rounds.json"), "w"), indent=1, ensure_ascii=False)
