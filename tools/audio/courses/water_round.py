"""Puts the second-pass water hits first in round 48's water hit row. python3 water_round.py OUT_DIR LISTEN_DIR"""
import json, os, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import dsp, measure  # noqa: E402
out, W = sys.argv[1:3]
parts, n, vs = [], 0, []
for t in json.load(open(os.path.join(out, "meta.json"))):
    x = dsp.load(t["path"]); q = measure.metrics(x)
    vs.append(dict(name="New %d" % t["take"], text=t["text"], file="audio/r50.flac#%.5f,%.5f" % (n / 48000, x.shape[1] / 48000),
                   dur=round(x.shape[1] / 48000, 3), lufs=q["lufs"], attack_ms=q["attack_ms"], centroid=q["centroid_hz"], ring=0))
    parts += [x, np.zeros((2, 4800))]; n += x.shape[1] + 4800
sf.write(os.path.join(W, "audio/r50.flac"), np.concatenate(parts, 1).T, 48000, format="FLAC", subtype="PCM_16")
R = json.load(open(os.path.join(W, "rounds.json")))
e = next(e for r in R if r["id"] == "48" for e in r["events"] if e["id"] == "hit.water")
e["variants"] = vs + [v for v in e["variants"] if not v["name"].startswith("New ")]
e["note"] = "New 1 to 6 are the rework: less punch, more splash, with water running off them. A to E are the first tries."
json.dump(R, open(os.path.join(W, "rounds.json"), "w"), indent=1, ensure_ascii=False)
