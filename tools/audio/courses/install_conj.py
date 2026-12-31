"""Puts Cole's fifteen Conjunction picks (Listening Room round 49, 2026-12-30) into the game.

python3 install_conj.py COURSES_OUT CONJ2_OUT ROUND47_AUDIO COURSES_SEL.json OLD_SOURCES.json   (from the repository root)
OLD_SOURCES is assets/audio/sources.json as it was before the course picks: Plasma and Neurotoxin are built on the fire
and toxin hits of that time.
"""
import hashlib, json, os, re, shutil, sys
HERE = os.path.dirname(os.path.abspath(__file__))
A = "assets/audio/"
c, n, r47, selp, oldp = sys.argv[1:6]
SEL = json.load(open(selp))
SEL.update({k: x for f in ("sel_water_hit.json", "sel_void.json") for k, x in json.load(open(os.path.join(HERE, f))).items()})
OLD = json.load(open(oldp))
PICKS = {"fire+frost": "New 2", "fire+lightning": "Take A", "fire+water": "New 1", "fire+toxin": "Take A", "fire+void": "Deep 2",
         "frost+lightning": "Take D", "frost+water": "Take A", "frost+toxin": "Take C", "frost+void": "Deep 1", "lightning+water": "Take C",
         "lightning+toxin": "Take B", "lightning+void": "Deep 1", "toxin+water": "New 2", "void+water": "Deep 2", "toxin+void": "Deep 2"}
G23, G26, B4 = "Sonniss GDC 2023/", "Sonniss GDC 2026/", "Sonniss.com - GDC - Game Audio Bundle "
SPELL = G23 + "David Dumais Audio - Magic Sound FX Pack 2/MagicPack2_ElectricitySpells_Spell2-002.wav"
CLOSE = G23 + "InspectorJ - Essentials 01 Thunder/THUN_InsJ_Thunder_Extremely-Close_03.wav"
ARC = G26 + "InMotionAudio - Arc/ELECArc_ArcDesign15_InMotionAudio_Arc.wav"
R47 = {"fire+lightning": [CLOSE] + OLD["hit.fire"]["sources"] + [G26 + "Epic Stock Media - Elemental Mutation Whooshes and Impacts/FIREWhsh_Whoosh Fire Deep Growl Monster Saturated Crisp 03_ESM_EMWI.wav", SPELL, ARC],
       "lightning+water": [G26 + "Epic Stock Media - Elemental Mutation Whooshes and Impacts/ELECMisc_Impact Electric Tonal Deep Movement Motion Hiss Glitch 01_ESM_EMWI.wav",
                           G23 + "David Dumais Audio - Magic Sound FX Pack 2/MagicPack2_WaterExplosions_Explosion2-004.wav", G26 + "InMotionAudio - Arc/ELECArc_ArcPowerUpDesign04_InMotionAudio_Arc.wav"],
       "lightning+toxin": OLD["hit.toxin"]["sources"] + [G23 + "LukasTvrdon - Design Source 192/Bubbles in Glass Bottle Small, Gurgles, Higher Pitched.wav", CLOSE, ARC]}
EXTRA = {"deep(": "y_deep", "sparks(": "f_match", "steam(": "t_fizz", "sick(": "t_acid", "bub(": "t_bubl", "crackle(": "i_b1", "puff(": "a_soft"}
LIGHT = {"bolt(": CLOSE, "zap(": SPELL, "siz(": ARC}
m1 = {(m["event"], "Take " + m["take"]): m for m in json.load(open(os.path.join(c, "meta.json")))["takes"]}
m2 = {(m["event"], m["name"]): m for m in json.load(open(os.path.join(n, "meta.json")))}
CODE = open(os.path.join(HERE, "build.py")).read().splitlines() + open(os.path.join(HERE, "conj2.py")).read().splitlines()
E = json.load(open("data/audio_events.json")); ev = E["events"]
S = json.load(open(A + "sources.json"))
imp = open(A + "cast/lightning/lightning_05.wav.import").read()
for k, take in PICKS.items():
    e, stem = "conj." + k, k.replace("+", "_")
    if k in R47:
        path, src, by = os.path.join(r47, "conj_%s__take_%s.wav" % (stem, take[-1])), R47[k], "lightning_clean/build.py (round 47's take, heard again in round 49)"
    else:
        m = m1.get((e, take)) or m2[(e, take)]
        path = os.path.join(c if take.startswith("Take") else n, os.path.relpath(m["path"], "out"))
        line = next(x for x in CODE if '("%s"' % m["text"] in x)
        src = [SEL[q] for q in re.findall(r'"([a-z]_\w+)"', line)] + [SEL[q] for f, q in EXTRA.items() if f in line] + [p for f, p in LIGHT.items() if f in line]
        by = "courses/%s (round 49)" % ("build.py" if take.startswith("Take") else "conj2.py")
    src = list(dict.fromkeys(src))
    assert src and not any("video supplied" in x for x in src), (k, src)
    old = ev[e]["files"]
    rel = "conj/%s/%s_05.wav" % (stem, stem)
    assert rel not in old
    shutil.copyfile(path, A + rel)
    res = "res://" + A + rel; h = hashlib.md5(res.encode()).hexdigest()
    open(A + rel + ".import", "w").write(imp.replace("res://assets/audio/cast/lightning/lightning_05.wav", res).replace("lightning_05.wav-01c77bb13990593369eacfceb36f575b", os.path.basename(rel) + "-" + h))
    for f in old:
        for x in (A + f, A + f + ".import"):
            if os.path.exists(x): os.remove(x)
    R = {"event": e, "bus": "sfx", "variants": 1, "lufs": -14, "note": "2026-12-30: %s of tools/audio/%s, from licensed recordings only." % (take[0].lower() + take[1:] if take.startswith("Take") else take, by),
         "layers": [], "locked": True, "kept": [stem + "_05"], "by": "courses"}
    json.dump(R, open("tools/audio/recipes/%s.json" % e, "w"), indent=1)
    ev[e].update(files=[rel], status="final", recipe_hash=hashlib.sha1(json.dumps(R, sort_keys=True).encode()).hexdigest()[:10])
    S[e] = {"sources": src, "synth": []}
    print(e, take, old, "->", rel, len(src))
json.dump(E, open("data/audio_events.json", "w"), indent=1, ensure_ascii=False)
json.dump(S, open(A + "sources.json", "w"), indent=1, ensure_ascii=False)
