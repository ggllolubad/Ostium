"""Round 56 of the Listening Room: spell voices matched to each hero's own strikes and hurts, and what is still open from before.
python3 round56.py VOICES_OUT LISTEN_DIR   (from the repository root)"""
import json, os, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import dsp, measure  # noqa: E402
vo, W = sys.argv[1:3]
parts, n, ev, nm, extras = [], 0, [], {}, {}


def clip(path):
    global n
    x = dsp.load(path)
    f = "audio/r59.flac#%.5f,%.5f" % (n / 48000, x.shape[1] / 48000)
    parts.extend([x, np.zeros((2, 4800))]); n += x.shape[1] + 4800
    return x, f


def row(k, short, desc, T):
    nm[k] = short
    vs = []
    for m in T:
        x, f = clip(os.path.join(vo, m["path"])); q = measure.metrics(x)
        vs.append(dict(name=m.get("label", "Take " + m["take"]), text=m["text"], file=f, dur=round(x.shape[1] / 48000, 3), lufs=q["lufs"], attack_ms=q["attack_ms"], centroid=q["centroid_hz"], ring=0))
    ev.append(dict(id=k, desc="%s (%s)" % (short, desc), bus="SFX", context="combat", pitch=[.96, 1.04], vol_jitter_db=1.0, variants=vs, part=k, note="Keep as many as you like. The game rotates through them."))


O = json.load(open(os.path.join(vo, "own.json")))
C = json.load(open(os.path.join(vo, "jumbles.json")))
V = json.load(open(os.path.join(vo, "meta.json")))
heroes = ["duelist", "alchemist", "elementalist", "vessel", "oracle", "hexweaver", "pursuivant"]
N = {m["hero"]: m["name"] for m in C}
WHO = {"duelist": "Slower than last time, at the pitch of his grunts", "alchemist": "Made from his own laugh and wheeze", "elementalist": "Made from the voice that lets the power go", "vessel": "The same three-in-one voice as its strikes",
       "oracle": "Made from her own small cries, brought down to a murmur", "hexweaver": "Made from her own throaty strikes, brought down to a murmur", "pursuivant": "You kept D and F. The rest are closer to how he sounds when he is hurt"}
for h in heroes:
    T = [m for m in O if m["hero"] == h]
    if h == "pursuivant":
        T = [dict(m, label="Your " + m["take"], text="From round 55") for m in C if m["hero"] == h and m["take"] in "DF"] + T
    row("voice.%s.cast" % h, N[h] + " casts", WHO[h], T)
pick = lambda h, s, L: [m for m in V if m["hero"] == h and m["sound"] == s and m["take"] in L]
row("voice.bulwark.attack", "Bulwark strikes", "Your D, longer and let die away. A and B are already in", pick("bulwark", "attack", "DFGHI"))
row("voice.duelist.death", "Duelist dies", "Young, quick and light on his feet", pick("duelist", "death", "DEFGHIJ"))
row("voice.elementalist.death", "Elementalist dies", "A focused, forceful man", pick("elementalist", "death", "DEFGHIJ"))
KEPT = {"duelist": "CA", "alchemist": "AD", "elementalist": "CA", "vessel": "BA", "oracle": "AB", "hexweaver": "BA", "pursuivant": "DA", "bulwark": "AA", "billman": "AA"}
F = []
for h in heroes:
    for s, L in zip(("attack", "hurt"), KEPT[h]):
        k = "%s %s" % (h, s)
        extras[k] = clip(os.path.join(vo, pick(h, s, L)[0]["path"]))[1]; nm[k] = "your %s %s" % ({"attack": "strike", "hurt": "hurt"}[s], L)
    F.append(dict(name="%s: strikes, casts, is hurt" % N[h], parts=[[h + " attack", 0], ["voice.%s.cast" % h, .75], [h + " hurt", 2.1]]))
F.append(dict(name="All seven casting, one after another", parts=[["voice.%s.cast" % h, round(i * 1.3, 2)] for i, h in enumerate(heroes)]))
R = [r for r in json.load(open(os.path.join(W, "rounds.json"))) if r["id"] != "56"]
for r in R:
    r.pop("open", None)
R.append(dict(id="56", title="Spells in each hero's own voice", date="2026-12-31", events=ev, extras=extras, fights=F, jump=True, open=True, names=nm,
              brief="Takes A to E are made from the same performer as the strikes and hurts you picked, brought down to a mumble. F to H borrow a speaker and are matched to that voice. "
                    "Use the buttons first: each plays a strike you picked, then the cast, then a hurt you picked, so you can hear whether it is one person. Bulwark's and Billman's casts are done."))
R.sort(key=lambda r: r["id"])
sf.write(os.path.join(W, "audio/r59.flac"), np.concatenate(parts, 1).T, 48000, format="FLAC", subtype="PCM_16")
json.dump(R, open(os.path.join(W, "rounds.json"), "w"), indent=1, ensure_ascii=False)
print(len(ev), "rows", sum(len(e["variants"]) for e in ev), "takes", round(os.path.getsize(os.path.join(W, "audio/r59.flac")) / 1e6, 1), "MB")
