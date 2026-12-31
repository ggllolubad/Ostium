"""Puts the hero voices Cole has picked into the game. A sound not picked yet falls back to the shared men's or women's voice.
python3 install.py VOICES_OUT     (from the repository root)"""
import hashlib, json, os, re, shutil, sys
HERE = os.path.dirname(os.path.abspath(__file__))
A = "assets/audio/"
out = sys.argv[1]
PICKS = {   # round 53
 "bulwark": {"attack": "AB", "hurt": "ABC", "death": "A"}, "billman": {"attack": "ABE", "hurt": "AB", "death": "B"},
 "duelist": {"attack": "CDE", "hurt": "ABC"}, "pursuivant": {"attack": "CD", "hurt": "AB", "death": "B"},
 "alchemist": {"attack": "AC", "hurt": "AD", "death": "A"}, "elementalist": {"attack": "CD", "hurt": "AD"},
 "vessel": {"attack": "BD", "hurt": "AC", "death": "B"}, "oracle": {"attack": "AD", "hurt": "BD", "death": "A"},
 "hexweaver": {"attack": "BC", "hurt": "AB", "death": "C"}}
CASTS = {"bulwark": ("jumbles.json", "ABC"), "billman": ("jumbles.json", "FH"), "pursuivant": ("jumbles.json", "DF")}   # round 55
WOMEN = ("oracle", "hexweaver")
LUFS = {"attack": -17, "cast": -20, "hurt": -19, "death": -17}
SEL = json.load(open(os.path.join(HERE, "sel.json")))
M = {}
for m in json.load(open(os.path.join(out, "meta.json"))):
    if m["sound"] != "cast":   # the first spell voices were breaths and shouts; only the jumbled ones count
        M[m["hero"], m["sound"], m["take"]] = m
for h, (f, L) in CASTS.items():
    PICKS[h]["cast"] = L
    for m in json.load(open(os.path.join(out, f))):
        if m["hero"] == h:
            M[h, "cast", m["take"]] = m
E = json.load(open("data/audio_events.json")); ev = E["events"]
S = json.load(open(A + "sources.json"))
imp = open(A + "cast/lightning/lightning_05.wav.import").read()
for h, P in PICKS.items():
    E["hero_voices"][h] = h
    for s in ("attack", "cast", "hurt", "death"):
        k = "voice.%s.%s" % (h, s)
        old = ev.get(k, {}).get("files", [])
        shared = "voice.hero_female.%s" % ("attack" if s == "cast" else s) if h in WOMEN else "voice.hero_male." + s
        e = ev.setdefault(k, dict(bus="Voice", desc="", tier=2, files=[], vol_db=-2.0, pitch=[0.96, 1.04], vol_jitter_db=1.0, max_poly=4, cooldown=0.03))
        e.update(desc="the %s's own voice: %s" % (h.capitalize(), {"attack": "a blow", "cast": "a spell, mumbled", "hurt": "hurt", "death": "dying"}[s]), fallback=shared)
        T = [M[h, s, x] for x in P.get(s, "")]
        if not T or (len(old) == len(T) and all(open(A + f, "rb").read() == open(os.path.join(out, m["path"]), "rb").read() for f, m in zip(old, T))):
            continue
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
        R = {"event": k, "bus": "voice", "variants": len(files), "lufs": LUFS[s], "layers": [], "locked": True, "kept": [os.path.basename(f)[:-4] for f in files], "by": "voices",
             "note": "2026-12-31: take%s %s of tools/audio/voices/%s (Listening Room round %s)." % ("s" * (len(T) > 1), ", ".join(m["take"] for m in T), {"jumbles.json": "jumble.py", "own.json": "own.py"}[CASTS[h][0]] if s == "cast" else "build.py", "55" if s == "cast" else "53")}
        json.dump(R, open("tools/audio/recipes/%s.json" % k, "w"), indent=1)
        e.update(files=files, status="final", recipe_hash=hashlib.sha1(json.dumps(R, sort_keys=True).encode()).hexdigest()[:10])
        S[k] = {"sources": list(dict.fromkeys(SEL[q] for m in T for q in m["src"])), "synth": []}
        print(k, len(files))
json.dump(E, open("data/audio_events.json", "w"), indent=1, ensure_ascii=False)
json.dump(S, open(A + "sources.json", "w"), indent=1, ensure_ascii=False)
