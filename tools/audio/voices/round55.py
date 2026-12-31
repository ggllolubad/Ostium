"""Round 55 of the Listening Room: spell voices, jumbled, and the voices he left blank in round 53.
python3 round55.py VOICES_OUT LISTEN_DIR   (from the repository root)"""
import json, os, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import dsp, measure  # noqa: E402
vo, W = sys.argv[1:3]
E = json.load(open("data/audio_events.json"))["events"]
parts, n, ev, nm, extras = [], 0, [], {}, {}


def clip(path):
    global n
    x = dsp.load(path)
    f = "audio/r58.flac#%.5f,%.5f" % (n / 48000, x.shape[1] / 48000)
    parts.extend([x, np.zeros((2, 4800))]); n += x.shape[1] + 4800
    return x, f


def row(k, short, desc, T):
    nm[k] = short
    vs = []
    for m in T:
        x, f = clip(os.path.join(vo, m["path"])); q = measure.metrics(x)
        vs.append(dict(name="Take " + m["take"], text=m["text"], file=f, dur=round(x.shape[1] / 48000, 3), lufs=q["lufs"], attack_ms=q["attack_ms"], centroid=q["centroid_hz"], ring=0))
    ev.append(dict(id=k, desc="%s (%s)" % (short, desc), bus="SFX", context="combat", pitch=[.96, 1.04], vol_jitter_db=1.0, variants=vs, part=k, note="Keep as many as you like. The game rotates through them."))


C = json.load(open(os.path.join(vo, "jumbles.json")))
V = json.load(open(os.path.join(vo, "meta.json")))
heroes = ["bulwark", "billman", "duelist", "pursuivant", "alchemist", "elementalist", "vessel", "oracle", "hexweaver"]
N = {m["hero"]: m["name"] for m in C}
WHO = {"bulwark": "Deep and slow", "billman": "Grumbled, like a man with better things to do", "duelist": "Quick, under his breath", "pursuivant": "Low and even, like a prayer", "alchemist": "Muttering a recipe to himself",
       "elementalist": "Recited from memory", "vessel": "Several people at once", "oracle": "Quiet, as if she already knows", "hexweaver": "Sly and close"}
for h in heroes:
    row("voice.%s.cast" % h, N[h] + " casts", WHO[h] + ". Jumbled, no words", [m for m in C if m["hero"] == h])
pick = lambda h, s, L: [m for m in V if m["hero"] == h and m["sound"] == s and m["take"] in L]
row("voice.bulwark.attack", "Bulwark strikes", "Your D, longer and let die away. A and B are already in", pick("bulwark", "attack", "DFGHI"))
row("voice.duelist.death", "Duelist dies", "All new. Young, quick and light on his feet", pick("duelist", "death", "DEFGHIJ"))
row("voice.elementalist.death", "Elementalist dies", "All new. A focused, forceful man", pick("elementalist", "death", "DEFGHIJ"))
spell = {"bulwark": "frost", "billman": "water", "duelist": "lightning", "pursuivant": "frost", "alchemist": "toxin", "elementalist": "fire", "vessel": "void", "oracle": "water", "hexweaver": "void"}
for el in sorted(set(spell.values())):
    for p in ("cast", "travel", "hit"):
        k = p + " " + el
        extras[k] = clip("assets/audio/" + E[p + "." + el]["files"][0])[1]; nm[k] = "%s %s" % (el, p)
F = [dict(name="All nine casting, one after another", parts=[["voice.%s.cast" % h, round(i * 1.25, 2)] for i, h in enumerate(heroes)])]
F += [dict(name="%s casting %s" % (N[h], spell[h]), parts=[["voice.%s.cast" % h, 0], ["cast " + spell[h], 0], ["travel " + spell[h], .56], ["hit " + spell[h], .84]]) for h in heroes]
R = [r for r in json.load(open(os.path.join(W, "rounds.json"))) if r["id"] != "55"]
for r in R:
    r.pop("open", None)
R.append(dict(id="55", title="Spells, jumbled", date="2026-12-31", events=ev, extras=extras, fights=F, jump=True, open=True, names=nm,
              brief="Every spell voice made again from clean recordings of real people, with nothing electronic in it. Takes A to E are cut into single syllables and jumbled, so there are no words left to hear. "
                    "The ones marked Backwards are a real line played in reverse. The buttons play each one under a real spell. At the bottom, the longer Bulwark D and the new deaths from the last round."))
R.sort(key=lambda r: r["id"])
sf.write(os.path.join(W, "audio/r58.flac"), np.concatenate(parts, 1).T, 48000, format="FLAC", subtype="PCM_16")
json.dump(R, open(os.path.join(W, "rounds.json"), "w"), indent=1, ensure_ascii=False)
print(len(ev), "rows", sum(len(e["variants"]) for e in ev), "takes", round(os.path.getsize(os.path.join(W, "audio/r58.flac")) / 1e6, 1), "MB")
