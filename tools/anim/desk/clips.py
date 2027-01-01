"""clips.py foe:clip[:from-to] ... : one row a clip, eight stills between those parts of it, every foe at the same height, all on one sheet -> $DESK/p/c.png. For a batch of faults named on many foes: see them all at once, mend, draw again.
  N=10 H=170 set how many stills and how high; no physics, no ground line, no effects."""
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")); DESK = os.environ.get("DESK", "/tmp/ostium_desk"); os.makedirs(DESK + "/p", exist_ok=True); os.chdir(ROOT)
import sys, json, subprocess
from PIL import Image, ImageDraw
N = int(os.environ.get("N", 8)); H = int(os.environ.get("H", 170)); rows = []
for a in sys.argv[1:]:
    k, c, *r = a.split(":"); u0, u1 = [float(x) for x in r[0].split("-")] if r else (0.0, 1.0)
    j = json.load(open(f"data/rigs_li/{k}.json")); w, h = j["canvas"]; n = round(N / max(0.05, u1 - u0)); o = f"{DESK}/p/c_{k}_{c}.png"; sc = round(H / (h * 1.1), 4)
    subprocess.run(["python3", "tools/anim/pose.py", o, k, "foe_" + k, c, str(n), f"{-int(w * .25)},{-int(h * .06)},{int(w * 1.0)},{int(h * 1.04)}", str(sc)], capture_output=True)
    im = Image.open(o).convert("RGB"); cw = im.width / n; i0 = int(u0 * n)      # pose.py draws the whole clip: take the part asked for
    im = im.crop((round(i0 * cw), 0, min(im.width, round((i0 + N) * cw)), im.height)); ImageDraw.Draw(im).text((4, im.height - 12), k, fill=(120, 255, 160)); rows.append(im)
cols, y, x, W = [[]], 0, 0, 1900
half = (len(rows) + 1) // 2; cols = [rows[:half], rows[half:]] if len(rows) > 5 else [rows]
o = Image.new("RGB", (sum(max([r.width for r in c] or [0]) + 8 for c in cols), max(sum(r.height for r in c) for c in cols)))
for c in cols:
    y = 0
    for r in c: o.paste(r, (x, y)); y += r.height
    x += max([r.width for r in c] or [0]) + 8
o.save(DESK + "/p/c.png"); print(o.size)
