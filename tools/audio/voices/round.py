"""Round 53 of the Listening Room: spears and pincers again, and the first pass of the nine heroes' voices.
python3 round.py HITS_OUT VOICES_OUT LISTEN_DIR   (from the repository root)"""
import json, os, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import dsp, measure  # noqa: E402
hits, vo, W = sys.argv[1:4]
E = json.load(open("data/audio_events.json"))["events"]
parts, n, ev, nm, extras = [], 0, [], {}, {}


def clip(path):
    global n
    x = dsp.load(path)
    f = "audio/r56.flac#%.5f,%.5f" % (n / 48000, x.shape[1] / 48000)
    parts.extend([x, np.zeros((2, 4800))]); n += x.shape[1] + 4800
    return x, f


def var(name, text, path):
    x, f = clip(path); q = measure.metrics(x)
    return dict(name=name, text=text, file=f, dur=round(x.shape[1] / 48000, 3), lufs=q["lufs"], attack_ms=q["attack_ms"], centroid=q["centroid_hz"], ring=0)


def row(k, short, desc, note, variants, jitter=1.5):
    nm[k] = short
    ev.append(dict(id=k, desc="%s (%s)" % (short, desc), bus="SFX", context="combat", pitch=[.96, 1.04], vol_jitter_db=jitter, variants=variants, part=k, note=note))


KEEP = "Keep as many as you like. The game rotates through them."
M = json.load(open(os.path.join(hits, "meta.json")))["takes"]
for k in ("hit.pincer", "hit.spear"):
    T = [m for m in M if m["event"] == k]
    row(k, T[0]["name"], T[0]["desc"], KEEP, [var("Take " + m["take"], m["text"], os.path.join(hits, m["path"])) for m in T])
V = json.load(open(os.path.join(vo, "meta.json")))
S = {"attack": ("strikes", "heard on every blow"), "cast": ("casts", "under a spell, so it is quieter"), "hurt": ("is hurt", "heard on every hit taken, so it is short"), "death": ("dies", "")}
heroes = list(dict.fromkeys(m["hero"] for m in V))
for h in heroes:
    for s, (verb, why) in S.items():
        T = [m for m in V if m["hero"] == h and m["sound"] == s]
        row("voice.%s.%s" % (h, s), "%s %s" % (T[0]["name"], verb), "%s%s" % (T[0]["who"], "; " + why if why else ""), KEEP, [var("Take " + m["take"], m["text"], os.path.join(vo, m["path"])) for m in T], 1.0)
hit = {"bulwark": "hammer", "billman": "axe", "duelist": "dagger", "pursuivant": "spear", "alchemist": "fist", "elementalist": "fist", "vessel": "fist", "oracle": "fist", "hexweaver": "dagger"}
for h, k in {"hammer": "hit.hammer", "axe": "hit.axe", "dagger": "hit.dagger", "fist": "hit.fist"}.items():
    m = next(m for m in M if m["event"] == k and m["picked"])
    extras["blow " + h] = clip(os.path.join(hits, m["path"]))[1]; nm["blow " + h] = m["name"]
N = {m["hero"]: m["name"] for m in V}
F = [dict(name="All nine strike, one after another", parts=[["voice.%s.attack" % h, round(i * .85, 2)] for i, h in enumerate(heroes)]),
     dict(name="All nine are hurt, one after another", parts=[["voice.%s.hurt" % h, round(i * .7, 2)] for i, h in enumerate(heroes)])]
for h in heroes:
    b = "hit.spear" if hit[h] == "spear" else "blow " + hit[h]
    F.append(dict(name=N[h] + ": strikes, is hit, dies", parts=[["voice.%s.attack" % h, 0], [b, .28], ["blow fist", 1.2], ["voice.%s.hurt" % h, 1.26], ["voice.%s.death" % h, 2.3]]))
R = [r for r in json.load(open(os.path.join(W, "rounds.json"))) if r["id"] != "53"]
for r in R:
    r.pop("open", None)
R.append(dict(id="53", title="Hero voices, and heavier pincers", date="2026-12-31", events=ev, extras=extras, fights=F, jump=True, open=True, names=nm,
              brief="Nine heroes, each with a voice of their own: no words, and one breath each. Listen first for whether the person is right, then keep the takes you like. "
                    "If a hero sounds like the wrong person, say so in the notes on their first row. At the top: pincers with force behind them, and spears with less bass and a sharper point."))
R.sort(key=lambda r: r["id"])
sf.write(os.path.join(W, "audio/r56.flac"), np.concatenate(parts, 1).T, 48000, format="FLAC", subtype="PCM_16")
json.dump(R, open(os.path.join(W, "rounds.json"), "w"), indent=1, ensure_ascii=False)
print(len(ev), "rows", sum(len(e["variants"]) for e in ev), "takes", round(os.path.getsize(os.path.join(W, "audio/r56.flac")) / 1e6, 1), "MB")
