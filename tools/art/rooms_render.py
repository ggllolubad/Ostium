"""Draws the combat rooms from their scene scripts at the game's stored density and puts them in assets/art/rooms.

A room is 1480 x 480 in its own units and fills 1.617 stage px for each (scripts/main.gd ROOM_SCALE), so on a 3840 x 2160
screen one unit covers 3.49 screen px: SCALE 3.5 keeps the ink sharp there (it was 2.0 until 2026-12-22, which was soft
even at 2560 x 1440). Nothing in the game reads a room's pixel size, so SCALE can change freely.
    python3 tools/art/rooms_render.py [--scale 3.5] [--jobs 2] [--dry] [room ...]      (no rooms: all of them)
Needs node with playwright (NODE_PATH) and Pillow. Each room is compared with the picture it replaces, shrunk to the
same size: a mean difference over WARN means the script now draws something else than what was in the game. Look at it.
"""
import glob, os, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageChops, ImageStat
Image.MAX_IMAGE_PIXELS = None

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PARTY = os.path.join(ROOT, "art", "party")
DST = os.path.join(ROOT, "assets", "art", "rooms")
WORK = os.path.join(ROOT, "build", "rooms")
Q, WARN = 88, 6.0
A = sys.argv[1:]


def opt(name, default):
    if name in A:
        i = A.index(name)
        v = A[i + 1]
        del A[i:i + 2]
        return v
    return default


def scene_of():
    """room key -> its script: a script writes <room>.camera.json, and most are named bg_<room>.js"""
    out = {}
    for f in sorted(glob.glob(os.path.join(PARTY, "scenes", "bg_*.js"))):
        k = os.path.basename(f)[3:-3]
        out[k.replace("drowned_", "")] = f
    return out


def flat(im):
    return Image.alpha_composite(Image.new("RGBA", im.size, (60, 60, 60, 255)), im.convert("RGBA")).convert("RGB")


def render(room, js, scale, dry):
    t0 = time.time()
    d = os.path.join(WORK, room)
    os.makedirs(d, exist_ok=True)
    subprocess.run(["node", js, d], cwd=PARTY, check=True, capture_output=True, text=True, env=dict(os.environ, RK3_SCALE=str(scale), RK3_PNG="1"))
    L = ("far", "mid", "fore")
    P = {l: os.path.join(d, f"{room}_{l}") for l in L}
    V = [l for l in L if os.path.exists(P[l] + ".svg")]   # rooms built with room_kit3.js come as pictures already
    if V:
        subprocess.run(["node", "scenes/render.js"] + [x for l in V for x in (P[l] + ".svg", P[l] + ".png", str(scale))], cwd=PARTY, check=True, capture_output=True, text=True)
    if "far" in V:
        subprocess.run([sys.executable, "scenes/opaque_far.py", P["far"] + ".svg", P["far"] + ".png"], cwd=PARTY, check=True, capture_output=True)
    note = []
    for l in L:
        im = Image.open(P[l] + ".png")
        im = im.convert("RGB" if l == "far" else "RGBA")
        dst = os.path.join(DST, f"{room}_{l}.webp")
        if os.path.exists(dst):
            old = Image.open(dst)
            m = sum(ImageStat.Stat(ImageChops.difference(flat(old).resize((1480, 480), Image.BOX), flat(im).resize((1480, 480), Image.BOX))).mean) / 3
            note.append(f"{l} {m:.1f}" + (" LOOK" if m > WARN else ""))
        im.save(dst if not dry else P[l] + ".webp", quality=Q, method=5)
        [os.remove(P[l] + e) for e in (".png", ".svg") if os.path.exists(P[l] + e)]
    return f"{room}: {', '.join(note)}  {time.time() - t0:.0f}s"


def main():
    scale, jobs, dry = float(opt("--scale", "3.5")), int(opt("--jobs", "2")), "--dry" in A
    rooms = [a for a in A if not a.startswith("--")]
    S = scene_of()
    missing = [r for r in rooms if r not in S]
    if missing:
        sys.exit(f"no scene script for {missing}")

    def one(r):
        for left in (2, 1, 0):   # Chromium sometimes cannot take a picture this large when memory is short: try again
            try:
                return render(r, S[r], scale, dry)
            except subprocess.CalledProcessError as e:
                if not left:
                    return f"{r}: FAILED {(e.stderr or '')[-300:]}"
                time.sleep(5)
    with ThreadPoolExecutor(jobs) as ex:
        for line in ex.map(one, rooms or sorted(S)):
            print(line, flush=True)


if __name__ == "__main__":
    main()
