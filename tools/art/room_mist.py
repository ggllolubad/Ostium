#!/usr/bin/env python3
"""Steam, smoke, haze and shafts of light that were painted in one place and now drift (shaders/room_mist.gdshader, scripts/room_mist.gd).

    python3 tools/art/room_mist.py [room ...]        # writes MISTS into data/rooms/<room>_move.json, a second; then look with: bash tools/anim/rig/rig.sh room <room> 1 2 6

Each: rows (from, to), top and foot (its left and right edge there): the painting's units (1480 x 480), a quad; z: how far off it hangs, what is nearer hides it (needs <room>_move.webp; without it nothing does);
soft: how far in it fades, left, right, top, bottom; way: units a second; grain: how large its clouds are; pale, dark: what it turns toward where it is thick and where it is thin: taken from the painting beside
it; much: how strongly; kind: 0 haze, 1 steam, 2 shafts of light, 3 a thin fall of water."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
Image.MAX_IMAGE_PIXELS = None; R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")) + "/"
M = lambda rows, top, foot, z, way, grain, kind=0, much=.45, soft=(.25, .25, .10, .25), **o: dict(rows=rows, top=top, foot=foot, z=z, way=way, grain=grain, kind=kind, much=much, soft=soft, **o)
MISTS = {
    "baths_boss": [M([0, 352], [860, 1165], [850, 1190], 13.5, [-3, -24], [62, 78], 1, .46, (.30, .30, .05, .10)), M([250, 372], [780, 1400], [760, 1420], 12., [7, -9], [80, 50], 1, .36, (.2, .2, .5, .25))],
    "baths_pool": [M([20, 352], [668, 812], [640, 880], 13.0, [2, 7], [60, 90], 0, .34), M([262, 322], [737, 758], [737, 758], 40., [0, 95], [3.2, 30], 3, .75, (.3, .3, .08, .1), pale=[1., .99, .94], dark=[.55, .66, .66]), M([215, 372], [200, 1300], [200, 1300], 12.5, [7, -11], [84, 58], 1, .26, (.1, .1, .55, .2))],
    "garden_boss": [M([0, 345], [150, 1420], [150, 1420], 75., [11, -1], [170, 74], 0, .34, (.1, .1, .02, .25), pale=[1., .90, .82], dark=[.66, .46, .50])],
    "garden_grove": [M([0, 330], [0, 1480], [0, 1480], 24., [13, 0], [190, 48], 0, .34, (.02, .02, .02, .3))],
    "hive_boss": [M([0, 345], [690, 1005], [845, 1160], 12., [9, 12], [64, 96], 0, .62, (.22, .22, .02, .2))],
    "hive_brood": [M([105, 345], [515, 625], [560, 700], 11., [5, 9], [42, 64], 0, .50, (.3, .3, .1, .25))],
    "hive_comb": [M([160, 268], [618, 712], [618, 712], 30., [7, 0], [40, 20], 0, .45, (.05, .05, .05, .1))],
    "hive_spires": [M([0, 335], [0, 1480], [0, 1480], 70., [-13, 0], [230, 44], 0, .46, (.02, .02, .02, .3), pale=[.66, .60, .74], dark=[.35, .31, .43], deep=1)],
    "stair": [M([0, 400], [560, 940], [400, 1130], 5., [0, 0], [64, 1], 2, .36, (.22, .22, .02, .35))],
}

# what falls there and was never painted falling (the same numbers as in the lists of room_weather.py: how many, the room it falls in, its way, how wide, colour). Petals lay on the path of the rose walk, and none fell
FALLS = {"garden_walk": dict(n=64, box=[-6, 8, .05, 4.6, 4.5, 15], fall=[.034, -.054, 0], w=.072, petal=1, col="#eab0ba", a=.9, seed=5, extra=1)}


def depth(room):
    """a room whose map says nothing of how far off things are (nothing had asked before): its model is asked now, and what stands nearer hides the veil"""
    import room_move as rm; p = f"{R}assets/art/rooms/{room}_move.webp"
    if os.path.exists(p): a = np.array(Image.open(p).convert("RGBA"))
    else: a = np.zeros((624, 1480, 4), np.uint8); open(p + ".import", "w").write(rm.IMPORT % room)      # (a room that had no map at all: nothing in it but how far off it is)
    if a[:480, :, 3].std() > 1: return
    G = rm.walk(room, 1.0); h, w = a.shape[:2]; z = np.where(G[:h, :w, 1] > 0, G[:h, :w, 0], 160.); a[:z.shape[0], :z.shape[1], 3] = np.clip(np.log2(np.maximum(z, 2) / 2) / 5.3 * 255 + .5, 0, 255).astype(np.uint8); Image.fromarray(a).save(p, lossless=True, quality=100, method=6, exact=True); print(room, "depth asked of the model", z.shape)


def main():
    for room in sys.argv[1:] or sorted({*MISTS, *FALLS}):
        if os.path.exists(f"{R}assets/art/rooms/{room}_move.webp") or any(m.get("deep") for m in MISTS.get(room, [])): depth(room)
        im = np.array(Image.open(f"{R}assets/art/rooms/{room}_far.webp").convert("RGB").resize((1480, 480), Image.BOX)).astype(float) / 255; out = []
        for m in MISTS.get(room, []):
            m = dict(m); y0, y1 = m["rows"]; ys = np.linspace(y0 + 3, min(y1, 479) - 3, 40).astype(int); px = []
            for y in ys: v = (y - y0) / (y1 - y0); a, b = [m["top"][i] * (1 - v) + m["foot"][i] * v for i in (0, 1)]; w = b - a; px.append(im[y, int(max(a + .25 * w, 0)):int(min(b - .25 * w, 1480))])
            px = np.concatenate(px); l = px.mean(1); o = px[np.argsort(l)]; n = len(o); m.setdefault("pale", [round(float(v), 3) for v in np.minimum(o[int(.80 * n):int(.97 * n)].mean(0) * 1.10, 1)]); m.setdefault("dark", [round(float(v), 3) for v in o[int(.10 * n):int(.35 * n)].mean(0) * .92]); out.append(m)
        p = f"{R}data/rooms/{room}_move.json"; d = json.load(open(p)) if os.path.exists(p) else dict(room=room, made_by="tools/art/room_mist.py"); out and d.update(mist=out); room in FALLS and d.update(falling=[f for f in d.get("falling", []) if not f.get("extra")] + [FALLS[room]]); json.dump(d, open(p, "w"), separators=(",", ":")); print(room, [(m["pale"], m["dark"]) for m in out])


if __name__ == "__main__": main()
