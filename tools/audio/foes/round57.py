"""Round 57 of the Listening Room: the first foe voices, eight hounds and two bears.
python3 round57.py FOES_OUT LISTEN_DIR   (from the repository root)"""
import json, os, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import dsp, measure  # noqa: E402
fo, W = sys.argv[1:3]
OUT = "audio/r60.flac"
parts, n, ev, nm, extras = [], 0, [], {}, {}


def clip(path):
    global n
    x = dsp.load(path)
    f = OUT + "#%.5f,%.5f" % (n / 48000, x.shape[1] / 48000)
    parts.extend([x, np.zeros((2, 4800))]); n += x.shape[1] + 4800
    return x, f


M = json.load(open(os.path.join(fo, "meta.json")))
E = json.load(open("data/audio_events.json"))
foes = list(dict.fromkeys(m["foe"] for m in M))
N = {m["foe"]: m["name"] for m in M}
SAY = {"attack": "strikes", "hurt": "is hurt", "death": "dies"}
for h in foes:
    for s in ("attack", "hurt", "death"):
        T = [m for m in M if m["foe"] == h and m["sound"] == s]
        k = "voice.%s.%s" % (h, s); nm[k] = "%s %s" % (N[h], SAY[s])
        vs = []
        for m in T:
            x, f = clip(os.path.join(fo, m["path"])); q = measure.metrics(x)
            vs.append(dict(name="Take " + m["take"], text=m["text"], file=f, dur=round(x.shape[1] / 48000, 3), lufs=q["lufs"], attack_ms=q["attack_ms"], centroid=q["centroid_hz"], ring=0))
        ev.append(dict(id=k, desc="%s (%s)" % (nm[k], T[0]["who"]), bus="SFX", context="combat", pitch=[.95, 1.05], vol_jitter_db=1.0, variants=vs, part=k, note="Keep as many as you like. The game rotates through them."))
for k in ("bite", "claw", "sword", "hammer"):
    extras["blow " + k] = clip("assets/audio/" + E["events"]["hit." + k]["files"][0])[1]; nm["blow " + k] = "%s hit" % k
F = [dict(name="All ten strike, one after another", parts=[["voice.%s.attack" % h, round(i * 1.25, 2)] for i, h in enumerate(foes)]),
     dict(name="All ten are hurt, one after another", parts=[["voice.%s.hurt" % h, round(i * .9, 2)] for i, h in enumerate(foes)])]
for i, h in enumerate(foes):
    F.append(dict(name="%s: strikes, is hit, dies" % N[h], parts=[["voice.%s.attack" % h, 0], ["blow " + E["weapons"].get(h, "bite"), .34], ["blow " + ("sword", "hammer")[i % 2], 1.6], ["voice.%s.hurt" % h, 1.66], ["voice.%s.death" % h, 2.8]]))
for q in F:
    for p in q["parts"]:
        assert p[0] in nm, p
R = [r for r in json.load(open(os.path.join(W, "rounds.json"))) if r["id"] != "57"]
for r in R:
    r.pop("open", None)
R.append(dict(id="57", title="Foe voices: hounds and bears", date="2026-12-31", events=ev, extras=extras, fights=F, jump=True, open=True, names=nm,
              brief="Ten foes, each with an animal of its own that no other foe uses. Every take is one cry, from one recording, played slower for a bigger body or faster for a smaller one. "
                    "Listen first for whether it is the right animal, then keep the takes you like. If a foe sounds like the wrong creature, say so in the notes on its first row."))
R.sort(key=lambda r: r["id"])
sf.write(os.path.join(W, OUT), np.concatenate(parts, 1).T, 48000, format="FLAC", subtype="PCM_16")
json.dump(R, open(os.path.join(W, "rounds.json"), "w"), indent=1, ensure_ascii=False)
print(len(ev), "rows", sum(len(e["variants"]) for e in ev), "takes", round(os.path.getsize(os.path.join(W, OUT)) / 1e6, 1), "MB")
