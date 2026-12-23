"""Hero portraits from a hero's own script (2026-12-22; from the stored rig before that, at 200 x 240): the
head-and-shoulders crop of the rest pose, drawn at K px for each px of the portrait so that it is sharp at 3840 x 2160:
    assets/art/ui/portraits/<key>.png       200 x 240 stage px, transparent ground (the Chapter House, the guest book)
    assets/art/ui/portraits/<key>_oval.png  the same on toned vellum inside the iron oval (ui/portrait.png)
and the cast figure assets/art/<key>.png (--cast; it prints the "face" box for heroes.json).
The crop is set from the head bone's pivot (the neck): the neck sits at NECK of the crop's height, the crop is
HEIGHT rig px tall. A calling can nudge its own crop in ADJUST (dx, dy in rig px, height scale).
Run it again whenever a hero is redrawn (after tools/art/figures_dense.py), then look at the pictures.
Usage: python3 tools/art/portraits_from_rig.py [--cast] [pursuivant billman ...]     (no names: every calling)
       --frame: only the ovals again, from the <key>.png there now (the frame or the ground behind the head changed)
"""
import json, os, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
W, H, K = 200, 240, 2.4
CALLINGS = "bulwark duelist alchemist elementalist hexweaver oracle vessel billman pursuivant".split()
HEIGHT = 190.0
NECK = 0.62
ADJUST = {"pursuivant": (0, -14, 1.08), "billman": (4, 0, 1.0), "bulwark": (-4, 19, 0.96), "duelist": (8, 20, 0.88), "alchemist": (6, 7, 0.96),
          "elementalist": (8, 20, 0.9), "hexweaver": (12, 15, 0.98), "oracle": (12, 4, 0.98), "vessel": (2, 8, 1.0)}


def drawn(rig, x, y, w, h, scale):
    """the box (rig px) of the figure's painted rest pose, straight from its script"""
    party = os.path.join(ROOT, "art", "party")
    out = subprocess.run(["node", "map_rigs.js"], cwd=party, check=True, capture_output=True, text=True).stdout
    d = rig["source"][4:] if rig["source"].startswith("rig/") else rig["source"]
    mod, lst, key = json.loads(out[out.index("{"):])[d]
    u = rig["scale"]
    tmp = os.path.join(tempfile.mkdtemp(prefix="head_"), "head.png")
    subprocess.run(["node", "render_head.js", mod, key, lst, tmp] + [str(v / u) for v in (x, y, w, h)] + [str(scale * u)], cwd=party, check=True)
    return Image.open(tmp).convert("RGBA")


def ground(pw, ph):
    """what a head stands before in its oval: old vellum, paler where the light falls behind the face, washed down to the
    lower right in thin brown ink laid with the pen"""
    import numpy as np, cv2
    r = np.random.default_rng(12); y, x = np.mgrid[0:ph, 0:pw].astype(np.float32); u, v = x / pw - .42, (y / ph - .38) * 1.1
    n = sum(cv2.resize(r.random((int(ph / c) + 3, int(pw / c) + 3)).astype(np.float32), (pw, ph), interpolation=cv2.INTER_CUBIC) * a for c, a in ((150, .5), (60, .3), (16, .2)))
    d = np.clip((np.hypot(u, v) - .16) / .52, 0, 1) + (n - .5) * .30; d = np.clip(d, 0, 1)[..., None]
    c = np.array((240, 227, 197.)) * (1 - d) + np.array((186, 160, 116.)) * d
    s = (x * .60 + y * .80 + (n - .5) * 26) / 8.; k = np.abs(s - np.round(s)) * 8.; w = np.clip((d[..., 0] - .45) * 2.2, 0, 1) * 1.15 * (.5 + n)
    c = c * (1 - .34 * (np.clip(w + .5 - k, 0, 1) * (w > .2))[..., None])
    return Image.fromarray(np.dstack([np.clip(c, 0, 255), np.full((ph, pw), 255.)]).astype(np.uint8), "RGBA")


def oval_of(key):
    """assets/art/ui/portraits/<key>_oval.png from <key>.png"""
    pw, ph = round(W * K), round(H * K)
    out = os.path.join(ROOT, "assets", "art", "ui", "portraits")
    crop = Image.open(os.path.join(out, key + ".png")).convert("RGBA")
    oval = Image.new("RGBA", (pw, ph), (0, 0, 0, 0))
    mask = Image.new("L", (pw * 2, ph * 2), 0)
    ImageDraw.Draw(mask).ellipse([v * K * 2 for v in (15, 15, 185, 225)], fill=255)
    g = ground(pw, ph)
    sh = Image.new("RGBA", (pw, ph), (52, 32, 16, 0))   # the head's soft shadow on the vellum
    sh.putalpha(crop.getchannel("A").filter(ImageFilter.GaussianBlur(9 * K)).point(lambda a: int(a * .42)))
    g.alpha_composite(sh.crop((0, 0, pw - 10, ph - 8)), (10, 8))
    g.alpha_composite(crop)
    oval.paste(g, (0, 0), mask.resize((pw, ph), Image.LANCZOS))
    frame = Image.open(os.path.join(ROOT, "assets", "art", "ui", "portrait.png")).convert("RGBA")
    oval.alpha_composite(frame if frame.size == (pw, ph) else frame.resize((pw, ph), Image.LANCZOS))
    oval.save(os.path.join(out, key + "_oval.png"), optimize=True)


def portraits(key, cast=False):
    rig = json.load(open(os.path.join(ROOT, "data", "rigs_li", key + ".json")))
    nx, ny = rig["bones"]["head"]["pivot"]
    dx, dy, hs = ADJUST.get(key, (0, 0, 1.0))
    ch = HEIGHT * hs
    cw = ch * W / H
    pw, ph = round(W * K), round(H * K)
    crop = drawn(rig, nx + dx - cw / 2, ny + dy - NECK * ch, cw, ch, ph / ch * 1.02)
    crop = crop.crop((0, 0, round(ph * 1.02 * W / H), round(ph * 1.02))).resize((pw, ph), Image.LANCZOS)
    out = os.path.join(ROOT, "assets", "art", "ui", "portraits")
    crop.save(os.path.join(out, key + ".png"), optimize=True)
    oval_of(key)
    if not cast:
        return None
    full = Image.open(os.path.join(ROOT, "assets", "art", "rigs_li", key, "full.webp")).convert("RGBA")
    bx, by, bw, bh = rig.get("full_box", [0, 0] + rig["canvas"])
    sx, sy = full.width / float(bw), full.height / float(bh)
    # the figure the cast screens show (assets/art/<key>.png, 520 x 700) and its face box (heroes.json "face")
    fig = Image.new("RGBA", (520, 700), (0, 0, 0, 0))
    ix0, iy0 = max(0.0, (rig["ink"][0] - bx) * sx), max(0.0, (rig["ink"][1] - by) * sy)
    ix1, iy1 = min(full.width, (rig["ink"][2] - bx) * sx), min(full.height, (rig["ink"][3] - by) * sy)
    body = full.crop([int(ix0), int(iy0), int(ix1), int(iy1)])
    k = min(500.0 / body.width, 690.0 / body.height)
    fw, fh = int(body.width * k), int(body.height * k)
    ox, oy = (520 - fw) // 2, 700 - fh
    fig.alpha_composite(body.resize((fw, fh), Image.LANCZOS), (ox, oy))
    fig.save(os.path.join(ROOT, "assets", "art", key + ".png"))
    hx = ox + ((nx - bx) * sx - int(ix0)) * k
    hy = oy + ((ny - by) * sy - int(iy0)) * k
    hw = 62 * sx * k   # about a head's width in rig px
    face = [round((hx - hw / 2) / 520, 2), round((hy - 1.15 * hw) / 700, 2), round(hw / 520, 2), round(1.15 * hw / 700, 2)]
    return face


if __name__ == "__main__":
    A = sys.argv[1:]
    for k in [a for a in A if not a.startswith("--")] or CALLINGS:
        if "--frame" in A:
            oval_of(k)
            print("oval", k, flush=True)
            continue
        f = portraits(k, "--cast" in A)
        print("portraits", k, "set heroes.json face to %s" % f if f else "", flush=True)
