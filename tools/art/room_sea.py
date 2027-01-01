#!/usr/bin/env python3
"""The sea of a coast room, made ready to move by itself (2026-12-31): the room drawn again without its sea, and how far off everything in it stands.

    python3 tools/art/room_sea.py <room> ...        # some minutes each; then room_move.py <room>, which passes the settings below on to the game
    python3 tools/art/room_sea.py settings          # after changing a number in SEAS only: a second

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
# rows: the part of the picture a wave can reach. level: how high the water lies, as in the room's .cpp. swell: the nearest wave (z), from it to the next there, how much farther apart with every
# metre out, seconds from one to the next. tall: how high they are as a part of that way, near and out there, and where the one goes over into the other. breaker: how high it stands up, where it
# falls (z), from which x on, over how many metres it rises there. wild: the lower, the more of them fall white out at sea. awash: metres of a rock's foot under surf. melt: where it goes over into painted water
SEAS = {
    "coast_boss": dict(rows=[196, 466], level=-.42, swell=[7, 4.2, .22, 6.5], tall=[.03, .13, 9.5, 17], slant=.03, breaker=[1.5, 8.9, -.6, 6.5], runup=[.62, 5.0, 5.0, 0], wild=.60, awash=7, far=120, airz=[14, 60, .55], bright=[.27, .30, 1.5]),
    "coast_cliffs": dict(rows=[270, 440], level=-.24, swell=[9.5, 4, .2, 6], tall=[.03, .12, 11, 18], slant=-.03, breaker=[.62, 11.6, -1.5, 1.7], runup=[.46, 7.9, 4.8, 1], wild=.5, awash=40, far=120, airz=[14, 70, .5], bright=[.0, .3, .6]),
    "coast_cove": dict(rows=[262, 392], level=-.35, swell=[9.8, 2.6, .2, 4.6], tall=[.075, .10, 13, 24], slant=.03, wild=.8, froth=.8, pen=.45, glitter=1., melt=[13.5, 15.6], under=[800, 962], shade=[.16, .22, .22], far=90, airz=[14, 60, .6], bright=[-.12, .5, 1.0]),
    "coast_light": dict(rows=[284, 624], level=-30., swell=[52, 26, .10, 5.5], tall=[.13, .13, 60, 100], slant=.35, ragged=.3, wild=.52, far=206, airz=[80, 400, .5], bright=[0, .4, .25], plate=False, tone=dict(white=[.72, .79, .82], thin=[.16, .23, .26], deep=[.045, .068, .082])),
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


def settings():
    """Only the settings above are written anew (book and data/rooms/<room>_move.json); the pictures and the measured colours stay."""
    book = json.load(open(BOOK))
    for r, c in SEAS.items():
        d = {k: book[r][k] for k in ("deep", "thin", "pale", "white", "plate") if k in book[r]}; d = {**{k: v for k, v in c.items() if k not in ("plate", "tone")}, **d, **c.get("tone", {})}; book[r] = d
        f = f"{rm.R}data/rooms/{r}_move.json"; t = open(f).read(); m = json.loads(t); m["sea"] = d; json.dump(m, open(f, "w"), indent=t.startswith("{\n") and 0 or None, separators=None if t.startswith("{\n") else (((", ", ": ")) if '": ' in t else (",", ":")))
    json.dump(book, open(BOOK, "w"), indent=0)


if __name__ == "__main__":
    if sys.argv[1:] == ["settings"]: settings()
    else:
        for r in sys.argv[1:] or SEAS: go(r)
