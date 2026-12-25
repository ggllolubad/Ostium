"""The weapons a hero can be given, as layers for their hands in a fight (2026-12-24; the eighteen, and the nine of Billman, Pursuivant and Vessel).

    python3 tools/art/held_weapons.py [--px 1.5] [weapon ...]
Draws each weapon of art/party/worlds/weapons_<calling>.js with the same two renders as every figure (render_rig.js, render_rig_lit.js), turns every layer
into flat colour and shading map with import_living_ink.py, and writes assets/art/held/<drawing>_<part>.webp, .._s.webp and data/held_weapons.json.
Needs what figures_dense.py needs (NODE_PATH). Seconds to a minute a weapon.

The module's `held` table says for every weapon and rig where each part goes. A part is a name given with f.bone():
    as: takes that layer's place (its bone and depth)      bone, z / after / before: a layer of its own on that bone, at that depth or next to that bone's layers
    at: moved by so much (canvas px)                        hang: a bone of its own (pivot: the joint of the part's name) that swings by that preset of motion_player.gd
    thrown: not worn; what flies when a clip throws the thing the hand holds
    when: drawn only while the bow is so (BoneRig.showing: loose, half, drawn, bolt, strap_loose, strap_half); the module's `bow` says which clip shoots and which spans
and beside the parts: draw (another drawing than the weapon's own), hide [layers], move {bone: [dx, dy]}, top {layer: y} (what a layer has above y is not drawn), rest {bone: degrees} (turned for good).
The file the game reads (scripts/held_weapon.gd): weapon -> {"swap": {clip: clip}, "bow": {clip: "shot" | "span"}, "upright": {bone: degrees}, "rigs": {rig: {"put": [..], "bones": {..}, "hide": [..], "move": {..}, "thrown": {..}}}}, on the rig's own grid.
"""
import json, os, shutil, subprocess, sys, tempfile
sys.argv, A = sys.argv[:1], sys.argv[1:]
import figures_dense as FD
L, ROOT, OUT = FD.L, FD.ROOT, FD.OUT
CALLINGS = ["bulwark", "duelist", "elementalist", "alchemist", "oracle", "hexweaver", "billman", "pursuivant", "vessel"]


def main():
    px = 1.5
    if "--px" in A:
        i = A.index("--px"); px = float(A[i + 1]); del A[i:i + 2]
    jp = os.path.join(ROOT, "data", "held_weapons.json")
    out = json.load(open(jp)) if os.path.exists(jp) else {}
    dst = os.path.join(ROOT, "assets", "art", "held")
    os.makedirs(dst, exist_ok=True)
    for calling in CALLINGS:
        mod = "worlds/weapons_" + calling
        M = json.loads(subprocess.run(["node", "-e", f"const m=require('./{mod}');console.log(JSON.stringify({{held:m.held,swap:m.swap||{{}},bow:m.bow||{{}},upright:m.upright||{{}}}}))"], cwd=FD.PARTY, check=True, capture_output=True, text=True).stdout)
        rigs = {r: json.load(open(os.path.join(ROOT, "data", "rigs_li", r + ".json"))) for v in M["held"].values() for r in v}
        for w, per in M["held"].items():
            if A and w not in A:
                continue
            parts = {}
            for dr in sorted({s.get("draw", w) for s in per.values()}):
                d = f"{mod}_{dr}"
                for k in ("rig", "rig_lit"):
                    shutil.rmtree(os.path.join(OUT, k, d), ignore_errors=True)
                FD.draw(d, {d: (mod, "heroes", dr)})
                tmp = tempfile.mkdtemp(prefix="held_")
                L.ROOT, L.RS = tmp, 0.6 * px
                L.import_rig(dr, os.path.join(OUT, "rig", d))
                j = json.load(open(os.path.join(tmp, "data", "rigs_li", dr + ".json")))
                used = {b for s in per.values() if s.get("draw", w) == dr for b in s if b != "rest"}
                parts[dr] = {}
                for l in j["layers"]:
                    b = l["bone"]
                    if b not in used:
                        continue
                    assert b not in parts[dr], f"{dr}: the part {b} is drawn in two runs"
                    fn = f"{dr}_{b}" if len(j["layers"]) > 1 else dr
                    for s in ("", "_s"):
                        shutil.copy(os.path.join(tmp, "assets", "art", "rigs_li", dr, l["name"] + s + ".webp"), os.path.join(dst, fn + s + ".webp"))
                    parts[dr][b] = {"file": fn, "pos": [v / px for v in l["pos"]], "size": [v / px for v in l["size"]], "pivot": [v / px for v in j["bones"][b]["pivot"]]}
                shutil.rmtree(tmp)
            e = {"rigs": {}}
            if M["swap"].get(w):
                e["swap"] = M["swap"][w]
            for k in ("bow", "upright"):
                if M[k]:
                    e[k] = M[k]
            for rig, spec in per.items():
                R = rigs[rig]
                by = {l["name"]: l for l in R["layers"]}
                o = {"put": []}
                for b, s in spec.items():
                    if b == "draw":
                        continue
                    if b == "hide":
                        assert all(n in by for n in s), (w, rig, s)
                        o["hide"] = s
                        continue
                    if b == "top":
                        assert all(n in by for n in s), (w, rig, s)
                        o["top"] = {n: round(y * 0.6, 2) for n, y in s.items()}
                        continue
                    if b == "rest":
                        assert all(n in R["bones"] for n in s), (w, rig, s)
                        o["rest"] = s
                        continue
                    if b == "move":
                        o["move"] = {k: [round(v * 0.6, 2) for v in xy] for k, xy in s.items()}
                        continue
                    p = parts[spec.get("draw", w)][b]
                    at = [v * 0.6 for v in s.get("at", [0, 0])]
                    q = {"file": p["file"], "pos": [round(p["pos"][i] + at[i], 2) for i in (0, 1)], "size": [round(v, 2) for v in p["size"]]}
                    if s.get("thrown"):
                        o["thrown"] = q
                        continue
                    if s.get("when"):
                        q["when"] = s["when"]
                    if "as" in s:
                        n = by[s["as"]]
                        q.update(name=n["name"], bone=n["bone"], z=s.get("z", n["z"]))
                        assert not s.get("hang")
                    else:
                        zs = [l["z"] for l in R["layers"] if l["bone"] == s.get("after", s.get("before"))]
                        z = s["z"] if "z" in s else max(zs) + 0.4 if "after" in s else min(zs) - 0.4
                        q.update(name="held_" + b.replace("held_", ""), bone=s["bone"], z=z)
                        assert s["bone"] in R["bones"], (rig, s["bone"])
                        if s.get("hang"):
                            q["bone"] = "held_" + b.replace("held_", "")
                            o.setdefault("bones", {})[q["bone"]] = {"pivot": [round(p["pivot"][i] + at[i], 2) for i in (0, 1)], "parent": s["bone"], "dyn": s["hang"]}
                    o["put"].append(q)
                e["rigs"][rig] = o
            out[w] = e
            print(w, {k: [q["name"] for q in v["put"]] for k, v in e["rigs"].items()}, flush=True)
    json.dump({w: out[w] for w in sorted(out)}, open(jp, "w"), indent=1)


main()
