#!/usr/bin/env python3
"""The painted flames of a room taken out, with what stands behind them drawn in, so that the game can let a real fire burn there (2026-12-31).

    python3 tools/art/room_plate.py <room> ... [--small 3]       # then room_move.py <room>;  --candles: a room with nothing but candles: each flame by itself, however close they stand;  --more: in a room done already, the small flames still painted in it

The room is drawn again without its flames (room3 with -DSKIP_ID), only round about them, at the picture's own fineness, and laid in where the flames were. Where each fire stands, how wide,
how high and how far off goes to tools/art/room_fires.json; scripts/room_alive.gd lights them (scripts/fire_bed.gd). Candles and other flames under 12 units stay as painted."""
import json, os, subprocess as s, sys, tempfile
import numpy as np, cv2, scipy.ndimage as nd
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import room_move as rm
Image.MAX_IMAGE_PIXELS = None; ART = rm.R + "assets/art/rooms/"; S = 3.5; BOOK = rm.R + "tools/art/room_fires.json"


def one(fires):
    """tongues torn off, or cut in two by what stands before them, belong to the fire below them"""
    todo = [dict(f, top=f["y"] - f["h"]) for f in fires]; moved = True
    while moved:
        moved = False
        for a in todo:
            for b in todo:
                if a is b: continue
                if max(a["x"][0], b["x"][0]) - min(a["x"][1], b["x"][1]) < 34 and abs(a["z"] - b["z"]) < 2.4 and (max(a["h"], b["h"]) > 24):
                    lo, hi = (a, b) if a["y"] >= b["y"] else (b, a); x = [min(a["x"][0], b["x"][0]), max(a["x"][1], b["x"][1])] if abs(a["y"] - b["y"]) < 26 else lo["x"]      # only what reaches the bed widens it
                    top = min(a["top"], b["top"]); n = dict(x=x, y=lo["y"], top=top, h=round(lo["y"] - top, 1), z=min(a["z"], b["z"])); todo = [c for c in todo if c is not a and c is not b] + [n]; moved = True; break
            if moved: break
    return [{k: f[k] for k in ("x", "y", "h", "z")} for f in todo]


def go(room, small=12, candles=False, more=False):      # more: a room done already; the small flames still painted in it, those already taken left alone
    book = json.load(open(BOOK)) if os.path.exists(BOOK) else {}
    had = book.get(room, [])
    if had and not more: print(room, "is done already (--more: the small flames still painted in it)"); return
    fid = rm.ids(room)["FLAME"]; hung = json.load(open(rm.R + "tools/art/room_hangs.json")); gone = ""      # (what hangs in the game's hands is not in the painting any more)
    import room_hang
    if room in hung and room in room_hang.HANGS: gone = room_hang.boxes(room, rm.ids(room))
    G = rm.walk(room, gone=gone); k = G.shape[0] / rm.H; m = G[..., 1].astype(int) % 1000 == fid; Z = G[..., 0]; lab, n = nd.label(nd.binary_dilation(m, iterations=1 if candles else int(5 * k))); fires, take = [], np.zeros(m.shape, bool)
    for i, sl in enumerate(nd.find_objects(lab), 1):
        q = m[sl] & (lab[sl] == i); yy, xx = np.nonzero(q); h, w = np.ptp(yy) / k, np.ptp(xx) / k
        if h < small: continue
        mid = (sl[1].start + xx.mean()) / k, (sl[0].start + yy.mean()) / k
        if any(f["x"][0] - 20 < mid[0] < f["x"][1] + 20 and f["y"] - f["h"] - 20 < mid[1] < f["y"] + 20 for f in had): continue
        take[sl] |= q; low = np.percentile(yy, 96); base = xx[yy > low - 4 * k]; z = float(np.percentile(Z[sl][q], 20))
        fires.append(dict(x=[round(float((sl[1].start + v) / k), 1) for v in (np.percentile(base, 2), np.percentile(base, 98))], y=round(float((sl[0].start + yy.max()) / k), 1), h=round(float(h), 1), z=round(z, 2)))
    ys, xs = np.nonzero(take); x0, x1, y0, y1 = int(xs.min() / k) - 8, int(xs.max() / k) + 9, int(ys.min() / k) - 8, min(480, int(ys.max() / k) + 9); x0 -= x0 % 2; y0 -= y0 % 2; x0, y0 = max(0, x0), max(0, y0)
    with tempfile.TemporaryDirectory() as T:
        s.run([sys.executable, rm.R + "tools/art/rooms_fast.py", room, "2.6", str(x0), str(y0), str(x1), str(y1)], check=True, env=dict(os.environ, FT=T + "/", RK3_DEF=f"-DUNITE=1 -DSKIP_ID={fid}" + (f" -DSKIP_BOXES={gone}" if gone else "")))
        new = np.array(Image.open(f"{T}/{room}_far.webp").convert("RGB")).astype(np.float32)
    far = np.array(Image.open(f"{ART}{room}_far.webp").convert("RGB")).astype(np.float32); X, Y = int(round(x0 * S)), int(round(y0 * S)); h, w = new.shape[:2]; h, w = min(h, far.shape[0] - Y), min(w, far.shape[1] - X)
    a = cv2.resize(take[int(y0 * k):int(y1 * k), int(x0 * k):int(x1 * k)].astype(np.float32), (new.shape[1], new.shape[0]), interpolation=cv2.INTER_LINEAR); few = 9 if more else 15; a = cv2.dilate((a > .2).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (few, few))); a = cv2.GaussianBlur(a.astype(np.float32), (0, 0), 1.2 if more else 2.6)
    wax = rm.ids(room).get("WAX")      # the candle under a small flame stays as it was painted
    if more and wax: q = (G[..., 1].astype(int) % 1000 == wax)[int(y0 * k):int(y1 * k), int(x0 * k):int(x1 * k)].astype(np.float32); a = a * (1 - cv2.GaussianBlur(cv2.dilate(cv2.resize(q, a.shape[::-1]), np.ones((3, 5))), (0, 0), .7))
    a = a[:h, :w, None]
    # the glow that hung round the painted flame is still on the wall about it: what is new is brought to the same height at the seam
    old = far[Y:Y + h, X:X + w]; new = new[:h, :w]; out = (a[..., 0] < .02).astype(np.float32); b = lambda v: cv2.GaussianBlur(v, (0, 0), 26); d = b((old - new) * out[..., None]) / np.maximum(b(out), 1e-2)[..., None]; new = np.clip(new + d, 0, 255)
    far[Y:Y + h, X:X + w] = old * (1 - a) + new * a; Image.fromarray((far + .5).clip(0, 255).astype(np.uint8)).save(f"{ART}{room}_far.webp", quality=90, method=5); fires = [dict(f, candle=1) for f in fires] if candles else one(fires); fires = had + fires; book[room] = fires; json.dump(book, open(BOOK, "w"), indent=0)
    import hashlib; mk = rm.R + "tools/art/room_weather_done.json"; dn = json.load(open(mk))
    if room in dn: dn[room] = hashlib.md5(open(f"{ART}{room}_far.webp", "rb").read()).hexdigest(); json.dump(dn, open(mk, "w"), indent=0, sort_keys=True)
    print(room, "drawn again without its flames:", x0, y0, x1, y1, fires)


if __name__ == "__main__":
    a = sys.argv[1:]; small = 12
    if "--small" in a: i = a.index("--small"); small = float(a[i + 1]); del a[i:i + 2]      # candles too: from so many units high
    c = "--candles" in a; m = "--more" in a; a = [q for q in a if q != "--more"]
    for r in a:
        if r != "--candles": go(r, 2 if c else small, c, m)
