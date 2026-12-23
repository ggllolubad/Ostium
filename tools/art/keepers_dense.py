"""The abbey's people (rigs ky_* and folk_*) from their scripts into the game at PX times the density of the rig's own grid.

The rooms show a keeper at up to 1.1 stage px per rig px, so a 3840 x 2160 screen wants 2.4 picture px for each: PX 2 (they
were stored one for one until 2026-12-23). The figures are drawn afresh at twice the size (art/party/render_hd.js), the
layers and shading maps are stored that dense, and every number in data/rigs_li/<key>.json stays on the rig's own grid.
    python3 tools/art/keepers_dense.py [--px 2] [--draw-only] [--import-only] key [key ...]     e.g. ky_aldric folk_novice
Also leaves art/party/out/rig/worlds/<source>/check.png at that density, which art/abbey_mock's room scripts put in their
pictures. --draw-only also takes the seated travellers (traveller0..5), which are only baked into rooms.
"""
import json, os, shutil, subprocess, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import import_living_ink as L
import limb_dedupe as D
ROOT, PARTY = L.ROOT, os.path.join(L.ROOT, "art", "party")
A = sys.argv[1:]
PX = float(A[A.index("--px") + 1]) if "--px" in A else 2.0
keys = [a for i, a in enumerate(A) if not a.startswith("--") and (i == 0 or A[i - 1] != "--px")]


def source(k):
    if k.startswith("traveller"):
        return "keepers_yard", k
    return ("folk_li", k[5:]) if k.startswith("folk_") else ("keepers_yard", k[3:])


def draw(k):
    m, q = source(k)
    for s in ("render_rig.js", "render_rig_lit.js")[:1 if k.startswith("traveller") else 2]:
        subprocess.run(["node", "render_hd.js", s, "worlds/" + m, q], cwd=PARTY, check=True, env=dict(os.environ, HD=str(PX), RIG_SS=str(PX)))   # RIG_SS: render_rig.js sets its own page scale since 23:52, over render_hd's


def trim(k):
    """The rooms lay check.png (and a seated traveller's two layers) on the 600 x 820 canvas: cut the margin render_rig adds."""
    from PIL import Image
    d = os.path.join(PARTY, "out", "rig", "worlds", "_".join(source(k)))
    r = json.load(open(os.path.join(d, "rig.json")))
    (W, H), (l, t, _, _) = r["canvas"], r.get("pad") or [0] * 4
    for f in ["check.png"] + ([x["name"] + ".png" for x in r["layers"]] if k.startswith("traveller") else []):
        im = Image.open(os.path.join(d, f))
        if im.size != (round(W * PX), round(H * PX)):
            im.crop((round(l * PX), round(t * PX), round((l + W) * PX), round((t + H) * PX))).save(os.path.join(d, f))
    if k.startswith("traveller"):
        r["pad"] = [0, 0, 0, 0]
        json.dump(r, open(os.path.join(d, "rig.json"), "w"), indent=1)


def store(k):
    m, q = source(k)
    d = f"{m}_{q}"
    old = json.load(open(os.path.join(ROOT, "data", "rigs_li", k + ".json")))
    base = float(old["scale"])                     # rig px stored per drawn px: 1 for keepers, 0.45 for the townsfolk
    tmp = tempfile.mkdtemp(prefix="kd_")
    src = os.path.join(tmp, "rig", "worlds", d)
    shutil.copytree(os.path.join(PARTY, "out", "rig", "worlds", d), src)
    os.makedirs(os.path.join(tmp, "rig_lit", "worlds"))
    os.symlink(os.path.join(PARTY, "out", "rig_lit", "worlds", d), os.path.join(tmp, "rig_lit", "worlds", d))
    r = json.load(open(os.path.join(src, "rig.json")))   # the pictures' own grid is PX times the figure's
    r["canvas"], r["pad"], r["ground"] = [round(v * PX) for v in r["canvas"]], [round(v * PX) for v in r.get("pad") or [0] * 4], r["ground"] * PX
    for b in r["bones"].values():
        b["pivot"] = [v * PX for v in b["pivot"]]
    r.pop("ss", None)   # already counted in the numbers above
    json.dump(r, open(os.path.join(src, "rig.json"), "w"))
    L.ROOT = D.ROOT = tmp
    dense = min(1.0, base * 1.5) if base < 1 else 1.0  # the townsfolk are small on the screen: 1.5 of their grid is plenty
    px = PX * dense / base
    L.RS = dense
    L.import_rig(k, src)
    D.dedupe(k)
    new = json.load(open(os.path.join(tmp, "data", "rigs_li", k + ".json")))
    g = lambda v: [round(x / px, 2) for x in v]
    for b in new["bones"].values():
        b["pivot"] = g(b["pivot"])
    for l in new["layers"]:
        l["pos"], l["size"] = g(l["pos"]), g(l["size"])
    new.update(scale=base, px=px, canvas=[round(v / px) for v in new["canvas"]], ground=round(new["ground"] / px, 2),
               full_box=g(new["full_box"]), ink=g(new["ink"]), source="worlds/" + d)
    dst, td = os.path.join(ROOT, "assets", "art", "rigs_li", k), os.path.join(tmp, "assets", "art", "rigs_li", k)
    os.makedirs(dst, exist_ok=True)
    names = set(os.listdir(td))
    for f in os.listdir(dst):
        if f.endswith(".webp") and f not in names or f.endswith(".import") and f[:-7] not in names:
            os.remove(os.path.join(dst, f))
    for f in names:
        shutil.copy(os.path.join(td, f), dst)
    json.dump(new, open(os.path.join(ROOT, "data", "rigs_li", k + ".json"), "w"), indent=0)
    shutil.rmtree(tmp)
    print(k, len(new["layers"]), "layers, density", round(px, 2), flush=True)


for k in keys:
    if "--import-only" not in A:
        draw(k)
    trim(k)
    if "--draw-only" not in A and not k.startswith("traveller"):
        L.ROOT = D.ROOT = ROOT
        store(k)
