#!/usr/bin/env python3
"""The sea of a coast room, made ready to move by itself (2026-12-31): the room drawn again without its sea, and how far off everything in it stands.

    python3 tools/art/room_sea.py <room> ...        # some minutes each; then room_move.py <room>, which passes the settings below on to the game

The painted sea is not bent and not moved: scripts/room_sea.gd lays a sea of its own over it, worked out in the room's space (shaders/room_sea.gdshader), and where that sea lies lower than
the painted one the picture made here shows what stands there. Writes
  <room>_sea.webp    the rows the sea can reach, without the sea (as fine as the room; clear where the painted room is good enough)
  <room>_seaz.webp   the same rows, two points to a unit: how far off (R high byte, G low byte of log2(z / 2) / 6.4)
  tools/art/room_seas.json   where those rows are, and the colours of this room's sea as it was painted"""
import json, os, subprocess as s, sys, tempfile
import numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import room_move as rm
Image.MAX_IMAGE_PIXELS = None; ART = rm.R + "assets/art/rooms/"; S = 3.5; BOOK = rm.R + "tools/art/room_seas.json"
# rows: the part of the picture a wave can reach. sea: how high it lies, how large its waves are drawn, how high near the shore and far out; out: from where to where that goes over; as in the room's .cpp
SEAS = {
    "coast_boss": dict(rows=[196, 420], sea=[-.42, 1., .10, .65], out=[9.5, 17], dir=[-.10, -.995], breaker=[1.50, 8.9, 1.5, 13.0], far=120, airz=[14, 60, .55], bright=[.27, .19, 1.0]),
    "coast_cliffs": dict(rows=[270, 392], sea=[-.24, 1.2, .05, .40], out=[11, 17], dir=[.10, -.995], breaker=[.62, 11.6, -11.0, 11.0], far=120, airz=[14, 70, .5], bright=[.0, .3, .6]),
    "coast_cove": dict(rows=[262, 392], froth=.55, melt=[14.7, 18.0], under=[800, 962], sea=[-.35, 1.7, .05, .36], out=[15.4, 21], dir=[.12, -.99], far=90, airz=[14, 60, .6], bright=[-.12, .25, 1.0]),
    "coast_light": dict(rows=[284, 624], sea=[-30., 4.55, .31, .31], out=[9, 17], dir=[.40, -.917], far=206, flat=206, airz=[80, 400, .5], bright=[0, .4, .25], plate=False, froth=1.35, far_foam=.75, tone=dict(white=[.72, .79, .82], thin=[.10, .15, .18])),
}


def go(room):
    c = SEAS[room]; I = rm.ids(room); G = rm.walk(room, 2.0); B = rm.walk(room, 2.0, skip=I["SEA_"]); k = 2; y0, y1 = c["rows"]
    was = G[..., 1].astype(int) % 1000 == I["SEA_"]; z = np.where(B[..., 1] > 0, B[..., 0], 160.)[y0 * k:y1 * k]
    if "SKY" in I: z = np.where(B[y0 * k:y1 * k, :, 1].astype(int) % 1000 == I["SKY"], 160., z)
    q = (np.clip(np.log2(np.maximum(z, 2) / 2) / 6.4, 0, 1) * 65535 + .5).astype(np.int32); Image.fromarray(np.dstack([q >> 8, q & 255, q * 0]).astype(np.uint8)).save(f"{ART}{room}_seaz.webp", lossless=True, quality=100, method=6, exact=True)
    open(f"{ART}{room}_seaz.webp.import", "w").write((rm.IMPORT % room).replace("_move.webp", "_seaz.webp"))      # exactly as it is: these are numbers, not a picture
    im = lambda l, h: np.array(Image.open(f"{ART}{room}_{l}.webp").convert("RGB").resize((1480, h), Image.LANCZOS), np.float32) / 255; pic = np.zeros((624, 1480, 3), np.float32); pic[:480] = im("far", 480); pic[480:] = im("low", 156)[12:]
    m = cv2.erode(cv2.resize(was[:624 * k].astype(np.float32), (1480, 624), interpolation=cv2.INTER_AREA), np.ones((3, 3))) > .95; p = pic[m]; l = p.mean(1); o = np.argsort(l); band = lambda a, b: [round(float(v), 3) for v in p[o[int(a * len(o)):max(int(b * len(o)), int(a * len(o)) + 1)]].mean(0)]
    col = dict(deep=band(.03, .15), thin=band(.45, .6), pale=band(.80, .90), white=band(.985, .998)); print(room, "sea on", m.sum(), "points", col, flush=True)
    d = {k_: v for k_, v in c.items() if k_ not in ("plate", "tone")}; d.update(col); d.update(c.get("tone", {}))
    if c.get("plate", True):
        with tempfile.TemporaryDirectory() as T:
            s.run([sys.executable, rm.R + "tools/art/rooms_fast.py", room, "2.6", "0", str(y0), "1480", str(y1)], check=True, env=dict(os.environ, FT=T + "/", RK3_DEF=f"-DUNITE=1 -DSKIP_ID={I['SEA_']}"))
            new = np.array(Image.open(f"{T}/{room}_far.webp").convert("RGB"))
        # only where water was painted, and a little round it, is the new picture needed: everywhere else the room itself shows
        a = cv2.dilate(was[y0 * k:y1 * k].astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))); a = cv2.GaussianBlur(cv2.resize(a.astype(np.float32), (new.shape[1], new.shape[0]), interpolation=cv2.INTER_LINEAR), (0, 0), 1.6)
        Image.fromarray(np.dstack([new, (a * 255 + .5).clip(0, 255).astype(np.uint8)])).save(f"{ART}{room}_sea.webp", quality=88, method=5, exact=True); d["plate"] = True
    book = json.load(open(BOOK)) if os.path.exists(BOOK) else {}; book[room] = d; json.dump(book, open(BOOK, "w"), indent=0)


if __name__ == "__main__":
    for r in sys.argv[1:] or SEAS: go(r)
