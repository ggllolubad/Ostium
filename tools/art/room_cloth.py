#!/usr/bin/env python3
"""Cloth in a fight room that ripples (Cole, 2027-01-01: "cloth can ripple"). No drawing is bent: the room's own model draws the cloth anew at N places of one wave's way through it (CLOTH_T in
room3/stone.h, hanging()), pen, folds, light and all, and the last goes over into the first.

    python3 tools/art/room_cloth.py <room> [--look <folder>]        # N drawings of the part of the picture it hangs in, 10 to 60 s each. MOVE_KEEP=<folder> keeps them

<room>_cloth.webp: all the drawings on one sheet, in the painting's own tone; data/rooms/<room>_move.json "cloth": [{at: x, y, wide, high (the painting's units), sheet: across, down, n, cuts: where one
length ends and the next begins (shares of the width), pace: seconds a wave}]. scripts/room_alive.gd plays it, `cloth_moved` in shaders/room_fx.gdshader draws it: each length at its own place on the way
and at a pace of its own, so that no two go together and nobody sees it come round. Cloth that hung in the game's hands before (room_hang.py) is taken off its list.
The sheet is laid over the painting whole: what hangs there must not be in the painting twice, and nothing else that moves may stand in the box."""
import json, os, subprocess as s, sys, tempfile
import numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import room_move as rm, room_hang as rh
ART = rm.R + "assets/art/rooms/"; S = 3.5
# box: the part of the picture (even numbers). cuts: world x between one length and the next, at the distance z. k: how hard the air moves it. off: names in room_hangs.json that it replaces
CLOTHS = {
    "throne": dict(id="CLOTH", box=[676, 184, 904, 294], n=16, k=1.0, pace=4.6, z=19.6, cuts=[1.5 - 2.82 + .94 * (i + .5) for i in range(6)], off="cloth"),
}


def go(room, look=None):
    c = CLOTHS[room]; x0, y0, x1, y1 = c["box"]; n = c["n"]; F = []; I = rm.ids(room); book = json.load(open(rh.BOOK)); L = [t for t in rh.HANGS.get(room, []) if not t["name"].startswith(c.get("off", "-"))]
    gone = (" -DSKIP_BOXES=" + ",".join("{" + ",".join(f"{v:.4f}f" for v in t["box"]) + f",{k}.f}}" for t in L for k in ([rh.num(I, i) for i in t["ids"]] if "ids" in t else [-1]))) if L and room in book else ""; keep = os.environ.get("MOVE_KEEP", "")
    for i in range(n):
        f = f"{keep}/{room}_cloth_{i}.npy"
        if keep and os.path.exists(f): F.append(np.load(f)); continue
        with tempfile.TemporaryDirectory() as T:
            s.run([sys.executable, rm.R + "tools/art/rooms_fast.py", room, "2.6", *map(str, c["box"])], check=True, stdout=s.DEVNULL, env=dict(os.environ, FT=T + "/", RK3_DEF=f"-DUNITE=1 -DCLOTH_T={i / n:.6f}f -DCLOTH_K={c['k']:.3f}f{gone}")); F.append(np.array(Image.open(f"{T}/{room}_far.webp").convert("RGB")).astype(np.float32)); keep and np.save(f, F[-1]); print(i, end=" ", flush=True)
    F = np.stack(F); h, w = F.shape[1] // 2 * 2, F.shape[2] // 2 * 2; F = F[:, :h, :w]; ox, oy = int(round(x0 * S)), int(round(y0 * S)); was = np.array(Image.open(f"{ART}{room}_far.webp").convert("RGB")).astype(np.float32)[oy:oy + h, ox:ox + w]
    # the painting's own tone, asked where nothing moves (the wall); there the painting itself stays
    with tempfile.TemporaryDirectory() as T:      # and once without any cloth: the wall is where no drawing differs from that. (Where nothing moved was taken for wall: dark places in the cloth were cut out of it, and it melted at its edges)
        s.run([sys.executable, rm.R + "tools/art/rooms_fast.py", room, "2.6", *map(str, c["box"])], check=True, stdout=s.DEVNULL, env=dict(os.environ, FT=T + "/", RK3_DEF=f"-DUNITE=1 -DSKIP_ID={I[c['id']]}{gone}")); bare = np.array(Image.open(f"{T}/{room}_far.webp").convert("RGB")).astype(np.float32)[:h, :w]
    still = cv2.GaussianBlur(np.abs(F - bare).max(0).astype(np.float32), (0, 0), .8).max(-1); wall = (still < 4).astype(np.float32); wall = 1 - cv2.morphologyEx(1 - wall, cv2.MORPH_CLOSE, np.ones((9, 9))); wall = cv2.erode(wall, np.ones((5, 5))); out = wall * (np.abs(was - F[0]).max(-1) < 50); bl = lambda v, k: cv2.GaussianBlur(v, (0, 0), k); tone = bl((was - F[0]) * out[..., None], 24) / np.maximum(bl(out, 24), .02)[..., None]; a = bl(wall, 1.5)[..., None]
    F = (F + tone) * (1 - a) + was * a; cols = int(np.ceil(np.sqrt(n * h / w))); rows = -(-n // cols); sh = np.zeros((rows * h, cols * w, 3), np.float32)
    for i, q in enumerate(F): r, k = divmod(i, cols); sh[r * h:r * h + h, k * w:k * w + w] = q
    Image.fromarray((sh + .5).clip(0, 255).astype(np.uint8)).save(f"{ART}{room}_cloth.webp", quality=90, method=5)
    if c.get("off") and room in book:
        book[room] = [e for e in book[room] if not e["name"].startswith(c["off"])]
        if not book[room]: del book[room]
        json.dump(book, open(rh.BOOK, "w"), indent=0)
    p = f"{rm.R}data/rooms/{room}_move.json"; j = json.load(open(p)) if os.path.exists(p) else dict(room=room, made_by="tools/art/room_cloth.py")
    if room in book: j["hangs"] = book[room]
    else: j.pop("hangs", None)
    j["cloth"] = [dict(at=[x0, y0, round(w / S, 3), round(h / S, 3)], sheet=[cols, rows], n=n, pace=c["pace"], cuts=[round((740 + v * 652 / c["z"] - x0) / (w / S), 4) for v in c.get("cuts", [])])]; json.dump(j, open(p, "w"), separators=(",", ":")); print(room, j["cloth"], sh.shape)
    if look: os.makedirs(look, exist_ok=True); Image.fromarray(np.vstack([F[i] for i in range(0, n, max(n // 4, 1))]).clip(0, 255).astype(np.uint8)).save(f"{look}/{room}_cloth.png")


if __name__ == "__main__":
    a = sys.argv[1:]; look = None
    if "--look" in a: i = a.index("--look"); look = a[i + 1]; del a[i:i + 2]
    for r in a or CLOTHS: go(r, look)
