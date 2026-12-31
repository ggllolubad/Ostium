"""Round 51 of the Listening Room: the physical hits, second pass. python3 round.py OUT_DIR LISTEN_DIR   (from the repository root)"""
import json, os, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import dsp, measure  # noqa: E402
out, W = sys.argv[1:3]
E = json.load(open("data/audio_events.json"))["events"]
NOW = {"hit.fist": ["hit.blunt"], "hit.hammer": ["hit.blunt"], "hit.staff": ["hit.blunt"], "hit.crush": ["hit.blunt"], "hit.swarm": ["hit.bite"], "hit.sword": ["hit.blade"], "hit.axe": ["hit.blade"],
       "hit.dagger": ["hit.pierce"], "hit.spear": ["hit.pierce"], "hit.pincer": ["hit.claw"], "hit.tentacle": ["hit.lash"]}
parts, n, ev = [], 0, {}


def var(name, text, path):
    global n
    x = dsp.load(path); q = measure.metrics(x)
    v = dict(name=name, text=text, file="audio/r54.flac#%.5f,%.5f" % (n / 48000, x.shape[1] / 48000), dur=round(x.shape[1] / 48000, 3),
             lufs=q["lufs"], attack_ms=q["attack_ms"], centroid=q["centroid_hz"], ring=0)
    parts.extend([x, np.zeros((2, 4800))]); n += x.shape[1] + 4800
    return v


for m in json.load(open(os.path.join(out, "meta.json")))["takes"]:
    k = m["event"]
    if k not in ev:
        ev[k] = dict(id=k, desc="%s (%s)" % (m["name"], m["desc"]), bus="SFX", context="combat", pitch=[.96, 1.04], vol_jitter_db=1.5, variants=[], part=k,
                     note="Keep as many as you like. The game rotates through them.")
    ev[k]["variants"].append(var("Take " + m["take"], m["text"], os.path.join(out, m["path"])))
for k, e in ev.items():
    fs = [f for s_ in NOW.get(k, [k]) for f in E[s_]["files"]]
    for i, f in enumerate(fs):
        e["variants"].append(var("Now" if len(fs) == 1 else "Now %d" % (i + 1), "In the game now", "assets/audio/" + f))
evs = [ev[k] for k in ev]
nm = {e["id"]: e["desc"].split("(")[0].strip() for e in evs}
kinds = [k for k in ev if k not in ("hit.blocked", "hit.zero")]
row = lambda ks, gap=.8: [[k, round(i * gap, 2)] for i, k in enumerate(ks)]
F = [dict(name="All fourteen, one after another", parts=row(kinds, .95)),
     dict(name="Fist, hammer, staff, giant", parts=row(["hit.fist", "hit.hammer", "hit.staff", "hit.crush"], .95)),
     dict(name="Sword, axe, dagger, spear", parts=row(["hit.sword", "hit.axe", "hit.dagger", "hit.spear"], .9)),
     dict(name="Jaws, swarm, claws, pincers", parts=row(["hit.bite", "hit.swarm", "hit.claw", "hit.pincer"], .9)),
     dict(name="Whip, tentacle, blocked, no damage", parts=row(["hit.lash", "hit.tentacle", "hit.blocked", "hit.zero"], .9))]
F += [dict(name=nm[k] + ", three times", parts=row([k] * 3, .75)) for k in kinds]
R = json.load(open(os.path.join(W, "rounds.json")))
R = [r for r in R if r["id"] != "51"]
for r in R:
    r.pop("open", None)
R.append(dict(id="51", title="Hits: every attack its own sound", date="2026-12-30", events=evs, extras={}, fights=F, jump=True, open=True,
              names=nm,
              brief="Rebuilt from your notes. No recording is used by more than one kind of attack, and the layer for what gets hit is gone. Every kind has its own shape: a dagger is two ticks, "
                    "claws are three rips, a whip hisses and then cracks. Takes inside a row are close relatives, eight in most, so you can pick the best of each."))
R.sort(key=lambda r: r["id"])
sf.write(os.path.join(W, "audio/r54.flac"), np.concatenate(parts, 1).T, 48000, format="FLAC", subtype="PCM_16")
json.dump(R, open(os.path.join(W, "rounds.json"), "w"), indent=1, ensure_ascii=False)
print(len(evs), "rows", sum(len(e["variants"]) for e in evs), "takes", os.path.getsize(os.path.join(W, "audio/r54.flac")) / 1e6)
