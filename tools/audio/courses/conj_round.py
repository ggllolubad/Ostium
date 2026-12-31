"""Puts the second-pass Conjunction takes first in round 49 and opens the page on it; the hits played before each
Conjunction are the ones now in the game. python3 conj_round.py OUT_DIR LISTEN_DIR   (from the repository root)"""
import json, os, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import dsp, measure  # noqa: E402
out, W = sys.argv[1:3]
parts, n, vs = [], 0, {}


def add(x):
    global n
    s = "audio/r52.flac#%.5f,%.5f" % (n / 48000, x.shape[1] / 48000)
    parts.extend([x, np.zeros((2, 4800))]); n += x.shape[1] + 4800
    return s


for t in json.load(open(os.path.join(out, "meta.json"))):
    x = dsp.load(os.path.join(out, os.path.basename(t["path"]))); q = measure.metrics(x)
    vs.setdefault(t["event"], []).append(dict(name=t["name"], text=t["text"], file=add(x), dur=round(x.shape[1] / 48000, 3),
                                              lufs=q["lufs"], attack_ms=q["attack_ms"], centroid=q["centroid_hz"], ring=0))
R = json.load(open(os.path.join(W, "rounds.json")))
r = next(r for r in R if r["id"] == "49")
key = lambda k: tuple(sorted(k.split(".")[1].split("+")))
new = {key(k): v for k, v in vs.items()}
for e in r["events"]:
    if key(e["id"]) in new:
        e["variants"] = new.pop(key(e["id"])) + [v for v in e["variants"] if not v["name"].startswith(("New ", "Deep "))]
        void = "void" in e["id"]
        e["note"] = ("Deep 1 and 2 are New 1 and 2 with a lower, heavier pull. " if void else "") + "New 1 and 2 follow the steps of the new effect and use the course sounds you chose. A to D are the first tries."
assert not new, new
E = json.load(open("data/audio_events.json"))["events"]
for k in r["extras"]:
    r["extras"][k] = add(dsp.load("assets/audio/" + E["hit." + k.split()[1]]["files"][0]))
r["brief"] = ("All fifteen Conjunctions. Each button at the top plays one of your chosen course hits followed by its Conjunction, as in a fight. "
              "\"New\" takes are built from your course picks and follow the new effects step by step.")
for q in R:
    if q["id"] in ("48", "49"): q["open"] = q["id"] == "49"
sf.write(os.path.join(W, "audio/r52.flac"), np.concatenate(parts, 1).T, 48000, format="FLAC", subtype="PCM_16")
json.dump(R, open(os.path.join(W, "rounds.json"), "w"), indent=1, ensure_ascii=False)
