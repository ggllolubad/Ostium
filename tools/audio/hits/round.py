"""Round 52 of the Listening Room: the hits Cole sent back, each now a single sound. python3 round.py OUT_DIR LISTEN_DIR   (from the repository root)"""
import json, os, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import dsp, measure  # noqa: E402
out, W = sys.argv[1:3]
parts, n, ev, extras, nm = [], 0, {}, {}, {}


def clip(path):
    global n
    x = dsp.load(path)
    f = "audio/r55.flac#%.5f,%.5f" % (n / 48000, x.shape[1] / 48000)
    parts.extend([x, np.zeros((2, 4800))]); n += x.shape[1] + 4800
    return x, f


for m in json.load(open(os.path.join(out, "meta.json")))["takes"]:
    k = m["event"]; nm[k] = m["name"]
    if m["picked"]:
        if k not in extras:
            extras[k] = clip(os.path.join(out, m["path"]))[1]
        continue
    if k not in ev:
        ev[k] = dict(id=k, desc="%s (%s)" % (m["name"], m["desc"]), bus="SFX", context="combat", pitch=[.96, 1.04], vol_jitter_db=1.5, variants=[], part=k,
                     note="Keep as many as you like. The game rotates through them.")
    x, f = clip(os.path.join(out, m["path"])); q = measure.metrics(x)
    ev[k]["variants"].append(dict(name="Take " + m["take"], text=m["text"], file=f, dur=round(x.shape[1] / 48000, 3), lufs=q["lufs"], attack_ms=q["attack_ms"], centroid=q["centroid_hz"], ring=0))
order = ["hit.dagger", "hit.spear", "hit.bite", "hit.claw", "hit.pincer", "hit.lash", "hit.tentacle", "hit.blocked", "hit.zero"]
evs = [ev[k] for k in order]
row = lambda ks, gap=.8: [[k, round(i * gap, 2)] for i, k in enumerate(ks)]
all14 = ["hit.fist", "hit.hammer", "hit.staff", "hit.crush", "hit.sword", "hit.axe", "hit.dagger", "hit.spear", "hit.bite", "hit.swarm", "hit.claw", "hit.pincer", "hit.lash", "hit.tentacle"]
F = [dict(name="All fourteen, with your picks", parts=row(all14, .95)),
     dict(name="Blades: sword, axe, dagger, spear", parts=row(["hit.sword", "hit.axe", "hit.dagger", "hit.spear"], .9)),
     dict(name="Beasts: jaws, claws, pincers, tentacle", parts=row(["hit.bite", "hit.claw", "hit.pincer", "hit.tentacle"], .9))]
F += [dict(name=nm[k] + ", three times", parts=row([k] * 3, .75)) for k in order]
R = [r for r in json.load(open(os.path.join(W, "rounds.json"))) if r["id"] != "52"]
for r in R:
    r.pop("open", None)
R.append(dict(id="52", title="Hits: one sound each", date="2026-12-30", events=evs, extras=extras, fights=F, jump=True, open=True, names=nm,
              brief="Every hit here is now one sound, start to finish. The layers all land at the same instant and fall away together, and none has a second part after a pause. "
                    "Your picks for fist, hammer, staff, giant, sword, axe and swarm are settled, so they only play in the buttons that mix kinds."))
R.sort(key=lambda r: r["id"])
sf.write(os.path.join(W, "audio/r55.flac"), np.concatenate(parts, 1).T, 48000, format="FLAC", subtype="PCM_16")
json.dump(R, open(os.path.join(W, "rounds.json"), "w"), indent=1, ensure_ascii=False)
print(len(evs), "rows", sum(len(e["variants"]) for e in evs), "takes", os.path.getsize(os.path.join(W, "audio/r55.flac")) / 1e6, sorted(extras))
