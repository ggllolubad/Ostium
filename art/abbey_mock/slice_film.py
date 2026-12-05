"""The Almonry slice as a film (Cole, 2026-12-05): from the church, turn to the Almonry, hold on it with its plaque, walk
in toward the door, fade, and cut inside to Brother Fenn at the counter. ring.js and interior.js draw the frames.
    python3 art/abbey_mock/slice_film.py <work dir> <out.mp4>
"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from ring_film import hover, run, ENC, FPS, PARTY, SUBS, W
from compose import plaque

SHOTS = [("slice_turn", 105), ("slice_hold", 60), ("slice_fly", 72), ("int", 150)]


def draw(work, shot, a, b):
    if shot == "int":
        run(["node", os.path.join(HERE, "interior.js"), work, str(a), str(b)])
    else:
        run(["node", os.path.join(HERE, "ring.js"), work, shot, str(a), str(b)])
    jobs = []
    for i in range(a, b + 1):
        n = os.path.join(work, f"{shot}_{i:04d}")
        jobs += [n + ".svg", n + ".png", "1"]
    subprocess.run(["node", "scenes/render.js", *jobs], check=True, cwd=PARTY, stdout=subprocess.DEVNULL)


def finish(work, shot, i, n):
    b = os.path.join(work, f"{shot}_{i:04d}")
    if shot == "int":
        Image.open(b + ".png").convert("RGB").save(b + ".jpg", quality=93)
        return
    if shot == "slice_turn":
        hover(b + ".png", b + ".json", "turn", i, n)
        return
    im = Image.open(b + ".png").convert("RGBA")
    L = json.load(open(b + ".json"))
    p = [q for q in L["plaques"] if q["key"] == "almonry"]
    a = min(1.0, (i + 1) / 12) if shot == "slice_hold" else max(0.0, 1 - i / 30)
    if p and a > 0.02:
        name, sub, marker, big = SUBS["almonry"]
        layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
        plaque(layer, {"x": p[0]["x"], "y": max(p[0]["y"] - 8, 70), "name": name, "sub": sub, "marker": marker, "big": big})
        layer.putalpha(layer.getchannel("A").point(lambda v: int(v * a)))
        im.alpha_composite(layer)
    im.convert("RGB").save(b + ".jpg", quality=93)


def main():
    work, out = sys.argv[1:3]
    os.makedirs(work, exist_ok=True)
    parts = []
    for shot, n in SHOTS:
        half = n // 2
        with ThreadPoolExecutor(2) as ex:
            list(ex.map(lambda r: draw(work, shot, *r), [(0, half - 1), (half, n - 1)]))
        for i in range(n):
            finish(work, shot, i, n)
        tmp = os.path.join(work, f"{shot}.part.mp4")
        run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", os.path.join(work, f"{shot}_%04d.jpg"), *ENC, tmp])
        os.replace(tmp, os.path.join(work, f"{shot}.mp4"))
        parts.append(f"{shot}.mp4")
    with open(os.path.join(work, "list.txt"), "w") as f:
        f.write("".join(f"file '{p}'\n" for p in parts))
    tmp = out[:-4] + ".part.mp4"
    run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", os.path.join(work, "list.txt"), "-c", "copy", tmp])
    os.replace(tmp, out)
    print("wrote", out)


if __name__ == "__main__":
    main()
