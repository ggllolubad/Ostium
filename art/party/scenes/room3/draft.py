"""room3/draft.py: a quick look at a room while you build it.

    /home/claude/team/r python3 art/party/scenes/room3/draft.py <room> <outdir> [--scale .75] [--groups 012] [--crop x0 y0 x1 y1] [--facts] [--relook]

Compiles room3/<room>.cpp, marches the asked groups (0 far, 1 mid, 2 fore), inks them and flattens everything it has into
<outdir>/<room>.png. The look is read from the `look` in bg_<room>.js. --crop is in room units (0..1480, 0..480): use it with
--scale 3.5 to see the finish of one corner. --cell .11 is a coarser shadow grid: much quicker, for drafts. --relook only inks again (seconds): for tones, lines and colours in `look`.
--facts also writes <room>_facts.png: distance, sun, lamps, closeness, facing, engraved lines (find shadow faults there).
Groups not asked for are taken from the last run at the same scale and crop."""
import json, os, re, subprocess, sys, time
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); A = sys.argv[1:]


def opt(n, k, d):
    if n not in A: return d
    i = A.index(n); v = A[i + 1:i + 1 + k]; del A[i:i + 1 + k]; return v if k > 1 else v[0] if k else True


cell = opt("--cell", 1, "")
scale, groups, crop, facts, relook = opt("--scale", 1, ".75"), opt("--groups", 1, "012"), opt("--crop", 4, []), opt("--facts", 0, False), opt("--relook", 0, False)
room, out = A[0], os.path.abspath(A[1]); os.makedirs(out, exist_ok=True); t0 = time.time(); b = os.path.join(out, room)
env = dict(os.environ); env.setdefault("OMP_NUM_THREADS", "1")
src = open(os.path.join(D, "..", f"bg_{room}.js")).read()
js = f"const m=require('module'),o=m._load;m._load=function(r,...a){{return r.includes('room_kit3')?{{room:q=>console.log(JSON.stringify(q.look||{{}})),P:()=>[0,0],K:()=>1}}:o.call(this,r,...a)}};require({json.dumps(os.path.join(D, '..', f'bg_{room}.js'))})"
open(b + ".look.json", "w").write(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout.strip().splitlines()[-1])
if not relook: subprocess.run(["g++", "-O3", "-march=native", "-ffast-math", "-fopenmp", *([os.environ["RK3_DEF"]] if "RK3_DEF" in os.environ else []), *([f"-DGCELL={cell}f"] if cell else []), "-o", b + ".bin", os.path.join(D, room + ".cpp")], check=True)
_l = json.load(open(b + ".look.json")); _c = lambda h: [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; env["RK3_LOOK"] = " ".join("%.4f" % v for v in [_l.get("sunk", 1.5), *_c(_l.get("sun", "#dfeeea")), _l.get("lampk", 1.25), _l.get("ambk", .42), *_c(_l.get("amb", "#33424e"))])
if not relook: subprocess.run([b + ".bin", b, scale, groups, *crop], check=True, env=env)
t1 = time.time()
for g in groups:
    subprocess.run([sys.executable, os.path.join(D, "ink.py"), f"{b}.g{g}", f"{b}.i{g}.png", scale, g, b + ".look.json", *crop[:2]], check=True, env=env)
im = Image.open(b + ".i0.png").convert("RGBA")
for g in "12":
    if os.path.exists(f"{b}.i{g}.png"):
        o = Image.open(f"{b}.i{g}.png").convert("RGBA")
        if o.size == im.size: im.alpha_composite(o)
im.convert("RGB").save(b + ".png")
if facts:
    h = np.fromfile(b + ".g0.g", "<i4", 3); G = np.fromfile(b + ".g0.g", "<f4", offset=12).reshape(h[1], h[0], h[2]); u = lambda a: (255 * (a - a.min()) / (np.ptp(a) + 1e-9)).astype("u1")
    Image.fromarray(np.concatenate([np.concatenate([u(G[..., 0]), u(np.clip(G[..., 8], 0, 1)), u(np.clip(G[..., 9], 0, 2))], 1), np.concatenate([u(G[..., 13]), u(G[..., 1]), u(G[..., 16])], 1)], 0)).save(b + "_facts.png")
print(f"{b}.png  march {t1 - t0:.0f}s, ink {time.time() - t1:.0f}s")
