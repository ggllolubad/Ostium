"""Puts the kinds of hit Cole has picked into the game: files, events, sources and recipes. Kinds still being picked keep a
fallback to the old sound of their family.   python3 install.py BUILD_OUT     (from the repository root, after kinds.py)
A kind whose takes have not changed is left alone."""
import hashlib, json, os, re, shutil, sys
HERE = os.path.dirname(os.path.abspath(__file__))
A = "assets/audio/"
out = sys.argv[1]
M = json.load(open(os.path.join(out, "meta.json")))["takes"]
SEL = json.load(open(os.path.join(HERE, "sel.json")))
CODE = open(os.path.join(HERE, "build.py")).read()
ROUND = {k: "52" for k in ("dagger", "bite", "claw", "lash", "tentacle", "blocked", "zero")}   # the others: 51
WAIT = ()   # kinds still being picked
ROUND.update(spear="53", pincer="53")
LUFS = {"fist": -18, "hammer": -14.5, "staff": -17, "crush": -14, "sword": -17, "axe": -16.5, "swarm": -17, "dagger": -19, "bite": -15.5, "claw": -16, "lash": -16.5, "tentacle": -16, "blocked": -17, "zero": -23, "spear": -16, "pincer": -15.5}
DESC = {"fist": "fist, or anything soft and close", "hammer": "hammer, mace, bell or shovel: iron that rings", "staff": "staff, pole or club: hollow wood",
        "crush": "a giant, a great beast or a falling weight", "sword": "sword: a slice that rings", "axe": "axe or cleaver: a chop that stops dead",
        "dagger": "dagger, needle or rapier", "spear": "spear, pike, harpoon or arrow", "bite": "jaws", "swarm": "a swarm: many tiny bites", "claw": "claws",
        "pincer": "pincers, mandibles or shears", "lash": "whip, chain or cable", "tentacle": "tentacle, tongue or wet tail", "blocked": "", "zero": ""}
UNTIL = {}
E = json.load(open("data/audio_events.json")); ev = E["events"]
S = json.load(open(A + "sources.json"))
imp = open(A + "cast/lightning/lightning_05.wav.import").read()
for kind, d in DESC.items():
    k = "hit." + kind
    e = dict(ev.get(k, ev["hit.blunt"]))
    if k not in ev:
        for x in ("files", "status", "recipe_hash"):
            e.pop(x, None)
        e["files"] = []
    if d:
        e["desc"] = "physical hit by %s (the striker's kind; heavy hits play lower and louder)" % d
        e["fallback"] = UNTIL.get(kind, "hit.physical")
    ev[k] = e
    picks = [m for m in M if m["event"] == k and m["picked"]]
    if not picks or kind in WAIT:
        continue
    old = e.get("files", [])
    if len(old) == len(picks) and all(open(A + f, "rb").read() == open(os.path.join(out, m["path"]), "rb").read() for f, m in zip(old, picks)):
        continue
    first = max([int(re.search(r"_(\d+)\.wav", f).group(1)) for f in old] + [0]) + 1   # past every earlier take, so no name is used twice
    os.makedirs(A + "hit/" + kind, exist_ok=True)
    files, src = [], []
    for i, m in enumerate(picks):
        rel = "hit/%s/%s_%02d.wav" % (kind, kind, first + i)
        shutil.copyfile(os.path.join(out, m["path"]), A + rel)
        res = "res://" + A + rel
        open(A + rel + ".import", "w").write(imp.replace("res://assets/audio/cast/lightning/lightning_05.wav", res).replace(
            "lightning_05.wav-01c77bb13990593369eacfceb36f575b", os.path.basename(rel) + "-" + hashlib.md5(res.encode()).hexdigest()))
        line = next(x for x in CODE.splitlines() if '"%s"' % m["text"] in x)
        files.append(rel); src += [SEL[q] for q in re.findall(r'"([a-z]_\w+)"', line)]
    for f in old:
        for x in (A + f, A + f + ".import"):
            os.path.exists(x) and os.remove(x)
    R = {"event": k, "bus": "sfx", "variants": len(files), "lufs": LUFS[kind], "layers": [], "locked": True, "kept": [os.path.basename(f)[:-4] for f in files], "by": "hits",
         "note": "2026-12-30: take%s %s of tools/audio/hits/build.py (Listening Room round %s)." % ("s" * (len(picks) > 1), ", ".join(m["take"] for m in picks), ROUND.get(kind, "51"))}
    json.dump(R, open("tools/audio/recipes/%s.json" % k, "w"), indent=1)
    e.update(files=files, status="final", recipe_hash=hashlib.sha1(json.dumps(R, sort_keys=True).encode()).hexdigest()[:10])
    S[k] = {"sources": list(dict.fromkeys(src)), "synth": []}
    print(k, len(files), "takes,", len(S[k]["sources"]), "recordings")
ev["hit.physical"]["fallback"] = "hit.fist"
ev["hit.bill"]["fallback"], ev["hit.bolt"]["fallback"] = "hit.axe", "hit.spear"
for f in ev.pop("hit.pierce", {}).get("files", []):   # dagger and spear took its place
    for x in (A + f, A + f + ".import"):
        os.path.exists(x) and os.remove(x)
    S.pop("hit.pierce", None)
    os.path.exists("tools/audio/recipes/hit.pierce.json") and os.remove("tools/audio/recipes/hit.pierce.json")
ev["hit.blunt"]["desc"] = "a wooden thud: the spoils box being prised open"
if "hit.blade" in ev:
    for f in ev.pop("hit.blade")["files"]:
        for x in (A + f, A + f + ".import"):
            os.path.exists(x) and os.remove(x)
    S.pop("hit.blade", None)
    os.remove("tools/audio/recipes/hit.blade.json")
json.dump(E, open("data/audio_events.json", "w"), indent=1, ensure_ascii=False)
json.dump(S, open(A + "sources.json", "w"), indent=1, ensure_ascii=False)
