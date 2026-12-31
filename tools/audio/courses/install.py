"""Puts Cole's course picks (Listening Room round 48, 2026-12-30) into the game: files, events, sources and recipes.

python3 install.py COURSES_OUT WATER_OUT VOID_OUT COURSES_SEL.json     (run from the repository root)
"""
import hashlib, json, os, re, shutil, sys
HERE = os.path.dirname(os.path.abspath(__file__))
A = "assets/audio/"
c, w, v, selp = sys.argv[1:5]
SEL = json.load(open(selp))
SEL.update({k: x for f in ("sel_water_hit.json", "sel_void.json") for k, x in json.load(open(os.path.join(HERE, f))).items()})
T = lambda ev, L: (os.path.join(c, ev.replace(".", "_"), "take_%s.wav" % L), "build.py", ev, L)
PICKS = {
 "hit.fire": [T("hit.fire", "A"), T("hit.fire", "D")], "travel.fire": [T("travel.fire", "B")],
 "cast.frost": [T("cast.frost", "C")], "travel.frost": [T("travel.frost", "C")], "hit.frost": [T("hit.frost", "C")],
 "travel.lightning": [T("travel.lightning", "A")],
 "cast.water": [T("cast.water", "A")], "travel.water": [T("travel.water", "C")], "hit.water": [(os.path.join(w, "take_3.wav"), "water_hit.py", "hit.water", "New 3")],
 "cast.toxin": [T("cast.toxin", "B")], "travel.toxin": [T("travel.toxin", "B")], "hit.toxin": [T("hit.toxin", "B")],
 "cast.void": [(os.path.join(v, "cast_void_2.wav"), "void_hole.py", "cast.void", "New 2")],
 "travel.void": [(os.path.join(v, "travel_void_3.wav"), "void_hole.py", "travel.void", "New 3")],
 "hit.void": [(os.path.join(v, "hit_void_7.wav"), "void_hole.py", "hit.void", "Deep 1")]}
TEXT = {}
for d in (c, w, v):
    M = json.load(open(os.path.join(d, "meta.json")))
    for m in M["takes"] if isinstance(M, dict) else M:
        TEXT[os.path.abspath(os.path.join(d, os.path.relpath(m["path"], "out")))] = m["text"]
CODE = {n: open(os.path.join(HERE, n)).read() for n in ("build.py", "water_hit.py", "void_hole.py")}
EXTRA = {"deep(": "y_deep", "sparks(": "f_match", "steam(": "t_fizz", "sick(": "t_acid", "bub(": "t_bubl", "crackle(": "i_b1", "puff(": "a_soft"}
LIGHT = {'"spell"': "Sonniss GDC 2023/David Dumais Audio - Magic Sound FX Pack 2/MagicPack2_ElectricitySpells_Spell2-002.wav"}


def used(script, text):
    line = next(x for x in CODE[script].splitlines() if text in x)
    ks = [k for k in re.findall(r'"([a-z]_\w+)"', line)] + [k for f, k in EXTRA.items() if f in line]
    s = [SEL[k] for k in ks] + [p for k, p in LIGHT.items() if "LC.src(" + k in line]
    return list(dict.fromkeys(s))


E = json.load(open("data/audio_events.json")); ev = E["events"]
S = json.load(open(A + "sources.json"))
imp = open(A + "cast/lightning/lightning_05.wav.import").read()
for part_el, picks in PICKS.items():
    part, el = part_el.split("."); d = part + "/" + el + "/"
    os.makedirs(A + d, exist_ok=True)
    old = ev.get(part_el, {}).get("files", [])
    nums = [int(re.search(r"_(\d+)\.wav", f).group(1)) for f in old] + [4]   # past every earlier take, so no name is used twice
    files, src = [], []
    for i, (path, script, name, take) in enumerate(picks):
        rel = "%s%s_%02d.wav" % (d, el, max(nums) + 1 + i)
        shutil.copyfile(path, A + rel)
        res = "res://" + A + rel; h = hashlib.md5(res.encode()).hexdigest()
        open(A + rel + ".import", "w").write(imp.replace("res://assets/audio/cast/lightning/lightning_05.wav", res).replace("lightning_05.wav-01c77bb13990593369eacfceb36f575b", os.path.basename(rel) + "-" + h))
        files.append(rel); src += used(script, TEXT[os.path.abspath(path)])
    for f in old:
        for x in (A + f, A + f + ".import"):
            if os.path.exists(x): os.remove(x)
    note = "2026-12-30: %s of tools/audio/courses/%s (Listening Room round 48)." % (" and ".join("take " + p[3] for p in picks), picks[0][1])
    lufs = {"cast": -19, "travel": -23, "hit": -16}[part]
    R = {"event": part_el, "bus": "sfx", "variants": len(files), "lufs": lufs, "note": note, "layers": [], "locked": True, "kept": [os.path.basename(f)[:-4] for f in files], "by": "courses"}
    json.dump(R, open("tools/audio/recipes/%s.json" % part_el, "w"), indent=1)
    if part_el not in ev:
        ev[part_el] = dict(ev["projectile"], desc="a %s spell crossing to its target" % el, fallback="projectile")
    ev[part_el].update(files=files, status="final", recipe_hash=hashlib.sha1(json.dumps(R, sort_keys=True).encode()).hexdigest()[:10])
    S[part_el] = {"sources": list(dict.fromkeys(src)), "synth": []}
    print(part_el, old, "->", files, "|", "; ".join(x.split("/")[-1][:40] for x in S[part_el]["sources"]))
json.dump(E, open("data/audio_events.json", "w"), indent=1, ensure_ascii=False)
json.dump(S, open(A + "sources.json", "w"), indent=1, ensure_ascii=False)
