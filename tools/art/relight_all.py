"""Re-renders every rig the game holds with its relight passes and imports it relit (Cole, 2026-12-07: characters lit
by the scene's lights; re-render all rigs). Each rig in data/rigs_li is traced back to the module that draws it
(art/party/map_rigs.js), drawn again (render_rig.js, the painted layers) with its five relight passes
(render_rig_lit.js), then imported (import_living_ink.import_rig) at the scale it is stored at now.
    python3 tools/art/relight_all.py [--only key,key] [--jobs 2] [--import-only] [--force]
Rendering skips rigs whose passes are already there unless --force; it can be stopped and run again.
"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import import_living_ink as L

ROOT = L.ROOT
PARTY = os.path.join(ROOT, "art", "party")
OUT = os.path.join(PARTY, "out")


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def main():
    only = set(arg("--only").split(",")) if arg("--only") else None
    jobs = int(arg("--jobs", "2"))
    force = "--force" in sys.argv
    mp = json.loads(subprocess.run(["node", "map_rigs.js"], cwd=PARTY, check=True, capture_output=True, text=True).stdout)
    rigs = {}   # rig key -> (source dir, scale)
    for f in sorted(os.listdir(os.path.join(ROOT, "data", "rigs_li"))):
        if f.endswith(".json"):
            j = json.load(open(os.path.join(ROOT, "data", "rigs_li", f)))
            rigs[f[:-5]] = (j["source"].replace("rig/", "", 1) if j["source"].startswith("rig/") else j["source"], float(j.get("scale", 0.6)))
    keys = [k for k in rigs if not only or k in only]
    dirs = {rigs[k][0] for k in keys}
    # the base rigs and their element variants (the Elementalist's signs) are all drawn
    todo = [d for d in mp if d in dirs or any(d.startswith(b + "_") and d[len(b) + 1:] in L.ELEMENTS for b in dirs)]

    def render(d):
        mod, lst, key = mp[d]
        rj = os.path.join(OUT, "rig", d, "rig.json")
        # kept only if drawn since rigs carry their margin past the canvas (render_rig.js pad, 2026-12-09)
        if not force and os.path.exists(os.path.join(OUT, "rig_lit", d, "passes.json")) and os.path.exists(rj) and "pad" in json.load(open(rj)):
            return d, "kept"
        for script in ("render_rig.js", "render_rig_lit.js"):
            r = subprocess.run(["node", script, mod, key, lst], cwd=PARTY, capture_output=True, text=True)
            if r.returncode:
                return d, "FAILED " + script + ": " + (r.stderr.strip().splitlines() or ["?"])[-1]
        return d, "drawn"

    if "--import-only" not in sys.argv:
        with ThreadPoolExecutor(jobs) as ex:
            for i, (d, s) in enumerate(ex.map(render, todo)):
                print(f"[{i + 1}/{len(todo)}] {d}: {s}", flush=True)
    failed = []
    for i, k in enumerate(sorted(keys)):
        d, rs = rigs[k]
        src = os.path.join(OUT, "rig", d)
        if not os.path.exists(os.path.join(OUT, "rig_lit", d, "passes.json")):
            failed.append(k)
            continue
        L.RS = rs
        try:
            n = L.import_rig(k, src)
            print(f"import [{i + 1}/{len(keys)}] {k}: {n} layers", flush=True)
        except Exception as e:   # noqa: BLE001 - report and go on with the rest
            failed.append(k)
            print(f"import {k}: FAILED {e}", flush=True)
    print("failed:", " ".join(failed) or "none")


if __name__ == "__main__":
    main()
