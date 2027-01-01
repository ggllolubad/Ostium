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
# falls (z), from which x on, over how many metres it rises there. wild: the lower, the more of them fall white out at sea. awash: metres of a rock's foot under surf. melt: where it goes over into painted water.
# along: between which x (at one metre off) the breaker sheds foam, handfuls: how many (shaders/room_foam.gdshader)
SEAS = {
    "coast_boss": dict(rows=[196, 466], level=-.42, swell=[7, 4.2, .22, 6.5], tall=[.03, .13, 9.5, 17], slant=.03, breaker=[1.5, 8.9, -.6, 6.5], runup=[.62, 5.0, 5.0, 0], along=[0, 1.15], handfuls=26000, wild=.60, awash=7, far=120, airz=[14, 60, .55], bright=[.27, .30, 1.5]),
    "coast_cliffs": dict(rows=[270, 440], level=-.24, swell=[9.5, 4, .2, 6], tall=[.03, .12, 11, 18], slant=-.03, breaker=[.62, 11.6, -1.5, 1.7], runup=[.46, 7.9, 4.8, 1], along=[-.3, 1.05], handfuls=46000, wild=.5, awash=40, far=120, airz=[14, 70, .5], bright=[.0, .3, .6]),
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


# worm-eaten ribs: the model broke them into specks, with the sea seen through each. Boxes of the picture (x0 y0 x1 y1) where such crumbs are made one piece of wood again
MEND = {"coast_cliffs": [[780.5, 314, 786, 334], [788, 337, 800, 352]]}


POSTS = {"coast_cliffs": [[560, 286, 1000, 396]]}
SPARS = {"coast_cliffs": [[700, 300, 727, 380, 11.2, 12.1, 12.7], [756, 336, 782, 380, 10.9, 12.5, 13.0]]}      # (the great post on the left: its foot stood nearer than the rest of it, and stayed behind when the wave covered the post.) A spar that lies out over the water: x0 y0 x1 y1, how far off it is (from, to), and where the water takes it to be, so that a wave that falls there goes over it (the beach's two planks are gone since 2027-01-01)


def mend(room):
    """In MEND's boxes: the specks are closed (distance), and the gaps between them painted with the wood round them (the picture laid under the water, which shows there)."""
    zp, sp = f"{ART}{room}_seaz.webp", f"{ART}{room}_sea.webp"; q = np.array(Image.open(zp).convert("RGB")).astype(np.int32); q = q[..., 0] * 256 + q[..., 1]; pl = np.array(Image.open(sp).convert("RGBA")).astype(np.float32); y0 = SEAS[room]["rows"][0]
    far = np.array(Image.open(f"{ART}{room}_far.webp").convert("RGB")).astype(np.float32); k = q.shape[1] / 1480; K = pl.shape[1] / 1480
    for a, b, c, d in MEND.get(room, []):
        s_ = np.s_[int((b - y0) * k):int((d - y0) * k), int(a * k):int(c * k)]; z = q[s_]; near = z < np.percentile(z, 2) + 1400      # (log2 steps: about a tenth farther off)
        whole = cv2.morphologyEx(near.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 5), np.uint8)) > 0; gap = whole & ~near; q[s_] = np.where(gap, int(np.median(z[near])), z)
        S_ = np.s_[int((b - y0) * K):int((b - y0) * K) + int((d - b) * K), int(a * K):int(a * K) + int((c - a) * K)]; v = pl[S_]; sz = v.shape[1::-1]; up = lambda m: cv2.resize(m.astype(np.float32), sz, interpolation=cv2.INTER_LINEAR)
        old = far[int(b * K):int(b * K) + sz[1], int(a * K):int(a * K) + sz[0]]; lum = old.mean(-1); wood = ((up(near) > .6) & (lum < 95)).astype(np.float32); bl = lambda m: cv2.GaussianBlur(m, (0, 0), 2.5); col = bl(old * wood[..., None]) / np.maximum(bl(wood), .02)[..., None]
        w = up(whole); pale = np.clip((lum - 62) / 30, 0, 1) * (w > .35) if d < 336 else (up(gap) > .3).astype(np.float32); keep = old * (1 - pale[..., None]) + col * pale[..., None]
        m = (w > .35)[..., None]; pl[S_] = np.where(m, np.dstack([keep, np.full(sz[::-1], 255.)]), v); print(room, (a, b, c, d), "closed", int(gap.sum()), "of", int(whole.sum()))
    for a_, b_, c_, d_, z0, z1, z2 in SPARS.get(room, []): s_ = np.s_[int((b_ - y0) * k):int((d_ - y0) * k), int(a_ * k):int(c_ * k)]; m_ = 2 * 2 ** (q[s_] / 65535 * 6.4); q[s_] = np.where((m_ > z0) & (m_ < z1), int(np.log2(z2 / 2) / 6.4 * 65535), q[s_])
    # a post, a rib is one upright thing to the water, as far off as its foot: eaten wood gave every point of it another distance, and a wave went through it in crumbs. What lies under the still water is always under it
    for a_, b_, c_, d_ in POSTS.get(room, []):
        s_ = np.s_[int((b_ - y0) * k):int((d_ - y0) * k), int(a_ * k):int(c_ * k)]; z = q[s_].astype(np.float32); n = z.copy(); below = []
        for r in range(z.shape[0] - 1, -1, -1):
            cut = np.nonzero(np.abs(np.diff(z[r])) > 900)[0] + 1; runs = []
            for i, j in zip(np.r_[0, cut], np.r_[cut, z.shape[1]]):
                own = float(np.median(z[r, i:j])); foot = own; dry = 1.2 - ((r + .5) / k + b_ - 300) * 2 * 2 ** (own / 65535 * 6.4) / 652 > SEAS[room]["level"] - .09      # (the ground under water is no post)
                if j - i < 60 and dry:
                    near = [b for b in below if b[0] < j and b[1] > i and abs(b[2] - own) < 700 and b[1] - b[0] < 60]
                    if near: foot = min(near, key=lambda b: abs(b[2] - own))[3]
                    n[r, i:j] = foot
                dry and runs.append((i, j, own, foot))
            below = runs
        Y = (np.arange(z.shape[0])[:, None] + .5) / k + b_; m_ = 2 * 2 ** (z / 65535 * 6.4); high = 1.2 - (Y - 300) * m_ / 652; X = np.arange(z.shape[1])[None] / k; wet = (high < SEAS[room]["level"] - .09 + .035 * np.sin(X * .9) + .02 * np.sin(X * 2.3 + 1)) & (m_ > 12.5) & (m_ < 17.3) & (Y < 372); n = np.where(wet, np.log2(17.2 / 2) / 6.4 * 65535, n)
        print(room, "posts evened", int((np.abs(n - z) > 60).sum())); q[s_] = np.round(n).astype(np.int32)
    Image.fromarray(np.dstack([q >> 8, q & 255, q * 0]).astype(np.uint8)).save(zp, lossless=True, quality=100, method=6, exact=True); Image.fromarray((pl + .5).clip(0, 255).astype(np.uint8)).save(sp, quality=92, method=5, exact=True)


def spars(room):
    """Only SPARS, on the depth as it stands."""
    zp = f"{ART}{room}_seaz.webp"; q = np.array(Image.open(zp).convert("RGB")).astype(np.int32); q = q[..., 0] * 256 + q[..., 1]; y0 = SEAS[room]["rows"][0]; k = q.shape[1] / 1480
    for a, b, c, d, z0, z1, z2 in SPARS[room]: s_ = np.s_[int((b - y0) * k) if b > y0 else 0:int((d - y0) * k), int(a * k):int(c * k)]; m = 2 * 2 ** (q[s_] / 65535 * 6.4); q[s_] = np.where((m > z0) & (m < z1), int(np.log2(z2 / 2) / 6.4 * 65535), q[s_])
    Image.fromarray(np.dstack([q >> 8, q & 255, q * 0]).astype(np.uint8)).save(zp, lossless=True, quality=100, method=6, exact=True)


def settings():
    """Only the settings above are written anew (book and data/rooms/<room>_move.json); the pictures and the measured colours stay."""
    book = json.load(open(BOOK))
    for r, c in SEAS.items():
        d = {k: book[r][k] for k in ("deep", "thin", "pale", "white", "plate") if k in book[r]}; d = {**{k: v for k, v in c.items() if k not in ("plate", "tone")}, **d, **c.get("tone", {})}; book[r] = d
        f = f"{rm.R}data/rooms/{r}_move.json"; t = open(f).read(); m = json.loads(t); m["sea"] = d; json.dump(m, open(f, "w"), indent=t.startswith("{\n") and 0 or None, separators=None if t.startswith("{\n") else (((", ", ": ")) if '": ' in t else (",", ":")))
    json.dump(book, open(BOOK, "w"), indent=0)


if __name__ == "__main__":
    if sys.argv[1:] == ["settings"]: settings()
    elif sys.argv[1:2] == ["spars"]: [spars(r) for r in sys.argv[2:] or SPARS]
    elif sys.argv[1:2] == ["mend"]: [mend(r) for r in sys.argv[2:] or MEND]
    else:
        for r in sys.argv[1:] or SEAS: go(r)
