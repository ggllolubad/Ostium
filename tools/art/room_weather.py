#!/usr/bin/env python3
"""The rain, snow, dust and sparks of a painted room, taken off the picture so that the game can let them fall (2026-12-31).

    python3 tools/art/room_weather.py <room> ...      # takes them out of <room>_far.webp and _low.webp; run once after a room is drawn (rooms_fast.py puts them in again)

Every drop in the pictures was laid there by room3/fx.py from a list in bg_<room>.js ("streaks"): where it is in space, how long, how strong. So it can be taken off as exactly as it was
put on: picture = room * T + drops, and T and the drops are known. Only under a spark (T near 0) is nothing left of the room; there the hole is closed from round about.
What fell is written to data/rooms/<room>_move.json ("falling") by room_move.py (run it after this), with how far off the room is, so that a pillar still hides the rain behind it (scripts/room_weather.gd).
room_weather_done.json says which pictures are clean (by their sum), so none is done twice. rooms_fast.py and rooms_low.py leave the drops out of what they draw from now on."""
import hashlib, json, os, sys
import numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import room_move as rm, stage_light
sys.path.insert(0, rm.SC); import fx
Image.MAX_IMAGE_PIXELS = None; ART = rm.R + "assets/art/rooms/"; S, SS = 3.5, 2


def veil(room, L, Zmap, k, y0, y1):
    """T (h, w) and the drops' own colour (h, w, 3) over rows y0..y1 of the picture, at its density"""
    sc = S * SS; W, H = int(1480 * sc), int(round((y1 - y0) * sc)); T = np.ones((H // SS, W // SS), np.float32); A = np.zeros(T.shape + (3,), np.float32); band = 420
    sg = fx.segs(L)
    for a in range(0, H, band * SS):
        b = min(H, a + band * SS); ys = (np.arange(a, b) + .5) / sc + y0; xs = (np.arange(W) + .5) / sc; mx, my = np.meshgrid((xs * k - .5).astype(np.float32), (ys * k - .5).astype(np.float32))
        Z = cv2.remap(Zmap, mx, my, cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE)
        t = np.ones((b - a, W, 3), np.float32); c = np.zeros((b - a, W, 3), np.float32); near = [q for q in sg if max(q[1], q[3]) * sc - y0 * sc > a - 9 and min(q[1], q[3]) * sc - y0 * sc < b + 9]
        # both at once: on black the drops leave their colour, on white what is let through on top of it
        c = fx.streaks(c, Z, near, 0, y0 * sc + a, sc); t = fx.streaks(t, Z, [q[:6] + (np.zeros(3, np.float32),) + q[7:] for q in near], 0, y0 * sc + a, sc)
        n = (b - a) // SS; T[a // SS:a // SS + n] = cv2.resize(t[..., 0], (W // SS, n), interpolation=cv2.INTER_AREA); A[a // SS:a // SS + n] = cv2.resize(c, (W // SS, n), interpolation=cv2.INTER_AREA)
    return T, A


def clean(im, T, A, L, y0):
    h, w = im.shape[:2]; Yu = ((np.arange(h) + .5) / S + y0)[:, None]; Xu = ((np.arange(w) + .5) / S)[None]; ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    v = 1 - L["vig"] * (np.abs(Xu / 1480 - .5) * 2) ** 2.6; qa, qb, qk = L["quiet"]; v = v * (1 - qk * ss(qa - 30, qa + 30, Yu) * ss(qb + 60, qb, Yu)); a = A * v[..., None]; m = a.mean(-1, keepdims=True); a = m + (a - m) * L["sat"]
    out = im.astype(np.float32) / 255; hit = T < .995; o = (out - a) / np.maximum(T, .25)[..., None]; o = np.where(hit[..., None], np.clip(o, 0, 1), out)
    gone = (T < .45) | (hit & ((out - a).min(-1) < -.02)); gone = cv2.dilate(gone.astype(np.uint8), np.ones((3, 3), np.uint8)); q = (o * 255 + .5).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(gone)
    for i in range(1, n):      # small holes, one at a time: the whole picture would take minutes
        x, y, ww, hh, _a = st[i]; p = 8; x0, y0_, x1, y1_ = max(0, x - p), max(0, y - p), min(w, x + ww + p), min(h, y + hh + p); m_ = (lab[y0_:y1_, x0:x1] == i).astype(np.uint8); q[y0_:y1_, x0:x1] = cv2.inpaint(q[y0_:y1_, x0:x1].copy(), m_, 3, cv2.INPAINT_TELEA)
    return q, int(gone.sum()), float(hit.mean())


def go(room, out=None):
    L = stage_light.look(room); G = rm.walk(room); k = G.shape[0] / rm.H; Z = np.where(G[..., 1] > 0, G[..., 0], 99.).astype(np.float32)
    done = json.load(open(MARK)) if os.path.exists(MARK) else {}
    if not out and done.get(room) == hashlib.md5(open(f"{ART}{room}_far.webp", "rb").read()).hexdigest(): print(room, "is clean already"); return
    for l, y0, y1 in (("far", 0, 480), ("low", 468, 624)):
        p = f"{ART}{room}_{l}.webp"; im = np.array(Image.open(p).convert("RGB")); T, A = veil(room, L, Z, k, y0, y1); T, A = T[:im.shape[0], :im.shape[1]], A[:im.shape[0], :im.shape[1]]
        q, holes, share = clean(im, T, A, L, y0); Image.fromarray(q).save(f"{out}/{room}_{l}.webp" if out else p, quality=90, method=5); print(f"{room} {l}: drops on {100 * share:.1f}% of it, {holes} points closed by hand", flush=True)
        if out: np.save(f"{out}/{room}_{l}_T.npy", T)
    if not out: done[room] = hashlib.md5(open(f"{ART}{room}_far.webp", "rb").read()).hexdigest(); json.dump(done, open(MARK, "w"), indent=0, sort_keys=True)


MARK = rm.R + "tools/art/room_weather_done.json"


if __name__ == "__main__":
    a = sys.argv[1:]; out = None
    if "--out" in a: i = a.index("--out"); out = a[i + 1]; del a[i:i + 2]
    for r in a: go(r, out)
