"""Puts the foe voices Cole has picked into the game (picks.json: round, foe, sound, takes). Each foe then has a voice of its own
name; a foe without picks keeps its family's.     python3 install.py FOES_OUT     (from the repository root)"""
import hashlib, json, os, re, shutil, sys
HERE = os.path.dirname(os.path.abspath(__file__))
A = "assets/audio/"
out = sys.argv[1]
LUFS = {"attack": -17, "hurt": -19, "death": -17}
SAY = {"attack": "strikes", "hurt": "is hurt", "death": "dies"}
SEL = json.load(open(os.path.join(HERE, "sel.json")))
P = json.load(open(os.path.join(HERE, "picks.json")))
FAM = json.load(open(os.path.join(HERE, "families.json")))
M = {(m["foe"], m["sound"], m["take"]): m for m in json.load(open(os.path.join(out, "meta.json")))}
E = json.load(open("data/audio_events.json")); ev = E["events"]
S = json.load(open(A + "sources.json"))
imp = open(A + "cast/lightning/lightning_05.wav.import").read()
n = 0
for rnd, foes in P.items():
    for h, q in foes.items():
        E["creatures"][h] = h
        for s, L in q.items():
            k = "voice.%s.%s" % (h, s)
            T = [M[h, s, x] for x in L]
            old = ev.get(k, {}).get("files", [])
            if len(old) == len(T) and all(open(A + f, "rb").read() == open(os.path.join(out, m["path"]), "rb").read() for f, m in zip(old, T)):
                continue
            e = ev.setdefault(k, dict(bus="Voice", desc="", tier=2, files=[], vol_db=-2.0, pitch=[0.95, 1.05], vol_jitter_db=1.0, max_poly=4, cooldown=0.03))
            first = max([int(re.search(r"_(\d+)\.wav", f).group(1)) for f in old] + [0]) + 1
            d = "voice/%s/%s" % (h, s)
            os.makedirs(A + d, exist_ok=True)
            files = []
            for i, m in enumerate(T):
                rel = "%s/%s_%02d.wav" % (d, s, first + i)
                shutil.copyfile(os.path.join(out, m["path"]), A + rel)
                res = "res://" + A + rel
                open(A + rel + ".import", "w").write(imp.replace("res://assets/audio/cast/lightning/lightning_05.wav", res).replace(
                    "lightning_05.wav-01c77bb13990593369eacfceb36f575b", os.path.basename(rel) + "-" + hashlib.md5(res.encode()).hexdigest()))
                files.append(rel)
            for f in old:
                for x in (A + f, A + f + ".import"):
                    os.path.exists(x) and os.remove(x)
            R = {"event": k, "bus": "voice", "variants": len(files), "lufs": LUFS[s], "layers": [], "locked": True, "kept": [os.path.basename(f)[:-4] for f in files], "by": "foes",
                 "note": "Take%s %s of tools/audio/foes (Listening Room round %s)." % ("s" * (len(T) > 1), ", ".join(m["take"] for m in T), rnd)}
            json.dump(R, open("tools/audio/recipes/%s.json" % k, "w"), indent=1)
            e.update(desc="%s %s" % (T[0]["name"], SAY[s]), fallback="voice.%s.%s" % (FAM[h], s), files=files, status="final",
                     recipe_hash=hashlib.sha1(json.dumps(R, sort_keys=True).encode()).hexdigest()[:10])
            S[k] = {"sources": list(dict.fromkeys(SEL[q] for m in T for q in m["src"])), "synth": []}
            n += len(files)
json.dump(E, open("data/audio_events.json", "w"), indent=1, ensure_ascii=False)
json.dump(S, open(A + "sources.json", "w"), indent=1, ensure_ascii=False)
print(n, "files in;", sum(E["creatures"][h] == h for h in E["creatures"]), "foes with a voice of their own")
