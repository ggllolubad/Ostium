#!/usr/bin/env python3
"""A small change to a room's model, laid into its finished painting (written again 2027-01-01: the first one never reached the repository).

    change art/party/scenes/room3/<room>.cpp, do not commit it, then:
    python3 tools/art/room_redraw.py <room> x0 y0 x1 y1 [git ref, HEAD] [--all x0,y0,x1,y1] [--look <folder>] [--dry]

The box (the painting's units, 1480 x 480) is drawn twice, by the model as it stands in the git ref and as it is now. Only where the two differ is the painting changed, and there the new drawing
covers it whole, in the painting's own tone: what has been taken out of the painting since (rain, flames, what hangs) is left alone. --all: in this box everything is taken from the new drawing.
--dry: nothing is written but the look. Writes <room>_far.webp; then, where it matters, the room's other tools (room_sky.py, room_hang.py ...) and an import. Coast rooms: room_sea.py after it."""
import hashlib, json, os, subprocess as s, sys, tempfile
import numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import room_move as rm, room_hang as rh
from PIL import Image
Image.MAX_IMAGE_PIXELS = None; R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")) + "/"; SC = R + "art/party/scenes/"; S = 3.5


def draw(room, box, src):
    with tempfile.TemporaryDirectory() as T:
        I = rm.ids(room); gone = f" -DSKIP_BOXES={rh.boxes(room, I)}" if room in rh.HANGS else ""      # (what hangs in the game's hands is in neither drawing)
        env = dict(os.environ, FT=T + "/", RK3_DEF="-DUNITE=1" + gone + os.environ.get("REDRAW_DEF", ""), **({"RK3_SRC": src} if src else {})); s.run([sys.executable, R + "tools/art/rooms_fast.py", room, "2.6", *map(str, box)], check=True, stdout=s.DEVNULL, env=env)
        return np.array(Image.open(f"{T}/{room}_far.webp").convert("RGB")).astype(np.float32)


def main():
    a = sys.argv[1:]; look = every = None; dry = "--dry" in a; a = [v for v in a if v != "--dry"]
    if "--look" in a: i = a.index("--look"); look = a[i + 1]; del a[i:i + 2]
    if "--all" in a: i = a.index("--all"); every = [float(v) for v in a[i + 1].split(",")]; del a[i:i + 2]
    room = a[0]; box = [int(v) // 2 * 2 for v in a[1:5]]; ref = a[5] if len(a) > 5 else "HEAD"; p = f"{R}assets/art/rooms/{room}_far.webp"
    with tempfile.NamedTemporaryFile("w", suffix=".cpp", dir=SC + "room3", delete=False) as f: f.write(s.run(["git", "show", f"{ref}:art/party/scenes/room3/{room}.cpp"], cwd=R, check=True, capture_output=True, text=True).stdout)
    try: old = draw(room, box, f.name)
    finally: os.unlink(f.name)
    new = draw(room, box, None); im = np.array(Image.open(p).convert("RGB")).astype(np.float32); ox, oy = round(box[0] * S), round(box[1] * S); h, w = min(new.shape[0], im.shape[0] - oy), min(new.shape[1], im.shape[1] - ox); old, new = old[:h, :w], new[:h, :w]; was = im[oy:oy + h, ox:ox + w].copy()
    d = np.abs(cv2.GaussianBlur(new - old, (0, 0), 1.)).max(-1); m = cv2.dilate((d > 5).astype(np.float32), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11)))
    if every: m[round((every[1] - box[1]) * S):round((every[3] - box[1]) * S), round((every[0] - box[0]) * S):round((every[2] - box[0]) * S)] = 1
    e = np.minimum.reduce([np.arange(w)[None] + 0 * d, w - 1 - np.arange(w)[None] + 0 * d, np.arange(h)[:, None] + 0 * d, h - 1 - np.arange(h)[:, None] + 0 * d]); m = np.minimum(cv2.GaussianBlur(m, (0, 0), 2.5), np.clip(e / 14, 0, 1)).astype(np.float32)
    ok = ((1 - np.minimum(m * 4, 1)) * (np.abs(was - old).max(-1) < 30)).astype(np.float32); bl = lambda v: cv2.GaussianBlur(v, (0, 0), 30); tone = bl((was - old) * ok[..., None]) / np.maximum(bl(ok), .02)[..., None]      # the painting's own tone, asked where nothing was changed
    out = was * (1 - m[..., None]) + (new + tone) * m[..., None]; print(f"{room}: {100 * (m > .5).mean():.1f}% of the box changed, tone {np.abs(tone).mean():.1f}")
    if look: os.makedirs(look, exist_ok=True); Image.fromarray(np.vstack([was, out]).clip(0, 255).astype(np.uint8)).save(f"{look}/{room}_redraw.png")
    if dry: return
    im[oy:oy + h, ox:ox + w] = out; Image.fromarray((im + .5).clip(0, 255).astype(np.uint8)).save(p, quality=92, method=5)
    mk = R + "tools/art/room_weather_done.json"; dn = json.load(open(mk))
    if room in dn: dn[room] = hashlib.md5(open(p, "rb").read()).hexdigest(); json.dump(dn, open(mk, "w"), indent=0, sort_keys=True)


if __name__ == "__main__": main()
