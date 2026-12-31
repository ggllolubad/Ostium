"""A round of foe voices for the Listening Room.   python3 round.py ROUND FOES_OUT LISTEN_DIR   (from the repository root)"""
import json, os, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import dsp, measure  # noqa: E402
RID, fo, W = sys.argv[1:4]
SAID = ("Every take is one cry, from one recording, played slower for a bigger body or faster for a smaller one. "
        "Listen first for whether it is the right animal, then keep the takes you like. If a foe sounds like the wrong creature, say so in the notes on its first row.")
ROUNDS = {   # round: (audio file, title, foes, opening line)
 "57": ("r60", "Foe voices: hounds and bears", "plague_wolf lapdog cinder_hound magma_hound glacier_wolverine lead_dog rift_hound gate_mastiff white_bear unspoken_bear",
        "Ten foes, each with an animal of its own that no other foe uses."),
 "58": ("r61", "Foe voices: the rest of the beasts", "hearth_cat green_lion throne_lion dray_horse charred_destrier pump_mule lantern_cow musk_ox gin_ox iron_bull truffle_boar midden_sow spore_deer silence_stag familiar patroness_monkey snow_hare college_tortoise",
        "Eighteen foes, in this order: cat and lions, horses and mule, cattle, pigs, deer, then the goat, monkey, hare and tortoise. The Silence Stag has no voice on purpose, only air. The Iron Bull is meant to sound like a machine."),
}
A, TITLE, FOES, LEAD = ROUNDS[RID]
OUT = "audio/%s.flac" % A
parts, n, ev, nm, extras = [], 0, [], {}, {}


def clip(path):
    global n
    x = dsp.load(path)
    f = OUT + "#%.5f,%.5f" % (n / 48000, x.shape[1] / 48000)
    parts.extend([x, np.zeros((2, 4800))]); n += x.shape[1] + 4800
    return x, f


M = json.load(open(os.path.join(fo, "meta.json")))
E = json.load(open("data/audio_events.json"))
foes = FOES.split()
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
for k in sorted({E["weapons"].get(h, "bite") for h in foes} | {"sword", "hammer"}):
    extras["blow " + k] = clip("assets/audio/" + E["events"]["hit." + k]["files"][0])[1]; nm["blow " + k] = "%s hit" % k
F = [dict(name="All of them strike, one after another", parts=[["voice.%s.attack" % h, round(i * 1.25, 2)] for i, h in enumerate(foes)]),
     dict(name="All of them are hurt, one after another", parts=[["voice.%s.hurt" % h, round(i * .9, 2)] for i, h in enumerate(foes)])]
for i, h in enumerate(foes):
    F.append(dict(name="%s: strikes, is hit, dies" % N[h], parts=[["voice.%s.attack" % h, 0], ["blow " + E["weapons"].get(h, "bite"), .34], ["blow " + ("sword", "hammer")[i % 2], 1.6], ["voice.%s.hurt" % h, 1.66], ["voice.%s.death" % h, 2.8]]))
for q in F:
    for p in q["parts"]:
        assert p[0] in nm, p
R = [r for r in json.load(open(os.path.join(W, "rounds.json"))) if r["id"] != RID]
for r in R:
    r.pop("open", None)
R.append(dict(id=RID, title=TITLE, date="2026-12-31", events=ev, extras=extras, fights=F, jump=True, open=True, names=nm, brief=LEAD + " " + SAID))
R.sort(key=lambda r: r["id"])
sf.write(os.path.join(W, OUT), np.concatenate(parts, 1).T, 48000, format="FLAC", subtype="PCM_16")
json.dump(R, open(os.path.join(W, "rounds.json"), "w"), indent=1, ensure_ascii=False)
print(len(ev), "rows", sum(len(e["variants"]) for e in ev), "takes", round(os.path.getsize(os.path.join(W, OUT)) / 1e6, 1), "MB")
