"""The weapons a hero can be given, as layers for their fist (trial 2026-12-24: the Bulwark's three).

    python3 tools/art/held_weapons.py [--px 1.5] [weapon ...]
Draws each weapon of art/party/worlds/weapons_<calling>.js with the same two renders as every figure (render_rig.js, render_rig_lit.js), turns it into
flat colour and shading map with import_living_ink.py, and writes assets/art/held/<weapon>.webp, <weapon>_s.webp and its place in data/held_weapons.json
(rig px of the calling's rig; scripts/held_weapon.gd puts it in the native weapon's place). One layer a weapon, about 20 s each. Needs what figures_dense.py needs.
"""
import json, os, shutil, sys, tempfile
sys.argv, A = sys.argv[:1], sys.argv[1:]
import figures_dense as FD
L, ROOT, OUT = FD.L, FD.ROOT, FD.OUT

# calling: module, the bone of the native weapon, the layer's bone it lies under (the haft runs through the palm, so on the far side of hand and forearm), and the
# rigs whose hand holds the native weapon in the same place
CALLINGS = {
    "bulwark": {"bone": "mace", "under": "forearm_n", "rigs": ["bulwark", "bulwark__ironwarden", "bulwark__last_bastion", "bulwark__thornguard"],
                "weapons": ["w_rusted_mace", "w_templar_hammer", "w_gatebreaker"]},
}


def main():
    px = 1.5
    if "--px" in A:
        i = A.index("--px"); px = float(A[i + 1]); del A[i:i + 2]
    jp = os.path.join(ROOT, "data", "held_weapons.json")
    out = json.load(open(jp)) if os.path.exists(jp) else {}
    dst = os.path.join(ROOT, "assets", "art", "held")
    os.makedirs(dst, exist_ok=True)
    for calling, c in CALLINGS.items():
        for w in c["weapons"]:
            if A and w not in A:
                continue
            mod = "worlds/weapons_" + calling
            d = f"{mod}_{w}"
            for k in ("rig", "rig_lit"):
                shutil.rmtree(os.path.join(OUT, k, d), ignore_errors=True)
            FD.draw(d, {d: (mod, "heroes", w)})
            tmp = tempfile.mkdtemp(prefix="held_")
            base = json.load(open(os.path.join(ROOT, "data", "rigs_li", c["rigs"][0] + ".json")))["scale"]
            L.ROOT, L.RS = tmp, base * px
            L.import_rig(w, os.path.join(OUT, "rig", d))
            j = json.load(open(os.path.join(tmp, "data", "rigs_li", w + ".json")))
            assert len(j["layers"]) == 1, "one weapon, one layer"
            l = j["layers"][0]
            for s in ("", "_s"):
                shutil.copy(os.path.join(tmp, "assets", "art", "rigs_li", w, l["name"] + s + ".webp"), os.path.join(dst, w + s + ".webp"))
            out[w] = {"bone": c["bone"], "under": c["under"], "rigs": c["rigs"], "pos": [round(v / px, 2) for v in l["pos"]], "size": [round(v / px, 2) for v in l["size"]]}
            shutil.rmtree(tmp)
            print(w, out[w]["pos"], out[w]["size"], flush=True)
    json.dump(out, open(jp, "w"), indent=1)


main()
