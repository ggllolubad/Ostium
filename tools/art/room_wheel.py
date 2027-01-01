#!/usr/bin/env python3
"""The treadwheel on the foundry roof in every place it comes to as it rocks in the wind (2026-12-31). A wheel seen at a slant cannot be turned as a picture; the model draws it anew for each half degree.

    python3 tools/art/room_wheel.py foundry_roof        # about ten minutes

<room>_wheel.webp: all of them on one sheet, only what the wheel passes over, the first at the far left of its swing; data/rooms/<room>_move.json "wheel": where that part lies in the painting, how
many there are, which of them is the painted one, degrees from one to the next. The sheet holds the pictures themselves, in the
painted room's tone, and in its alpha where sky shows between its spokes, for the clouds (shaders/room_fx.gdshader): a difference from the painted one left slivers of the old slats beside the new.
The alpha runs from 64 up: Godot paints over the colour under an alpha below 20 when it takes a picture in, and the wheel came out in smears.
In the model: WHEEL_A (radians)."""
import json, os, subprocess as s, sys, tempfile
import numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import room_move as rm, room_hang as rh
ART = rm.R + "assets/art/rooms/"; S = 3.5
WHEELS = {"foundry_roof": dict(box=[796, 170, 980, 370], step=.75, n=13)}      # part of the picture, degrees from one to the next, how many to each side


def go(room):
    c = WHEELS[room]; x0, y0, x1, y1 = c["box"]; F = []; I = rm.ids(room); gone = rh.boxes(room, I) if room in rh.HANGS else ""
    keep = os.environ.get("MOVE_KEEP", "")      # a folder: the pictures are kept there while the sheet is being tuned
    for i in range(-c["n"], c["n"] + 1):
        f = f"{keep}/{room}_wheel_{i}.npy"
        if keep and os.path.exists(f): F.append(np.load(f)); continue
        with tempfile.TemporaryDirectory() as T:
            s.run([sys.executable, rm.R + "tools/art/rooms_fast.py", room, "2.6", *map(str, c["box"])], check=True, stdout=s.DEVNULL, env=dict(os.environ, FT=T + "/", RK3_DEF=f"-DUNITE=1 -DWHEEL_A={np.radians(i * c['step']):.6f}f" + f" -DSKIP_BOXES={gone}")); F.append(np.array(Image.open(f"{T}/{room}_far.webp").convert("RGB")).astype(np.float32)); keep and np.save(f, F[-1]); print(i, end=" ", flush=True)
    F = np.stack(F); a, b, e, f = 0, 0, F.shape[2] // 2 * 2, F.shape[1] // 2 * 2; h, w = f - b, e - a; cols = int(np.ceil(np.sqrt(len(F) * h / w))); rows = -(-len(F) // cols); sh = np.zeros((rows * h, cols * w, 4), np.float32); ox, oy = int(round(x0 * S)), int(round(y0 * S))
    was = np.array(Image.open(f"{ART}{room}_far.webp").convert("RGB")).astype(np.float32)[oy:oy + F.shape[1], ox:ox + F.shape[2]]; tone = cv2.GaussianBlur(was - F[c["n"]], (0, 0), 14)
    # where sky shows between its spokes: sky in the model without the wheel, and here not the brown of wood nor the black of the pen
    G = rm.walk(room, 2.0, gone=gone, extra=("-DNO_WHEEL",)); free = cv2.resize((G[y0 * 2:y1 * 2, x0 * 2:x1 * 2, 1].astype(int) % 1000 == I["SKYI"]).astype(np.float32), (F.shape[2], F.shape[1]), interpolation=cv2.INTER_LINEAR)
    for i, q in enumerate(F): r, k = divmod(i, cols); g = cv2.GaussianBlur(q, (0, 0), .7); sky = np.clip((g[..., 2] - g[..., 0] - 3) / 9, 0, 1) * np.clip((g.mean(-1) - 52) / 22, 0, 1) * free; sh[r * h:r * h + h, k * w:k * w + w] = np.dstack([q + tone, 64 + sky * 191])[b:f, a:e]
    Image.fromarray((sh + .5).clip(0, 255).astype(np.uint8)).save(f"{ART}{room}_wheel.webp", quality=92, method=5, exact=True)
    p = f"{rm.R}data/rooms/{room}_move.json"; j = json.load(open(p)); j["wheel"] = dict(at=[round(float(v), 3) for v in (x0 + a / S, y0 + b / S, w / S, h / S)], sheet=[cols, rows], n=len(F), still=c["n"], step=c["step"]); json.dump(j, open(p, "w"), separators=(",", ":")); print(room, j["wheel"], sh.shape)


if __name__ == "__main__":
    for r in sys.argv[1:] or WHEELS: go(r)
