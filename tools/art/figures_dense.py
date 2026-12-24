"""Redraws figures from their scripts and stores their pictures denser, leaving every number of the rig as it is.

A fight draws a figure at 0.70 stage px per stored rig px (scripts/ui_unit.gd LI_DISPLAY x main.gd BOARD_SCALE). Stored
one for one (rig scale 0.6) that fills a 2560 x 1440 screen and no more; PX 1.5 fills a 3840 x 2160 one (2026-12-22).
Bones, pivots, canvas, ink and the motions stay on the rig's own grid: only the layer pictures, their corner and their
size are written, with "px" in data/rigs_li/<key>.json saying how dense they are (for the
Python tools; the game draws each layer at the size the data gives, whatever its picture's density: scripts/bone_rig.gd).
    python3 tools/art/figures_dense.py [--px 1.5] [--jobs 2] [--force] [key ...]    (no keys: every fight figure)
A figure is left alone and listed when its script now gives other layers or bones than the game has, or when the redrawn
rest pose differs from the one in the game by more than WARN: look at it before forcing it.
    --ss 2: render at twice the size first, for figures whose pictures are stored larger than their canvas (the
    keepers in their rooms: --px 2 --ss 2 ky_hild_room ...; the townsfolk: --px 1.5 folk_novice ...)
    --redrawn: the figure has a new drawing (new pivots, layers and size): draws it afresh and writes all of its rig data
Needs node with playwright (NODE_PATH), Pillow, numpy, scipy. Renders are kept in art/party/out and reused.
"""
import glob, json, os, shutil, subprocess, sys, tempfile, time
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageChops, ImageStat

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import import_living_ink as L
import limb_dedupe as D
import joint_rims
ROOT, PARTY = L.ROOT, os.path.join(L.ROOT, "art", "party")
OUT = os.path.join(PARTY, "out")
WARN = 5.0
A = sys.argv[1:]


def opt(name, default):
    if name in A:
        i = A.index(name)
        v = A[i + 1]
        del A[i:i + 2]
        return v
    return default


def draw(d, mp, ss=1):
    mod, lst, key = mp[d]
    a, b = os.path.join(OUT, "rig_lit", d, "passes.json"), os.path.join(OUT, "rig", d, "rig.json")
    if os.path.exists(a) and os.path.exists(b) and all(json.load(open(f)).get("ss", 1) == ss for f in (a, b)):
        return
    for script in ("render_rig.js", "render_rig_lit.js"):
        for left in (2, 1, 0):
            r = subprocess.run(["node", script, mod, key, lst], cwd=PARTY, capture_output=True, text=True, env={**os.environ, "RIG_SS": str(ss)})
            if not r.returncode:
                break
            if not left:
                raise RuntimeError(f"{script}: {(r.stderr.strip().splitlines() or ['?'])[-1]}")
            time.sleep(4)


def flat(im):
    return Image.alpha_composite(Image.new("RGBA", im.size, (90, 90, 90, 255)), im.convert("RGBA")).convert("RGB")


def one(job):
    key, dirs, mp, px, force, redrawn, ss = job
    t0 = time.time()
    try:
        jp = os.path.join(ROOT, "data", "rigs_li", key + ".json")
        old = json.load(open(jp))
        for d in dirs:
            if redrawn:
                shutil.rmtree(os.path.join(OUT, "rig_lit", d), ignore_errors=True)
            draw(d, mp, ss)
        base = float(old["scale"])
        tmp = tempfile.mkdtemp(prefix="dense_")
        L.ROOT = D.ROOT = tmp
        L.RS = base * px
        L.import_rig(key, os.path.join(OUT, "rig", dirs[0]))
        D.dedupe(key)
        new = json.load(open(os.path.join(tmp, "data", "rigs_li", key + ".json")))
        td, dst = os.path.join(tmp, "assets", "art", "rigs_li", key), os.path.join(ROOT, "assets", "art", "rigs_li", key)
        grid = lambda q: [round(v / px, 2) for v in q]   # from the dense pictures back to the rig's own grid
        note = "redrawn"
        if redrawn:
            for b in new["bones"].values():
                b["pivot"] = grid(b["pivot"])
            for l in new["layers"] + [x for vs in new.get("variants", {}).values() for x in vs.values()]:
                l["pos"], l["size"] = grid(l["pos"]), grid(l["size"])
            new.update(scale=base, canvas=[round(v / px) for v in new["canvas"]], ground=round(new["ground"] / px, 2),
                       full_box=grid(new["full_box"]), ink=grid(new["ink"]))
            old = new
        else:
            why = []
            had_rims = any(joint_rims.is_rim(l["name"]) for l in old["layers"])   # laid under the joints afterwards (joint_rims.py)
            old["layers"] = [l for l in old["layers"] if not joint_rims.is_rim(l["name"])]
            A_, B_ = {l["name"] for l in old["layers"]}, {l["name"] for l in new["layers"]}
            if A_ != B_:
                why.append(f"layers {sorted(A_ ^ B_)[:6]}")
            for b, v in old["bones"].items():
                w = new["bones"].get(b)
                if w is None or max(abs(v["pivot"][i] - w["pivot"][i] / px) for i in (0, 1)) > 1.0:
                    why.append("bone " + b)
            if set(old.get("variants", {})) != set(new.get("variants", {})):
                why.append("variants")
            # compared on the rig's canvas: the rest pose can reach past it (full_box; rigs from before 2026-12-09 had none)
            C = [round(v) for v in old["canvas"]]

            def on_canvas(path, box):
                im = Image.open(path).convert("RGBA").resize((max(1, round(box[2])), max(1, round(box[3]))), Image.BOX)
                c = Image.new("RGBA", C)
                c.paste(im, (round(box[0]), round(box[1])))
                return flat(c)
            a = on_canvas(os.path.join(dst, "full.webp"), old.get("full_box") or [0, 0] + C)
            b = on_canvas(os.path.join(td, "full.webp"), [v / px for v in new["full_box"]])
            m = sum(ImageStat.Stat(ImageChops.difference(a, b)).mean) / 3
            if m > WARN:
                why.append(f"looks different {m:.1f}")
            if why and not force:
                shutil.rmtree(tmp)
                return key, "LEFT " + "; ".join(why[:5])
            note = f"{m:.1f} off"
            N = {l["name"]: l for l in new["layers"]}
            for l in old["layers"]:
                l["pos"], l["size"] = grid(N[l["name"]]["pos"]), grid(N[l["name"]]["size"])
            if "full_box" not in old and new["ink"]:
                old["ink"] = grid(new["ink"])   # art past the canvas used to be cut off: the figure is now as large as it is drawn
            old["full_box"] = grid(new["full_box"])
            if "variants" in new:
                old["variants"] = {el: {n: {"file": x["file"], "pos": grid(x["pos"]), "size": grid(x["size"])} for n, x in vs.items()} for el, vs in new["variants"].items()}
        old["px"] = px
        for f in glob.glob(os.path.join(dst, "*.webp")):
            os.remove(f)
        os.makedirs(dst, exist_ok=True)
        for f in glob.glob(os.path.join(td, "*.webp")):
            shutil.copy(f, dst)
        for f in glob.glob(os.path.join(dst, "*.webp.import")):
            if not os.path.exists(f[:-7]):
                os.remove(f)
        json.dump(old, open(jp, "w"), indent=0)
        shutil.rmtree(tmp)
        if redrawn or had_rims:
            joint_rims.rims(ROOT, key, [(a_, b_) for a_, b_, _ in D.pairs_of(old["bones"])])
        return key, f"done, {note}, {time.time() - t0:.0f}s"
    except Exception as e:   # noqa: BLE001 - report and go on with the rest
        return key, f"FAILED {e}"


def main():
    px, jobs, force, redrawn = float(opt("--px", "1.5")), int(opt("--jobs", "2")), "--force" in A, "--redrawn" in A
    ss = int(opt("--ss", "1"))
    only = [a for a in A if not a.startswith("--")]
    for k in only:   # a hero at rest by the fire (art/party/rest/<calling>.js, key <id>) that has no data yet: enough of it to be drawn
        p = os.path.join(ROOT, "data", "rigs_li", k + ".json")
        if k.startswith("rest_") and not os.path.exists(p):
            json.dump({"key": k, "source": f"rest/{k[5:].split('__')[0]}_{k[5:]}", "scale": 0.6, "px": 0, "bones": {}, "layers": []}, open(p, "w"))
    out = subprocess.run(["node", "map_rigs.js"], cwd=PARTY, check=True, capture_output=True, text=True).stdout
    mp = json.loads(out[out.index("{"):])
    todo = []
    for f in sorted(os.listdir(os.path.join(ROOT, "data", "rigs_li"))):
        k = f[:-5]
        j = json.load(open(os.path.join(ROOT, "data", "rigs_li", f)))
        if (only and k not in only) or (not only and (float(j.get("scale", 0.6)) != 0.6 or float(j.get("px", 1)) == px)):
            continue   # the abbey's keepers and townsfolk have their own scales
        d = j["source"][4:] if j["source"].startswith("rig/") else j["source"]
        if d not in mp:
            print(k, "LEFT no script for", d, flush=True)
            continue
        todo.append((k, [d] + [x for x in mp if x.startswith(d + "_") and x[len(d) + 1:] in L.ELEMENTS], mp, px, force, redrawn, ss))
    if only:
        todo.sort(key=lambda t: only.index(t[0]))   # in the order asked for
    with ProcessPoolExecutor(jobs) as ex:
        for i, (k, s) in enumerate(ex.map(one, todo)):
            print(f"[{i + 1}/{len(todo)}] {k}: {s}", flush=True)


if __name__ == "__main__":
    main()
