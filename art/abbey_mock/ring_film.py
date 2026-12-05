"""The ring abbey as a film (Cole, 2026-12-05): ring.js draws every frame, this renders them, lays the name plaque on
whichever house the camera faces (the hover the game would show), and encodes the shots into one mp4.
    python3 art/abbey_mock/ring_film.py <work dir> <out.mp4>
"""
import glob, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
PARTY = os.path.join(HERE, "..", "party")
sys.path.insert(0, HERE)
from compose import plaque

SHOTS = [("descent", 150), ("pullback", 90), ("turn", 420)]
SUBS = {"church": ("The Church", "Descend", None, 1), "almonry": ("Almonry", "Stock & belt", "new", 0), "smithy": ("Smithy", "Arms & runes", None, 0),
        "cellarium": ("Cellarium", "Provisions", None, 0), "infirmarium": ("Infirmarium", "Healing", "hurt", 0), "guesthouse": ("Guesthouse", "The roster", None, 0),
        "scriptorium": ("Scriptorium", "The Codex", None, 0), "sacristy": ("Sacristy", "Relics & Teeth", None, 0), "chapter": ("Chapter House", "Unlocks & vows", "vow", 0)}
W, H, FPS = 1600, 1000, 30
ENC = ["-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-r", str(FPS)]


def run(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL)


def draw(work, shot, a, b):
    run(["node", os.path.join(HERE, "ring.js"), work, shot, str(a), str(b)])
    jobs = []
    for i in range(a, b + 1):
        n = os.path.join(work, f"{shot}_{i:04d}")
        jobs += [n + ".svg", n + ".png", "1"]
    subprocess.run(["node", "scenes/render.js", *jobs], check=True, cwd=PARTY, stdout=subprocess.DEVNULL)


def hover(png, lay, shot, i, n):
    """The plaque on the house nearest the middle of the frame, fading in as it comes round."""
    im = Image.open(png).convert("RGBA")
    L = json.load(open(lay))
    picks = []
    if shot == "turn":
        best = min(L["plaques"], key=lambda p: abs(p["x"] - W / 2), default=None)
        if best:
            a = max(0.0, 1 - max(0.0, abs(best["x"] - W / 2) - 60) / 200)
            picks.append((best, a))
    elif shot == "pullback" and i > n - 30:
        ch = [p for p in L["plaques"] if p["key"] == "church"]
        if ch:
            picks.append((ch[0], (i - (n - 30)) / 30))
    for p, a in picks:
        if a <= 0.02:
            continue
        name, sub, marker, big = SUBS[p["key"]]
        layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
        plaque(layer, {"x": p["x"], "y": max(p["y"] - (16 if big else 8), 90 if big else 70), "name": name, "sub": sub, "marker": marker, "big": big})
        al = layer.getchannel("A").point(lambda v: int(v * a))
        layer.putalpha(al)
        im.alpha_composite(layer)
    im.convert("RGB").save(png[:-4] + ".jpg", quality=93)


def main():
    work, out = sys.argv[1:3]
    os.makedirs(work, exist_ok=True)
    parts = []
    for shot, n in SHOTS:
        half = n // 2
        with ThreadPoolExecutor(2) as ex:
            list(ex.map(lambda r: draw(work, shot, *r), [(0, half - 1), (half, n - 1)]))
        for i in range(n):
            b = os.path.join(work, f"{shot}_{i:04d}")
            hover(b + ".png", b + ".json", shot, i, n)
        tmp = os.path.join(work, f"{shot}.part.mp4")
        run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", os.path.join(work, f"{shot}_%04d.jpg"), *ENC, tmp])
        os.replace(tmp, os.path.join(work, f"{shot}.mp4"))
        parts.append(f"{shot}.mp4")
        if shot in ("descent", "turn"):   # a held beat on the door, and on the church at the end
            last = os.path.join(work, f"{shot}_{n - 1:04d}.jpg")
            hold = os.path.join(work, f"{shot}_hold.part.mp4")
            run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", last, "-vf", f"format=yuv420p,loop=-1:1,trim=duration={0.7 if shot == 'descent' else 1.5}", *ENC, hold])
            os.replace(hold, os.path.join(work, f"{shot}_hold.mp4"))
            parts.append(f"{shot}_hold.mp4")
        for f in glob.glob(os.path.join(work, f"{shot}_*.svg")):
            os.remove(f)
    with open(os.path.join(work, "list.txt"), "w") as f:
        f.write("".join(f"file '{p}'\n" for p in parts))
    tmp = out[:-4] + ".part.mp4"
    run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", os.path.join(work, "list.txt"), "-c", "copy", tmp])
    os.replace(tmp, out)
    print("wrote", out)


if __name__ == "__main__":
    main()
