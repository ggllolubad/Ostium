"""Round 50 of the Listening Room: the physical hits. python3 round.py OUT_DIR LISTEN_DIR   (from the repository root)"""
import json, os, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import dsp, measure  # noqa: E402
out, W = sys.argv[1:3]
E = json.load(open("data/audio_events.json"))["events"]
NOW = {"hit.fist": "hit.blunt", "hit.hammer": "hit.blunt", "hit.staff": "hit.blunt", "hit.crush": "hit.blunt", "hit.nip": "hit.bite"}
parts, n, ev = [], 0, {}


def var(name, text, path):
    global n
    x = dsp.load(path); q = measure.metrics(x)
    v = dict(name=name, text=text, file="audio/r53.flac#%.5f,%.5f" % (n / 48000, x.shape[1] / 48000), dur=round(x.shape[1] / 48000, 3),
             lufs=q["lufs"], attack_ms=q["attack_ms"], centroid=q["centroid_hz"], ring=0)
    parts.extend([x, np.zeros((2, 4800))]); n += x.shape[1] + 4800
    return v


SHORT = {"hit.fist": "Fist", "hit.hammer": "Hammer", "hit.staff": "Staff", "hit.crush": "Giant", "hit.blade": "Blade", "hit.pierce": "Spear or dagger", "hit.bite": "Big bite",
         "hit.nip": "Swarm bite", "hit.claw": "Claw", "hit.lash": "Whip", "hit.blocked": "Blocked", "hit.zero": "No damage"}
for m in json.load(open(os.path.join(out, "meta.json"))):
    k = m["event"]
    if k not in ev:
        st = k.startswith("struck")
        name = "On " + k.split(".")[1] if st else SHORT[k]
        ev[k] = dict(id=k, desc="%s (%s)" % (name, m["desc"].replace(" (", ": ").replace(")", "")), bus="SFX", context="combat", pitch=[.96, 1.04], vol_jitter_db=1.5, variants=[], part=k,
                     note="What gets struck. It plays quietly over the weapon's hit, so press + on it and on a hit to hear the two together." if st else
                          "Keep two or three: this is heard over and over." if k not in ("hit.blocked", "hit.zero") else "Keep one or two.")
    ev[k]["variants"].append(var("Take " + m["take"], m["text"], os.path.join(out, m["path"])))
for k, e in ev.items():
    if not k.startswith("struck"):
        src = NOW.get(k, k); fs = E[src]["files"]
        for i, f in enumerate(fs):
            e["variants"].append(var("Now" if len(fs) == 1 else "Now %d" % (i + 1), "In the game now" + (" (shared by all of these)" if k in NOW else ""), "assets/audio/" + f))
evs = [ev[k] for k in ev]
P = [("Sword on plate", "blade", "plate"), ("Sword on bone", "blade", "bone"), ("Hammer on plate", "hammer", "plate"), ("Hammer on stone", "hammer", "stone"), ("Staff on cloth", "staff", "cloth"),
     ("Fist on flesh", "fist", "flesh"), ("Spear on slime", "pierce", "slime"), ("Dagger on cloth", "pierce", "cloth"), ("Claws on wood", "claw", "wood"), ("Great jaws on plate", "bite", "plate"),
     ("Swarm on cloth", "nip", "cloth"), ("Whip on flesh", "lash", "flesh"), ("Giant on plate", "crush", "plate"), ("Hammer on a machine", "hammer", "metal"), ("Sword on shell", "blade", "shell"),
     ("Staff on ice", "staff", "ice"), ("Sword through a ghost", "blade", "spirit")]
F = [dict(name=a, parts=[["hit." + b, 0], ["struck." + c_, .01]]) for a, b, c_ in P]
F.append(dict(name="A fight: eight blows", parts=sum([[["hit." + b, i * .75], ["struck." + c_, i * .75 + .01]] for i, (_, b, c_) in enumerate([P[0], P[5], P[3], P[8], P[6], P[9], P[4], P[12]])], [])))
F.append(dict(name="Hit, hit, blocked, hit", parts=[["hit.blade", 0], ["struck.plate", .01], ["hit.blade", .7], ["struck.plate", .71], ["hit.blocked", 1.4], ["hit.blade", 2.1], ["struck.plate", 2.11]]))
R = json.load(open(os.path.join(W, "rounds.json")))
R = [r for r in R if r["id"] != "50"]
for r in R:
    r.pop("open", None)
R.append(dict(id="50", title="Hits: weapons, and what they land on", date="2026-12-30", events=evs, extras={}, fights=F, jump=True, open=True,
              names={e["id"]: e["desc"].split("(")[0].strip() for e in evs},
              brief="Every physical hit, now in two layers: what strikes, and what it lands on. Today 178 fighters share one thud and it sounds the same on plate, bone or slime. "
                    "The first ten rows are weapons, the next eleven are bodies, then blocked hits and hits that do nothing."))
R.sort(key=lambda r: r["id"])
sf.write(os.path.join(W, "audio/r53.flac"), np.concatenate(parts, 1).T, 48000, format="FLAC", subtype="PCM_16")
json.dump(R, open(os.path.join(W, "rounds.json"), "w"), indent=1, ensure_ascii=False)
print(len(evs), "rows", sum(len(e["variants"]) for e in evs), "takes", os.path.getsize(os.path.join(W, "audio/r53.flac")) / 1e6)
