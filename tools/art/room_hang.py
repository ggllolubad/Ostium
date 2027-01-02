#!/usr/bin/env python3
"""What hangs in a fight room, taken off its wall whole so that the game can let it swing (2026-12-31; Cole: whole pieces may swing, no drawing is bent).

    python3 tools/art/room_hang.py <room> ...        # then room_move.py <room>;  --look <folder> also writes the pieces and the wall without them

Each thing is a box in the room's own space (HANGS below, metres, out of room3/<room>.cpp) and the peg it hangs from. The room is drawn again without them (room3 with SKIP_BOXES), only round about
them, at the picture's own fineness; that wall is laid into <room>_far.webp, and what was before it, ink and all, goes to <room>_hang.webp as it was painted. tools/art/room_hangs.json says where each
belongs; scripts/room_hang.gd turns them about their pegs. A room is done once: when it is painted again, take it out of room_hangs.json, run room_plate.py if it has fires, then this."""
import hashlib, json, os, subprocess as s, sys, tempfile
import numpy as np, cv2, scipy.ndimage as nd
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import room_move as rm
Image.MAX_IMAGE_PIXELS = None; ART = rm.R + "assets/art/rooms/"; S = 3.5; BOOK = rm.R + "tools/art/room_hangs.json"
# box: x0 x1 y0 y1 z0 z1, holding all of it and nothing else of its materials (ids; none: whatever is in the box). peg: what it turns about. heavy: how hard it is to stir (1 a lantern).
# links: a chain, so many lengths of it. hook: so many units above its peg the bracket is: a wire joins them.
# wind: how much the air of the room moves it. lamp: a light in it, whose shine goes with it. most: the furthest it goes, degrees
def lan(name, x, y, z, k, glass, wind=1., iron="IRON", lit=True, up=None, **o):
    """a lantern (things.h) drawn at 1/k of its size, its hook at x, y, z; up: it hangs on a cord or chain from there"""
    d = dict(name=name, box=[x - .125 / k, x + .125 / k, y - .37 / k, (up + 1 if up else y - .035 / k), z - .125 / k, z + .125 / k], ids=[glass, iron], peg=[x, up or y, z], heavy=1, wind=wind, most=14)
    if lit: d["lamp"] = [x, y - .23 / k, z]
    d.update(o); return d


def wash():      # the linen on the line in the grotto (brine_things.h)
    A, B = np.array([-4.75, 3.7, 8.1]), np.array([-.72, 3.80, 11.9]); out = []
    for u, w, l, k, n in ((.13, .17, .62, 0, 1), (.27, .34, .86, 1, 2), (.42, .13, 1.02, 3, 3), (.55, .36, .58, 2, 4), (.71, .30, .8, 1, 6), (.85, .14, .8, 3, 7)):
        c = A + (B - A) * u; c[1] -= .42 * 4 * u * (1 - u); q = w * .95 + .12
        out.append(dict(name=f"wash{n}", box=[c[0] - q, c[0] + q, c[1] - l - .3, c[1] + .16, c[2] - q, c[2] + q], ids=[f"LINEN+{100 * n}"], peg=[round(float(v), 3) for v in c], heavy=.8 if w < .2 else 1.1, wind=.70 if w < .2 else .5, most=11 if w < .2 else 6))
    return out


MERE = [("post1_0", -9.844, 2.838, 14.874), ("post1_1", -9.524, 2.046, 15.009), ("post2_0", -7.125, 1.978, 17.58), ("post2_1", -7.111, 1.426, 17.576), ("post2_2", -7.069, 0.874, 17.553), ("post3_0", -5.162, 2.58, 20.042), ("post4_0", -2.451, 1.72, 22.656), ("post4_1", -2.34, 1.24, 22.546), ("post5_0", 0.093, 2.924, 24.014), ("post5_1", 0.323, 2.108, 23.874), ("post5_2", 0.643, 1.292, 23.995), ("post6_0", 3.438, 2.064, 25.396), ("post7_0", 6.384, 2.58, 25.88), ("post7_1", 6.548, 1.86, 25.92), ("post8_0", 9.505, 1.892, 25.73), ("post8_1", 9.453, 1.364, 25.755), ("post8_2", 9.354, 0.836, 25.855), ("post9_0", 12.576, 2.838, 24.346), ("post10_0", 15.655, 2.15, 21.441), ("post10_1", 15.202, 1.55, 21.375), ("post11_0", -11.381, 2.064, 12.229), ("post11_1", -11.383, 1.488, 12.211), ("post11_2", -11.836, 0.912, 12.18), ("great0_0", 3.125, 5, 12.805), ("great0_1", 3.618, 3.95, 13.207), ("great0_2", 3.044, 2.9, 12.8), ("great0_3", 3.587, 1.85, 13.132), ("great1_0", 11.719, 5, 12.87), ("great1_1", 11.413, 3.95, 13.278), ("great1_2", 11.716, 2.9, 12.871), ("great1_3", 11.414, 1.85, 13.272)]      # mire_boss.cpp: the hags' lanterns on the ring of posts (post()) and on the two great ones
GATE = [(3.850, .854), (4.770, .956), (5.690, 1.274), (6.610, .903), (7.530, .910), (8.450, 1.091), (9.370, 1.320), (10.290, 1.051), (11.210, .662)]      # mire_boss: where each hangs and how long its cord is
CAGES = [[1.761,4.120,6.069,5.00], [-0.677,3.800,6.929,5.34], [-0.879,4.396,8.508,5.30], [-2.845,2.912,12.374,4.25], [-0.124,4.747,10.678,5.40], [-2.210,2.982,8.801,4.75], [-0.329,4.287,10.040,5.39], [0.006,3.807,5.966,5.40], [-1.857,4.235,5.740,4.96], [1.891,3.596,12.650,4.94], [-2.278,4.137,7.496,4.71], [1.618,3.032,11.955,5.07], [2.310,2.977,8.415,4.69], [0.492,4.238,6.464,5.37], [1.687,4.238,10.897,5.04], [2.784,3.348,7.060,4.31], [0.947,3.900,5.653,5.29], [1.296,3.854,8.208,5.19], [0.266,4.695,10.122,5.39], [-1.885,2.849,10.356,4.94], [-2.463,3.252,11.902,4.58], [-0.024,4.775,5.969,5.40], [-2.883,3.329,11.472,4.21], [-1.411,3.462,8.565,5.15], [0.200,4.341,8.644,5.40], [1.267,3.564,12.443,5.20], [-2.743,1.975,9.274,4.35], [0.318,4.515,11.333,5.39], [1.930,3.220,6.415,4.92], [-1.345,2.998,10.088,5.17], [-2.011,4.150,12.149,4.87], [2.334,3.198,7.486,4.67], [2.203,4.087,8.674,4.76], [1.441,3.559,11.065,5.14], [1.874,2.524,9.294,4.95], [-2.338,3.477,9.295,4.67], [-0.353,4.250,11.149,5.38], [1.708,3.743,10.603,5.03]]      # pits_chapel.cpp, mk()
cord = lambda a, b, sag, u: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u)]
HANGS = {
    # VI, the coast: the storm is on everything
    "coast_boss": [dict(name="chain", box=[1.55, 2.15, 1.20, 4.42, 9.6, 10.2], ids=["IRON"], peg=[1.85, 4.42, 9.88], heavy=2.2, wind=1.0, most=7, links=6),
                   dict(name="lantern", box=[-1.45, -.985, 3.85, 4.75, 9.3, 9.9], ids=["IRON", "LAMPG"], peg=[-1.22, 4.55, 9.6], heavy=1, wind=1.0, lamp=[-1.22, 4.2, 9.6], most=9)],
    "coast_cliffs": [lan("cliff", -4.197, 4.76, 9.6, .72, "LAMPG", 1.1, hook=2.8), lan("post", 4.559, 2.66, 6.75, .72, "LAMPG", 1.1, hook=4)],
    "coast_cove": [lan("lantern", -3.0, 2.2, 7.3, .62, "LAMPG", .45, up=5.4, ids=["LAMPG", "IRON", "ROPE_"], most=6)],
    "coast_light": [dict(name="bell", box=[-4.1, -3.25, .6, 2.405, 7.9, 8.8], ids=["BRONZE", "ROPE_"], peg=[-3.65, 2.41, 8.35], heavy=2.4, wind=1.4, most=9, hook=4)],
    # I
    "brine_grotto": wash() + [dict(name=n, box=[x0, x1, y - l, y + .3, 10.5, 11.75], ids=["KELP"], peg=[(x0 + x1) / 2, y, z], heavy=.7, wind=.6, most=4) for n, x0, x1, y, z, l in (("kelpA", 2.75, 3.85, 5.6, 11.35, 1.9), ("kelpB", 5.5, 6.45, 5.4, 11.25, 2.1), ("kelpC", 2.2, 2.74, 5.3, 10.8, 1.1))],
    # II, the Mere: hardly a breath
    "mire_boss": [dict(name=f"gate{i}", box=[x - .40, x + .40, 5.95 - l - .72, 5.93, 12.9, 13.7], ids=["ROPEM"] + (["BUND"], ["HORN", "IRON"], ["ANTL"])[i % 3], peg=[x, 5.95, 13.3], heavy=1.2, wind=.42, most=7, **({"lamp": [x, 5.95 - l - .32, 13.3]} if i % 3 == 1 else {})) for i, (x, l) in enumerate(GATE)]
        + [lan(n, x, y, z, .6 if n[0] == "g" else .72, "HORN", 1.0, most=9, hook=3.4 if n[0] == "g" else 2.) for n, x, y, z in MERE],
    "mire_bog": [lan(f"pole{i}", x + .5 * d, h - .10, z, .85, "HORN", .5) for i, (x, z, h, d) in enumerate([(-5.75, 9.3, 2.45, 1), (5.0, 9.0, 2.30, -1), (-3.45, 12.2, 2.75, 1), (1.35, 15.6, 2.6, -1)])],
    "mire_hut": [lan("door", 5.3, 2.95, 11.25, .8, "HORN", .5)],
    # III, V: draughts only; a blow in the fight shakes them
    "baths_boss": [dict(name="rite", box=[-3.95, -2.75, 3.3, 12.5, 9.6, 10.8], ids=["BRONZE", "SCALE_", "IRON"], peg=[-3.35, 8.0, 10.2], heavy=2, wind=.35, most=3)],
    "foundry_mould": [dict(name="bell", box=[-7.8, -5.7, 2.6, 4.62, 9.6, 11.6], ids=["BRONZE"], peg=[-6.75, 4.60, 10.6], heavy=7, wind=.3, most=3), dict(name="yoke", box=[-.25, 1.95, 1.80, 5.15, 10.1, 10.65], ids=["IRON"], peg=[.76, 5.25, 10.4], heavy=5, wind=.5, most=2.2)],
    "foundry_floor": [dict(name="bell", box=[.3, 1.6, 2.2, 4.6, 13.2, 14.4], ids=["BRONZE", "IRON"], peg=[.95, 4.5, 13.85], heavy=3, wind=.4, most=4), dict(name="hook", box=[-1.52, -1.18, 2.70, 4.28, 9.7, 10.1], ids=["IRON"], peg=[-1.35, 4.5, 9.9], heavy=2, wind=.6, most=4.5)],
    # the ringers' ropes; the sanctuary lamp
    "belfry": [dict(name=f"rope{i}", box=[x - .2, x + .2, y1 - .25, y0 - .02, z - .2, z + .2], ids=["ROPE", "SALLY"], peg=[x, y0, z], heavy=1.6, wind=.55, most=4) for i, (x, z, y0, y1) in enumerate([(-2.55, 12.9, 5.0, 2.35), (-1.1, 12.8, 5.0, 3.5), (.15, 12.75, 5.0, 1.7), (3.6, 12.55, 4.9, 3.0), (4.7, 12.5, 4.9, 3.9), (6.35, 10.0, 4.6, 2.5), (-4.0, 7.95, 4.1, 2.6)])],
    "nave": [dict(name="lamp", box=[-2.42, -1.70, 2.95, 5.40, 9.45, 10.15], ids=["GOLD", "IRON"], peg=[-2.06, 5.45, 9.8], heavy=2, wind=.5, most=4)],
    # the canaries' cages under the chapel's vault
    "pits_chapel": [dict(name=f"cage{i}", box=[x - .16, x + .16, y - .22, top + .1, z - .16, z + .16], ids=["CAGE", "BIRD", "IRON"], body=[.026, .165, y + .24], peg=[x, top - .05, z], heavy=.8, wind=.18, most=4) for i, (x, y, z, top) in enumerate(CAGES)]
        + [dict(name="crown", box=[-.95, .95, 2.85, 4.56, 10.45, 12.35], ids=["IRON", "WAX", "FLAME"], peg=[0, 4.56, 11.4], heavy=2.5, wind=.45, most=5)]
        + [lan("pierR", 3.21, 1.62, 6.45, 1, "HORN", .3, most=4), lan("pierL", -3.21, 1.72, 6.45, 1, "HORN", .3, most=4), lan("farL", -3.21, 1.80, 9.35, 1, "HORN", .3, most=4), lan("farR", 3.21, 1.75, 9.35, 1, "HORN", .3, most=4)],
    "pits_boss": [lan("lantern", -3.52, 3.15, 9.42, .70, "HORN", .4), dict(name="board", box=[-6.02, -4.58, 2.90, 4.76, 9.35, 9.75], ids=["BOARD", "IRON"], peg=[-5.3, 4.8, 9.6], heavy=2, wind=.45, most=2.5)],
    # the cold rooms
    "rime_crevasse": [dict(name="bucket", box=[.45, 1.45, 3.35, 12.5, 13.0, 14.0], ids=["IRON"], peg=[.95, 9.5, 13.5], heavy=1.6, wind=.6, most=3)],
    "fleet_deck": [lan("mast", 2.21, 2.47, 8.49, .62, "LAMPG", .9)],
    "silence_camp": [dict(name=f"mask{i}", box=[x - .37, x + .37, y - .80, y + .05, 14.6, 15.6], ids=["MASK", "DARK"], peg=[x, y + .05, 15.13], heavy=.6, wind=.95, most=38) for i, (x, y) in enumerate(cord((-4.75, 3.15), (1.3, 3.05), .42, (k + .5) / 8) for k in range(8))]
        + [dict(name=f"fish{i}", box=[7.85 + .31 * i - .15, 7.85 + .31 * i + .15, 1.15, 1.93, 15.9, 16.5], ids=["FISH"], peg=[7.85 + .31 * i, 1.93, 16.2], heavy=.8, wind=1.7, most=24, kin=1) for i in range(11)]
        + [dict(name="pot", box=[0., .95, .50, 2.12, 10.15, 11.05], ids=["POT"], peg=[.47, 2.15, 10.6], heavy=1.6, wind=1.0, most=8)],
    "silence_tundra": [dict(name=f"mask{i}", box=[x - .285, x + .285, y - .75, y + .05, 13.5, 14.5], ids=["MASK", "DARK"], peg=[x, y + .04, 14.0], heavy=.6, wind=.95, most=38) for i, (x, y) in enumerate(cord((-3.35, 2.72), (.68, 2.70), .34, (k + .5) / 7) for k in range(7))],
    "foundry_roof": [dict(name="hook", box=[2.64, 3.06, 1.98, 5.57, 10.60, 10.90], ids=["ROPEM", "IRON"], peg=[2.86, 5.68, 10.83], heavy=1.5, wind=1.0, most=3.2)],
    # the cloth of estate over the king's dais: seven lengths of velvet on an iron rail. Each goes whole, a little, by itself; they are not bent
    "throne": [dict(name=f"cloth{i}", box=[1.5 - 2.82 + .94 * i - .46, 1.5 - 2.82 + .94 * i + .46, 4.47 - l - .35, 4.52, 19.1, 20.1], ids=["CLOTH"], peg=[round(1.5 - 2.82 + .94 * i, 3), 4.5, 19.6], heavy=w, wind=1.1, most=3.4) for i, (l, w) in enumerate([(2.5, 1.3), (2.1, 1.1), (2.9, 1.5), (1.75, 1.), (1.95, 1.05), (2.3, 1.2), (2.8, 1.4)])],
    # others
    "hive_brood": [lan("lantern", .15, 2.62, 9.7, .72, "HORN", .25)] + [dict(name=f"sacs{i}", box=[x - .30, x + .30, y - h * 1.08, y + .03, z - .30, z + .30], ids=["SAC"], peg=[x, y, z], heavy=1.2, wind=.5, most=5, thread=34) for i, (x, y, z, h) in enumerate([(-3.25, 2.75, 11.75, .85), (-1.55, 2.35, 12.1, .75), (2.55, 2.75, 11.95, .9), (1.35, 2.40, 12.2, .7), (-5.9, 2.6, 9.0, .9), (5.95, 2.6, 9.5, .95), (4.6, 2.35, 11.2, .7), (-4.6, 2.35, 10.9, .7), (.6, 2.6, 15.0, .9)])],
    # the wrapped travellers on the towers of the road (hive_road.cpp: cocoon(); where they are was asked of the model)
    "hive_road": [dict(name=f"wrapped{i}", box=[x - .30, x + .30, y - h * 1.08, y + .04, z - .30, z + .30], ids=["COC"], peg=[x, y, z], heavy=1.5, wind=.8, most=4) for i, (x, y, z, h) in enumerate([(-5.517, 2.857, 12.298, 1.0), (-5.438, 4.465, 12.317, 1.04), (5.375, 2.787, 12.241, 1.0), (5.924, 4.517, 13.108, 1.04), (-10.833, 4.13, 21.146, 1.07), (-10.19, 5.544, 21.574, 1.0), (-10.342, 6.809, 21.582, 1.06), (1.544, 3.069, 28.045, 1.11), (1.672, 4.134, 28.408, 1.13), (1.629, 5.566, 28.786, 1.0)])],
    # the holed stone over the drowned road; the weed that grows through the grating
    "mire_drown": [dict(name="stone", box=[-.439 - .40, -.439 + .40, .22, 3.26, 11.9, 12.5], ids=["ROPEM", "STONEM"], peg=[-.439, 3.26, 12.212], heavy=2.6, wind=.55, most=4)],
    "ossuary": [dict(name=f"weed{i}", box=[x - .30, x + .30, y - l * 1.3, y + .04, z - .30, z + .30], ids=["KELP"], peg=[x, y, z], heavy=.7, wind=.45, most=6) for i, (x, y, z, l) in enumerate([(.10, 4.05, 8.2, 1.0), (.78, 4.05, 8.35, .6), (2.7, 2.5, 9.25, .8), (-6.7, 2.5, 9.3, .9)])],
    "hive_spires": [dict(name=f"wrapped{i}", box=[x - .30, x + .30, y - h * 1.08, y + .04, z - .30, z + .30], ids=["COC"], peg=[x, y, z], heavy=1.5, wind=.9, most=5 if i in (2, 4, 5, 8) else 2.5) for i, (x, y, z, h) in enumerate([(-7.002, 3.057, 12.234, 1.00), (-6.482, 4.815, 12.538, 1.04), (5.035, 4.879, 15.229, 1.01), (5.501, 6.100, 15.570, 1.03), (8.145, 2.910, 16.929, 1.08), (7.454, 4.571, 16.673, 1.04), (6.730, 6.000, 16.854, 0.96), (-1.848, 3.272, 23.377, 1.07), (-2.837, 4.734, 23.004, 1.15)])],
    "stair": [dict(name=f"kelp{i}", box=[x - .34, x + .34, y - l * 1.3, y + .05, z - .34, z + .34], ids=["KELP"], peg=[x, y, z], heavy=.6, wind=.9, most=6) for i, (x, y, z, l) in enumerate([(-4.0, 1.62, 9.2, .9), (-5.2, 1.64, 9.18, .6), (-6.6, 1.64, 9.18, 1.1), (4.6, 1.62, 9.2, .7), (6.3, 1.62, 9.18, 1.0), (3.62, 1.50, 7.66, .7), (-3.62, 1.50, 7.66, .85)])],
    "garden_boss": [dict(name=f"bloom{i}", box=[x - .24, x + .24, y - .26, y + .52, z - .45, z + .32], ids=["ROSE", "WILL"], peg=[x + .08, y + .52, z], heavy=.7, wind=.5, most=6 if i == 0 else 3) for i, (x, y, z) in enumerate([(-3.4, 3.58, 10.7), (-.5, 4.08, 9.5), (-4.3, 4.18, 10.6)])],
    "spire_boss": [lan("lantern", -5.35, 2.75, 8.3, .6, "LGLOW", .3, up=6.4, most=4)],
    "spire_stair": [lan("lamp", -3.05, 4.335, 13.6, 1 / 2.1, "PANE", .3, up=9.0, most=3)],
}


def num(I, n): a, _, b = n.partition("+"); return I[a] + int(b or 0)
def seen(p): return 740 + p[0] * 652 / p[2], 300 - (p[1] - 1.2) * 652 / p[2]


ALSO = []      # off the wall already
def boxes(room, I): return ",".join("{" + ",".join(f"{v:.4f}f" for v in t["box"]) + f",{n}.f}}" for t in HANGS.get(room, []) + ALSO for n in ([num(I, i) for i in t["ids"]] if "ids" in t else [-1]))


def go(room, look=None):
    book = json.load(open(BOOK)) if os.path.exists(BOOK) else {}
    if room in book: print(room, "is done already"); return
    I = rm.ids(room); G = rm.walk(room, 2.0); k = 2; h, w = G.shape[:2]; Y, X = np.mgrid[0:h, 0:w]; X = (X + .5) / k; Y = (Y + .5) / k; Z = G[..., 0]; Px = (X - 740) * Z / 652; Py = 1.2 - (Y - 300) * Z / 652; idn = G[..., 1].astype(int) % 1000; L = HANGS[room]; masks = []
    for t in L:
        b = t["box"]; e = .02; m = (Px > b[0] - e) & (Px < b[1] + e) & (Py > b[2] - e) & (Py < b[3] + e) & (Z > b[4] - e) & (Z < b[5] + e) & (np.isin(idn, [num(I, n) for n in t["ids"]]) if "ids" in t else idn > 0); masks.append(m)
    for t, m in zip(L, masks):
        if m.sum() < 60: print(f"{room} {t['name']}: hardly seen, left out ({m.sum()} points)")
    crumbs = [m for m in masks if 0 < m.sum() < 60]      # what is hardly seen of a thing goes off the wall as well, and is not hung again
    L, masks = [t for t, m in zip(L, masks) if m.sum() >= 60], [m for m in masks if m.sum() >= 60]
    gone = boxes(room, I)
    far = np.array(Image.open(f"{ART}{room}_far.webp").convert("RGB")).astype(np.float32); was = far.copy(); pieces = []; pad = 26
    # things close together are drawn in one go
    rects = []
    for m in masks:
        ys, xs = np.nonzero(m); rects.append([int(xs.min() / k) - pad, int(ys.min() / k) - pad, int(xs.max() / k) + pad, int(ys.max() / k) + pad])
    todo = [list(r) for r in rects]; again = True
    while again:
        again = False
        for a in range(len(todo)):
            for b in range(a + 1, len(todo)):
                p, q = todo[a], todo[b]; u = [min(p[0], q[0]), min(p[1], q[1]), max(p[2], q[2]), max(p[3], q[3])]; ar = lambda r: (r[2] - r[0]) * (r[3] - r[1])
                if ar(u) < 1.25 * (ar(p) + ar(q)): todo[a] = u; del todo[b]; again = True; break
            if again: break
    for r in todo:
        x0, y0, x1, y1 = max(0, r[0] - r[0] % 2), max(0, r[1] - r[1] % 2), min(1480, r[2] + r[2] % 2), min(480, r[3] + r[3] % 2)
        with tempfile.TemporaryDirectory() as T:
            s.run([sys.executable, rm.R + "tools/art/rooms_fast.py", room, "2.6", str(x0), str(y0), str(x1), str(y1)], check=True, env=dict(os.environ, FT=T + "/", RK3_DEF=f"-DUNITE=1 -DSKIP_BOXES={gone}"))
            new = np.array(Image.open(f"{T}/{room}_far.webp").convert("RGB")).astype(np.float32)
        ox, oy = int(round(x0 * S)), int(round(y0 * S)); hh, ww = min(new.shape[0], far.shape[0] - oy, int(round((y1 - y0) * S))), min(new.shape[1], far.shape[1] - ox, int(round((x1 - x0) * S))); new = new[:hh, :ww]; old = was[oy:oy + hh, ox:ox + ww]
        allm = np.zeros((h, w), np.float32)
        for m in masks + crumbs: allm = np.maximum(allm, m)
        sub = lambda m: cv2.resize(m[int(y0 * k):int(y1 * k), int(x0 * k):int(x1 * k)].astype(np.float32), (int(round((x1 - x0) * S)), int(round((y1 - y0) * S))), interpolation=cv2.INTER_LINEAR)[:hh, :ww]
        A = sub(allm); near = cv2.dilate((A > .2).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19))); out = 1. - near; bl = lambda v, sg: cv2.GaussianBlur(v, (0, 0), sg)
        lum = lambda v: bl(v.mean(-1) * out, 15) / np.maximum(bl(out.astype(np.float32), 15), 1e-3); far_from = np.clip(bl(out.astype(np.float32), 15) / .03, 0, 1); q = np.clip(lum(old) / np.maximum(lum(new), 3.), .3, 1.7) * far_from + 1 - far_from      # as light or dark as the wall beside it was: the air and the shadows round it. (Taken times, not added: added it left black flecks, and light patches where its shadow had been)
        new = np.clip(new * q[..., None], 0, 255)
        a = bl(near.astype(np.float32), 2.6)[..., None]; clean = old * (1 - a) + new * a; far[oy:oy + hh, ox:ox + ww] = far[oy:oy + hh, ox:ox + ww] * (1 - a) + new * a
        for t, m, rc in zip(L, masks, rects):
            if not (rc[0] >= r[0] and rc[1] >= r[1] and rc[2] <= r[2] and rc[3] <= r[3]): continue
            M = sub(m.astype(np.float32)); core = M > .5; ring = cv2.dilate(core.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13))) > 0
            ring &= sub((Z > float(np.percentile(Z[m], 5)) - .35).astype(np.float32)) > .5      # what stands before it keeps its own edge
            for m2 in masks:
                if m2 is not m: ring &= sub(m2.astype(np.float32)) < .2
            # what the thing's own colour is at its edge: the darkest near it (the ink round it) or the nearest of itself, whichever says more
            inn = cv2.erode(core.astype(np.uint8), np.ones((3, 3))) > 0; inn = inn if inn.sum() > 30 else core; ind = nd.distance_transform_edt(~inn, return_indices=True)[1]; F1 = old[ind[0], ind[1]]
            ink = cv2.erode(old, np.ones((7, 7))); al = np.zeros(M.shape, np.float32); F = F1.copy()
            for f in (F1, ink):
                v = f - new; q = ((old - new) * v).sum(-1) / np.maximum((v * v).sum(-1), 60.); q = np.where((v * v).sum(-1) < 150, 0, q); better = q > al; al = np.where(better, q, al); F = np.where(better[..., None], f, F)
            al = np.clip((al - .10) / .80, 0, 1); al = np.where(inn, 1., al * ring); al = np.where(core & ~inn, np.maximum(al, .8), al); al = bl(al.astype(np.float32), .6); col = np.where(al[..., None] > .9, old, F)
            n_, lab, st, _ = cv2.connectedComponentsWithStats((al > .12).astype(np.uint8), connectivity=8)      # crumbs of the pen on what stood beside it stay on the wall
            big = [i for i in range(1, n_) if st[i][4] > .02 * core.sum() or st[i][4] > 400]; al = al * cv2.dilate(np.isin(lab, big).astype(np.uint8), np.ones((3, 3)))
            # where something nearer crossed it, the thing is made whole behind it: otherwise that slit swings along with it and the wall shows through
            zt = float(np.percentile(Z[m], 50)); kn = np.ones((int(11 * S) | 1, int(11 * S) | 1), np.uint8); whole = cv2.morphologyEx(core.astype(np.uint8), cv2.MORPH_CLOSE, kn); slit = (whole > 0) & (al < .97) & (cv2.dilate((sub((Z < zt - .12).astype(np.float32)) > .2).astype(np.uint8), np.ones((9, 9))) > 0)
            if slit.sum() > 30: col = cv2.inpaint(np.clip(np.where(al[..., None] > .03, col, 0), 0, 255).astype(np.uint8), slit.astype(np.uint8), 5, cv2.INPAINT_TELEA).astype(np.float32); al = np.where(slit, 1., al); al = np.maximum(al, bl(al.astype(np.float32), .6))
            ys, xs = np.nonzero(al > .03); u0, v0, u1, v1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; pc = np.dstack([col, al * 255])[v0:v1, u0:u1]; pc[..., :3][pc[..., 3] < 2] = 0
            peg = seen(t["peg"]); e = dict(name=t["name"], at=[round((u0 + ox) / S, 2), round((v0 + oy) / S, 2)], peg=[round(peg[0], 2), round(peg[1], 2)], z=round(float(np.percentile(Z[m], 10)), 2), m=round(t["peg"][2] / 652, 5), heavy=t.get("heavy", 1), wind=t.get("wind", 1.), most=t.get("most", 12))
            ys, xs = np.nonzero(m); e["low"] = round(float(np.hypot((xs / k - peg[0]).mean(), (ys / k - peg[1]).mean())), 1)      # from the peg to the middle of its weight, in the painting's units
            if "lamp" in t: q = seen(t["lamp"]); e["lamp"] = [round(q[0], 1), round(q[1], 1)]
            for kk in ("links", "hook", "kin"): 
                if kk in t: e[kk] = t[kk]
            pieces.append((e, pc))
        if look:
            os.makedirs(look, exist_ok=True); Image.fromarray(np.vstack([old, clean]).clip(0, 255).astype(np.uint8)).save(f"{look}/{room}_wall_{x0}.png")
    # all pieces on one sheet
    W = max(1024, max(p.shape[1] for _, p in pieces) + 8); x = y = 4; row = 0; pos = []
    for e, p in sorted(pieces, key=lambda q: -q[1].shape[0]):
        if x + p.shape[1] + 4 > W: x = 4; y += row + 6; row = 0
        e["cut"] = [x, y, p.shape[1], p.shape[0]]; pos.append((x, y, p)); x += p.shape[1] + 6; row = max(row, p.shape[0])
    sh = np.zeros((y + row + 4, W, 4), np.float32)
    for x, y, p in pos: sh[y:y + p.shape[0], x:x + p.shape[1]] = p
    Image.fromarray((sh + .5).clip(0, 255).astype(np.uint8)).save(f"{ART}{room}_hang.webp", quality=92, method=5, exact=True)
    if look:
        g = np.full(sh.shape[:2] + (3,), 128, np.float32); a = sh[..., 3:] / 255; Image.fromarray((g * (1 - a) + sh[..., :3] * a).astype(np.uint8)).save(f"{look}/{room}_hang.png"); Image.fromarray((far + .5).clip(0, 255).astype(np.uint8)).save(f"{look}/{room}_far.webp", quality=90)
        if "--dry" in sys.argv: print([e for e, _ in pieces]); return
    Image.fromarray((far + .5).clip(0, 255).astype(np.uint8)).save(f"{ART}{room}_far.webp", quality=90, method=5); book[room] = [e for e, _ in pieces]; json.dump(book, open(BOOK, "w"), indent=0)
    mk = rm.R + "tools/art/room_weather_done.json"; dn = json.load(open(mk))
    if room in dn: dn[room] = hashlib.md5(open(f"{ART}{room}_far.webp", "rb").read()).hexdigest(); json.dump(dn, open(mk, "w"), indent=0, sort_keys=True)
    print(room, "taken off:", ", ".join(e["name"] for e, _ in pieces), flush=True)


def add(room, look=None):
    """room_hang.py add <room>: things written into HANGS after the room was done: they are taken off the wall now and put on a sheet with those that hang already"""
    book = json.load(open(BOOK)); old = book[room]; p = f"{ART}{room}_hang.webp"; sh0 = np.array(Image.open(p).convert("RGBA")); all_ = HANGS[room]; HANGS[room] = [t for t in all_ if t["name"] not in {e["name"] for e in old} and t["name"] not in DROP.get(room, [])]
    del book[room]; json.dump(book, open(BOOK, "w"), indent=0); ALSO.extend(t for t in all_ if t not in HANGS[room]); go(room, look); book = json.load(open(BOOK)); sh1 = np.array(Image.open(p).convert("RGBA")); W = max(sh0.shape[1], sh1.shape[1]); wide = lambda a: np.pad(a, ((0, 4), (0, W - a.shape[1]), (0, 0)))
    for e in book[room]: e["cut"][1] += sh0.shape[0] + 4
    Image.fromarray(np.vstack([wide(sh0), wide(sh1)])).save(p, quality=94, method=5, exact=True); book[room] = old + book[room]; json.dump(book, open(BOOK, "w"), indent=0); f = f"{rm.R}data/rooms/{room}_move.json"; m = json.load(open(f)); m["hangs"] = book[room]; json.dump(m, open(f, "w"), separators=(",", ":")); print(room, len(book[room]), "things hang")


# half the width of a cage at each height under its top, metres, two centimetres apart: what all of them together show. Trims from each what a shadow on the wall added to it
CAGE_W = [.029, .051, .064, .086, .104, .115, .125, .131, .135, .137, .138, .137, .138, .139, .139, .138, .138, .137, .136, .137, .136, .129, .103, .070, -.1]


def trim(room):
    book = json.load(open(BOOK)); L = {t["name"]: t for t in HANGS[room]}; p = f"{ART}{room}_hang.webp"; sh = np.array(Image.open(p).convert("RGBA")).astype(np.float32); q = np.arange(len(CAGE_W)) * .02 + .01
    for e in book[room]:
        if e["name"] not in L: continue
        c = e["cut"]; t = L[e["name"]]; kk = 652 / t["peg"][2]; al = sh[c[1]:c[1] + c[3], c[0]:c[0] + c[2], 3]
        if "body" in t:
            gy, gx = np.mgrid[0:c[3], 0:c[2]]; u = np.abs((gx + .5) / S + e["at"][0] - e["peg"][0]) / kk; v = ((gy + .5) / S + e["at"][1] - 300 + (t["body"][2] - 1.2) * kk) / kk
            k = 1 - cv2.GaussianBlur(((v > 0) & (u > np.interp(v, q, CAGE_W) + .012)).astype(np.float32), (0, 0), .7); al *= np.where((v <= 0) & (u > .024), 0, k)
        else:      # crumbs that hang beside it in the air
            n_, lab, st, _ = cv2.connectedComponentsWithStats((al > 20).astype(np.uint8), connectivity=8); big = [i for i in range(1, n_) if st[i][4] > .02 * (al > 20).sum()]; al *= cv2.dilate(np.isin(lab, big).astype(np.uint8), np.ones((3, 3)))
    Image.fromarray((sh + .5).clip(0, 255).astype(np.uint8)).save(p, quality=92, method=5, exact=True)


def alone(room, names=None, front=-1, wall=False):
    """Things that something else hid in the painting (another cage, the leg of the tripod) drawn again whole: each by itself, with nothing else that hangs and without `front` (an id) before it, and
    put in its old place on the sheet's list. Cutting them out of the painting gave scraps (a grader, twice). wall: what is left on the wall where they hang is cleaned as well."""
    book = json.load(open(BOOK)); I = rm.ids(room); L = {t["name"]: t for t in HANGS[room]}; sheet = np.array(Image.open(f"{ART}{room}_hang.webp").convert("RGBA")).astype(np.float32); pieces = {e["name"]: sheet[e["cut"][1]:e["cut"][1] + e["cut"][3], e["cut"][0]:e["cut"][0] + e["cut"][2]] for e in book[room]}
    ent = lambda ts: ",".join("{" + ",".join(f"{v:.4f}f" for v in t["box"]) + f",{n}.f}}" for t in ts for n in ([num(I, i) for i in t["ids"]] if "ids" in t else [-1])); far = np.array(Image.open(f"{ART}{room}_far.webp").convert("RGB")).astype(np.float32) if wall else None
    def draw(r, ts):
        with tempfile.TemporaryDirectory() as T:
            s.run([sys.executable, rm.R + "tools/art/rooms_fast.py", room, "2.6", *map(str, r)], check=True, stdout=s.DEVNULL, env=dict(os.environ, FT=T + "/", RK3_DEF=f"-DUNITE=1 -DSKIP_ID={front} -DSKIP_BOXES={ent(ts)}")); return np.array(Image.open(f"{T}/{room}_far.webp").convert("RGB")).astype(np.float32)
    for e in book[room]:
        if names and e["name"] not in names: continue
        t = L[e["name"]]; b = t["box"]; c = [seen((x, y, z)) for x in b[:2] for y in b[2:4] for z in b[4:]]; xs, ys = zip(*c)
        r = [max(0, int(min(xs)) - 10 & ~1), max(0, int(min(ys)) - 10 & ~1), min(1480, int(max(xs)) + 12 & ~1), min(480, int(max(ys)) + 12 & ~1)]
        if r[2] - r[0] < 8 or r[3] - r[1] < 8: continue
        new = draw(r, L.values()); old = draw(r, [q for n, q in L.items() if n != e["name"]]); hh, ww = min(old.shape[0], new.shape[0]), min(old.shape[1], new.shape[1]); old, new = old[:hh, :ww], new[:hh, :ww]
        d = np.abs(old - new).max(-1); core = cv2.morphologyEx((d > 26).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)); n_, lab, st, _ = cv2.connectedComponentsWithStats(core, connectivity=8); big = [i for i in range(1, n_) if st[i][4] > max(12, .004 * core.sum())]; core = np.isin(lab, big)
        if "body" in t:      # (width of the chain, half; half width and top of what hangs from it, metres): its shadow on the vault is not part of it, and what is as dark as the wall behind it still is
            ch, hw, top = t["body"]; kk = 652 / t["peg"][2]; gy, gx = np.mgrid[0:hh, 0:ww]; gx = gx / S + r[0] - e["peg"][0]; gy = gy / S + r[1]; yt = 300 - (top - 1.2) * kk; low_ = (gy >= yt) & (np.abs(gx) < hw * kk + 2); core &= low_ | ((np.abs(gx) < ch * kk + .5) & (old.mean(-1) < 46))
            pts = np.argwhere(core & low_)[:, ::-1]
            if len(pts) > 20: q = np.zeros((hh, ww), np.uint8); cv2.fillConvexPoly(q, cv2.convexHull(pts.astype(np.int32)), 1); core |= (q > 0) & low_
            core |= (np.abs(gx) < ch * kk * .42) & (gy < yt + 2) & (gy > e["peg"][1] - 1)
        # a hole in it that no light goes through is the thing itself, as dark as the wall behind it: only holes that stay open for a hand's breadth are holes
        hole = nd.binary_fill_holes(core) & ~core; hl, hn = nd.label(hole)
        for i, sl_ in enumerate(nd.find_objects(hl)):
            q = hl[sl_] == i + 1
            if np.abs(old[sl_][q] - new[sl_][q]).max() > 3.5 and q.sum() < 900: core[sl_] |= q
        inn = cv2.erode(core.astype(np.uint8), np.ones((3, 3))) > 0; ring = cv2.dilate(core.astype(np.uint8), np.ones((5, 5))) > 0; ind = nd.distance_transform_edt(~(inn if inn.sum() > 30 else core), return_indices=True)[1]; F1 = np.minimum(old[ind[0], ind[1]], cv2.erode(old, np.ones((3, 3))) + 12); v = F1 - new; al = ((old - new) * v).sum(-1) / np.maximum((v * v).sum(-1), 60.); al = np.clip((al - .10) / .80, 0, 1) * ring; al = np.where(inn, 1., al); al = cv2.GaussianBlur(al.astype(np.float32), (0, 0), .6); col = np.where(al[..., None] > .97, old, F1)
        if (al > .5).sum() < 60: continue
        yy, xx = np.nonzero(al > .03); u0, v0, u1, v1 = xx.min(), yy.min(), xx.max() + 1, yy.max() + 1; pc = np.dstack([col, al * 255])[v0:v1, u0:u1]; pc[..., :3][pc[..., 3] < 2] = 0; pieces[e["name"]] = pc; e["at"] = [round(u0 / S + r[0], 2), round(v0 / S + r[1], 2)]; e["low"] = round(float(np.hypot((xx / S + r[0] - e["peg"][0]).mean(), (yy / S + r[1] - e["peg"][1]).mean())), 1)
        e.pop("iron", None); print(room, e["name"], "drawn again", pc.shape[:2], flush=True)
    W = max(1024, max(q.shape[1] for q in pieces.values()) + 8); x = y = 4; row = 0; pos = []
    for e in sorted(book[room], key=lambda q: -pieces[q["name"]].shape[0]):
        q = pieces[e["name"]]
        if x + q.shape[1] + 4 > W: x = 4; y += row + 6; row = 0
        e["cut"] = [x, y, q.shape[1], q.shape[0]]; pos.append((x, y, q)); x += q.shape[1] + 6; row = max(row, q.shape[0])
    sh = np.zeros((y + row + 4, W, 4), np.float32)
    for x, y, q in pos: sh[y:y + q.shape[0], x:x + q.shape[1]] = q
    Image.fromarray((sh + .5).clip(0, 255).astype(np.uint8)).save(f"{ART}{room}_hang.webp", quality=92, method=5, exact=True); json.dump(book, open(BOOK, "w"), indent=0)
    if wall:      # the whole stretch of wall behind them in one go: cleaned thing by thing it kept the edges of every patch
        q = [e for e in book[room]]; r = [max(0, int(min(e["at"][0] for e in q)) - 24 & ~1), 0, min(1480, int(max(e["at"][0] + e["cut"][2] / S for e in q)) + 24 & ~1), min(480, int(max(e["at"][1] + e["cut"][3] / S for e in q)) + 24 & ~1)]; new = draw(r, L.values()); ox, oy = int(round(r[0] * S)), int(round(r[1] * S)); hh, ww = min(new.shape[0], far.shape[0] - oy), min(new.shape[1], far.shape[1] - ox)
        new = new[:hh, :ww]; w = far[oy:oy + hh, ox:ox + ww]; bl = lambda v, sg: cv2.GaussianBlur(v, (0, 0), sg); df = w - new; ok = (np.abs(df).max(-1) < 40).astype(np.float32); new = np.clip(new + bl(df * ok[..., None], 60) / np.maximum(bl(ok, 60), .05)[..., None], 0, 255)
        a = np.minimum(np.minimum(np.arange(ww), np.arange(ww)[::-1])[None] / 60., (np.arange(hh)[::-1] / 60.)[:, None]).clip(0, 1)[..., None]; a = a * a * (3 - 2 * a); far[oy:oy + hh, ox:ox + ww] = w * (1 - a) + new * a; print(room, "wall", r, flush=True)
        Image.fromarray((far + .5).clip(0, 255).astype(np.uint8)).save(f"{ART}{room}_far.webp", quality=92, method=5); mk = rm.R + "tools/art/room_weather_done.json"; dn = json.load(open(mk))
        if room in dn: dn[room] = hashlib.md5(open(f"{ART}{room}_far.webp", "rb").read()).hexdigest(); json.dump(dn, open(mk, "w"), indent=0, sort_keys=True)
    f = f"{rm.R}data/rooms/{room}_move.json"; m = json.load(open(f)); m["hangs"] = book[room]; json.dump(m, open(f, "w"), separators=(",", ":"))


# chains that go into the underside of an arch, in the model, but look as if they began halfway up its rock: given more of their own links, up to a place where anyone can see what holds them.
# how far up (the painting's row), from which row on the chain is clear, how many points from one link to the next
LONGER = {"pits_chapel": {"cage26": (61.5, 112.0, 47.3)}}


def tidy(room, name):
    """room_hang.py tidy <room> <name>: the crumbs of pen beside a thin thing, left where the wall's own ink differs by a hair, are taken off its sheet; the thing is its largest whole piece"""
    c = [e for e in json.load(open(BOOK))[room] if e["name"] == name][0]["cut"]; p = f"{ART}{room}_hang.webp"; sh = np.array(Image.open(p).convert("RGBA")); al = sh[c[1]:c[1] + c[3], c[0]:c[0] + c[2], 3]; k = np.ones((7, 7), np.uint8)
    a = np.minimum(al, cv2.dilate(cv2.morphologyEx(al, cv2.MORPH_OPEN, k), np.ones((5, 5), np.uint8))); n, lab, st, _ = cv2.connectedComponentsWithStats((a > 20).astype(np.uint8)); a[lab != 1 + np.argmax(st[1:, 4])] = 0; sh[c[1]:c[1] + c[3], c[0]:c[0] + c[2], 3] = a; Image.fromarray(sh).save(p, quality=92, method=5, exact=True)


def tune(room):
    """room_hang.py tune <room>: how hard each thing takes the wind, how far it goes, the wire it hangs on (HANGS: heavy, wind, most, hook): written into the lists, no picture is touched"""
    book = json.load(open(BOOK)); L = {t["name"]: t for t in HANGS.get(room, []) + NEAR.get(room, [])}
    for e in book[room]: e.update({k: L[e["name"]][k] for k in ("heavy", "wind", "most", "hook", "thread") if k in L.get(e["name"], {})})
    for e in book[room]:
        if "lamp" in e and "lamp" not in L.get(e["name"], e): del e["lamp"]
    json.dump(book, open(BOOK, "w"), indent=0); f = f"{rm.R}data/rooms/{room}_move.json"; m = json.load(open(f)); m["hangs"] = book[room]; json.dump(m, open(f, "w"), separators=(",", ":")); print(room, "tuned")


def rope(room, name, a, b, end):
    """room_hang.py rope <room> <name> a b end: a long rope cut out of a busy wall came out thick here and frayed there. The good stretch of it (rows a to b of its own picture) is laid again and again, whole, from the
    top down to row `end`, where what it carries begins; what it carries loses its crumbs. Once"""
    book = json.load(open(BOOK)); e = [q for q in book[room] if q["name"] == name][0]; p = f"{ART}{room}_hang.webp"; sh = np.array(Image.open(p).convert("RGBA")); c = e["cut"]; v = sh[c[1]:c[1] + c[3], c[0]:c[0] + c[2]].copy()
    if e.get("rope"): return
    px = int(round((e["peg"][0] - e["at"][0]) * S)); mid = [int(np.round(np.average(np.arange(c[2]), weights=(r[:, 3] * (np.abs(np.arange(c[2]) - px) < 14) + 1e-3)))) for r in v[a:b]]; mid = int(round(np.median(mid))); w = 11; st = v[a:b, mid - w:mid + w + 1].astype(np.float32)
    n = min(((np.abs(st[:12] - st[k:k + 12]).mean(), k) for k in range((b - a) // 2, b - a - 12)))[1]; st = st[:n]; st[..., 3] = cv2.GaussianBlur((st[..., 3] > 120).astype(np.float32), (0, 0), .7) * 255      # from one place in its twist to the same place farther on
    low = v[end:].copy(); k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)); m = cv2.morphologyEx(cv2.morphologyEx((low[..., 3] > 110).astype(np.uint8), cv2.MORPH_CLOSE, k), cv2.MORPH_OPEN, k); _, lab, q, _ = cv2.connectedComponentsWithStats(m); m = (lab == 1 + np.argmax(q[1:, 4])).astype(np.float32); miss = (m > 0) & (low[..., 3] < 200); low[..., :3][miss] = 24; low[..., 3] = cv2.GaussianBlur(m, (0, 0), .7) * 255
    new = np.zeros_like(v); to = int(round(px)); new[:end + 6, to - w:to + w + 1] = st[(n - 1 - np.arange(end + 6)[::-1] % n)]; A = low[..., 3:].astype(np.float32) / 255; u = new[end:].astype(np.float32); B = np.maximum(A, u[..., 3:] / 255); u[..., :3] = low[..., :3] * A + u[..., :3] * (1 - A); u[..., 3:] = B * 255; new[end:] = u
    sh[c[1]:c[1] + c[3], c[0]:c[0] + c[2]] = new; e["rope"] = 1; Image.fromarray(sh).save(p, quality=94, method=5, exact=True); json.dump(book, open(BOOK, "w"), indent=0); print(room, name, "one rope, a length of", n, "rows")


def iron(room, name, light=(.75, -.6), dark=.66):
    """room_hang.py iron <room> <name>: iron that hangs before a bright sky came out of the model one flat pale grey. Its sheet gets what the pen gives all else: a dark line along its edge, a side to the light
    (light: where it comes from in the picture, x to the right, y down) and a side in shade. Once; a second time does nothing"""
    book = json.load(open(BOOK)); e = [q for q in book[room] if q["name"] == name][0]; p = f"{ART}{room}_hang.webp"; sh = np.array(Image.open(p).convert("RGBA")).astype(np.float32)
    if e.get("iron"): return
    c = e["cut"]; s_ = np.s_[c[1]:c[1] + c[3], c[0]:c[0] + c[2]]; v = sh[s_]; v[..., 3] = cv2.morphologyEx(v[..., 3], cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))); m = (v[..., 3] > 110).astype(np.uint8); d = cv2.distanceTransform(m, cv2.DIST_L2, 5); b = cv2.GaussianBlur(np.minimum(d, 7), (0, 0), 1.1); gx, gy = cv2.Sobel(b, cv2.CV_32F, 1, 0) / 8, cv2.Sobel(b, cv2.CV_32F, 0, 1) / 8
    lit = np.clip(-(gx * light[0] + gy * light[1]), -1, 1); l = v[..., :3].mean(-1); top = float(np.median(l[d > 4])) * 1.15 if (d > 4).any() else 120.; v[..., :3] *= (np.minimum(l, top) / np.maximum(l, 1))[..., None]; l = np.minimum(l, top); own = l - cv2.GaussianBlur(l * m, (0, 0), 9) / np.maximum(cv2.GaussianBlur(m.astype(np.float32), (0, 0), 9), .05); tint = v[..., :3] / np.maximum(l, 1)[..., None]
    new = np.float32([.94, 1., 1.05]) * tint * (l * dark + 1.5 * own + 84 * np.clip(lit, 0, 1) ** 1.3 - 34 * np.clip(-lit, 0, 1))[..., None]; ink = np.clip((2.7 - d) / 1.2, 0, 1)[..., None]; v[..., :3] = np.clip(new * (1 - ink) + np.float32([33, 37, 41]) * ink, 0, 255); sh[s_] = v
    e["iron"] = 1; Image.fromarray((sh + .5).clip(0, 255).astype(np.uint8)).save(p, quality=94, method=5, exact=True); json.dump(book, open(BOOK, "w"), indent=0); print(room, name, "inked")


def dark(room):
    """room_hang.py dark <room>: where a dark chain hangs before a dark wall it was gone from sight, and began again lower down in nothing. There its links get a little of the light, row by row, only as much as
    the wall behind it asks for. Once for each thing"""
    book = json.load(open(BOOK)); L = {t["name"]: t for t in HANGS[room]}; p = f"{ART}{room}_hang.webp"; sh = np.array(Image.open(p).convert("RGBA")).astype(np.float32); far = np.array(Image.open(f"{ART}{room}_far.webp").convert("RGB")).astype(np.float32).mean(-1)
    for e in book[room]:
        t = L.get(e["name"]); c = e["cut"]
        if not t or "body" not in t or e.get("dark"): continue
        n = int((300 - (t["body"][2] - 1.2) * 652 / t["peg"][2] - e["at"][1]) * S)
        if n < 30: continue
        v = sh[c[1]:c[1] + n, c[0]:c[0] + c[2]]; X, Y = int(round(e["at"][0] * S)), int(round(e["at"][1] * S)); w = cv2.GaussianBlur(far[Y:Y + n, X:X + c[2]], (0, 0), 9).mean(1); l = v[..., :3].mean(-1); a = v[..., 3] / 255; w = np.pad(w, (0, n - len(w)), mode="edge"); w = cv2.GaussianBlur(w[:, None], (1, 85), 14)[:, 0]
        k = np.clip((58 - w) / 26, 0, 1); own = np.clip((l - np.percentile(l[a > .8], 35)) / max(np.percentile(l[a > .8], 92) - np.percentile(l[a > .8], 35), 6), 0, 1) if (a > .8).sum() > 50 else l * 0; v[..., :3] += (k[:, None] * own * np.clip(w + 34 - l.T, 0, 46).T)[..., None] * np.float32([1.15, .92, .62]); e["dark"] = 1; print(e["name"], "from", round(float(k.max()), 2), end="; ")
    Image.fromarray((sh + .5).clip(0, 255).astype(np.uint8)).save(p, quality=94, method=5, exact=True); json.dump(book, open(BOOK, "w"), indent=0); f = f"{rm.R}data/rooms/{room}_move.json"; m = json.load(open(f)); m["hangs"] = book[room]; json.dump(m, open(f, "w"), separators=(",", ":")); print()


def lift(c, n):
    """the links above row n hang before a black arch: the lit side of the iron is brought up there, or the chain is gone from sight half way"""
    k = np.clip((n + 70 - np.arange(c.shape[0])) / 140, 0, 1)[:, None, None]; l = c.mean(-1, keepdims=True); return np.minimum(c * (1 + .6 * k * np.clip((l - 16) / 22, 0, 1)) + k * np.clip((l - 16) / 22, 0, 1) * np.float32([16, 12, 7]), 255)


def longer(room):
    """room_hang.py longer <room>: LONGER's chains, on the sheet. The links are the chain's own, moved up whole; the last of them goes into the dark of the rock."""
    book = json.load(open(BOOK)); p = f"{ART}{room}_hang.webp"; sh = np.array(Image.open(p).convert("RGBA")).astype(np.float32)
    for e in book[room]:
        if e["name"] not in LONGER.get(room, {}) or e.get("longer"): continue
        row, good, step = LONGER[room][e["name"]]; c = e["cut"]; pc = sh[c[1]:c[1] + c[3], c[0]:c[0] + c[2]]; g = int((good - e["at"][1]) * S); up = int(round((e["at"][1] - row) * S)); new = np.zeros((c[3] + up, c[2], 4), np.float32); new[up + g:] = pc[g:]; px = (e["peg"][0] - e["at"][0]) * S; gx = np.abs(np.arange(c[2]) + .5 - px) < 9
        for y in range(up + g - 1, -1, -1):      # row by row from a whole number of links farther down
            k = int(np.ceil((up + g - y) / step - 1e-6)); new[y] = new[int(round(y + k * step))] * gx[:, None]
        new[..., :3] = lift(new[..., :3], int((100 - row) * S)); new[:10, :, 3] *= np.linspace(0, 1, 10)[:, None]; y = sh.shape[0] + 4; sh = np.vstack([sh, np.zeros((new.shape[0] + 8, sh.shape[1], 4), np.float32)]); sh[c[1]:c[1] + c[3], c[0]:c[0] + c[2]] = 0; sh[y:y + new.shape[0], 4:4 + c[2]] = new
        e["cut"] = [4, y, c[2], new.shape[0]]; e["at"][1] = round(e["at"][1] - up / S, 2); d = e["peg"][1]; e["peg"][1] = round(row + 1.5, 2); e["low"] = round(e["low"] + d - e["peg"][1], 1); e["longer"] = 1; e["most"] = 4.5; print(room, e["name"], "now hangs from row", e["peg"][1])
    Image.fromarray((sh + .5).clip(0, 255).astype(np.uint8)).save(p, quality=92, method=5, exact=True); json.dump(book, open(BOOK, "w"), indent=0); f = f"{rm.R}data/rooms/{room}_move.json"; m = json.load(open(f)); m["hangs"] = book[room]; json.dump(m, open(f, "w"), separators=(",", ":"))


# taken off the wall and not hung again: cages that hung one behind the other, so that a cage seemed to have no chain and another was seen in pieces through it (a grader, twice)
DROP = {"pits_chapel": ["cage2", "cage3", "cage25", "cage9", "cage14", "cage18", "cage22", "cage30", "cage31", "cage32", "cage35", "cage36"]}


def drop(room):
    """room_hang.py drop <room>: DROP's things leave the list; their pictures stay on the sheet, unused"""
    book = json.load(open(BOOK)); book[room] = [e for e in book[room] if e["name"] not in DROP[room]]; json.dump(book, open(BOOK, "w"), indent=0); f = f"{rm.R}data/rooms/{room}_move.json"; m = json.load(open(f)); m["hangs"] = book[room]; json.dump(m, open(f, "w"), separators=(",", ":")); print(room, len(book[room]), "things hang")


# what hangs in the near frame, before the fighters: there it stands alone in the picture already. rect: the part of the near picture it fills (the painting's units); z: how far off, as in the model
NEAR = {
    "mire_boss": [dict(name="near0", rect=[250, 53.5, 320, 146], rects=[[277, 53.5, 295, 78], [250, 76.5, 320, 146]], peg=[283, 51], z=4.1, heavy=1.1, wind=.6, most=7), dict(name="near1", rect=[406, 50.5, 436, 96], peg=[418, 47], z=4.4, heavy=.8, wind=.7, most=8),
        dict(name="near2", rect=[515, 36.8, 566, 120], rects=[[532, 36.8, 549, 58], [515, 57.5, 566, 120]], peg=[538, 33], z=4.6, heavy=1.1, wind=.6, most=7),
        dict(name="near3", rect=[634, 19, 663, 60], peg=[648, 15], z=4.8, heavy=.8, wind=.7, most=8), dict(name="near4", rect=[727, 0, 763, 69], peg=[745, -14], z=4.9, heavy=1.1, wind=.6, most=7)],
    "pits_chapel": [dict(name=f"near{i}", rect=r, peg=p, z=z, heavy=.9, wind=.40, most=7) for i, (r, p, z) in enumerate([([1055, 0, 1115, 106], [1085.5, -60], 4.0), ([1157, 0, 1221, 156], [1189, -75], 3.7), ([1221, 0, 1284, 218], [1250, -70], 3.9)])],
    "crypt_vault": [dict(name="near", rect=[1154, 84, 1209, 201], rects=[[1174, 84, 1186, 141], [1154, 140, 1209, 201]], peg=[1180.5, 78], z=3.58, heavy=1.2, wind=.35, most=5)],
    "mire_hut": [dict(name="near", rect=[305, 109, 371, 183], rects=[[333, 109, 346, 119], [305, 118, 371, 183]], peg=[339, 108], z=3.9, heavy=1.1, wind=.45, most=7)],
    "belfry": [dict(name="near", rect=[440, 0, 453, 176], peg=[448, -60], z=3.6, heavy=1.6, wind=.40, most=4)],
    # the rooms of the second round (2027-01-01): weed, roses, threads, a skep, a cage. Their boxes were read off `room_near.py`. keep: rows at its root that stay in the picture as well, so that no slit opens there; at: a point of a piece that stands loose: all of it is taken, whatever else is in the box
    "brine_grotto": [dict(name="weed0", rect=[315, 112, 377, 246], peg=[344, 109], z=3.7, heavy=0.7, wind=0.5, most=3.5, keep=3),
        dict(name="weed1", rect=[488, 37, 523, 127], peg=[507, 34], z=3.7, heavy=0.7, wind=0.5, most=5),
        dict(name="weed2", rect=[731, 45, 777, 124], peg=[750, 41], z=3.7, heavy=0.7, wind=0.5, most=4, keep=3),
        dict(name="weed3", rect=[1159, 118, 1197, 201], peg=[1178, 112], z=3.7, heavy=0.7, wind=0.5, most=3.5, keep=3)],
    "coast_cove": [dict(name="weed0", rect=[304, 107, 346, 226], peg=[322, 102], z=3.7, heavy=0.7, wind=0.8, most=4, keep=3),
        dict(name="weed1", rect=[350, 101, 386, 156], peg=[368, 97], z=3.7, heavy=0.7, wind=0.8, most=4, keep=3),
        dict(name="weed2", rect=[600, 63, 631, 99], peg=[615, 59], z=3.7, heavy=0.7, wind=0.8, most=4, keep=2),
        dict(name="weed3", rect=[1139, 103, 1166, 233], peg=[1152, 99], z=3.7, heavy=0.7, wind=0.8, most=4, keep=3)],
    "stair": [dict(name="weed0", rect=[292, 80, 329, 209], peg=[310, 67], z=3.7, heavy=0.6, wind=0.9, most=6, keep=3),
        dict(name="weed1", rect=[367, 40, 401, 145], peg=[384, 36], z=3.7, heavy=0.6, wind=0.9, most=7),
        dict(name="weed2", rect=[438, 21, 467, 86], peg=[452, 17], z=3.7, heavy=0.6, wind=0.9, most=8)],
    "garden_hedge": [dict(name="rose0", rect=[911, 64, 956, 112], peg=[920, 57], z=3.7, heavy=0.7, wind=0.6, most=4, keep=2),
        dict(name="rose1", rect=[957, 55, 1033, 172], peg=[987, 48], z=3.7, heavy=0.7, wind=0.6, most=4, keep=3),
        dict(name="rose2", rect=[1040, 60, 1109.5, 207], peg=[1079, 52], z=3.7, heavy=0.7, wind=0.6, most=4, keep=3),
        dict(name="rose3", rect=[1109.5, 60, 1200, 214], peg=[1146, 58], z=3.7, heavy=0.7, wind=0.5, most=3, keep=3, rects=[[1109.5, 61, 1150, 100], [1150, 80, 1166, 100], [1109.5, 100, 1167, 138], [1109.5, 138, 1200, 214]]),
        dict(name="rose5", rect=[1217, 68, 1264, 156], peg=[1233, 60], z=3.7, heavy=0.7, wind=0.6, most=4, keep=3)],
    "garden_boss": [dict(name="rose0", rect=[155, 0, 234, 160], peg=[195, -60], z=3.7, heavy=0.7, wind=0.45, most=4, at=[200, 120]),
        dict(name="rose1", rect=[220, 0, 312, 198], peg=[272, -60], z=3.7, heavy=0.7, wind=0.45, most=4, at=[280, 165]),
        dict(name="rose2", rect=[298, 0, 392, 150], peg=[330, -60], z=3.7, heavy=0.7, wind=0.45, most=4, at=[355, 110])],
    "garden_walk": [dict(name="roses", rect=[1090, 0, 1360, 230], peg=[1215, -70], z=3.7, heavy=0.7, wind=0.4, most=2.5, at=[1220, 100]),
        dict(name="roses1", rect=[1370, 0, 1480, 296], peg=[1405, -70], z=3.7, heavy=0.7, wind=0.4, most=2.5, at=[1420, 270])],
    "hive_road": [dict(name="skep", rect=[1185, 57, 1284, 143], peg=[1233, 42], z=3.7, heavy=1.8, wind=0.9, most=5, keep=3)],
    "hive_brood": [dict(name="thread0", rect=[413, 84, 438, 117], peg=[421, 58], z=3.7, heavy=0.5, wind=0.6, most=7, keep=2),
        dict(name="thread1", rect=[663, 85, 687, 119], peg=[668, 58], z=3.7, heavy=0.5, wind=0.6, most=7, keep=2),
        dict(name="thread2", rect=[750, 86, 773, 134], peg=[756, 60], z=3.7, heavy=0.5, wind=0.6, most=7, keep=2),
        dict(name="thread3", rect=[949, 87, 985, 139], peg=[974, 60], z=3.7, heavy=0.5, wind=0.6, most=7, keep=2)],
    "pits_shaft": [dict(name="cage", rect=[261, 53, 319, 169], peg=[290, 48], z=3.7, heavy=1.3, wind=0.5, most=5, keep=2)],
    "pyre_nave": [dict(name="censer", rect=[1106, 23, 1162, 200], peg=[1148.6, 20], z=3.75, heavy=1.6, wind=.35, most=6, hangs=-7.5)],
}


def near(room):
    """cut out of <room>_fore.webp and hung in the game's hands before the fighters (RoomHang.front). Done once: a second time finds nothing there"""
    book = json.load(open(BOOK)); L = book.setdefault(room, []); fp = f"{ART}{room}_fore.webp"; fore = np.array(Image.open(fp).convert("RGBA")); p = f"{ART}{room}_hang.webp"; sh = np.array(Image.open(p).convert("RGBA")) if os.path.exists(p) else np.zeros((4, 1024, 4), np.uint8)
    for t in NEAR[room]:
        if any(e["name"] == t["name"] for e in L): continue
        x0, y0, x1, y1 = [int(v * S) for v in t["rect"]]; pc = fore[y0:y1, x0:x1].copy(); m_ = np.zeros(pc.shape[:2], bool)
        for r_ in t.get("rects", [t["rect"]]): m_[int(r_[1] * S) - y0:int(r_[3] * S) - y0, int(r_[0] * S) - x0:int(r_[2] * S) - x0] = True      # (what else stands in its box stays in the picture)
        if "at" in t:
            lab = cv2.connectedComponents((pc[..., 3] > 40).astype(np.uint8))[1]; i = lab[int(t["at"][1] * S) - y0, int(t["at"][0] * S) - x0]; assert i > 0, t["name"]; m_ = cv2.dilate((lab == i).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
        pc[~m_] = 0; ys, xs = np.nonzero(pc[..., 3] > 8); u0, v0, u1, v1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; pc = pc[v0:v1, u0:u1]; gone_ = m_.copy(); gone_[:int(t.get("keep", 0) * S)] = False; fore[y0:y1, x0:x1][gone_] = 0
        y = sh.shape[0] + 4; sh = np.vstack([sh, np.zeros((pc.shape[0] + 8, sh.shape[1], 4), np.uint8)]); sh[y:y + pc.shape[0], 4:4 + pc.shape[1]] = pc; ys, xs = np.nonzero(pc[..., 3] > 128)
        L.append(dict(name=t["name"], at=[round((x0 + u0) / S, 2), round((y0 + v0) / S, 2)], peg=t["peg"], z=t["z"], m=round(t["z"] / 652, 5), heavy=t["heavy"], wind=t["wind"], most=t["most"], low=round(float(np.hypot((xs.mean() + x0 + u0) / S - t["peg"][0], (ys.mean() + y0 + v0) / S - t["peg"][1])), 1), cut=[4, y, pc.shape[1], pc.shape[0]], fore=1)); print(room, t["name"], "hung before the fighters", pc.shape[:2])
    Image.fromarray(sh).save(p, quality=92, method=5, exact=True); Image.fromarray(fore).save(fp, quality=90, method=5); json.dump(book, open(BOOK, "w"), indent=0)
    f = f"{rm.R}data/rooms/{room}_move.json"; m = json.load(open(f)) if os.path.exists(f) else dict(room=room, made_by="tools/art/room_hang.py"); m["hangs"] = L; json.dump(m, open(f, "w"), separators=(",", ":"))


if __name__ == "__main__":
    a = [q for q in sys.argv[1:] if q != "--dry"]; look = None
    if "--look" in a: i = a.index("--look"); look = a[i + 1]; del a[i:i + 2]
    if a[:1] == ["longer"]: [longer(r) for r in a[1:] or LONGER]; sys.exit()
    if a[:1] == ["dark"]: dark(a[1]); sys.exit()
    if a[:1] == ["add"]: add(a[1], look); sys.exit()
    if a[:1] == ["drop"]: [drop(r) for r in a[1:] or DROP]; sys.exit()
    if a[:1] == ["tune"]: [tune(r) for r in a[1:]]; sys.exit()
    if a[:1] == ["rope"]: rope(a[1], a[2], *map(int, a[3:6])); sys.exit()
    if a[:1] == ["iron"]: iron(a[1], a[2]); sys.exit()
    if a[:1] == ["tidy"]: tidy(a[1], a[2]); sys.exit()
    if a[:1] == ["near"]: [near(r) for r in a[1:] or NEAR]; sys.exit()
    if a[:1] == ["alone"]: alone(a[1], a[2].split(",") if len(a) > 2 and a[2] else None, rm.ids(a[1])[a[3]] if len(a) > 3 and a[3] else -1, "wall" in a); any("body" in t for t in HANGS[a[1]]) and trim(a[1]); sys.exit()      # room_hang.py alone <room> [names] [the id that stood before them] [wall]
    for r in a or HANGS: go(r, look)
