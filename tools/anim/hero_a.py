#!/usr/bin/env python3
"""The third pass over the heroes and their paths (2027-01-01, after the first grade by the A- standard: of 36 figures none passed). Laid over what revamp.py and revamp_more.py wrote; every figure is
posed on its own drawing (hero_poses.py), so each path has its own clips in data/motions/hero_<path>.json.
  python3 tools/anim/hero_a.py [hero ...]      the heroes' source: docs/ANIMATION_HEROES.md
What the first grade named on all of them, and the cure, which is the default here:
  a stance that cannot be told from waiting      `ready` poses change the outline: what is held goes somewhere else
  a fall that is a bow                           `fall`: down on the knees, a beat, and over on the floor; clothes fold into it ("folds")
  a gift held out behind while he looks ahead    "<clip>": he turns round to the friend behind him ("about"); "<clip>_ahead" for one in front
  legs out through a skirt as he walks           "gait": {"glide": 1}"""
import json, math, os, sys

from hero_poses import Poses, figures, ROOT
from revamp import K, clip, short

OUT = os.path.join(ROOT, "data", "motions")


def keys(P, *ks):
    """(t, ease, {pel, off, lean, s, and everything Poses.b takes}) -> the keys of a clip."""
    out = []
    for t, e, kw in ks:
        kw = dict(kw)
        k = {a: kw[a] for a in ("pel", "off", "lean", "s") if a in kw}
        for a in ("off", "s"):
            kw.pop(a, None)
        if set(kw) - {"pel", "lean"}:
            k["b"] = P.b(**kw)
        out.append(K(t, e, **k))
    return out


def loop(P, T, *poses, **kw):
    """(from, to, pose[, ease]): ways of standing, come into and held."""
    ks = []
    for p in poses:
        ks.append((p[0], p[3] if len(p) > 3 else "io", p[2]))
        if p[1] > p[0]:
            ks.append((p[1], "lin", p[2]))
    return clip(T, keys(P, *ks), loop=True, plant=True, **kw)


def D(a, **kw):
    return dict(a, **kw)


def turned(c, to=0.2, back=0.84, bow=None):
    """A clip for a friend in front made into one for a friend behind: he bows, is turned round at the bottom of it, does it, and turns back the same way."""
    d = json.loads(json.dumps(c))
    span = back - to
    bow = bow or {"pel": [0, 20], "b": {"torso": 15, "head": 16}}
    ks = [K(to - 0.10, "io", pel=[-3, 3], b={"torso": -3, "head": -13}), K(to, "in", **json.loads(json.dumps(bow)))]      # his head goes first; he sinks over his own feet, and it is at the bottom of that that he is the other way about
    for k in d["keys"]:
        k["t"] = round(to + 0.03 + k["t"] * (span - 0.06), 4)
        ks.append(k)
    ks.append(K(back, "in", **json.loads(json.dumps(bow))))
    for n in ("impact", "release"):
        if n in d:
            d[n] = round(to + 0.03 + d[n] * (span - 0.06), 4)
    for n in ("z", "hide", "show"):
        for w in d.get(n, []):
            w[0], w[1] = round(to + 0.03 + w[0] * (span - 0.06), 4), round(to + 0.03 + w[1] * (span - 0.06), 4)
    d["keys"] = ks
    d["dur"] = round(c["dur"] / span, 2)
    d["about"] = [to, back]
    return d


LEGS = ["@thigh_n", "@thigh_f", "@shin_n", "@shin_f", "@foot_n", "@foot_f"]
BODY = ("skirt", "thigh", "shin", "foot", "torso", "cord", "sleeve", "pelvis", "hood", "badge", "cape", "back", "robe", "apron", "satchel", "bag", "still", "bedroll", "plait")


CLOTH = ("torso", "pelvis", "skirt", "apron", "robe", "cape", "cord", "badge", "hood", "sleeve", "rubric", "satchel", "bag", "bedroll", "plait", "hair", "back", "still")
TOPPLE = ((0.50, 0.03), (0.58, 0.20), (0.64, 0.48), (0.69, 0.82), (0.72, 1.0), (0.76, 0.965), (0.82, 1.0))      # how far over, of all the way: slow off the balance, fast at the end, one small bounce


def hulls(key, sc=0.5):
    """The outline of every layer (rig px, as drawn): what can touch the floor."""
    import cv2
    import numpy as np
    import pose
    F = pose.Fig(key, sc)
    F.hull = {}
    for l in F.j["layers"]:
        if l["name"] in F.pic:
            ys, xs = np.nonzero(F.pic[l["name"]][..., 3] > 0.5)
            if len(xs):
                F.hull[l["name"]] = (l["bone"], cv2.convexHull(np.column_stack([xs, ys]).astype(np.int32))[:, 0, :] / sc + np.array(l["pos"]))
    return F


def grounded(P, c, kneels=None, soft=(), sunk=0, door=0, gives=0):
    """A falling figure lies on the floor, at every moment of it, and nothing of him goes through: how high he is is not keyed, it is measured on his own drawing (48 times in the clip).
    kneels: [from, to] while his coat or apron may bunch on the stones (cut at the floor by "folds"). Arms and what he holds are not asked: it says so if they go under."""
    import numpy as np
    import pose
    F = hulls(P.key)
    g = F.j["ground"] + 2
    name = "hero_" + (P.key if os.path.exists(os.path.join(OUT, f"hero_{P.key}.json")) else P.key.split("__")[0])
    st = pose.load_set(name)
    held = lambda b: any(q.startswith(("upperarm", "forearm", "hand")) for q in chain(b))

    def chain(b):
        out = []
        while b:
            out.append(b)
            b = F.B[b]["parent"] if b in F.B else None
        return out
    hid = lambda l, b, u: any(q[0] <= u <= q[1] and (l in q[2] or "@" + b in q[2]) for q in c.get("hide", []))

    def low(u, cloth, arms=False, only=None):
        q = F.pose({}, [(c, u, 1.0)])
        F.level(q, st.get("level", {}))
        F.hang(q, st.get("dyn", {}))
        foot = np.array([F.j["canvas"][0] / 2, F.j["ground"]])
        L, cc, best = pose.R(np.radians(q["lean"])), {}, (-1e9, "")
        for n, (b, h) in F.hull.items():
            if b in soft or only and b != only or not only and held(b) != arms or (b.startswith(("plait", "hair", "beam", "scale")) or b in ("door", "stone", "chain", "word") and b != only) or hid(n, b, u) or (cloth and b.split("_")[0] in CLOTH) or b not in F.B:
                continue
            r, t = F.xf(b, q, cc)
            y = ((h @ pose.R(r).T + t - foot) @ L.T + foot + q["off"])[:, 1].max()
            best = max(best, (float(y), b))
        return best, q
    ks = []
    for i in range(3, 51):
        u = i / 50
        (y, _), q = low(u, False)
        if kneels:
            w = min(1, max(0, (u - kneels[0]) / 0.06)) * min(1, max(0, (kneels[1] - u) / 0.06))
            y = y * (1 - w) + low(u, True)[0][0] * w
        y -= max(sunk * min(1, max(0, (u - 0.60) / 0.12)), gives * min(1, max(0, (u - 0.14) / 0.28)))
        if "door" in F.B:      # he comes down on his own door, and the door on the floor: lying flat, no more of it is to be seen than its edge (the rest is cut at the floor)
            # (his knees stay where they landed: the door that leans over its corner does not lift him, its corner slides up before him)
            dy, w = low(u, False, only="door")[0][0], min(1, max(0, (u - 0.58) / 0.12))
            y += max(0.0, dy - door * min(1, max(0, (u - 0.56) / 0.16)) - y) * w
            up, ar = max(0.0, dy - y) * (1 - w), F.xf(F.B["door"]["parent"], q, {})[0] + math.radians(q["lean"])      # straight up on the screen, whichever way the hand is turned that holds it
            ks.append({"t": round(u, 2), "e": "lin", "s": {"door": [round(-up * math.sin(ar), 1), round(-up * math.cos(ar), 1)]}})
        ks.append(K(round(u, 2), "lin", off=[round(float(q["off"][0]), 1), round(float(q["off"][1] + g - y), 1)]))
    for k in c["keys"]:
        k.pop("off", None)
    c["keys"] = sorted(c["keys"] + ks, key=lambda k: k["t"])
    for u in (0.3, 0.4, 0.5, 0.6, 0.74, 1.0):
        (y, b), _ = low(u, False, True)
        if y > g + 8:
            print(f"{P.key} falls, {u}: {b} is {y - g:.0f} px under the floor")
    return c


def over(frm, to, k):
    """A pose part of the way from one to the other: numbers and pairs; what only one of them has comes in after half the way."""
    out = {}
    for a in set(frm) | set(to):
        x, y = frm.get(a), to.get(a)
        if x is None or y is None or isinstance(x, (bool, str)) or isinstance(x, tuple) and (isinstance(x[0], str) or len(x) != len(y)):
            v = y if k >= 0.5 else x
            if isinstance(x, tuple) and isinstance(y, tuple) and isinstance(x[0], str):
                v = (x[0], x[1] + (y[1] - x[1]) * k)
            if v is not None:
                out[a] = v
        elif isinstance(x, (tuple, list)):
            out[a] = tuple(p + (q - p) * k for p, q in zip(x, y))
        else:
            out[a] = x + (y - x) * k
    for s in "nf":      # one way of saying where a hand goes, not two
        if s in out and s + "_at" in out:
            out.pop(s + "_at" if k >= 0.5 and s in to or k < 0.5 and s in frm else s)
    return out


def lay_arms(P, down, lean, legs=None, sides="nf", sunk=0):
    """He lies: each arm is let down before him until the hand, or what is in it, is on the floor, and no farther. What the pose says of that side is kept if it is not "floor"."""
    import numpy as np
    import pose
    if sunk:      # the side he lies on is under the floor by so much, his hands are not
        a = math.radians(lean)
        down = {k: (v[0] - sunk * math.sin(a), v[1] - sunk * math.cos(a), *v[2:]) if k in ("n_at", "f_at") else v for k, v in down.items()}
    todo = [s for s in sides if down.get(s) in ("floor", "back")]      # "back": along his side, so that it is not before his face
    if not todo:
        return down
    F = hulls(P.key)
    foot = np.array([F.j["canvas"][0] / 2, F.j["ground"]])
    down = dict(down)

    def lows(d):
        b = P.b(**{k: v for k, v in dict(d, lean=lean, **(legs or {})).items()})
        q = F.pose({}, [({"keys": [{"t": 0.0, "b": b, "lean": lean}, {"t": 1.0, "b": b, "lean": lean}]}, 1.0, 1.0)])
        L, cc, y = pose.R(np.radians(lean)), {}, {"body": -1e9, "n": -1e9, "f": -1e9}
        for n, (bn, h) in F.hull.items():
            up, side = bn, "body"
            while up:
                if up.startswith(("upperarm", "forearm", "hand")):
                    side = up[-1]
                up = F.B[up]["parent"] if up in F.B else None
            r, t = F.xf(bn, q, cc) if bn in F.B else (0.0, np.zeros(2))
            low = float(((h @ pose.R(r).T + t - foot) @ L.T + foot)[:, 1].max())
            y[side] = max(y[side], low)
            if side != "body":      # the arm by itself, and the hand with what is in it
                part = side + ("arm" if bn.startswith(("upperarm", "forearm")) else "hand")
                y[part] = max(y.get(part, -1e9), low)
        return y
    way = {s: (lambda a: (a, a - 14)) if down[s] == "floor" else (lambda a: (180 - a, 168 - a * 0.6)) for s in todo}
    for s in todo:
        down[s] = way[s](-20)
    for s in todo:
        if down[s] == way[s](-20) and way[s](0)[0] == 0:      # before him: his shoulder is on the floor already, so the whole arm let down went under it and the hand stood up in the air with what it held. Elbow a little up, hand on the floor
            best = None
            for u in range(-44, 31, 6):
                for a in range(max(-20, u - 20), 71, 6):
                    y = lows(dict(down, **{s: (u, a)}))
                    fl = y["body"] + 4 - sunk
                    c = 1.5 * abs(y.get(s + "hand", y[s]) - fl) + max(0.0, y.get(s + "arm", fl) - fl) + 0.12 * abs(a - u) + 0.1 * abs(u)
                    if best is None or c < best[0]:
                        best = (c, u, a)
            down[s] = best[1:]
            continue
        for a in range(60, -26, -3):
            y = lows(dict(down, **{s: way[s](a)}))
            if y[s] <= y["body"] + 4 - sunk:
                break
        down[s] = way[s](a)
    return down


LOOSE = ("plait", "hair", "beam", "scale", "stack", "halo", "stone", "chain", "door", "hourglass", "veil", "cape", "cord", "spark", "ring", "staff", "flask", "vial", "sign", "word")


def under(P, b, lean, hid=()):
    """The lower edge of him as he lies, column by column (rig px, before he is set down), without his arms and what hangs from him; and how low his head comes."""
    import cv2
    import numpy as np
    import pose
    sc = 0.25
    F = pose.Fig(P.key, sc)
    q = F.pose({}, [({"keys": [{"t": 0.0, "b": b, "lean": lean}, {"t": 1.0, "b": b, "lean": lean}]}, 1.0, 1.0)])
    foot = np.array([F.j["canvas"][0] / 2, F.j["ground"]])
    L, cc = pose.R(np.radians(lean)), {}
    m, hd = np.zeros((300, 400), np.float32), np.zeros((300, 400), np.float32)
    for l in F.j["layers"]:
        up, arm = l["bone"], False
        while up in F.B:
            arm = arm or up.startswith(("upperarm", "forearm", "hand")); up = F.B[up]["parent"]
        if arm or l["bone"] not in F.B or l["bone"].split("_")[0] in LOOSE or l["name"] not in F.pic:
            continue
        r, t = F.xf(l["bone"], q, cc)
        M, T = L @ pose.R(r), L @ (t - foot) + foot
        T = (M @ np.array(l["pos"], float) + T - np.array([-500.0, -300.0])) * sc
        w = cv2.warpAffine(F.pic[l["name"]][..., 3], np.column_stack([M, T]), (400, 300), flags=cv2.INTER_LINEAR)
        m = np.maximum(m, w)
        if l["bone"] == "head":
            hd = np.maximum(hd, w)
    low = np.array([(np.nonzero(c > 0.5)[0][-1] / sc - 300.0) if (c > 0.5).any() else np.nan for c in m.T])
    rows = np.nonzero((hd > 0.5).any(1))[0]
    return low[~np.isnan(low)], (rows[-1] / sc - 300.0 if len(rows) else -1e9)


def bed(P, down, lean, legs=None, spread=(-4, 0, 4, 8, 12, 16), most=30):
    """How he comes to rest (2027-01-01; graders of four rounds: "lies on a corner of his hem", "his head 40 px over the floor", "shins level in the air"). Whoever is set down on his lowest point lies on a
    corner. So he is tried a little more and a little less tipped over, his legs let down, and sunk by up to `most` px: what would be under the floor is cut off there ("folds"), as the side a man lies on is
    not seen. Taken is what has most of him on the floor and least of him cut. -> (lean, px sunk, legs, how his back is bent)"""
    import numpy as np
    best = [None]

    def ask(dl, dn, dt):
        lg = {k: (v[0] - dn, v[1] - dn * 0.5, *v[2:]) for k, v in legs.items()} if legs else {}
        q = dict(down, torso=down.get("torso", 0) + dt)
        b = P.b(**dict(lay_arms(P, q, lean + dl, lg or None) if exact else {k: v for k, v in q.items() if k not in ("n", "f", "n_at", "f_at", "n_way", "f_way")}, lean=lean + dl, **lg))
        low, head = under(P, b, lean + dl)
        top = low.max()
        for s in range(0, most + 1, 3):
            gap = np.clip(top - s - low, 0, None)      # how far each part of his lower edge hangs over the floor
            cut = np.clip(low - (top - s), 0, None)
            score = np.minimum(gap, 40).mean() + 0.35 * cut.mean() + 0.10 * s + max(0.0, head - (top - s) - 6) * 0.6 + 0.10 * abs(dl) + 0.03 * dn + 0.08 * abs(dt)
            if best[0] is None or score < best[0][0]:
                best[0] = (score, lean + dl, s, lg, gap.mean(), q["torso"], dl, dn, dt)
    exact = False      # (his arms are not asked how he lies)
    for dt in (0, -10, -20, 10):
        for dl in spread:
            ask(dl, 12 if legs else 0, dt)
    _, _, _, _, _, _, dl, _, dt = best[0]
    for dn in ((0, 8, 16, 24) if legs else ()):
        for e in (-3, 0, 3):
            ask(dl + e, dn, dt)
    _, ln, sk, lg, gap, to, *_ = best[0]
    print(f"{P.key} lies: tipped {ln:.0f}, back {to:.0f}, sunk {sk} px, {gap:.0f} px over the floor on the average")
    return ln, sk, lg, to


def goes_over(P, bowed, down, back, lean0, lean1, legs=None, flung=None, sunk=0):
    """From the bow to the floor: TOPPLE says how far over at each moment; flung: what the arms do on the way; the head comes down last."""
    ks = []
    down = lay_arms(P, down, lean1, legs[1] if legs else None, sunk=sunk)
    for t, k in TOPPLE:
        q = over(bowed, down, min(1.0, k))
        if flung and 0.15 < k < 0.9 and t < 0.70:
            for s in "nf":
                if s in flung:
                    for a in (s, s + "_at", s + "_way"):
                        q.pop(a, None)
            q.update(flung)
        q["head"] = q.get("head", 0) + (-9 if t in (0.69, 0.72) else -4 if t == 0.76 else 0)
        if legs:
            q.update({s: tuple(a + (b - a) * min(1, k) for a, b in zip(legs[0][s], legs[1][s])) for s in ("ln", "lf")})
        ks.append((t, "lin" if t < 0.75 else "io", dict(q, pel=(0, 0), off=[-8 + (back + 8) * k, 0], lean=lean0 + (lean1 - lean0) * k)))
    ks.append((0.88, "io", dict(down, pel=(0, 0), off=[back, 0], lean=lean1, **(legs[1] if legs else {}))))
    ks.append((1.0, "lin", dict(down, pel=(0, 0), off=[back, 0], lean=lean1, **(legs[1] if legs else {}))))
    return ks


def cut_at(P, more=()):
    """What of him is not drawn under the floor: everything but his arms, his head and what he holds."""
    out = {b: 1 for b in tuple(more) + (("door",) if "door" in P.B else ())}
    for b in P.B:
        up, arm = b, False
        while up in P.B:
            arm = arm or up.startswith(("upperarm", "forearm", "hand", "head")); up = P.B[up]["parent"]
        if not arm:
            out[b] = 1
    return out


# those whose robe is a cone: on its edge the hem is on the floor and his breast a foot above it (grader M: "only the hem touches"). Tipped over, sunk, how his back is bent
LIES = {"elementalist": (88, 24, 4), "elementalist__accumulator": (86, 24, 6), "elementalist__prismatic": (87, 40, 2)}


def fall(P, down, knees, struck=None, held=None, dur=2.4, back=-74, flung=None, flat=84, soft=(), bowed=1.0, gives=34, **kw):
    """In a robe to the floor there are no knees to be seen, and the hem can not go into the stones: struck, a step, he bows over what hit him and hangs there, and goes over the hem of it on his
    face. down: how he lies; knees: what the hands do as he bows; held: {bone: degrees on the screen} what comes to lie otherwise than it was held."""
    struck = struck or dict(torso=-8, head=-12, n=(132, -160), f=(50, -20))
    bow = lambda t, h: dict(knees, torso=round(t * bowed, 1), head=h)
    ks = [(0.06, "snap", dict(struck, pel=(-6, 4), off=[-10, 0], lean=-4)), (0.15, "io", dict(bow(3, 10), pel=(-5, 5), off=[-20, 0], lean=-3)), (0.25, "io", dict(bow(15, 26), pel=(6, 8), off=[-10, 0], lean=3)),
          (0.34, "io", dict(bow(8, 16), pel=(-3, 7), off=[-14, 0], lean=0)), (0.43, "io", dict(bow(26, 36), pel=(5, 9), off=[-8, 0], lean=3))]      # back a step, forward over it, up once more; held still at the bottom of one bow he was a plank that leans
    flat, sunk, _, to = bed(P, down, flat)
    if P.key == "vessel__hearth":      # his cope is a cone: laid on its edge its hem stood up behind him like a tent. He lies on the middle of it, and the half that is under him is not seen
        flat, sunk = 85, 40
    if P.key == "alchemist__plaguewright":
        flat, sunk, to = 88, 46, 8
    if P.key == "pursuivant__inquisitor":      # the same of his coat
        flat, sunk, to = 86, 30, 6
    if P.key in LIES:
        flat, sunk, to = LIES[P.key]
    down = dict(down, torso=to)
    ks += goes_over(P, bow(28, 38), down, back, 5, flat, flung=flung, sunk=sunk)
    if held:
        for i, (t, e, k) in enumerate(ks):
            w = 0.0 if t < 0.5 else min(1.0, dict(TOPPLE).get(t, 1.0))
            k.update({b: round(a * w, 1) for b, a in held.items()})
    c = clip(dur, keys(P, *ks), free=True, hold=True, still=1.0, drops=True, folds=cut_at(P, soft), **kw)
    if "foot_n" in P.B and "foot_f" in P.B:      # the leg he stood on behind lay on top and its boot stood up by itself at the edge of the hem: it comes down to the other
        fx = {s: P.B["foot_" + s]["pivot"] for s in "nf"}
        b = min("nf", key=lambda s: fx[s][0])
        up = 0.85 * math.degrees(math.atan2(abs(fx["n"][0] - fx["f"][0]), fx[b][1] - P.B["thigh_" + b]["pivot"][1]))
        for k in c["keys"]:
            w = min(1.0, max(0.0, (k["t"] - 0.58) / 0.14))
            if w and "b" in k:
                k["b"]["thigh_" + b] = round(k["b"].get("thigh_" + b, 0) - up * w, 1)
    return grounded(P, c, soft=soft, sunk=sunk, gives=gives)


def instep(P, side, thigh, shin, foot):
    """The turn of the foot, nearest to `foot`, at which it is no lower than the knee it kneels on."""
    import numpy as np
    import pose
    F = hulls(P.key)
    best = None
    for a in range(int(foot) - 50, int(foot) + 61, 4):
        b = P.b(**{"l" + side: (thigh, shin, a)})
        q = F.pose({}, [({"keys": [{"t": 0.0, "b": b}, {"t": 1.0, "b": b}]}, 1.0, 1.0)])
        low, cc = {"foot": -1e9, "knee": -1e9}, {}
        for n, (bn, h) in F.hull.items():
            part = {"foot_" + side: "foot", "shin_" + side: "knee", "thigh_" + side: "knee"}.get(bn)
            if part:
                r, t = F.xf(bn, q, cc)
                low[part] = max(low[part], float((h @ pose.R(r).T + t)[:, 1].max()))
        c = max(0.0, low["foot"] - low["knee"] - 1) + 0.04 * abs(a - foot)
        if best is None or c < best[0]:
            best = (c, a)
    return best[1]


def fall_man(P, down, knees, struck, dur=2.4, back=-96, legs=((177, 181, 128), (184, 179, 134)), flung=None, coat=True, lean1=82, door=0, deeper=0, **kw):
    """He who shows his legs: struck, one knee, the other, a beat in which he looks at nothing, and over on his face, an arm out to stop it."""
    S1, SM, S2 = dict(ln=(82, 138, 66), lf=(24, 96, 6)), dict(ln=(92, 176, 138), lf=(6, 92, 2)), dict(ln=(92, 176, 138), lf=(84, 172, 130))      # the instep on the stones, not the toes: on tiptoe his knees hung a foot above them
    for s, leg in (("n", "ln"), ("f", "lf")):      # how far the foot is turned so that knee and instep are both down: measured on his own boot (one number for all held the Billmen's knees 15 px over the stones)
        t_, sh_, a_ = S2[leg]
        S2[leg] = (t_, sh_, instep(P, s, t_, sh_, a_))
    SM = dict(SM, ln=S2["ln"])
    LY = dict(ln=legs[0], lf=legs[1])
    ks = [(0.06, "snap", dict(struck, pel=(-5, 2), off=[-12, 0], lean=-5, ln=(96, 92, 0), lf=(62, 98, 0)) if False else dict(struck, pel=(-5, 2), off=[-12, 0], lean=-5)), (0.17, "io", dict(knees, torso=5, head=12, pel=(0, 0), off=[-10, 0], lean=0, **S1)),
          (0.24, "io", dict(knees, torso=7, head=17, pel=(0, 0), off=[-9, 0], lean=0, **SM)), (0.27, "lin", dict(knees, torso=7, head=18, pel=(0, 0), off=[-8, 0], lean=0, ln=(92, 176, 138), lf=(18, 138, 62))), (0.30, "lin", dict(knees, torso=7, head=19, pel=(0, 0), off=[-8, 0], lean=0, ln=(92, 176, 138), lf=(40, 168, 108))), (0.34, "in", dict(knees, torso=8, head=20, pel=(0, 0), off=[-8, 0], lean=0, **S2)), (0.38, "out", dict(knees, torso=13, head=28, pel=(0, 0), off=[-8, 0], lean=0, **S2))]
    lean1, sunk, LY, to = bed(P, down, lean1, LY)
    sunk += deeper
    down = dict(down, torso=to)
    ks += goes_over(P, dict(knees, torso=14, head=30), down, back, 2, lean1, legs=(S2, LY), flung=flung, sunk=sunk)
    return grounded(P, clip(dur, keys(P, *ks), free=True, hold=True, still=1.0, drops=True, folds=cut_at(P), **kw), kneels=(0.17, 0.66) if coat else None, sunk=sunk, door=door)


# ------------------------------------------------------------------ the Vessel
def poised(d, c, tweak=None):
    """How he stands while the next card is a blow: the wind-up of his own blow, held, and breathing."""
    k = next(k for i, k in enumerate(d[c]["keys"]) if k.get("e") == "lin" and "b" in k)
    b = {a: v for a, v in k["b"].items()}
    pel = k.get("pel", [0, 0])
    a1 = K(0.0, "io", b=b, pel=pel); a2 = K(0.42, "lin", b=b, pel=pel)
    b2 = dict(b, torso=b.get("torso", 0) + 1)
    return clip(3.2, [a1, a2, K(0.54, "io", b=b2, pel=[pel[0], pel[1] + 2]), K(0.9, "lin", b=b2, pel=[pel[0], pel[1] + 2])], loop=True, plant=True)


def slid_up(c, bone, px):
    """What stands on the floor in his hand slides up through it as he goes down on his knees (px on the canvas), and back as it is laid down."""
    for k in c["keys"]:
        if "b" in k:
            t = k["t"]
            w = 0.0 if t < 0.12 else min(1.0, (t - 0.12) / 0.2) if t < 0.5 else 1 - min(1.0, dict(TOPPLE).get(t, 1.0))
            k["s"] = dict(k.get("s", {}), **{bone: [0, round(-px * w, 1)]})


def vessel(key):
    """Still as a pillar; the arms say everything. A wide sleeve looks like one as long as the elbow is out from the body and the forearm is no steeper than it was drawn; hands crossed on the
    breast hide both elbows. Nowhere does the far hand turn: it may carry something that must not be spilt."""
    P = Poses(key)
    hearth = key.endswith("hearth")
    far, near = (270, 228), (89, 230)
    HOME = dict(torso=0, head=-2, n_at=near, f_at=far)
    HEART = dict(torso=3, head=12, n_at=(92, 246), f_at=(268, 242), rel=True)          # both hands drawn in before him, no nearer: where
    # the forearm begins it is cut off square, and a hand laid across the breast shows that (graded twice)
    if hearth:      # her hands come out behind the edge of the cloak and the cuffs are painted before it: drawn in, the one left the other
        HEART = dict(torso=3, head=12, n_at=(88, 233), f_at=(271, 231), rel=True)
    d = {}
    # a pair of scales. one palm goes up by a hand's length as the other sinks, and he waits; then the other way; then both come in and his head goes down over them
    NUP = dict(torso=-1.5, head=-7, n_at=(84, 203), f_at=(274, 268), pel=(-3, 0))
    FUP = dict(torso=1.5, head=5, n_at=(86, 270), f_at=(276, 203), pel=(3, 1))
    if hearth:
        NUP.update(n_at=(84, 212), f_at=(274, 242)); FUP.update(n_at=(85, 246), f_at=(275, 211))
    elif key.endswith("mouth"):      # the band of his far cuff is painted on the forearm: that palm rises less, and his shoulder more
        FUP.update(f_at=(274, 219), torso=3.5)
    d["idle"] = loop(P, 15.0, (0.0, 0.05, HOME), (0.13, 0.30, NUP), (0.42, 0.59, FUP), (0.67, 0.70, HOME), (0.78, 0.92, D(HEART, pel=(0, 2))))
    # one of them moves in him: it knocks at his ribs; both hands go over it, his breath stops, his head goes down; it is quiet
    d["act_bear"] = short(clip(3.0, keys(P,
        (0.10, "io", D(HEART, torso=6, head=16, pel=(0, 5))), (0.16, "snap", D(HEART, torso=-3, head=4, pel=(-4, 1))), (0.22, "io", D(HEART, torso=7, head=18, pel=(0, 7))),
        (0.29, "snap", D(HEART, torso=0, head=9, pel=(-3, 3))), (0.37, "io", D(HEART, torso=8, head=21, pel=(0, 8))), (0.70, "lin", D(HEART, torso=8, head=21, pel=(0, 8))),
        (0.82, "io", D(HEART, torso=-1, head=2, pel=(0, 0)))), plant=True))
    d["act_look"] = clip(3.0, keys(P, (0.2, "io", dict(torso=-2, head=-14)), (0.62, "lin", dict(torso=-2, head=-14)), (0.86, "io", dict(torso=0, head=1))), plant=True)
    # a cross over them, whoever they are: up, down, and across, and each end of it is a stop
    SG = dict(torso=1, head=4, n_at=(94, 248))
    d["act_sign"] = short(clip(3.2, keys(P,
        (0.15, "io", D(SG, f_at=(272, 198))), (0.20, "lin", D(SG, f_at=(272, 198))), (0.32, "io", D(SG, f_at=(272, 272), head=8)), (0.38, "lin", D(SG, f_at=(272, 272), head=8)),
        (0.47, "io", D(SG, f_at=(246, 232), head=4)), (0.52, "lin", D(SG, f_at=(246, 232), head=4)), (0.63, "io", D(SG, f_at=(300, 232), torso=3, head=1)), (0.80, "lin", D(SG, f_at=(300, 232), torso=3, head=1))), plant=True))
    # before he casts both palms are lifted, and his face with them (drawn in to him it was the waiting)
    LIFT = dict(torso=-3, head=-13, n_at=(82, 212), f_at=(277, 211), pel=(-2, 0)) if hearth else dict(torso=-3, head=-13, n_at=(80, 196), f_at=(278, 196), pel=(-2, 0))
    d["stance_cast"] = loop(P, 4.0, (0.0, 0.42, LIFT), (0.54, 0.9, D(LIFT, torso=-4, head=-15, pel=(-3, 2))))
    GUARD = dict(torso=-3, head=-4, n_at=(94, 248), f=(38, -46), pel=(-5, 4))
    d["stance_guard"] = loop(P, 4.0, (0.0, 0.42, GUARD), (0.54, 0.9, D(GUARD, torso=-4, pel=(-6, 6))))
    near_ = {}      # his near hand never crosses his breast: the forearm was painted to be seen from the side, and folded over the chest it grew out of the middle of it (a grader, in play and close)
    SIDE = (90, 238)      # where it stays while the other one does the work: open beside him, as drawn
    L = 0.55 if hearth else 1.0      # her cloak is one stiff bell to the floor: she hardly leans
    # gathered at the heart; the hand goes out low and open, no farther than a step, and stays there
    GIVE = dict(n_at=(94, 248), f=(60, -6), torso=7 * L, head=-4, pel=(16, 7), off=[12, 0], lean=3 * L)
    d["open_hand"] = short(clip(1.25, keys(P,
        (0.24, "io", D(HEART, torso=11 * L, head=25, pel=(-9, 12), lean=-1, **near_)), (0.37, "lin", D(HEART, torso=12 * L, head=26, pel=(-9, 13), lean=-1, **near_)),
        (0.44, "in", dict(n_at=(94, 248), f=(78, -40), torso=4 * L, head=2, pel=(4, 6), lean=1 * L)), (0.50, "out", GIVE), (0.74, "lin", GIVE), (0.94, "io", D(HOME, pel=(0, 0), off=[0, 0], lean=0))),
        impact=0.50, release=0.48, plant=True, still=1.0, fx="light"))
    # shut in with both hands, and it will not be: he bows over it, it shakes him, and both arms are thrown open
    DEEP = D(HEART, torso=12 * L, head=27, pel=(-5, 15), **near_)
    OPEN = dict(n=(108, 150), f=(56, 14), torso=3 * L, head=-15, pel=(18, 2), off=[20, 0], lean=6 * L) if hearth else dict(n_at=(86, 190), f=(34, 4), torso=8, head=-15, pel=(18, 2), off=[22, 0], lean=6)      # one flung up and one out at them, his face up
    d["both_palms"] = short(clip(1.7, keys(P,
        (0.24, "io", DEEP), (0.30, "io", D(DEEP, torso=6 * L, head=15)), (0.36, "io", DEEP), (0.42, "io", D(DEEP, torso=6 * L, head=15)), (0.50, "io", D(DEEP, pel=(-5, 13))),
        (0.565, "out", OPEN), (0.80, "lin", OPEN), (0.96, "io", D(HOME, pel=(0, 0), off=[0, 0], lean=0))), impact=0.57, release=0.55, plant=True, still=1.0, fx="light_big", big=True))
    # to all of them: the arms as wide as they go, palms high, and he comes forward onto his toes with it
    WIDE = dict(n=(146, -146), f=(34, -34), torso=6 * L, head=-9, pel=(14, -3), off=[10, 0], lean=3 * L)
    d["spread"] = short(clip(1.5, keys(P,
        (0.28, "io", D(HEART, torso=-6 * L, head=-16, pel=(-9, 4), lean=-2)), (0.42, "lin", D(HEART, torso=-7 * L, head=-17, pel=(-10, 5), lean=-2)), (0.53, "out", WIDE), (0.80, "lin", WIDE), (0.96, "io", D(HOME, pel=(0, 0), off=[0, 0], lean=0))),
        impact=0.53, release=0.52, plant=True, still=1.0, fx="light_wave"))
    STOP = dict(n_at=SIDE, f=(26, -48), torso=3 * L, head=-5, pel=(9, 1), off=[10, 0])
    d["halt"] = short(clip(1.0, keys(P,
        (0.20, "io", dict(n_at=SIDE, f=(88, -46), torso=-3, head=3, pel=(-4, 3))), (0.34, "out", STOP), (0.76, "lin", STOP), (0.95, "io", D(HOME, pel=(0, 0), off=[0, 0]))), impact=0.36, release=0.34, plant=True, still=1.0, fx="hex"))
    # out to it with both hands, and it is drawn in to him and shut away
    OUTW = dict(n=(122, -170), f=(50, -12), torso=4 * L, head=-4, pel=(8, 2))
    d["take_in"] = short(clip(1.5, keys(P,
        (0.22, "io", OUTW), (0.32, "lin", D(OUTW, pel=(9, 2))), (0.52, "io", D(HEART, torso=2, head=8, pel=(-4, 2))), (0.62, "io", D(HEART, torso=6, head=18, pel=(0, 7))), (0.82, "lin", D(HEART, torso=6, head=18, pel=(0, 7))),
        (0.97, "io", D(HOME, pel=(0, 0)))), impact=0.50, plant=True, still=1.0, fx="buff"))
    # to a friend: out of the heart, low, and the other hand stays there
    GV = dict(n_at=SIDE, f=(66, 4), torso=6 * L, head=7, pel=(8, 6), lean=2 * L)
    d["give_back_ahead"] = short(clip(1.15, keys(P, (0.24, "io", D(HEART, torso=2, head=9, pel=(-3, 4))), (0.44, "io", GV), (0.78, "lin", GV), (0.97, "io", D(HOME, pel=(0, 0), lean=0))), impact=0.44, release=0.42, plant=True, still=1.0, fx="ward"))
    # to a friend behind: he is not turned round (the scroll on his shoulder, the toga, its letters changed sides in one picture). He stands with his face to us and has a hand on either side: that one goes out, low and open
    BK_ = dict(n=(158, 178), f_at=(268, 236), torso=-6 * L, head=9, pel=(-10, 6), lean=-2 * L)
    d["give_back"] = short(clip(1.3, keys(P, (0.24, "io", D(HEART, torso=2, head=11, pel=(3, 4))), (0.46, "io", BK_), (0.78, "lin", D(BK_, head=6)), (0.97, "io", D(HOME, pel=(0, 0), lean=0))), impact=0.46, release=0.44, plant=True, still=1.0, fx="ward", hand="hand_n"))
    # it comes down on him: knees, shoulders, and he straightens up under it
    d["bear_it"] = short(clip(1.35, keys(P,
        (0.16, "io", dict(n=(150, -142), f=(30, -38), torso=-3, head=-12, pel=(0, -2))), (0.32, "in", D(HEART, torso=10 * L, head=24, pel=(0, 9))), (0.40, "out", D(HEART, torso=8 * L, head=20, pel=(0, 6))), (0.62, "lin", D(HEART, torso=8 * L, head=20, pel=(0, 6))),
        (0.84, "io", D(HEART, torso=-2, head=-4, pel=(0, 0))), (0.97, "io", D(HOME, pel=(0, 0)))), impact=0.33, plant=True, still=1.0, fx="ward"))
    d["hit"] = clip(0.55, keys(P, (0.10, "snap", dict(torso=-5, head=-6, n_at=(96, 244), f_at=(264, 246), pel=(-4, 4), off=[-9, 0], lean=-2 * L)), (0.32, "lin", dict(torso=-5, head=-5, n_at=(96, 244), f_at=(264, 246), pel=(-4, 4), off=[-9, 0], lean=-2 * L)), (0.9, "io", D(HOME, head=0, pel=(0, 0), off=[0, 0], lean=0))), plant=True, still=0.8)
    BACK = dict(torso=-9 * L, head=-14, n=(140, -160), f=(44, -20), pel=(-8, 6), off=[-26, 0], lean=-5 * L)
    d["hit_heavy"] = clip(1.05, keys(P, (0.08, "snap", BACK), (0.22, "lin", D(BACK, off=[-30, 0])), (0.44, "io", D(HEART, torso=9 * L, head=19, pel=(2, 9), off=[-30, 0], lean=1)), (0.62, "lin", D(HEART, torso=9 * L, head=18, pel=(2, 7), off=[-30, 0], lean=1)), (0.95, "io", D(HOME, head=0, pel=(0, 0), off=[-4, 0], lean=0))), plant=True, still=1.0)
    # both hands go to his breast; his knees go; he is bowed over them, a moment; and then he goes forward and is down, one arm under him and one along his side
    rest = dict(torso=5, head=10, rel=True, n="back", f="floor" if hearth else (2, -10))
    d["death"] = fall(P, rest, dict(torso=3, head=16, n_at=(98, 286), f_at=(262, 286), rel=True) if not hearth else dict(torso=3, head=16, n_at=(88, 250), f_at=(271, 248), rel=True), bowed=0.35 if hearth else 1.0, gives=16, soft=() if hearth else ("sleeve_n", "sleeve_f"))
    for k in d["death"]["keys"]:      # the wide sleeves hang by themselves (physics) until he goes over; then they come to lie along the floor too
        if "b" in k and k["t"] >= 0.5 and "sleeve_n" in P.B:
            w = min(1.0, dict(TOPPLE).get(k["t"], 1.0))
            k["b"].update(sleeve_n=round(72 * w, 1), sleeve_f=round(-62 * w, 1))
    for c in ("hit", "hit_heavy"):
        d[c]["calm"] = True
    OPEN = dict(torso=-3, head=-2, n_at=(85, 219), f_at=(285, 247), pel=(-4, 3)) if hearth else dict(torso=-4, head=-2, n_at=(87, 214), f=(72, -8), pel=(-7, 7), lean=-1)      # both palms low and open at his sides, before a blow; drawn in before he casts
    d["stance_attack"] = loop(P, 3.6, (0.0, 0.42, OPEN), (0.54, 0.9, D(OPEN, torso=-2, pel=(-3, 5)) if hearth else D(OPEN, torso=-3, pel=(-7, 10))))
    sets = {"gait": {"glide": 1}, "life_stance": {"attack": "stance_attack", "guard": "stance_guard", "cast": "stance_cast"}}
    if hearth:
        for c in d:
            if c != "death":
                for k in d[c]["keys"]:
                    if c == "act_bear" and "torso" in k.get("b", {}): k["b"]["torso"] = round(k["b"]["torso"] * 0.5, 1)      # (her mantle is one board)
                    if "lean" in k: k["lean"] = round(k["lean"] * 0.3, 1)
                    if "torso" in k.get("b", {}): k["b"]["torso"] = round(k["b"]["torso"] * 0.6, 1)
    if key.endswith("whole"):      # the pans hang, whatever he does (cut_pieces.py)
        sets["dyn"] = {"scale_n": "plumb", "scale_f": "plumb"}
        # the yoke comes to lie along him, and the pans on the stones at its two ends
        for k in d["death"]["keys"]:
            if "b" in k and k["t"] >= 0.5:
                w = min(1.0, dict(TOPPLE).get(k["t"], 1.0))
                k["b"].update(beam=round(-86 * w, 1), scale_n=round(84 * w, 1), scale_f=round(-84 * w, 1))
    return d, sets


# ------------------------------------------------------------------ the Oracle
def oracle(key):
    """She has heard it all before. What hurries is the glass. Her paths have it in the hand that holds the staff (the Augur's crook, the Chronomancer's lamp) or the quill, so there the staff
    stands on the floor and she leans on it, toward them, away from them; it is never whirled. The mantle hangs from her far hand like cloth, whatever the arm does ("level")."""
    P = Poses(key)
    path = key.split("__")[-1]
    staffed, quill = path in ("augur", "chronomancer"), path == "fatebinder"
    base = not (staffed or quill)
    n0, f0 = tuple(P.piv("hand_n")), tuple(P.piv("hand_f"))
    at = lambda x, y: (n0[0] + x, n0[1] + y)
    HOME = dict(torso=0, head=0, n_at=n0, f_at=f0)
    d = {}
    if not base:
        d["idle"] = loop(P, 9.0, (0.0, 0.20, D(HOME, head=2, pel=(2, 1))), (0.28, 0.45, D(HOME, torso=2, head=6, pel=(4, 3), n_at=at(3, 4))),
                         (0.54, 0.72, D(HOME, torso=-3, head=-14, pel=(-8, 3), n_at=at(-5, -1))), (0.79, 0.90, D(HOME, torso=-1, head=-5, pel=(-4, 1), n_at=at(-2, 0))))
    if base:      # the glass hangs from her fist and swings by itself; she lifts it before her eyes, watches it, lets it down, and looks up at one of them. (Turned over it stood on its cord over her fist and flopped back into her hood)
        d["idle"] = loop(P, 9.0, (0.0, 0.14, D(HOME, head=3, pel=(1, 1), n_at=at(4, 2))), (0.26, 0.46, D(HOME, torso=2, head=7, pel=(3, 2), n_at=at(24, -26))), (0.56, 0.60, D(HOME, torso=1, head=2, pel=(1, 2), n_at=at(10, 6))), (0.67, 0.86, D(HOME, torso=-3, head=-13, pel=(-6, 1), n_at=at(6, 8))))
    # she bends to the glass and sees how far it has run; and then she looks at one of them
    T = D(HOME, torso=4, head=15, n_at=at(18, 8) if base else at(6, 4), pel=(3, 4))
    d["act_turn"] = short(clip(2.8, keys(P, (0.20, "io", T), (0.48, "lin", D(T, head=17)), (0.58, "snap", D(HOME, torso=-3, head=-10, n_at=at(10, -6) if base else at(2, -2), pel=(-5, 1))), (0.82, "lin", D(HOME, torso=-3, head=-11, n_at=at(10, -6) if base else at(2, -2), pel=(-5, 1))), (0.98, "io", HOME)), plant=True))
    if path == "chronomancer":      # he bends to the clock on his breast, holds it to the light with his other hand, and does not like what it says
        CL = D(HOME, torso=5, head=21, f_at=(232, 246), pel=(2, 5))
        d["act_turn"] = short(clip(3.2, keys(P, (0.18, "io", CL), (0.44, "lin", D(CL, head=23)), (0.52, "snap", D(CL, torso=1, head=6, f_at=(236, 238))), (0.62, "io", D(CL, head=22)), (0.80, "lin", D(CL, head=22)), (0.98, "io", HOME)), plant=True))
    if path == "augur":      # she gives it her ear
        EA = D(HOME, torso=7, head=-17, pel=(7, 2), n_at=at(-2, 0))
        d["act_turn"] = short(clip(3.2, keys(P, (0.14, "io", EA), (0.55, "lin", D(EA, head=-18)), (0.63, "snap", D(HOME, torso=-2, head=7, pel=(-4, 2))), (0.84, "lin", D(HOME, torso=-2, head=8, pel=(-4, 2))), (0.98, "io", HOME)), plant=True))
    if base:      # up before her eyes; a turn of the wrist and it swings, to and fro, and her face goes with it; she stops it with her look
        TU = D(HOME, torso=-1, head=3, n_at=(262, 172), pel=(0, 2))
        d["act_turn"] = short(clip(3.6, keys(P, (0.16, "io", D(TU, hourglass=0)), (0.24, "io", D(TU, head=-4, hourglass=-34)), (0.34, "io", D(TU, head=9, hourglass=28)), (0.44, "io", D(TU, head=-3, hourglass=-22)), (0.54, "io", D(TU, head=7, hourglass=14)), (0.62, "io", D(TU, head=3, hourglass=0)), (0.80, "lin", D(TU, head=2, hourglass=0)), (0.98, "io", D(HOME, hourglass=0))), plant=True))
    # it stops in her hand; her head comes up and round, and there it stays; then everybody else hears it too
    HEAR = D(HOME, torso=-5, head=-19, pel=(-7, -1), n_at=at(12, 10) if base else at(-3, 0))
    d["act_hear"] = short(clip(3.0, keys(P, (0.07, "snap", HEAR), (0.52, "lin", D(HEAR, head=-20)), (0.62, "io", D(HOME, torso=3, head=5, pel=(5, 2), n_at=at(16, 12) if base else n0)), (0.80, "lin", D(HOME, torso=3, head=5, pel=(5, 2), n_at=at(16, 12) if base else n0)), (0.96, "io", HOME)), plant=True))
    d["act_nod"] = clip(2.4, keys(P, (0.14, "io", D(HOME, torso=-1, head=-5, n_at=at(10, 10) if base else n0)), (0.38, "io", D(HOME, torso=4, head=16, pel=(2, 2), n_at=at(20, 26) if base else n0)), (0.62, "lin", D(HOME, torso=4, head=16, pel=(2, 2), n_at=at(20, 26) if base else n0)), (0.86, "io", D(HOME, torso=0, head=-2, pel=(0, 0)))), plant=True)
    OUT = D(HOME, torso=8, head=-8, pel=(11, 4), n_at=(290, 178) if base else at(46, -34))
    d["stance_cast"] = loop(P, 4.0, (0.0, 0.42, OUT), (0.54, 0.9, D(OUT, torso=9, pel=(12, 6))))
    DRAWN = D(HOME, torso=-3, head=8, pel=(-6, 5), f_at=(238, 234), n_at=(226, 196) if base else at(-6, 4))      # the mantle gathered across her, hanging from her breast
    if staffed:      # (any higher and that arm is a lump behind the staff)
        DRAWN = D(DRAWN, torso=-6, head=4, pel=(-9, 8), f_at=(226, 278), n_at=at(-12, 6))
    d["stance_guard"] = loop(P, 4.0, (0.0, 0.42, DRAWN), (0.54, 0.9, D(DRAWN, torso=-2, head=10, pel=(-6, 7))))
    if staffed:      # with the staff planted in both, waiting, guard and blow were one picture: before a blow she hangs forward on it, its head over at them; on her guard she is behind it, low; before she casts it is off the stones
        LEANT = D(HOME, torso=11, head=-10, n_at=at(50, -6), pel=(13, 9), lean=1)
        HIDE = D(HOME, torso=11, head=-4, n_at=at(-13, 14), f_at=(226, 282), pel=(-12, 15))
        LIFTED = D(HOME, torso=-5, head=-12, n_at=at(10, -52), pel=(-4, -2), staff=-4)
        d["stance_guard"] = loop(P, 4.0, (0.0, 0.42, HIDE), (0.54, 0.9, D(HIDE, torso=12, pel=(-12, 18))))
        d["stance_cast"] = loop(P, 4.0, (0.0, 0.42, LIFTED), (0.54, 0.9, D(LIFTED, torso=-6, head=-13, n_at=at(10, -55))), lifts=True)
    FLY = lambda w, kw: dict(kw, **{"hourglass": w if not staffed else 0 if w == -180 else round(w * 0.35)})      # beside a staff it only swings: turned over it stood out from a fist that had not moved
    if base:
        BACK, GO = D(HOME, torso=-7, head=4, n=(118, 70), pel=(-10, 4), lean=-2), D(HOME, torso=8, head=-5, n_at=(282, 196), pel=(13, 5), off=[12, 0], lean=2)
        d["thrust_glass"] = short(clip(1.1, keys(P, (0.28, "io", FLY(0, BACK)), (0.38, "lin", FLY(0, BACK)), (0.49, "in", FLY(-44, GO)), (0.56, "out", FLY(-54, D(GO, pel=(15, 6)))), (0.74, "io", FLY(0, D(GO, pel=(15, 6)))), (0.95, "io", FLY(0, D(HOME, pel=(0, 0), off=[0, 0], lean=0)))),
            impact=0.50, release=0.50, plant=True, still=1.0, fx="sand"))
        HI = D(HOME, torso=-4, head=-10, n_at=(244, 142), pel=(-2, -4), lean=-1)
        CAST = D(HOME, torso=11, head=-3, n_at=(288, 236), pel=(16, 13), off=[16, 0], lean=4)
        d["turn_glass"] = short(clip(1.8, keys(P, (0.12, "io", FLY(0, D(HOME, torso=3, head=5, pel=(0, 5), n_at=(244, 200)))), (0.30, "io", FLY(0, HI)), (0.38, "io", FLY(-30, HI)), (0.50, "io", FLY(44, D(HI, torso=-6, head=-12, n_at=(232, 146)))), (0.57, "lin", FLY(50, D(HI, torso=-7, head=-12, n_at=(230, 146)))),
            (0.66, "in", FLY(-62, CAST)), (0.72, "out", FLY(-40, D(CAST, pel=(17, 15)))), (0.82, "io", FLY(0, D(CAST, pel=(17, 14)))), (0.96, "io", FLY(0, D(HOME, pel=(0, 0), off=[0, 0], lean=0)))), impact=0.66, release=0.665, plant=True, still=1.0, fx="sand_big"))
        # round her, level, at the height of her breast, with the glass out at the end of its chain all the way, and her whole body after it
        S0 = D(HOME, torso=-11, head=7, n=(172, 184), pel=(-12, 6), lean=-3)
        S1 = D(HOME, torso=2, head=0, n=(100, 62), pel=(0, 8), lean=0)
        S2 = D(HOME, torso=13, head=-7, n=(4, -8), pel=(16, 6), off=[14, 0], lean=4)
        S3 = D(HOME, torso=12, head=-10, n=(-22, -30), pel=(17, 4), off=[14, 0], lean=4)
        d["sweep_glass"] = short(clip(1.55, keys(P, (0.14, "io", FLY(0, D(HOME, torso=-2, head=3, n=(112, 60), pel=(-3, 3)))), (0.34, "io", FLY(0, S0)), (0.42, "lin", FLY(0, S0)), (0.485, "in", FLY(30, S1)), (0.55, "lin", FLY(-52, S2)), (0.62, "out", FLY(-62, S3)), (0.74, "io", FLY(-10, S3)), (0.82, "lin", FLY(0, S3)),
            (0.96, "io", FLY(0, D(HOME, pel=(0, 0), off=[0, 0], lean=0)))), impact=0.55, release=0.55, plant=True, still=1.0, fx="sand_wave"))
        SHOW = D(HOME, torso=5, head=-3, n_at=(272, 190), pel=(6, 1))
        d["omen"] = short(clip(1.3, keys(P, (0.24, "io", SHOW), (0.36, "lin", SHOW), (0.44, "io", D(SHOW, head=4)), (0.74, "lin", D(SHOW, head=4)), (0.96, "io", D(HOME, pel=(0, 0)))), impact=0.36, release=0.32, plant=True, still=1.0, fx="hex"))
        GV = D(HOME, torso=5, head=9, n_at=(272, 212), pel=(8, 4), lean=1)
        d["bless_ahead"] = short(clip(1.15, keys(P, (0.22, "io", D(HOME, torso=-1, head=2, n_at=(222, 198), pel=(-3, 2))), (0.44, "io", GV), (0.78, "lin", GV), (0.97, "io", D(HOME, pel=(0, 0), lean=0))), impact=0.46, release=0.44, plant=True, still=1.0, fx="ward"))
    else:
        # she leans back from it and then, all at once, toward them with it: the head of the staff goes over at them, the glass flies out at the end of its chain
        BACK, GO = D(HOME, torso=-7, head=3, n_at=at(-9, 2), pel=(-11, 5), lean=-2), D(HOME, torso=10, head=-4, n_at=at(50, -8), pel=(16, 8), off=[14, 0], lean=3)
        if quill:
            BACK = D(BACK, torso=-11, n_at=at(-44, -34), pel=(-16, 6)); GO = D(GO, torso=15, head=-8, n_at=at(56, 0), pel=(24, 11), off=[26, 0], lean=6)      # from over her shoulder: one long stroke of the pen at them
        d["thrust_glass"] = short(clip(1.1, keys(P, (0.28, "io", FLY(0, BACK)), (0.38, "lin", FLY(0, BACK)), (0.49, "in", FLY(-44, GO)), (0.56, "out", FLY(-54, D(GO, pel=(18, 9)))), (0.74, "io", FLY(0, D(GO, pel=(18, 9)))), (0.95, "io", FLY(0, D(HOME, pel=(0, 0), off=[0, 0], lean=0)))),
            impact=0.50, release=0.50, plant=True, still=1.0, fx="sand"))
        if staffed:      # up off the stones, its head drawn back over her shoulder, and driven at them
            BK, GO_ = D(HOME, torso=-8, head=4, n_at=at(-6, -22), pel=(-12, 4), lean=-2, staff=-17), D(HOME, torso=12, head=-9, n_at=at(50, -26), pel=(18, 9), off=[16, 0], lean=3, staff=50)
            d["thrust_glass"] = short(clip(1.25, keys(P, (0.28, "io", FLY(0, BK)), (0.38, "lin", FLY(0, D(BK, pel=(-13, 5)))), (0.47, "in", FLY(-20, GO_)), (0.53, "out", FLY(-30, D(GO_, pel=(20, 11), staff=54))), (0.70, "lin", FLY(0, D(GO_, pel=(20, 11), staff=54))), (0.95, "io", FLY(0, D(HOME, pel=(0, 0), off=[0, 0], lean=0, staff=0)))),
                impact=0.48, release=0.48, plant=True, still=1.0, fx="sand"))
        # the staff is lifted a foot off the stones, the glass goes over in her hand, and down it comes: time
        UP = D(HOME, torso=-6, head=-13, n_at=at(4, -46), pel=(-2, -3))
        DN = D(HOME, torso=7, head=6, n_at=at(4, 8), pel=(3, 15))
        if quill:
            UP, DN = D(UP, n_at=at(10, -62)), D(DN, n_at=at(44, 26), pel=(12, 12), lean=3)
        d["turn_glass"] = short(clip(1.7, keys(P, (0.12, "io", FLY(0, D(HOME, torso=2, head=5, pel=(0, 4)))), (0.30, "io", FLY(0, UP)), (0.34, "lin", FLY(0, UP)), (0.50, "io", FLY(-180, UP)), (0.57, "lin", FLY(-180, D(UP, torso=-6))), (0.64, "in", FLY(-40, DN)), (0.70, "out", FLY(0, D(DN, pel=(DN["pel"][0], 11)))),
            (0.82, "lin", FLY(0, D(DN, pel=(DN["pel"][0], 11)))), (0.97, "io", FLY(0, D(HOME, pel=(0, 0), lean=0)))), impact=0.64, release=0.645, plant=True, still=1.0, fx="sand_big"))
        # the mantle: gathered in to her, and thrown open over the whole line of them, and there it hangs, out at the end of her arm; the staff stands where it stood
        A = D(HOME, torso=-9, head=8, n_at=at(-5, 2), f_at=(214, 262), pel=(-12, 7), lean=-3)
        Z = D(HOME, torso=12, head=-8, n_at=at(52, -6) if not quill else at(-4, 22), f=(50, 26) if not quill else (80, 62), pel=(18, 6), off=[12, 0], lean=3)
        if quill:      # struck through, from left to right, all of them
            A = D(A, n_at=at(-46, -8), f_at=f0, torso=-12); Z = dict(HOME, torso=13, head=-8, n_at=at(56, -16), f_at=f0, pel=(20, 8), off=[20, 0], lean=5)
        if staffed:      # the staff goes over with it, from behind her to out over them, a hand's breadth off the stones
            A = D(A, n_at=at(-18, -14), staff=-24); Z = D(Z, n_at=at(52, -22), staff=34)
        d["sweep_glass"] = short(clip(1.55, keys(P, (0.30, "io", FLY(0, A)), (0.40, "lin", FLY(0, A)), (0.47, "in", FLY(-20, D(Z, torso=4, pel=(6, 7), **({} if quill else dict(f=(66, 50)))))), (0.54, "out", FLY(-46, Z)), (0.62, "io", FLY(0, Z if quill else D(Z, f=(52, 30)))), (0.80, "lin", FLY(0, Z if quill else D(Z, f=(52, 30)))), (0.97, "io", FLY(0, D(HOME, pel=(0, 0), off=[0, 0], lean=0)))),
            impact=0.53, release=0.52, plant=True, still=1.0, fx="sand_wave", hand="hand_n" if quill else "hand_f"))
        SHOW = D(HOME, torso=6, head=-5, n_at=at(42, -16), pel=(8, 2)) if quill else D(HOME, torso=-4, head=-9, n_at=at(26, -44), pel=(4, -3), staff=14)      # the staff off the stones and up before them
        d["omen"] = short(clip(1.3, keys(P, (0.24, "io", FLY(0, SHOW)), (0.34, "snap", FLY(-16, SHOW)), (0.44, "io", FLY(0, D(SHOW, head=3))), (0.74, "lin", FLY(0, D(SHOW, head=3))), (0.96, "io", FLY(0, D(HOME, pel=(0, 0))))), impact=0.36, release=0.32, plant=True, still=1.0, fx="hex"))
        LOOK = D(HOME, torso=6, head=13, n_at=at(8, -2), pel=(3, 4))      # (their hair is one stiff piece: farther down it stood off her shoulder like a plank)
        d["peer"] = short(clip(1.3, keys(P, (0.28, "io", LOOK), (0.60, "lin", LOOK), (0.70, "snap", D(HOME, torso=1, head=-7, pel=(0, 1))), (0.84, "lin", D(HOME, torso=1, head=-7, pel=(0, 1))), (0.97, "io", D(HOME, pel=(0, 0)))), impact=0.70, plant=True, still=1.0, fx="buff"))
        GV = D(HOME, torso=6, head=9, n_at=at(36, 4), pel=(8, 4), lean=1)
        d["bless_ahead"] = short(clip(1.15, keys(P, (0.22, "io", D(HOME, torso=-2, head=2, n_at=at(-6, 0), pel=(-4, 2))), (0.44, "io", GV), (0.78, "lin", GV), (0.97, "io", D(HOME, pel=(0, 0), lean=0))), impact=0.46, release=0.44, plant=True, still=1.0, fx="ward"))
    if staffed:      # crook and staff off the stones and upright in the middle of her: there is hardly anything to change sides
        d["bless"] = turned(d["bless_ahead"], 0.24, 0.80, bow={"pel": [0, 24], "b": P.b(**D(HOME, torso=10, head=2, n_at=(196, 262), pel=(0, 24)))})
    else:
        d["bless"] = turned(d["bless_ahead"], bow={"pel": [0, 32], "b": {"torso": 13, "head": 12 if base else -2}})
    # the mantle up before her in her far hand, and she is behind it
    VEIL = D(HOME, torso=7, head=13 if base else 7, f_at=(256, 262), pel=(-5, 8), n_at=(212, 226) if base else at(-8, 10), lean=1)
    if staffed:
        VEIL = D(VEIL, f_at=(240, 288), n_at=at(6, 10))
    d["veil"] = short(clip(1.15, keys(P, (0.14, "io", D(HOME, torso=-2, head=0, f_at=(262, 274), pel=(-3, 2))), (0.30, "out", VEIL), (0.40, "io", D(VEIL, f_at=(VEIL["f_at"][0] - 4, VEIL["f_at"][1] + 2), pel=(-5, 9))), (0.78, "lin", D(VEIL, f_at=(VEIL["f_at"][0] - 4, VEIL["f_at"][1] + 2), pel=(-5, 9))), (0.97, "io", D(HOME, pel=(0, 0), lean=0))), impact=0.30, plant=True, still=1.0, fx="ward"))
    LOW = dict(torso=9, head=18, n_at=(250, 247) if staffed else (208, 262), f_at=(236, 284), rel=True)
    d["death"] = fall(P, dict(LOW, torso=6, head=10), LOW, struck=D(HOME, torso=-8, head=-13, n_at=at(4, -12)), soft=("robe_front", "hourglass"), gives=8 if path == "chronomancer" else 14, held={"robe_front": 78})
    if quill:
        d["death"]["hide"] = [[0.30, 1.01, ["@quill"]], [0.08, 1.01, ["@word"]]]
    if staffed:      # she lets go of it as she goes over, and it falls the same way, beside her
        d["death"]["topples"] = {"staff": [0.48, 0.74, 94]}
    d["stance_attack"] = loop(P, 3.2, (0.0, 0.42, LEANT), (0.54, 0.9, D(LEANT, torso=12, pel=(14, 12)))) if staffed else poised(d, "thrust_glass")
    sets = {"gait": {"glide": 0, "step": 0.5} if staffed else {"glide": 1}, "level": {"robe_front": 1.0}, "life_stance": {"attack": "stance_attack", "guard": "stance_guard", "cast": "stance_cast"}}
    if not staffed:      # (held to 80 degrees, it stood off at a slant whenever her hand hung down)
        sets["dyn"] = {"skirt": "skirt", "cape": "cape", "hourglass": {"g": 1.0, "z": 0.22, "max": 175.0, "i": 0.8, "f": 1.1}, "robe_front": {"g": 0.35, "z": 0.7, "max": 5.0, "i": 0.35, "f": 2.2}}
    sets["hand_at"] = {"augur": [273, 268], "chronomancer": [273, 268], "fatebinder": [232, 270]}.get(path, [245, 228])      # the sand comes out of the glass
    if staffed:
        foot = P.tip("staff")
        foot = (foot[0], foot[1]) if foot[1] > 380 else {"augur": (283, 473), "chronomancer": (287, 473)}[path]
        sets.update({"level": {"robe_front": 1.0, "staff": 1.0}, "planted": {"staff": [round(foot[0]), round(foot[1])]}, "lift_in": ["turn_glass", "omen", "bless", "thrust_glass", "sweep_glass"], "dyn": {"skirt": "skirt", "cape": "cape", "hourglass": {"g": 1.0, "z": 0.45, "max": 175.0, "i": 0.5, "f": 1.3}, "robe_front": {"g": 0.35, "z": 0.7, "max": 5.0, "i": 0.35, "f": 2.2}}, "floor": ["skirt", "robe_front"], "grips": []})
    if path == "augur":      # the raven is never quite still on her crook: it leans out to look, draws itself up, rides the blow with its body
        bird = {"idle": ((0.0, 0), (0.10, 0), (0.13, 9), (0.26, 9), (0.29, -6), (0.48, -6), (0.52, 4), (0.55, -3), (0.70, -3), (0.73, 11), (0.84, 11), (0.88, 0)), "act_hear": ((0.0, 0), (0.05, 12), (0.5, 12), (0.58, -7), (0.8, -7), (1.0, 0)), "act_turn": ((0.0, 0), (0.55, 0), (0.60, 12), (0.8, 12), (1.0, 0)), "act_nod": ((0.0, 0), (0.30, 0), (0.36, 10), (0.42, 0), (0.48, 10), (0.56, 0), (1.0, 0)),
                "thrust_glass": ((0.0, 0), (0.30, -12), (0.47, 10), (0.56, -10), (0.70, 3), (1.0, 0)), "turn_glass": ((0.0, 0), (0.30, -9), (0.57, -9), (0.66, 12), (0.74, -5), (1.0, 0)), "sweep_glass": ((0.0, 0), (0.36, -10), (0.52, 11), (0.64, 4), (1.0, 0)), "omen": ((0.0, 0), (0.30, 9), (0.74, 9), (1.0, 0)),
                "peer": ((0.0, 0), (0.28, 12), (0.60, 12), (0.68, -8), (1.0, 0)), "hit": ((0.0, 0), (0.14, 14), (0.5, -5), (1.0, 0)), "hit_heavy": ((0.0, 0), (0.10, 16), (0.3, 12), (0.5, -8), (1.0, 0))}
        for c, ks in bird.items():
            if c not in d:
                d[c] = json.load(open(os.path.join(ROOT, "data", "motions", "hero_oracle.json")))[c]
            d[c]["keys"] = sorted(d[c]["keys"] + [K(t, "io", b={"raven": a}) for t, a in ks], key=lambda k: k["t"])
        hop = lambda t, e, x, y: {"t": t, "e": e, "s": {"raven": [x, y]}}
        d["idle"]["keys"] = sorted(d["idle"]["keys"] + [hop(0.0, "lin", 0, 0), hop(0.120, "lin", 0, 0), hop(0.130, "out", 1, -3), hop(0.142, "in", 2, 0), hop(0.700, "lin", 2, 0), hop(0.712, "out", 1, -3), hop(0.724, "in", 0, 0)], key=lambda k: k["t"])      # from one foot to the other on the crook, no more: in the air its wings were seen not to beat, and its claws had stayed behind
        d["death"]["keys"] = sorted(d["death"]["keys"] + [hop(0.0, "lin", 0, 0), hop(0.08, "lin", 0, 0), hop(0.20, "in", -40, -120), hop(0.36, "lin", -190, -420)], key=lambda k: k["t"])
        d["death"]["hide"] = d["death"].get("hide", []) + [[0.36, 1.01, ["@raven"]]]
    if quill:
        sets["writes"] = "word"
        W_ = lambda x, y=0, **kw: D(HOME, n_at=at(x, y), **kw)
        d["idle"] = loop(P, 9.0, (0.0, 0.005, W_(0, head=5)), (0.05, 0.055, W_(12, -4, head=6), "lin"), (0.09, 0.095, W_(23, 3, head=7), "lin"), (0.14, 0.145, W_(35, -3, head=8), "lin"), (0.19, 0.20, W_(46, 1, head=9), "lin"),
            (0.27, 0.38, D(HOME, torso=-3, head=-8, pel=(-7, 2), n_at=at(-4, 2))), (0.45, 0.53, D(HOME, torso=-1, head=3, pel=(-3, 2), n_at=at(-2, 0))), (0.58, 0.585, W_(0, -2, head=4)), (0.72, 0.73, W_(46, -2, head=9), "io"), (0.82, 0.94, D(HOME, torso=1, head=-3, pel=(3, 3))))      # a word, and a look at it; and no: wiped out with the side of the hand
        sets["level"]["quill"] = 0.8      # the line she has written hangs in the air: it does not wave
    return d, sets


# ------------------------------------------------------------------ the Hexweaver
def hexweaver(key):
    """Low, bent, quick in the wrist; looks up like an animal. Her far arm has no upper arm drawn where it comes over her head: it winds up beside her face, never above her brow. The Doomsayer has
    a bell and a staff, the Mirrorhex a mirror and a small shield: they have blows of their own."""
    from fk import touch
    P = Poses(key)
    path = key.split("__")[-1]
    doll = path in ("hexweaver", "pactbound")
    bell, glass = path == "doomsayer", path == "mirrorhex"
    n0, f0 = tuple(P.piv("hand_n")), tuple(P.piv("hand_f"))
    nat, fat = (lambda x, y: (n0[0] + x, n0[1] + y)), (lambda x, y: (f0[0] + x, f0[1] + y))
    d = {}

    def pin(x, y, way, kw):
        """The point of the pin at (x, y) of the doll, as it is drawn, whatever the rest of her does."""
        b = P.b(**{a: v for a, v in kw.items() if a not in ("off", "s")})
        b.update(touch(key, b, "f", "pin", "poppet", (x, y), way))
        return dict({a: kw[a] for a in ("pel", "lean", "off") if a in kw}, **b)

    def ks_(*ks):      # a key whose pose is already bones is taken as it is
        out = []
        for t, e, kw in ks:
            if "upperarm_f" in kw:
                k = {a: kw[a] for a in ("pel", "lean", "off") if a in kw}
                out.append(K(t, e, b={a: v for a, v in kw.items() if a not in ("pel", "lean", "off")}, **k))
            else:
                out += keys(P, (t, e, kw))
        return out
    UPRIGHT = ("poppet", -88)
    HOME = dict(torso=0, head=0, n_at=n0, f_at=f0)
    if doll:
        HOME = dict(torso=0, head=0, n_at=n0, f_at=f0, n_way=UPRIGHT, f_way=("pin", 137 if path == "hexweaver" else 146))
        HOLD = dict(torso=5, head=14, n_at=nat(-2, 2), n_way=UPRIGHT, pel=(2, 10))
        HEAD_, CHEST, BELLY = (256, 249), (258, 265), (256, 279)
        # where on it? his head; no; his heart; or there. The point stops at each, a hair's breadth off; then she looks up, to see who it is
        I1, I2, I3 = pin(HEAD_[0] + 8, HEAD_[1] - 4, 128, HOLD), pin(CHEST[0] + 8, CHEST[1] - 2, 140, D(HOLD, head=16, torso=6)), pin(BELLY[0] + 9, BELLY[1] - 1, 150, D(HOLD, head=18, torso=7, pel=(3, 12)))
        LOOK = D(HOME, torso=-1, head=-11, pel=(-4, 5), n_at=nat(0, 2), f_at=fat(0, 4))
        ks = []
        for t0, t1, q, e in ((0.0, 0.13, I1, "io"), (0.19, 0.31, I2, "io"), (0.37, 0.50, I3, "io"), (0.57, 0.77, LOOK, "out"), (0.86, 0.97, I2, "io")):
            ks += ks_((t0, e, q), (t1, "lin", q))
        d["idle"] = clip(8.0, ks, loop=True, plant=True)
        # it has something to say: up beside her ear, her head goes over to it, her eyes are elsewhere; it says it; she is delighted
        EAR = dict(torso=2, head=13, n_at=(229, 288), n_way=("poppet", -84), f_at=(296, 268), f_way=("pin", 112), pel=(-4, 9))
        d["act_ear"] = short(clip(3.0, ks_((0.18, "io", EAR), (0.28, "io", D(EAR, head=16)), (0.34, "io", D(EAR, head=12)), (0.42, "io", D(EAR, head=17)), (0.50, "lin", D(EAR, head=16)), (0.56, "snap", D(EAR, torso=-2, head=-6, pel=(-6, 6))), (0.72, "lin", D(EAR, torso=-2, head=-6, pel=(-6, 6))),
            (0.92, "io", D(HOME, pel=(0, 4)))), plant=True))
        PR_ = D(HOLD, torso=4, head=13, pel=(2, 9))      # tried, twice, at the place she has found; and a look up, to see whether he felt it. (Her hand no higher than her chin: above it the bare elbow stood out of the top of her head)
        OFF_ = pin(CHEST[0] + 30, CHEST[1] - 16, 132, PR_)
        d["act_prick"] = short(clip(2.2, ks_((0.16, "io", OFF_), (0.22, "in", pin(*CHEST, 128, D(PR_, pel=(3, 11)))), (0.32, "io", OFF_), (0.38, "in", pin(*CHEST, 128, D(PR_, pel=(3, 12)))), (0.46, "lin", pin(*CHEST, 128, D(PR_, pel=(3, 12)))), (0.54, "snap", LOOK), (0.80, "lin", LOOK), (0.97, "io", HOME)), plant=True))
        WIND = lambda q: dict(torso=-7, head=5, n_at=nat(-6, 0), n_way=UPRIGHT, f_at=(300 - 5 * q, 176 + 7 * q), f_way=("pin", 112), pel=(-7, 3 + 2 * q), lean=-2)
        IN = dict(torso=10, head=10, n_at=nat(-2, 6), n_way=UPRIGHT, pel=(6, 20), lean=3)
        UPD = dict(torso=-3, head=-7, n_at=nat(6, -34), n_way=UPRIGHT, pel=(-4, 8))      # before she casts: the doll held up before her face, the pin set at its side (a blow is the pin drawn back: the two were one picture)
        d["stance_cast"] = clip(2.8, ks_((0.0, "io", pin(CHEST[0] + 7, CHEST[1] - 2, 150, UPD)), (0.42, "lin", pin(CHEST[0] + 7, CHEST[1] - 2, 150, UPD)), (0.54, "io", pin(CHEST[0] + 5, CHEST[1] - 1, 152, D(UPD, torso=-2, pel=(-3, 11)))), (0.9, "lin", pin(CHEST[0] + 5, CHEST[1] - 1, 152, D(UPD, torso=-2, pel=(-3, 11))))), loop=True, plant=True)
        LOW = dict(torso=13, head=2, n_at=(282, 290), n_way=("poppet", -84), f_at=(286, 262), f_way=("pin", 150), pel=(-8, 24))
        d["stance_guard"] = loop(P, 3.0, (0.0, 0.40, LOW), (0.52, 0.9, D(LOW, torso=14, pel=(-9, 27))))
        d["stab"] = short(clip(1.05, ks_((0.14, "io", D(HOME, torso=5, head=9, pel=(2, 13))), (0.32, "out", WIND(0)), (0.40, "lin", D(WIND(0), torso=-8)), (0.47, "in", pin(*CHEST, 122, IN)), (0.52, "out", pin(*CHEST, 122, D(IN, torso=11, pel=(6, 23)))),
            (0.60, "io", pin(*CHEST, 158, D(IN, torso=11, head=12, pel=(6, 23)))), (0.67, "io", pin(*CHEST, 158, D(IN, torso=9, head=-9, pel=(6, 21)))), (0.80, "lin", pin(*CHEST, 158, D(IN, torso=9, head=-9, pel=(6, 21)))), (0.96, "io", D(HOME, pel=(0, 6), lean=0))),
            impact=0.47, plant=True, still=1.0, fx="hex"))
        ks = []
        for i, (a, b, at_) in enumerate(((0.13, 0.22, HEAD_), (0.31, 0.39, CHEST), (0.48, 0.56, BELLY))):
            ks += ks_((a, "out", D(WIND(i), torso=-5 + 3 * i, pel=(-4 + 2 * i, 5 + 6 * i))), (b, "in", pin(*at_, 122 + 8 * i, D(IN, torso=7 + 5 * i, head=8, pel=(4 + i, 13 + 8 * i), lean=1 + 1.5 * i))))
        DEEP = D(IN, torso=18, head=10, pel=(6, 31), lean=4)
        ks += ks_((0.66, "io", pin(*BELLY, 166, DEEP)), (0.72, "io", pin(*BELLY, 166, D(DEEP, torso=16, head=-10))), (0.84, "lin", pin(*BELLY, 166, D(DEEP, torso=16, head=-10))), (0.97, "io", D(HOME, pel=(0, 6), lean=0)))
        d["stab_thrice"] = short(clip(1.5, ks, impact=0.56, plant=True, still=1.0, fx="hex", hits=[0.22, 0.39, 0.56]))
        d["whisper"] = short(clip(1.5, ks_((0.20, "io", EAR), (0.30, "io", D(EAR, head=17)), (0.38, "io", D(EAR, head=12)), (0.46, "io", D(EAR, head=17)), (0.56, "lin", D(EAR, head=17)), (0.64, "snap", D(EAR, torso=-3, head=-8, pel=(-6, 5))), (0.80, "lin", D(EAR, torso=-3, head=-8, pel=(-6, 5))), (0.97, "io", D(HOME, pel=(0, 6)))),
            impact=0.64, plant=True, still=1.0, fx="buff"))
        # the pin comes out of it, far out to the side where he can see it, and the doll is held out to him: his. whole again
        OUT_ = dict(torso=8, head=4, n_at=(304, 258), n_way=("poppet", -84), f_at=(246, 296), f_way=("pin", 118), pel=(10, 9), lean=1)      # the doll goes to him, the point of the pin away from everybody
        d["offer_ahead"] = short(clip(1.35, ks_((0.16, "io", pin(*CHEST, 130, D(IN, torso=5, pel=(0, 12), lean=0))), (0.26, "lin", pin(*CHEST, 130, D(IN, torso=5, pel=(0, 12), lean=0))), (0.36, "out", D(HOME, torso=-1, head=6, f_at=(292, 244), f_way=("pin", 96), pel=(-2, 8))), (0.52, "io", OUT_), (0.80, "lin", OUT_), (0.97, "io", D(HOME, pel=(0, 6), lean=0))),
            impact=0.52, release=0.50, plant=True, still=1.0, fx="ward"))
        # down in a heap behind it, one knee at the floor, and the doll looks over the top of her
        DOWN = dict(torso=22, head=26, n_at=(290, 282), n_way=("poppet", -86), f_at=(300, 300), f_way=("pin", 130), pel=(-10, 54), rel=True)
        # into the hand that holds it, and it runs down over the doll's feet; she does not look at it, she looks at them (her wrist, from below, showed the cut end of that arm)
        WR = dict(torso=9, head=14, n_at=(252, 296), n_way=("poppet", -84), pel=(2, 16))

        def cut(x, y, way, kw):
            b = P.b(**{a: v for a, v in kw.items()})
            b.update(touch(key, b, "f", "pin", "hand_n", (x, y), way))
            return dict({a: kw[a] for a in ("pel", "lean") if a in kw}, **b)
        d["pay"] = short(clip(1.5, ks_((0.18, "io", D(HOME, torso=4, head=12, n_at=(252, 294), pel=(-1, 11))), (0.34, "io", D(HOME, torso=0, head=12, n_at=(252, 294), f_at=(296, 236), f_way=("pin", 130), pel=(-4, 9))), (0.46, "in", cut(262, 292, 128, WR)), (0.54, "io", cut(258, 296, 128, D(WR, torso=11, pel=(2, 19)))),
            (0.62, "io", cut(258, 296, 146, D(WR, torso=9, head=-8))), (0.82, "lin", cut(258, 296, 146, D(WR, torso=9, head=-8))), (0.97, "io", D(HOME, pel=(0, 6)))), impact=0.50, plant=True, still=1.0, fx="buff"))
        DEAD = dict(torso=22, head=36, n_at=(262, 300), n_way=("poppet", -60), f_at=(286, 296), f_way=("pin", 60), rel=True)
    elif bell:
        # the staff stands; she hangs on it. Now and then the bell stirs, and she looks to see who it is for
        d["idle"] = loop(P, 7.6, (0.0, 0.26, D(HOME, torso=1, head=5, pel=(1, 6), n_at=nat(-4, 14))), (0.36, 0.52, D(HOME, torso=5, head=13, pel=(5, 11), n_at=nat(-6, 20), f_at=fat(0, 5))), (0.60, 0.80, D(HOME, torso=-2, head=-10, pel=(-5, 5), n_at=nat(-4, 12)), "out"), (0.89, 0.97, D(HOME, torso=0, head=-2, pel=(-2, 5), n_at=nat(-4, 13))))
        RING = lambda a, kw: dict(kw, handbell=a)
        B1 = D(HOME, torso=2, head=6, n_at=nat(16, 14), pel=(2, 8))
        d["act_prick"] = short(clip(2.2, ks_((0.20, "io", RING(0, B1)), (0.28, "snap", RING(30, B1)), (0.36, "io", RING(-26, B1)), (0.44, "io", RING(14, B1)), (0.52, "io", RING(0, D(B1, head=-9, torso=-1))), (0.80, "lin", RING(0, D(B1, head=-9, torso=-1))), (0.97, "io", RING(0, HOME))), plant=True))
        EAR = dict(torso=4, head=15, n_at=(226, 262), f_at=f0, pel=(-3, 9))
        d["act_ear"] = short(clip(3.0, ks_((0.18, "io", RING(0, EAR)), (0.26, "io", RING(12, EAR)), (0.34, "io", RING(-10, EAR)), (0.42, "io", RING(0, D(EAR, head=19))), (0.60, "lin", RING(0, D(EAR, head=19))), (0.68, "snap", RING(0, D(EAR, torso=-2, head=-8))), (0.82, "lin", RING(0, D(EAR, torso=-2, head=-8))), (0.97, "io", RING(0, HOME))), plant=True))
        UP = D(HOME, torso=-9, head=-7, f_at=fat(-6, -46), n_at=nat(-8, 22), pel=(-9, -4), lean=-3)      # staff and all, a foot and a half off the stones
        DN = D(HOME, torso=12, head=-2, f_at=fat(8, 0), n_at=(296, 252), pel=(10, 17), lean=4)
        d["stance_cast"] = loop(P, 2.8, (0.0, 0.40, D(HOME, torso=-3, head=-5, f_at=fat(0, 2), n_at=(282, 262), pel=(-4, 8))), (0.52, 0.9, D(HOME, torso=-2, head=-6, f_at=fat(0, 2), n_at=(283, 260), pel=(-3, 10))))
        d["stance_guard"] = loop(P, 3.2, (0.0, 0.40, D(HOME, torso=13, head=8, f_at=fat(0, 5), n_at=nat(-22, 34), pel=(-9, 22))), (0.52, 0.9, D(HOME, torso=14, head=9, f_at=fat(0, 5), n_at=nat(-22, 36), pel=(-10, 25))))
        # the staff comes down on the stones and the bell goes with it, once: that one
        d["stab"] = short(clip(1.15, ks_((0.28, "io", RING(0, UP)), (0.38, "lin", RING(0, UP)), (0.47, "in", RING(-32, DN)), (0.54, "io", RING(24, D(DN, pel=(6, 14)))), (0.62, "io", RING(-14, D(DN, pel=(6, 14)))), (0.70, "io", RING(0, D(DN, pel=(6, 14)))), (0.80, "lin", RING(0, D(DN, pel=(6, 14)))), (0.97, "io", RING(0, D(HOME, pel=(0, 6), lean=0)))),
            impact=0.47, plant=True, still=1.0, fx="hex"))
        ks = []
        for i, (a, b) in enumerate(((0.13, 0.22), (0.32, 0.41), (0.51, 0.60))):
            ks += ks_((a, "out", RING(8, D(UP, f_at=fat(-2, -22 - 8 * i), torso=-3 - 2 * i))), (b, "in", RING(-30, D(DN, torso=5 + 3 * i, pel=(4 + i, 11 + 5 * i)))))
        ks += ks_((0.66, "io", RING(22, D(DN, torso=11, pel=(6, 19)))), (0.73, "io", RING(0, D(DN, torso=11, head=-8, pel=(6, 19)))), (0.84, "lin", RING(0, D(DN, torso=11, head=-8, pel=(6, 19)))), (0.97, "io", RING(0, D(HOME, pel=(0, 6), lean=0))))
        d["stab_thrice"] = short(clip(1.7, ks, impact=0.60, plant=True, still=1.0, fx="hex", hits=[0.22, 0.41, 0.60]))
        # out over them at the end of her arm, rung over all of them
        HI = D(HOME, torso=-3, head=-9, n_at=(296, 226), f_at=fat(2, -6), pel=(4, -2))
        d["raise_poppet"] = short(clip(1.45, ks_((0.16, "io", RING(0, D(HOME, torso=8, head=8, n_at=nat(-10, 34), pel=(-3, 16)))), (0.38, "out", RING(0, HI)), (0.46, "snap", RING(36, HI)), (0.53, "io", RING(-34, HI)), (0.60, "io", RING(30, HI)), (0.67, "io", RING(-20, HI)), (0.74, "io", RING(0, HI)), (0.82, "lin", RING(0, HI)), (0.97, "io", RING(0, D(HOME, pel=(0, 6))))),
            impact=0.46, plant=True, still=1.0, fx="hex_all"))
        d["whisper"] = short(clip(1.5, ks_((0.20, "io", RING(0, EAR)), (0.28, "io", RING(14, EAR)), (0.36, "io", RING(-12, EAR)), (0.44, "io", RING(0, D(EAR, head=20))), (0.56, "lin", RING(0, D(EAR, head=20))), (0.64, "snap", RING(0, D(EAR, torso=-3, head=-9))), (0.82, "lin", RING(0, D(EAR, torso=-3, head=-9))), (0.97, "io", RING(0, D(HOME, pel=(0, 6))))),
            impact=0.64, plant=True, still=1.0, fx="buff"))
        OUT_ = dict(HOME, torso=7, head=7, n_at=(288, 268), pel=(8, 9), lean=1)
        d["offer_ahead"] = short(clip(1.25, ks_((0.22, "io", RING(0, D(HOME, torso=1, head=8, n_at=nat(-16, 24), pel=(-3, 9)))), (0.44, "io", RING(0, OUT_)), (0.52, "io", RING(16, OUT_)), (0.60, "io", RING(-12, OUT_)), (0.68, "io", RING(0, OUT_)), (0.80, "lin", RING(0, OUT_)), (0.97, "io", RING(0, D(HOME, pel=(0, 6), lean=0)))), impact=0.46, release=0.44, plant=True, still=1.0, fx="ward"))
        DOWN = dict(HOME, torso=22, head=30, n_at=(258, 292), f_at=fat(-6, 44), pel=(-10, 52))
        # it tolls for her too: the bell against her own heart, and it drives her down
        d["pay"] = short(clip(1.5, ks_((0.22, "io", RING(0, D(HOME, torso=-5, head=-4, n_at=nat(8, 6), pel=(-3, 4)))), (0.34, "lin", RING(0, D(HOME, torso=-5, head=-4, n_at=nat(8, 6), pel=(-3, 4)))), (0.46, "in", RING(0, D(HOME, torso=12, head=22, n_at=(222, 280), pel=(1, 24), f_at=fat(-4, 18)))), (0.66, "lin", RING(0, D(HOME, torso=12, head=22, n_at=(222, 280), pel=(1, 24), f_at=fat(-4, 18)))),
            (0.74, "io", RING(0, D(HOME, torso=9, head=-4, n_at=(222, 278), pel=(0, 20), f_at=fat(-4, 16)))), (0.84, "lin", RING(0, D(HOME, torso=9, head=-4, n_at=(222, 278), pel=(0, 20), f_at=fat(-4, 16)))), (0.97, "io", RING(0, D(HOME, pel=(0, 6))))), impact=0.46, plant=True, still=1.0, fx="buff"))
        DEAD = dict(torso=18, head=32, n_at=(252, 300), f_at=(300, 338), rel=True)
    else:
        M_ = lambda way: ("mirror", way)
        HOME = dict(HOME, f_way=M_(-90))
        G0 = dict(HOME, torso=3, head=9, n_at=nat(-2, 6), pel=(2, 9))
        # she looks in it, turns it, and there is somebody else in it: him. The shield stays at her breast
        d["idle"] = loop(P, 7.6, (0.0, 0.20, D(G0, f_at=fat(-12, 6), f_way=M_(-96), head=3)), (0.28, 0.44, D(G0, f_at=fat(-14, 4), f_way=M_(-112), head=1, torso=5, pel=(4, 11))), (0.52, 0.72, D(HOME, torso=-2, head=-10, n_at=nat(-2, 8), f_at=fat(2, 6), f_way=M_(-74), pel=(-5, 5)), "out"), (0.82, 0.95, D(HOME, torso=0, head=-2, n_at=nat(-2, 6), pel=(-2, 5))))
        BOSS = lambda q, kw: dict(kw, f_at=(296, 246 - q), f_way=M_(-84))
        T0 = D(G0, torso=5, head=8, n_at=nat(4, 4))
        d["act_prick"] = short(clip(2.0, ks_((0.18, "io", BOSS(36, T0)), (0.24, "in", BOSS(0, T0)), (0.32, "io", BOSS(28, T0)), (0.38, "in", BOSS(0, T0)), (0.48, "io", D(HOME, torso=-1, head=-9, pel=(-4, 6), n_at=nat(-2, 6))), (0.78, "lin", D(HOME, torso=-1, head=-9, pel=(-4, 6), n_at=nat(-2, 6))), (0.97, "io", HOME)), plant=True))
        SEE = D(G0, torso=2, head=5, f_at=(302, 240), f_way=M_(-100), n_at=nat(-6, 14), pel=(-4, 9))
        d["act_ear"] = short(clip(3.0, ks_((0.18, "io", SEE), (0.30, "io", D(SEE, f_way=M_(-110), head=0)), (0.40, "io", D(SEE, f_way=M_(-100), head=6)), (0.58, "lin", D(SEE, f_way=M_(-100), head=6)), (0.65, "snap", D(SEE, torso=-4, head=-11, f_at=(308, 236), pel=(-7, 7))), (0.82, "lin", D(SEE, torso=-4, head=-11, f_at=(308, 236), pel=(-7, 7))), (0.97, "io", HOME)), plant=True))
        d["stance_cast"] = loop(P, 2.6, (0.0, 0.40, D(HOME, torso=-3, head=-3, f_at=(326, 196), f_way=M_(-72), n_at=nat(-10, 6), pel=(-3, 9))), (0.52, 0.9, D(HOME, torso=-2, head=-4, f_at=(327, 195), f_way=M_(-69), n_at=nat(-10, 7), pel=(-2, 11))))
        d["stance_guard"] = loop(P, 3.0, (0.0, 0.40, D(HOME, torso=13, head=6, n_at=(280, 274), f_at=(282, 240), f_way=M_(-120), pel=(-9, 24))), (0.52, 0.9, D(HOME, torso=14, head=7, n_at=(281, 276), f_at=(282, 242), f_way=M_(-122), pel=(-10, 27))))
        # drawn in where he can not see it, and turned on him: that is you, in there
        IN_ = D(G0, torso=-7, head=5, f_at=(278, 222), f_way=M_(-116), n_at=nat(-10, 8), pel=(-8, 6), lean=-2)
        AT = D(G0, torso=9, head=-5, f_at=(342, 214), f_way=M_(-62), n_at=nat(-6, 8), pel=(8, 16), lean=3)
        d["stab"] = short(clip(1.1, ks_((0.28, "io", IN_), (0.38, "lin", IN_), (0.47, "in", AT), (0.55, "io", D(AT, f_way=M_(-48))), (0.63, "io", D(AT, f_way=M_(-62))), (0.80, "lin", D(AT, f_way=M_(-62))), (0.97, "io", D(HOME, pel=(0, 6), lean=0))), impact=0.47, plant=True, still=1.0, fx="hex"))
        ks = []
        for i, (a, b) in enumerate(((0.13, 0.22), (0.31, 0.39), (0.48, 0.56))):
            q = D(G0, n_at=nat(4, 2 + 5 * i), torso=4 + 4 * i, head=6, pel=(2 + i, 12 + 7 * i), lean=i)
            ks += ks_((a, "out", dict(q, torso=q["torso"] - 7, f_at=(300, 196 + 6 * i), f_way=M_(-78))), (b, "in", dict(q, f_at=(298, 246 + 6 * i), f_way=M_(-86))))
        ks += ks_((0.66, "io", dict(D(AT, torso=12, pel=(8, 24)))), (0.84, "lin", dict(D(AT, torso=12, pel=(8, 24)))), (0.97, "io", D(HOME, pel=(0, 6), lean=0)))
        d["stab_thrice"] = short(clip(1.6, ks, impact=0.56, plant=True, still=1.0, fx="hex", hits=[0.22, 0.39, 0.56]))
        d["whisper"] = short(clip(1.5, ks_((0.20, "io", SEE), (0.32, "io", D(SEE, f_way=M_(-116), head=0)), (0.42, "io", D(SEE, f_way=M_(-100), head=7)), (0.56, "lin", D(SEE, f_way=M_(-100), head=7)), (0.64, "snap", D(SEE, torso=-4, head=-10, f_at=(308, 236), pel=(-6, 6))), (0.82, "lin", D(SEE, torso=-4, head=-10, f_at=(308, 236), pel=(-6, 6))), (0.97, "io", D(HOME, pel=(0, 6)))),
            impact=0.64, plant=True, still=1.0, fx="buff"))
        OUT_ = D(G0, torso=8, head=6, n_at=(290, 276), f_at=(306, 224), f_way=M_(-84), pel=(8, 10), lean=1)
        d["offer_ahead"] = short(clip(1.2, ks_((0.20, "io", D(G0, torso=-1, head=6, n_at=nat(-12, 6), pel=(-4, 8))), (0.44, "io", OUT_), (0.80, "lin", OUT_), (0.97, "io", D(HOME, pel=(0, 6), lean=0))), impact=0.46, release=0.44, plant=True, still=1.0, fx="ward"))
        DOWN = dict(torso=20, head=24, n_at=(288, 276), f_at=(300, 296), f_way=M_(-110), pel=(-10, 52), rel=True)
        # what it shows her costs her: she looks, and it has her, and she tears herself away from it
        d["pay"] = short(clip(1.5, ks_((0.22, "io", D(SEE, f_at=(302, 238))), (0.34, "io", D(SEE, torso=7, head=7, f_at=(300, 246), pel=(2, 14))), (0.44, "lin", D(SEE, torso=8, head=7, f_at=(300, 247), pel=(3, 15))), (0.50, "snap", D(SEE, torso=-9, head=-16, f_at=(292, 268), f_way=M_(-34), pel=(-10, 9), lean=-3)), (0.60, "lin", D(SEE, torso=-9, head=-16, f_at=(292, 268), f_way=M_(-34), pel=(-10, 9), lean=-3)),
            (0.74, "io", D(SEE, torso=12, head=22, f_at=(306, 262), f_way=M_(-50), pel=(0, 22), lean=0)), (0.86, "lin", D(SEE, torso=12, head=22, f_at=(306, 262), f_way=M_(-50), pel=(0, 22), lean=0)), (0.98, "io", D(HOME, pel=(0, 6)))), impact=0.50, plant=True, still=1.0, fx="buff"))
        DEAD = dict(torso=20, head=34, n_at=(262, 300), f_at=(292, 292), f_way=M_(-30), rel=True)
    if bell:      # the staff is taller than she is: lifted off the stones and drawn in upright before her, it is hardly anywhere else when she has turned
        IN_ = dict(HOME, torso=12, head=10, n_at=nat(-40, 18), f_at=(212, 226), pel=(0, 16))
        d["offer"] = turned(d["offer_ahead"], 0.24, 0.80, bow={"pel": [0, 16], "b": P.b(**IN_)})
    else:
        d["offer"] = turned(d["offer_ahead"])
    d["cower"] = short(clip(1.25, ks_((0.10, "snap", D(HOME, torso=-5, head=-10, pel=(-6, 4))), (0.30, "in", DOWN), (0.38, "out", D(DOWN, pel=(DOWN["pel"][0], DOWN["pel"][1] - 5))), (0.56, "lin", D(DOWN, pel=(DOWN["pel"][0], DOWN["pel"][1] - 5))), (0.64, "io", D(DOWN, head=14, pel=(DOWN["pel"][0], DOWN["pel"][1] - 9))), (0.78, "lin", D(DOWN, head=14, pel=(DOWN["pel"][0], DOWN["pel"][1] - 9))),
        (0.98, "io", D(HOME, pel=(0, 6)))), impact=0.30, plant=True, still=1.0, fx="ward", covers=True))
    # one bare foot up off the cold stones, and the other
    d["act_shift"] = clip(1.9, ks_((0.10, "io", dict(torso=3, head=-2, pel=(-10, 10))), (0.36, "io", dict(torso=3, head=-4, pel=(-10, 9))), (0.48, "io", dict(torso=5, head=-6, pel=(11, 12))), (0.74, "io", dict(torso=5, head=-8, pel=(11, 11))), (0.94, "io", dict(torso=0, head=0, pel=(0, 4)))), plant=True,
        feet={"thigh_f": [[0.10, 0.36, 0, -9 if path == "hexweaver" else -4]], "thigh_n": [[0.50, 0.76, 0, -9 if path == "hexweaver" else -4]]})
    d["scuttle"] = clip(0.8, ks_((0.16, "out", dict(torso=12, head=-4, pel=(2, 26))), (0.32, "out", dict(torso=9, head=-4, off=[-30, -16], pel=(0, 14), lean=-3)), (0.44, "in", dict(torso=13, head=-4, off=[-36, 0], pel=(0, 27), lean=0)), (0.60, "out", dict(torso=9, head=-4, off=[-60, -12], pel=(0, 14), lean=-3)), (0.72, "in", dict(torso=12, head=-6, off=[-66, 0], pel=(0, 24), lean=0)), (0.98, "io", dict(torso=0, head=0, off=[0, 0], pel=(0, 4)))),
        impact=0.3, plant=True, still=1.0, fx="buff", feet={"thigh_n": [[0.14, 0.46, 0, -14], [0.44, 0.74, 0, -12]], "thigh_f": [[0.18, 0.44, 0, -16], [0.46, 0.72, 0, -14]]} if path == "hexweaver" else {"thigh_n": [[0.14, 0.46, 0, -6], [0.44, 0.74, 0, -6]], "thigh_f": [[0.18, 0.44, 0, -6], [0.46, 0.72, 0, -6]]})
    d["death"] = hex_fall(P, DEAD, HOME, bell)
    if path != "hexweaver":      # thrown back from the hips, a whole bare leg stood before their skirts: they give in the back and are pushed along
        H1 = {k: v for k, v in HOME.items() if k not in ("pel", "off", "lean")}
        d["hit"] = clip(0.5, ks_((0.11, "snap", dict(H1, torso=-5, head=-6, pel=(-1, 4), off=[-10, 0])), (0.32, "lin", dict(H1, torso=-5, head=-6, pel=(-1, 4), off=[-10, 0])), (0.92, "io", dict(H1, pel=(0, 2), off=[0, 0]))), plant=True, still=0.8)
        d["hit_heavy"] = clip(1.0, ks_((0.08, "snap", dict(H1, torso=-11, head=-13, pel=(-2, 4), off=[-22, 0], lean=-1)), (0.22, "lin", dict(H1, torso=-11, head=-13, pel=(-2, 4), off=[-26, 0], lean=-1)), (0.46, "io", dict(H1, torso=12, head=10, pel=(2, 9), off=[-26, 0], lean=1)), (0.64, "lin", dict(H1, torso=12, head=10, pel=(2, 9), off=[-26, 0], lean=1)), (0.95, "io", dict(H1, pel=(0, 4), off=[-3, 0], lean=0))), plant=True, still=1.0)
    d["stance_attack"] = poised(d, "stab")
    sets = {"life_stance": {"attack": "stance_attack", "guard": "stance_guard", "cast": "stance_cast"}, "floor": [], "dyn": {"skirt": "skirt", "plait": {"g": 1.0, "z": 0.6, "max": 36.0, "i": 0.35, "f": 1.5}}}
    sets["dyn"].update({"flame%d" % n: {"g": 1.0, "z": 0.7, "max": 180.0, "i": 0.35, "f": 6.0, "free": True} for n in (1, 2, 3)})      # her candles burn upward however she bends, and stream a little as she moves
    d["death"]["hide"] = d["death"].get("hide", []) + [[0.60, 1.01, ["@flame1", "@flame2", "@flame3"]]]      # and go out as she comes down
    if path != "hexweaver":
        sets["gait"] = {"glide": 0, "step": 0.26, "lift": 0.04}
        for k in d["scuttle"]["keys"]:      # she shuffles: half as far
            if "off" in k:
                k["off"] = [round(k["off"][0] * 0.55, 1), round(k["off"][1] * 0.5, 1)]
        for c, v in d.items():      # no thigh is drawn in their skirts: bent lower, or with the hips back, a bare knee stands up out of the cloth like a stump
            if c == "death":
                continue
            for k in v.get("keys", []):
                if bell and "head" in k.get("b", {}) and k["b"]["head"] + k["b"].get("torso", 0) > 6:      # her bare head slides out of the veil if it goes down farther than her back does
                    k["b"]["head"] = round(6 - k["b"].get("torso", 0), 1)
                if "pel" in k:
                    x, y = k["pel"]
                    k["pel"] = [round(x if x > -3 else -3 + 0.3 * (x + 3), 1), round(y if y < 9 else 9 + 0.22 * (y - 9), 1)]
            for w in d.get(c, {}).get("feet", {}).values():
                for q in w:
                    q[3] = round(q[3] * 0.45, 1)
    if bell:
        sets.update({"level": {"staff": 1.0, "handbell": 1.0, "train": 0.75}, "planted": {"staff": [313, 473]}, "lies": {"train": 34}, "lift_in": ["offer", "stab", "stab_thrice", "death"]})
    return d, sets


LEGF, SHF, LEGN, TAIL = 30, 0, 0, 12
def hex_fall(P, dead, home, heap):
    """Already bent, she has not far to go: the other knee, the hand out to stop it, and she is over on her side, drawn up like a child."""
    struck = {k: v for k, v in dict(home, torso=-9, head=-14).items() if k not in ("pel", "off", "lean")}
    knees = {k: v for k, v in dead.items() if k not in ("torso", "head")}
    lie = dict(dead, torso=10, head=18)
    if "pin" in P.B and not heap:
        lie = dict({k: v for k, v in lie.items() if k not in ("f_at", "f_way")}, f="floor", f_way=("mirror", 7) if "mirror" in P.B else ("pin", 2))
    if heap:      # her veil is one piece with her back, and its tail stood up like a fin when she lay on her face: she is knocked back, hangs on the staff while her knees go, and falls back on to it
        hang = dict(home, torso=10, head=18, f_at=(306, 250), n_at=(232, 268))
        ks = [(0.06, "snap", dict(struck, pel=(-6, 4), off=[-12, 0], lean=-5)), (0.18, "io", dict(hang, torso=4, head=10, pel=(4, 10), off=[-6, 0], lean=0)), (0.34, "io", dict(hang, pel=(6, 34), off=[-4, 0], lean=2)), (0.42, "io", dict(hang, torso=5, head=8, pel=(2, 36), off=[-6, 0], lean=-1))]
        bow_ = {k: v for k, v in dict(hang, torso=-2, head=-4).items() if k != "f_at"}
        down = dict(torso=2, head=-4, f=(122, 168), n_at=(226, 262), rel=True)
        ks += goes_over(P, dict(bow_, f_at=(302, 262)), down, 96, -3, -99, flung=dict(f=(-28, -48)))
        for t, e, k in ks:
            w = 0.0 if t < 0.5 else min(1.0, dict(TOPPLE).get(t, 1.0))
            k.update(handbell=round(-70 * w, 1))
        ks_ = keys(P, *ks)
        for k in ks_:      # (the train lies where it lay until it is drawn after her)
            b = k.get("b", {})
            b["train"] = round((k.get("lean", 0) + b.get("torso", 0)) * 0.75 * min(1.0, max(0.0, (k["t"] - 0.44) / 0.14)), 1)
        c = grounded(P, clip(2.4, ks_, free=True, hold=True, still=1.0, drops=True, folds={"torso": 1, "skirt": 1, "train": 1}), soft=("train",))
        c["topples"] = {"staff": [0.46, 0.74, 91]}      # she lets go of it, and it goes over the other way
        for k in c["keys"]:      # the tail of it crumples under her: what would stand under the floor is cut there
            if "off" in k:
                k["off"][1] = round(k["off"][1] + TAIL * min(1.0, max(0.0, (k["t"] - 0.64) / 0.08)), 1)
            w = min(1.0, max(0.0, (k["t"] - 0.60) / 0.12))
            if "b" in k: k["b"].update(thigh_f=round(k["b"].get("thigh_f", 0) + LEGF * w, 1), shin_f=round(k["b"].get("shin_f", 0) + SHF * w, 1), thigh_n=round(k["b"].get("thigh_n", 0) + LEGN * w, 1))
        return c
    if P.key == "hexweaver__mirrorhex":
        return huddle(P, knees, struck)
    return fall_man(P, lie, knees, struck, back=-50, legs=((146, 178, 60), (160, 184, 66)))


def huddle(P, knees, struck):
    """Her skirt is one stiff bell: tipped over with her it stood on its edge like a bale of cloth, for good. She never goes over: down on one knee, on both, she hangs there, and folds over them until her brow is on
    the stones, the hand with the glass out before her."""
    S1, S2 = dict(ln=(82, 138, 66), lf=(24, 96, 6)), dict(ln=(92, 176, 138), lf=(84, 172, 130))
    q = {k: v for k, v in knees.items() if k not in ("f_at", "f_way", "n_at")}
    ks = [(0.06, "snap", dict(struck, pel=(-5, 2), off=[-12, 0], lean=-5)), (0.17, "io", dict(knees, torso=5, head=12, off=[-10, 0], lean=0, **S1)), (0.24, "io", dict(knees, torso=7, head=17, off=[-9, 0], lean=0, ln=(92, 176, 138), lf=(6, 92, 2))),
          (0.34, "in", dict(knees, torso=8, head=20, off=[-8, 0], lean=0, **S2)), (0.40, "out", dict(knees, torso=14, head=26, off=[-8, 0], lean=0, **S2)), (0.50, "lin", dict(knees, torso=17, head=30, off=[-8, 0], lean=1, **S2))]
    for t, e, a, h, n, f, w in ((0.58, "lin", 32, 50, (80, 50), (54, 20), -10), (0.64, "lin", 52, 78, (84, 46), (52, 18), -6), (0.68, "lin", 63, 98, (86, 38), (34, 2), 2), (0.72, "out", 60, 90, (84, 42), (36, 4), 4), (0.79, "io", 63, 98, (86, 38), (34, 2), 2), (1.0, "lin", 63, 98, (86, 38), (34, 2), 2)):
        ks.append((t, e, dict(q, torso=a, head=h, n=n, f=f, f_way=("mirror", w), off=[-8 - 22 * min(1, (t - 0.5) / 0.19), 0], lean=4, **S2)))
    return grounded(P, clip(2.4, keys(P, *ks), free=True, hold=True, still=1.0, drops=True, folds=cut_at(P)), kneels=(0.17, 1.2))


# ------------------------------------------------------------------ the Alchemist
def step_aside(P, arms, far=-46, dur=0.85, lift=1.0):
    """Out of the way, on his own feet: the knees give, one foot goes, then the other, and he is standing somewhere else; then back."""
    A = dict(arms)
    return short(clip(dur, keys(P, (0.14, "out", D(A, torso=4, head=0, pel=(6, 17))), (0.34, "io", D(A, torso=-3, head=2, off=[far * 0.6, -7], pel=(-4, 8), lean=-2)), (0.46, "in", D(A, torso=5, head=-1, off=[far, 0], pel=(-3, 20), lean=0)), (0.66, "lin", D(A, torso=4, head=-2, off=[far, 0], pel=(-3, 15), lean=0)),
        (0.97, "io", D(A, torso=0, head=0, off=[0, 0], pel=(0, 3)))), impact=0.3, plant=True, still=1.0, fx="buff", feet={"thigh_n": [[0.10, 0.36, 0, -15 * lift], [0.70, 0.86, 0, -9 * lift]], "thigh_f": [[0.24, 0.48, 0, -17 * lift], [0.80, 0.96, 0, -9 * lift]]}))


OVER = {"@upperarm_f": 35.1, "@forearm_f": 35.25, "@flask": 35.6, "@hand_f": 35.75}      # the far arm before his apron, and behind his head


def alchemist(key):
    """A big-handed man with something dangerous in a small bottle. One hand is the bottle's; the other is each one's own: on his hip, on a staff that stands, on a cane, or it carries a brazier that
    hangs plumb whatever he does. The plague doctor's coat is two stiff pieces to the floor: he hardly bends in it."""
    P = Poses(key)
    path = key.split("__")[-1]
    base, staff, cane, pot = path == "alchemist", path == "apothecary", path == "plaguewright", path == "transmuter"
    behind = {"@upperarm_f": -0.9, "@forearm_f": -0.8, "@flask": -0.7, "@hand_f": -0.6, **({"@vial": -0.7} if pot else {})}      # his far arm, thrown back: behind what he has on his back, not before it
    over_ = dict(OVER, **{"@vial": 35.6}) if pot else OVER
    n0, f0 = tuple(P.piv("hand_n")), tuple(P.piv("hand_f"))
    REST = {"alchemist": dict(n=(114, 56)), "apothecary": dict(n_at=n0), "plaguewright": dict(n_at=n0, n_way=("cane", 47)), "transmuter": dict(n_at=n0)}[path]

    plain = []      # not empty: what follows is thrown, and the Transmuter does it with a plain flask out of his pouch ("vial"), which hangs in his fist like anybody's

    def W(n=None, **kw):
        """A pose: n is the free hand's part in it, which only the one whose hand is free plays; the others hold what they hold."""
        k = dict(REST)
        if base and n:
            k = dict(n)
        if pot and "pel" in kw:      # the brazier goes with him
            k = dict(n_at=(n0[0] + kw["pel"][0], n0[1] + 0.6 * kw["pel"][1]))
        if cane:
            kw = dict(kw)
            for a, q in (("torso", 0.65), ("lean", 0.2)):
                if a in kw: kw[a] = round(kw[a] * q, 1)
            if "pel" in kw: kw["pel"] = (kw["pel"][0], round(kw["pel"][1] * 0.35, 1))
            k = dict(n_at=(n0[0] + kw.get("pel", (0, 0))[0] + 1.2 * kw.get("torso", 0), n0[1]), n_way=("cane", 47))
        k.update(kw)
        if pot and plain and "f_way" in k:
            k["f_way"] = ("vial", k["f_way"][1])
        elif pot and "f_way" in k:      # his is an alembic, its copper head above the hand: it is tipped, never turned over (what `way` says is meant for a plain flask hanging from its neck at 78)
            k["f_way"] = ("flask", GLASS + max(-52, min(40, (k["f_way"][1] - 78 + 180) % 360 - 180)))
        return k
    from fk import _ang
    tp, fp = P.tip("flask"), P.piv("flask")
    GLASS = _ang((tp[0] - fp[0], tp[1] - fp[1]))
    HANG = ("flask", 78)
    HOME = W(torso=0, head=0, f_at=f0)
    HZ = lambda x, y: dict(f_at=(x, y))
    EAR = dict(f=(-148, -116), f_way=("flask", -70))      # back behind his ear
    BELT = dict(f=(106, 146), f_way=("flask", 96))        # the pouch on his far hip, where the body hides it
    d = {}
    if not base:
        # he swirls it, out of habit, his eyes on it; the weight goes over onto the other leg, and he looks up at them
        ks = []
        for i, (x, y) in enumerate([(0, 0), (7, 3), (3, 9), (-5, 4)] * 2):
            ks += keys(P, (round(0.02 + 0.045 * i, 3), "io", W(torso=1, head=12, f_at=(286 + x, 228 + y), pel=(-6, 4))))
        ks += keys(P, (0.42, "lin", W(torso=1, head=12, f_at=(286, 228), pel=(-6, 4))), (0.52, "io", W(torso=4, head=-4, f_at=(290, 250), pel=(9, 8))), (0.70, "lin", W(torso=4, head=-5, f_at=(290, 250), pel=(9, 8))), (0.80, "io", W(torso=-2, head=-8, f_at=(284, 238), pel=(-3, 3))), (0.93, "lin", W(torso=-2, head=-8, f_at=(284, 238), pel=(-3, 3))))
        d["idle"] = clip(8.4, ks, loop=True, plant=True)
        d["act_light"] = short(clip(2.6, keys(P, (0.2, "io", W(torso=-3, head=-9, f_at=(268, 130), f_way=HANG, pel=(-2, 2))), (0.38, "lin", W(torso=-3, head=-9, f_at=(268, 130), f_way=HANG, pel=(-2, 2))), (0.48, "io", W(torso=-3, head=-7, f_at=(266, 128), f_way=("flask", 104), pel=(-2, 2))), (0.64, "lin", W(torso=-3, head=-7, f_at=(266, 128), f_way=("flask", 104), pel=(-2, 2))), (0.90, "io", HOME)), plant=True))
    if base:      # the near arm hangs as it is drawn: bent any further its elbow went over to the other side in two frames
        c = json.load(open(os.path.join(OUT, "hero_alchemist.json")))["idle"]
        for i, k in enumerate(c["keys"]):
            if "upperarm_n" in k.get("b", {}):
                k["b"].update(upperarm_n=-3.1 + 2 * (i % 2), forearm_n=6.4 - 2 * (i % 2))
        d["idle"] = c
        # the still on his back is nudged with the elbow, twice, and has time for it: thrown up in a seventh of a second it was a wing
        c = json.load(open(os.path.join(OUT, "hero_alchemist.json")))["act_still"]
        when = {0.43: 0.46, 0.5: 0.56, 0.55: 0.66, 0.6: 0.72, 0.74: 0.83, 0.92: 0.95}
        for k in c["keys"]:
            if k["t"] in when and not c.get("slowed"):
                k["t"] = when[k["t"]]
                if k["e"] == "in": k["e"] = "io"
            if "upperarm_n" in k.get("b", {}) and k["b"]["upperarm_n"] > 30:
                k["b"].update(upperarm_n=30.0, forearm_n=-46.0)
        c["slowed"] = True
        d["act_still"] = c
    # it fizzed: held off from him, his face turned from it; nothing happened
    OFF_ = W(torso=-7, head=-13, f=(18, -6), f_way=HANG, pel=(-10, 5), lean=-2, n=dict(n=(98, 20)))
    d["act_fizz"] = short(clip(2.2, keys(P, (0.11, "snap", OFF_), (0.52, "lin", OFF_), (0.64, "io", W(torso=2, head=6, f=(30, -10), f_way=HANG, pel=(-3, 4), lean=0)), (0.82, "lin", W(torso=2, head=6, f=(30, -10), f_way=HANG, pel=(-3, 4), lean=0)), (0.97, "io", HOME)), plant=True))
    # his neck, after a day under the load: right back, and right down, and a shoulder rolled after it
    d["act_neck"] = clip(2.6, keys(P, (0.20, "io", W(torso=-5, head=-24, f_at=(284, 250), pel=(-4, 1), n=dict(n=(140, 70)))), (0.40, "lin", W(torso=-5, head=-25, f_at=(284, 250), pel=(-4, 1), n=dict(n=(140, 70)))), (0.58, "io", W(torso=7, head=22, f_at=(284, 256), pel=(3, 6), n=dict(n=(96, 44)))), (0.76, "lin", W(torso=7, head=22, f_at=(284, 256), pel=(3, 6), n=dict(n=(96, 44)))), (0.95, "io", HOME)), plant=True)
    if staff:      # a sniff of it, and his head goes back: not yet
        d["act_still"] = short(clip(2.8, keys(P, (0.20, "io", W(torso=3, head=12, f_at=(272, 190), f_way=HANG, pel=(2, 4))), (0.38, "lin", W(torso=4, head=15, f_at=(270, 190), f_way=HANG, pel=(2, 4))), (0.44, "snap", W(torso=-6, head=-15, f_at=(286, 204), f_way=HANG, pel=(-7, 2))), (0.64, "lin", W(torso=-6, head=-15, f_at=(286, 204), f_way=HANG, pel=(-7, 2))), (0.90, "io", HOME)), plant=True))
    elif cane:      # the cane twice on the stones; the beak goes down to the flask, slowly, and up
        TAP = lambda y: dict(n_at=(n0[0] + 8, n0[1] + y), n_way=("cane", 66))
        q = lambda y, **kw: D(W(**kw), **TAP(y))
        d["act_still"] = short(clip(3.2, keys(P, (0.12, "io", q(-12, torso=-2, head=-3, f_at=f0)), (0.18, "in", q(8, torso=1, head=2, f_at=f0)), (0.27, "io", q(-10, torso=-2, head=-3, f_at=f0)), (0.33, "in", q(8, torso=1, head=2, f_at=f0)), (0.54, "io", W(torso=3, head=17, f_at=(284, 226))), (0.78, "lin", W(torso=3, head=18, f_at=(284, 226))), (0.96, "io", HOME)), plant=True))
    elif pot:      # the brazier is brought up before him and blown on, and let down again
        UPN = dict(n_at=(222, 236))
        d["act_still"] = short(clip(3.4, keys(P, (0.24, "io", D(W(torso=3, head=10, f_at=(292, 252)), **UPN)), (0.32, "io", D(W(torso=-1, head=2, f_at=(292, 252)), **UPN)), (0.40, "io", D(W(torso=7, head=17, f_at=(292, 254)), **UPN)), (0.62, "lin", D(W(torso=7, head=18, f_at=(292, 254)), **UPN)), (0.70, "io", D(W(torso=0, head=-4, f_at=(292, 250)), **UPN)), (0.80, "lin", D(W(torso=0, head=-4, f_at=(292, 250)), **UPN)), (0.98, "io", HOME)), plant=True,
            cues=[{"t": 0.42, "till": 0.62, "every": 0.08, "do": "sparks", "on": "crucible", "at": [124, 338], "size": 20, "way": [0.3, -1], "go": 40, "for": 0.6}]))
    d["stance_attack"] = loop(P, 2.8, (0.0, 0.42, W(torso=-7, head=4, pel=(-9, 8), n=dict(n=(70, 4)), **EAR)), (0.54, 0.9, W(torso=-6, head=3, pel=(-8, 10), n=dict(n=(69, 3)), **EAR)), z=[[0.0, 1.0, behind]])
    d["stance_cast"] = loop(P, 2.8, (0.0, 0.42, W(torso=-2, head=-4, pel=(-2, 5), f_at=(270, 138), f_way=HANG, n=dict(n_at=(232, 226)))), (0.54, 0.9, W(torso=-1, head=-5, pel=(-2, 7), f_at=(271, 136), f_way=HANG, n=dict(n_at=(232, 226)))))
    d["stance_guard"] = loop(P, 3.4, (0.0, 0.42, W(torso=11, head=2, pel=(-6, 4), f_at=(242, 257), f_way=HANG, n=dict(n_at=(200, 232)))), (0.54, 0.9, W(torso=12, head=1, pel=(-6, 6), f_at=(242, 259), f_way=HANG, n=dict(n_at=(200, 233)))), z=[[0.0, 1.0, over_]], z_on=0.05)
    # the next flask: his hand goes round to the pouch on his far hip, where the body hides it, and only when the thrown one has burst does it come out with it
    again = lambda t, t2: keys(P, (t, "io", W(torso=5, head=3, pel=(-3, 8), off=[2, 0], lean=0, **BELT)), (t + 0.06, "lin", W(torso=5, head=3, pel=(-3, 8), off=[2, 0], lean=0, **BELT)), (t2, "io", D(HOME, pel=(0, 4), off=[0, 0], lean=0)))
    # weighed once in the hand, back behind his ear with the front foot up, and over the top. (His good glass goes into the pouch first and a plain one comes out: the Transmuter)
    pre = keys(P, (0.11, "io", W(torso=4, head=4, pel=(0, 8), **BELT)), (0.13, "lin", W(torso=4, head=4, pel=(0, 8), **BELT))) if pot else keys(P, (0.07, "io", W(torso=3, head=3, pel=(0, 9), f_at=(276, 268), f_way=HANG)))
    BK0 = W(torso=-12, head=5, pel=(-14, 6), lean=-3, n=dict(n=(70, 10)), **EAR)
    plain.append(1)
    BK = W(torso=-12, head=5, pel=(-14, 6), off=[-6, 0], lean=-3, n=dict(n=(70, 10)), **EAR)
    GO = W(torso=11, head=-6, pel=(16, 17), off=[14, 0], lean=5, f=(-20, -6), f_way=("flask", 10), n=dict(n=(130, 80)))
    THRU = W(torso=16, head=-7, pel=(18, 21), off=[14, 0], lean=6, f=(48, 64), f_way=("flask", 90), n=dict(n=(134, 86)))
    d["throw"] = short(clip(1.7, pre + keys(P, (0.22, "io", BK), (0.27, "lin", BK), (0.30, "in", W(torso=2, head=0, pel=(2, 9), off=[4, 0], lean=1, f=(-84, -60), f_way=("flask", -40), n=dict(n=(100, 46)))), (0.335, "lin", GO), (0.39, "out", THRU), (0.49, "lin", THRU)) + again(0.64, 0.95),
        impact=0.335, release=0.332, plant=True, still=1.0, fx="flask", hide=[[0.11 if pot else 0.333, 0.70, ["@flask"]]], z=[[0.13, 0.30, behind]], feet={"thigh_f": [[0.15, 0.33, 7, -12]]}))
    # a big one: down between his knees with both hands if he has them, a turn of the back, and up and out from the hips onto his toes
    DN_ = W(torso=18, head=-13, pel=(-13, 36), off=[-6, 0], lean=-1, f_at=(226, 356), f_way=("flask", 100), n=dict(n_at=(208, 350)))
    SL = W(torso=-4, head=-6, pel=(17, 6), off=[18, 0], lean=4, f=(14, -14), f_way=("flask", 20), n=dict(n=(30, -6)))
    END = W(torso=-12, head=-10, pel=(20, 3), off=[20, 0], lean=4, f=(-40, -62), f_way=("flask", -20), n=dict(n=(62, 16)))
    if cane:      # his robe has one side and no back: gone forward over his front foot, his whole hind leg stood outside behind it. He stays over his feet and his arm does it
        DN_ = D(DN_, torso=9, pel=(-5, 11), off=[0, 0], f_at=(240, 318))
        SL = D(SL, torso=0, pel=(5, 6), off=[6, 0], lean=2)
        END = D(END, torso=-4, pel=(6, 3), off=[6, 0], lean=2)
    d["heave"] = short(clip(2.1, (pre if pot else keys(P, (0.09, "io", W(torso=5, head=3, pel=(2, 10), f_at=(262, 296), f_way=HANG, n=dict(n_at=(214, 286)))))) + keys(P, (0.24, "io", DN_), (0.32, "lin", D(DN_, pel=(DN_["pel"][0], DN_["pel"][1] + 2))), (0.365, "in", W(torso=8, head=-7, pel=(4, 18), off=[6, 0], lean=2, f_at=(276, 300), f_way=("flask", 70), n=dict(n_at=(232, 290)))), (0.405, "lin", SL), (0.45, "out", END), (0.56, "lin", END)) + again(0.70, 0.96),
        impact=0.405, release=0.40, plant=True, still=1.0, fx="flask", z=[[0.16 if pot else 0.06, 0.42, over_]], hide=[[0.11 if pot else 0.402, 0.75, ["@flask"]]], big=True, feet={} if cane else {"thigh_n": [[0.33, 0.48, 11, -10]]}))
    # underhand: back along his thigh, past the knee, and it opens at the height of his hip
    LB = W(torso=12, head=-7, pel=(-9, 15), off=[-4, 0], lean=-1, f=(124, 108), f_way=("flask", 100), n=dict(n=(92, 24)))
    LR = W(torso=6, head=-7, pel=(8, 9), off=[7, 0], lean=1, f=(56, 10), f_way=("flask", 30), n=dict(n=(126, 74)))
    LE = W(torso=-3, head=-11, pel=(10, 2), off=[8, 0], lean=1, f=(20, -26), f_way=("flask", 0), n=dict(n=(134, 84)))
    d["lob"] = short(clip(1.9, pre + keys(P, (0.22, "io", LB), (0.27, "lin", LB), (0.335, "in", LR), (0.40, "out", LE), (0.52, "lin", LE)) + again(0.70, 0.96),
        impact=0.335, release=0.332, plant=True, still=1.0, fx="flask_high", z=[[0.16 if pot else 0.05, 0.36, over_]], hide=[[0.11 if pot else 0.334, 0.75, ["@flask"]]]))
    plain.clear()
    # the neck of it at his mouth and the fat end up; two swallows; his sleeve. The doctor takes it in under his beak
    MOUTH = dict(f_at=(252, 178) if cane else (224, 160) if staff else (238, 197) if pot else (222, 160), f_way=("flask", -58))
    DR = lambda h, **kw: W(torso=-4, head=h, pel=(0, 2), n=dict(n=(112, 58)), **dict(MOUTH, **kw))
    if pot:      # out of a plain one from his pouch: he put the copper head of the still in his mouth
        plain.append(1)
        MOUTH.update(f_at=(232, 168))
    d["drink"] = short(clip(1.45, (keys(P, (0.07, "io", W(torso=3, head=3, pel=(0, 6), **BELT)), (0.10, "lin", W(torso=3, head=3, pel=(0, 6), **BELT))) if pot else []) + keys(P, (0.22, "io", DR(-10)), (0.32, "io", DR(-20)), (0.40, "io", DR(-16)), (0.48, "io", DR(-22)), (0.56, "io", DR(-17)), (0.66, "io", DR(-22)), (0.78, "io", W(torso=3, head=8, f_at=(276, 250), f_way=HANG, pel=(0, 6))), (0.97, "io", HOME)), impact=0.44, plant=True, still=1.0, fx="buff", z=[[0.06, 0.74, over_]]))
    if pot:
        d["drink"].update(hide=[[0.08, 0.84, ["@flask"]]], show=[[0.08, 0.84, ["@vial"]]])
        plain.clear()
    # to a friend: a soft one, underhand, out of an open hand
    plain.append(1)
    PG = W(torso=6, head=3, pel=(8, 6), lean=1, f=(48, -8), f_way=("flask", 40), n=dict(n=(120, 66)))
    d["pour_ahead"] = short(clip(1.6, (pre if pot else []) + keys(P, (0.18, "io", W(torso=3, head=8, pel=(-4, 8), f_at=(262, 300), f_way=HANG)), (0.24, "lin", W(torso=3, head=8, pel=(-4, 8), f_at=(262, 300), f_way=HANG)), (0.34, "io", PG), (0.41, "out", D(PG, f=(30, -24))), (0.54, "lin", D(PG, f=(30, -24)))) + again(0.70, 0.96),
        impact=0.34, release=0.33, plant=True, still=1.0, fx="flask_ally", hide=[[0.11 if pot else 0.335, 0.75, ["@flask"]]]))
    plain.clear()
    # to a friend behind him: a soft one over his shoulder, from low before him up past his face, and it leaves the hand as it goes back (turned round he was another picture in one frame: strap, satchel, sword on the other side)
    plain.append(1)
    PB = W(torso=-5, head=-8, pel=(-7, 4), lean=-1, f=(-92, -104), f_way=("flask", -130), n=dict(n=(112, 58)))
    PE = D(PB, f=(-128, -152), torso=-7, head=-10, pel=(-9, 4))
    d["pour"] = short(clip(1.8, (pre if pot else []) + keys(P, (0.18, "io", W(torso=5, head=8, pel=(3, 10), f_at=(262, 300), f_way=HANG)), (0.25, "lin", W(torso=5, head=8, pel=(3, 10), f_at=(262, 300), f_way=HANG)), (0.31, "in", W(torso=0, head=-2, pel=(-2, 6), f=(-10, -30), f_way=("flask", -30), n=dict(n=(116, 62)))), (0.36, "lin", PB), (0.43, "out", PE), (0.55, "lin", PE)) + again(0.72, 0.96),
        impact=0.36, release=0.355, plant=True, still=1.0, fx="flask_ally", hide=[[0.11 if pot else 0.357, 0.77, ["@flask"]]]))
    plain.clear()
    if pot:
        for c in ("throw", "heave", "lob", "pour_ahead", "pour"):
            d[c]["show"] = [[0.12, round(d[c]["release"] + 0.001, 4), ["@vial"]]]
    # the stopper out and the breath of it fanned at them, twice; who has no free hand blows across it
    FL = dict(f_at=(296, 214), f_way=("flask", 66))
    IN_, OU = dict(n_at=(216, 214)), dict(n_at=(262, 206))
    FO = FL if base else dict(f_at=(322, 196), f_way=("flask", 122))      # his other hand is taken: he swings the open flask at them by its neck, twice, from his belt up and out, and the mouth of it after them
    d["waft"] = short(clip(1.5, keys(P, (0.20, "io", W(torso=-5, head=-6, pel=(-5, 3), n=IN_, **(FL if base else dict(f_at=(252, 272), f_way=("flask", 58))))), (0.32, "out", W(torso=6, head=8, pel=(7, 6), n=OU, **FO)), (0.42, "io", W(torso=0, head=0, pel=(0, 4), n=IN_, **(FL if base else dict(f_at=(262, 262), f_way=("flask", 60))))), (0.54, "out", W(torso=7, head=9, pel=(8, 7), n=OU, **FO)), (0.78, "lin", W(torso=7, head=9, pel=(8, 7), n=OU, **FO)), (0.97, "io", HOME)),
        impact=0.34, release=0.32, plant=True, still=1.0, fx="hex"))
    # beside his ear, hard, three times, and he holds it there to hear it
    SH = lambda y, w, **kw: W(**dict(dict(torso=-3, head=-3, pel=(0, 3), f_at=(264, 148 + y), f_way=("flask", w), n=dict(n=(112, 58))), **kw))
    ks = [(0.16, "io", SH(0, 78))]
    for i in range(3):
        ks += [(0.22 + 0.10 * i, "in", SH(20, 100, torso=1, pel=(0, 7))), (0.27 + 0.10 * i, "out", SH(-6, 62, torso=-3, pel=(0, 2)))]
    d["shake"] = short(clip(1.5, keys(P, *ks, (0.56, "io", SH(0, 78, head=-9, torso=-4)), (0.80, "lin", SH(0, 78, head=-9, torso=-4)), (0.97, "io", HOME)), impact=0.42, plant=True, still=1.0, fx="buff", z=[[0.05, 1.0, over_]]))
    # no throwing this one: he takes it by the neck and brings the fat end down on them, and there is only the neck left
    HIT = W(torso=14, head=-7, pel=(18, 20), lean=5, f=(-8, 10), f_way=("flask", 20), n=dict(n=(132, 84)))
    d["bottle_swing"] = short(clip(1.45, pre + keys(P, (0.24, "io", D(BK0, off=[0, 0])), (0.32, "lin", D(BK0, off=[0, 0])), (0.36, "in", W(torso=2, head=0, pel=(2, 10), lean=1, f=(-84, -60), f_way=("flask", -60), n=dict(n=(100, 46)))), (0.40, "lin", D(HIT, torso=11)), (0.45, "out", HIT), (0.56, "lin", HIT)) + again(0.74, 0.96),
        impact=0.40, plant=True, still=1.0, fx="melee", z=[[0.05, 0.37, over_]], dash=[0.16, 0.40, 0.57, 0.80], aim=0.16, hide=[[0.41, 0.78, ["@flask"]]], strike={"bone": "flask", "at": [298, 262]}))
    if not base or True:
        d["hunch"] = short(clip(1.1, keys(P, (0.24, "out", W(torso=14, head=8, pel=(-6, 9), f_at=(232, 262), f_way=HANG, n=dict(n_at=(200, 226)))), (0.34, "io", W(torso=12, head=8, pel=(-6, 5), f_at=(232, 256), f_way=HANG, n=dict(n_at=(200, 226)))), (0.76, "lin", W(torso=12, head=8, pel=(-6, 5), f_at=(232, 256), f_way=HANG, n=dict(n_at=(200, 226)))), (0.97, "io", HOME)),
            impact=0.24, plant=True, still=1.0, fx="ward", z=[[0.05, 0.95, over_]]))
    d["sidestep"] = step_aside(P, W(f_at=f0) if not (staff or pot) else D(REST, f_at=f0))
    BK2 = W(torso=-9, head=-13, f=(20, -30), f_way=HANG, pel=(-8, 5), off=[-24, 0], lean=-5, n=dict(n=(140, 90)))
    if not base:
        d["hit"] = clip(0.55, keys(P, (0.10, "snap", W(torso=-6, head=-5, f_at=(284, 226), f_way=HANG, pel=(-4, 4), off=[-10, 0], lean=-2)), (0.32, "lin", W(torso=-6, head=-4, f_at=(284, 226), f_way=HANG, pel=(-4, 4), off=[-10, 0], lean=-2)), (0.92, "io", D(HOME, off=[0, 0], pel=(0, 2), lean=0))), plant=True, still=0.8)
        d["hit_heavy"] = clip(1.0, keys(P, (0.08, "snap", BK2), (0.22, "lin", D(BK2, off=[-27, 0])), (0.46, "io", W(torso=8, head=9, f_at=(274, 268), f_way=HANG, pel=(3, 19), off=[-27, 0], lean=0)), (0.62, "lin", W(torso=8, head=9, f_at=(274, 268), f_way=HANG, pel=(3, 18), off=[-27, 0], lean=0)), (0.95, "io", D(HOME, off=[-3, 0], pel=(0, 3), lean=0))), plant=True, still=1.0)
    HANDS = {"alchemist": (dict(n_at=(170, 286)), dict(n_at=(160, 290)), {}), "apothecary": (dict(n_at=(206, 243)), dict(n_at=(214, 256)), {"staff": 84}), "plaguewright": (dict(n_at=(190, 290), n_way=("cane", 30)), dict(n_at=(200, 290), n_way=("cane", 4)), {}), "transmuter": (dict(n_at=(128, 290)), dict(n_at=(140, 292)), {})}[path]
    KN, LY = dict(f_at=(262, 290), rel=True, **HANDS[0]), dict(torso=2, head=-34 if cane else 6, f="floor", f_way=("flask", 4), **HANDS[1])
    ST = W(torso=-8, head=-12, f_at=(286, 214), n=dict(n=(130, 80)))
    for a in ("pel", "off", "lean"): ST.pop(a, None)
    if cane:
        d["death"] = fall(P, LY, KN, struck=ST, gives=15)
    else:
        d["death"] = fall_man(P, LY, KN, ST)
        for k in d["death"]["keys"]:
            for b, v in HANDS[2].items():
                if "b" in k:
                    k["b"][b] = round(v * dict(TOPPLE).get(k["t"], 0.0 if k["t"] < 0.5 else 1.0), 1)
    sets = {}
    if staff:
        d["death"]["topples"] = {"staff": [0.44, 0.70, -88]}      # he lets go of it and it goes over behind him
        for k in d["bottle_swing"]["keys"]:      # he takes it up off the stones when he runs, slanted (it skated along upright beside him)
            if "b" in k and 0.15 < k["t"] < 0.75:
                k["b"]["staff"] = -16; k["s"] = {"staff": [0, -26]}
        for k in d["sidestep"]["keys"]:
            if "b" in k and 0.1 < k["t"] < 0.8:
                k["b"]["staff"] = -8; k["s"] = {"staff": [0, -18]}
        sets = {"level": {"staff": 1.0}, "planted": {"staff": [193, 474]}, "lift_in": ["sidestep"], "floor": []}
    if cane:
        still = {"g": 0.15, "z": 0.7, "max": 4.0, "i": 0.1, "f": 1.5}      # two stiff pieces to the floor: swung like cloth the front one stood out as a plank
        sets = {"gait": {"glide": 1}, "level": {}, "floor": ["skirt"], "dyn": {"apron": still, "skirt": still}}
    if pot:
        sets = {"level": {"crucible": 1.0}, "throws": "res://assets/art/rigs_li/alchemist/18_flask.webp"}
    sets["life_stance"] = {"attack": "stance_attack", "guard": "stance_guard", "cast": "stance_cast"}
    return d, sets


# ------------------------------------------------------------------ the Pursuivant
COATB, COATN = 24, 8
def pursuivant(key):
    """A hunter of men. The bow is never quite down; he stands behind somebody, so while he waits its nose is over that man's shoulder and not in his back. His hat, hood and collar are one piece: the
    cheek can not come down to the stock, the stock is brought up to the cheek. The far hand keeps to the fore-end by itself (grips), but where a clip lets it go it does something."""
    P = Poses(key)
    if key.endswith("inquisitor"):
        P.sinks = 0.4
    path = key.split("__")[-1]
    bow = lambda w: ("crossbow", w)
    PORT = dict(torso=0, head=2, n_at=(204, 272), n_way=bow(-50), pel=(-2, 4))
    AIM = dict(torso=-1, head=7, n_at=(250, 168), n_way=bow(-3), pel=(-4, 7))
    HIP = dict(torso=3, head=-2, n_at=(212, 286), n_way=bow(14))       # held in one hand, nose down a little, while the other is busy
    HOME = dict(torso=0, head=0, n_at=(216, 281), n_way=bow(-24))
    d = {}
    # along them, one at a time, over the shoulder of whoever is before him: his eyes go first, then the bow; he is never still for long
    d["idle"] = loop(P, 8.0, (0.0, 0.10, PORT), (0.15, 0.17, D(PORT, head=-7)), (0.22, 0.33, D(PORT, torso=3, head=-5, n_at=(210, 268), n_way=bow(-42), pel=(5, 7)), "out"), (0.40, 0.42, D(PORT, torso=3, head=8, n_at=(210, 268), n_way=bow(-42), pel=(5, 8))),
                     (0.47, 0.60, D(PORT, torso=5, head=5, n_at=(216, 264), n_way=bow(-36), pel=(8, 10)), "out"), (0.68, 0.70, D(PORT, torso=-2, head=-9, pel=(-6, 5))), (0.76, 0.92, D(PORT, torso=-3, head=-4, n_at=(200, 274), n_way=bow(-56), pel=(-8, 3)), "out"))
    d["act_sight"] = short(clip(3.0, keys(P, (0.18, "io", AIM), (0.34, "lin", D(AIM, n_way=bow(-4))), (0.42, "io", D(AIM, torso=1, n_way=bow(-7), pel=(-1, 8))), (0.64, "lin", D(AIM, torso=1, n_way=bow(-7), pel=(-1, 8))), (0.92, "io", D(HOME, pel=(0, 0)))), plant=True))
    # a finger to the string, and his ear to it: the note of it is right
    TR = dict(torso=6, head=16, n_at=(222, 286), n_way=bow(-14), pel=(1, 7))
    PL = lambda dy, h: D(TR, head=h, f_at=(312 - dy * 0.3, 262 + dy))
    d["act_string"] = short(clip(2.8, keys(P, (0.20, "io", PL(0, 16)), (0.32, "lin", PL(0, 17)), (0.38, "snap", PL(-22, 15)), (0.50, "io", PL(-16, 6)), (0.56, "io", PL(0, 15)), (0.62, "snap", PL(-22, 13)), (0.78, "lin", PL(-18, 4)), (0.95, "io", D(HOME, pel=(0, 0)))), plant=True, let_go=[0.04, 0.90]))
    # the bow sinks; his head comes up and round; nobody breathes; up comes the bow
    LS = dict(torso=-4, head=-18, n_at=(210, 292), n_way=bow(4), pel=(-6, 9))
    d["act_listen"] = clip(2.8, keys(P, (0.12, "snap", LS), (0.60, "lin", D(LS, head=-20)), (0.70, "snap", D(AIM, torso=2, head=4, n_at=(240, 200), n_way=bow(-12), pel=(4, 9))), (0.84, "lin", D(AIM, torso=2, head=4, n_at=(240, 200), n_way=bow(-12), pel=(4, 9))), (0.98, "io", D(HOME, pel=(0, 0)))), plant=True)
    own = {}
    if path == "inquisitor":      # the bell on his bow is shaken at them, twice, and he waits for what answers
        B_ = dict(torso=-1, head=-3, n_at=(228, 236), pel=(0, 6))
        d["act_own"] = short(clip(2.8, keys(P, (0.16, "io", D(B_, n_way=bow(-58))), (0.21, "snap", D(B_, n_way=bow(-34), torso=2)), (0.26, "snap", D(B_, n_way=bow(-62))), (0.31, "snap", D(B_, n_way=bow(-34), torso=2)), (0.36, "snap", D(B_, n_way=bow(-62))), (0.42, "io", D(B_, n_way=bow(-56))), (0.52, "io", D(B_, n_way=bow(-56), head=-12, torso=-3)), (0.80, "lin", D(B_, n_way=bow(-56), head=-13, torso=-3)), (0.97, "io", D(HOME, pel=(0, 0)))), plant=True))
    elif path == "pyrewarden":      # the match at the nose of it is brought up to his mouth and blown on
        B_ = dict(torso=2, head=6, n_at=(216, 300), n_way=bow(-72), pel=(0, 6))
        d["act_own"] = short(clip(3.0, keys(P, (0.22, "io", B_), (0.32, "io", D(B_, torso=-2, head=-4)), (0.40, "io", D(B_, torso=6, head=12)), (0.60, "lin", D(B_, torso=6, head=12)), (0.70, "io", D(B_, torso=-1, head=-5)), (0.82, "lin", D(B_, torso=-1, head=-5)), (0.97, "io", D(HOME, pel=(0, 0)))), plant=True,
            cues=[{"t": 0.42, "till": 0.62, "every": 0.07, "do": "sparks", "on": "crossbow", "at": [374, 208], "size": 16, "way": [0.4, -1], "go": 34, "for": 0.6}]))
    elif path == "arbalester":      # it is the heaviest of them: he sets the nose of it down on the stones, leans on the butt of it, looks along them over it, and hauls it up again
        RS = lambda y, h, t=7: P.rests(dict(torso=t, head=h, n_at=(238, 272 + y), n_way=bow(77), pel=(1, 7 + y)), "crossbow")
        d["act_own"] = short(clip(3.8, keys(P, (0.10, "io", dict(torso=-2, head=2, n_at=(226, 262), n_way=bow(10), pel=(-3, 4))), (0.20, "in", RS(6, 6)), (0.25, "out", RS(2, 3)), (0.42, "lin", RS(2, -4)), (0.50, "io", RS(4, 7, 9)), (0.70, "lin", RS(4, 8, 9)), (0.80, "io", dict(torso=-5, head=-3, n_at=(220, 262), n_way=bow(8), pel=(-6, 8))), (0.97, "io", D(HOME, pel=(0, 0)))), plant=True))
    if "act_own" in d:
        own = {"act_own": 4}
    d["stance_attack"] = loop(P, 3.2, (0.0, 0.42, AIM), (0.54, 0.9, D(AIM, pel=(-4, 9), n_way=bow(-5))))
    KNEEL = dict(torso=7, head=-1, n_at=(226, 262), n_way=bow(-12), pel=(-8, 50))
    d["stance_guard"] = loop(P, 3.4, (0.0, 0.42, KNEEL), (0.54, 0.9, D(KNEEL, torso=8, pel=(-8, 53))))
    # up to his cheek, a breath, and it goes; his shoulder is driven back and the nose jumps, and he looks over it to see
    KICK = dict(torso=-10, head=6, n_at=(228, 172), n_way=bow(-20), pel=(-13, 6), off=[-16, 0], lean=-4)
    AFTER = dict(torso=-3, head=-4, n_at=(232, 200), n_way=bow(-14), pel=(-7, 6), off=[-12, 0], lean=-1)
    d["shoot"] = short(clip(1.15, keys(P, (0.20, "io", AIM), (0.36, "lin", D(AIM, n_way=bow(-4), pel=(-3, 8))), (0.40, "snap", KICK), (0.47, "lin", KICK), (0.60, "io", AFTER), (0.78, "lin", AFTER), (0.97, "io", D(HOME, pel=(0, 2), off=[0, 0], lean=0))), impact=0.37, plant=True, still=1.0, fx="bolt"))
    LOWA = D(AIM, torso=4, head=6, pel=(0, 26), n_at=(254, 188), n_way=bow(-5))
    KICK2 = dict(torso=-15, head=5, n_at=(220, 176), n_way=bow(-30), pel=(-20, 12), off=[-30, 0], lean=-6)
    d["heavy_shot"] = short(clip(1.5, keys(P, (0.18, "io", LOWA), (0.40, "lin", D(LOWA, pel=(1, 29))), (0.435, "snap", KICK2), (0.52, "lin", KICK2), (0.66, "io", D(AFTER, off=[-26, 0], pel=(-8, 12))), (0.80, "lin", D(AFTER, off=[-26, 0], pel=(-8, 12))), (0.97, "io", D(HOME, pel=(0, 2), off=[0, 0], lean=0))), impact=0.41, plant=True, still=1.0, fx="bolt_big",
        feet={"thigh_n": [[0.43, 0.56, -14, -14]]}))
    # the nose of it on the stones, his foot to it; he goes down over it, takes hold, and his back does the work; it clicks; up it comes
    def STR(u, **kw):
        """The far hand on the string: u px along the stock toward him from where the string lies, whatever the bow and his back do. It goes with the stock and never leaves it."""
        b = P.b(**{k: v for k, v in kw.items() if k not in ("off", "s")})
        x, y = P.at(b, "crossbow", (316 - 0.924 * u, 248 + 0.383 * u), pel=kw.get("pel", (0, 0)))
        return dict(kw, f_at=(x, y, P.r.world(b, "crossbow")))
    tall = path == "inquisitor"      # his knees do not give, and bent at the belt alone he was broken in the middle: all of him leans over it
    DN = lambda t, h, y, w=84, n=(252, 300): (lambda q: P.rests(q, "crossbow", floor=448 if tall else None) if w > 60 else q)(dict(torso=t - (8 if tall and w > 60 else 0), head=h, n_at=n, n_way=bow(w), pel=(-6, y), **(dict(lean=12 if w > 60 else 4) if tall else {})))
    for c, T in (("span", 1.9), ("span_stirrup", 2.0)):
        d[c] = short(clip(T, keys(P, (0.22, "io", STR(0, **DN(42, 8, 52))), (0.30, "lin", STR(0, **DN(43, 9, 54))), (0.42, "in", STR(20, **DN(37, 4, 47))), (0.52, "io", STR(44, **DN(29, 0, 40))), (0.57, "snap", STR(50, **DN(27, -2, 38))), (0.66, "lin", STR(50, **DN(27, -3, 38))),
            (0.80, "io", STR(50, **DN(12, -4, 18, w=24, n=(232, 284)))), (0.97, "io", D(HOME, pel=(0, 0), lean=0))), impact=0.57, plant=True, still=1.0, fx="buff", let_go=[0.06, 0.90]))
    # from his breast, straight out at the man: you
    BR, PT = D(HIP, torso=-5, head=2, f_at=(252, 214), pel=(-5, 4)), D(HIP, torso=9, head=-7, f=(-6, -8), pel=(11, 7), off=[12, 0], lean=3)
    d["accuse"] = short(clip(1.3, keys(P, (0.20, "io", BR), (0.28, "lin", BR), (0.36, "out", PT), (0.44, "io", D(PT, f=(-2, -4))), (0.74, "lin", D(PT, f=(-2, -4))), (0.97, "io", D(HOME, pel=(0, 2), off=[0, 0], lean=0))), impact=0.36, plant=True, still=1.0, fx="hex", let_go=[0.03, 0.90]))
    # to the flask at his belt, back along his thigh, and up and out from under: over the shoulder his fist stood on top of his hat, for hat and collar are in the way of the arm
    BL = D(HIP, torso=8, head=2, f=(122, 104), pel=(-9, 10), lean=-1)
    TH = D(HIP, torso=-3, head=-6, f=(16, -26), pel=(13, 5), off=[10, 0], lean=3)
    d["fling"] = short(clip(1.45, keys(P, (0.16, "io", D(HIP, torso=5, head=9, f_at=(248, 288), pel=(0, 6))), (0.20, "lin", D(HIP, torso=5, head=9, f_at=(248, 288), pel=(0, 6))), (0.37, "io", BL), (0.42, "lin", BL),
        (0.48, "in", D(HIP, torso=5, head=-3, f=(78, 46), pel=(3, 9), off=[4, 0], lean=1)), (0.53, "lin", D(HIP, torso=2, head=-5, f=(40, 4), pel=(10, 7), off=[10, 0], lean=3)), (0.61, "out", TH), (0.76, "lin", TH), (0.97, "io", D(HOME, pel=(0, 2), off=[0, 0], lean=0))),
        impact=0.53, release=0.525, plant=True, still=1.0, fx="wave", hand="hand_f", let_go=[0.03, 0.90]))
    # the hand goes up, well out before the brim of his hat, and all of them may look at it
    UP_ = D(HIP, torso=-4, head=-10, f_at=(304, 104), pel=(0, -2), lean=-1)
    # before a word: the bow let down at his side in one hand, the other up before his breast, two fingers of it already lifted, and his chin with it
    PR = D(HIP, torso=-2, head=-8, f_at=(276, 196), pel=(-3, 3))
    d["stance_cast"] = loop(P, 3.6, (0.0, 0.42, PR), (0.54, 0.9, D(PR, torso=-3, f_at=(277, 191), pel=(-4, 5))), let_go=[-1.0, 2.0])
    d["proclaim"] = short(clip(1.5, keys(P, (0.14, "io", D(HIP, torso=2, head=4, f_at=(276, 238), pel=(0, 6))), (0.32, "out", UP_), (0.42, "io", D(UP_, f_at=(308, 112))), (0.78, "lin", D(UP_, f_at=(308, 112))), (0.97, "io", D(HOME, pel=(0, 2), lean=0))), impact=0.34, plant=True, still=1.0, fx="hex_all", let_go=[0.03, 0.90]))
    DUCK = dict(torso=14, head=6, n_at=(228, 290), n_way=bow(-46), pel=(-8, 62))
    d["crouch"] = short(clip(1.25, keys(P, (0.24, "in", DUCK), (0.32, "out", D(DUCK, pel=(-8, 56))), (0.76, "lin", D(DUCK, pel=(-8, 56))), (0.98, "io", D(HOME, pel=(0, 0)))), impact=0.24, plant=True, still=1.0, fx="ward"))
    if path == "inquisitor":      # his coat does not fold: he goes down behind his hat and his bow, not on his knees
        DUCK = dict(torso=27, head=13, n_at=(232, 262), n_way=bow(-34), pel=(-14, 40))
        d["crouch"] = short(clip(1.25, keys(P, (0.24, "in", DUCK), (0.32, "out", D(DUCK, torso=25, pel=(-14, 34))), (0.76, "lin", D(DUCK, torso=25, pel=(-14, 34))), (0.98, "io", D(HOME, pel=(0, 0)))), impact=0.24, plant=True, still=1.0, fx="ward"))
    d["dodge"] = step_aside(P, dict(n_at=(208, 276), n_way=bow(-44)), lift=0.3 if path == "inquisitor" else 1.0)
    for t, h, n, off_ in ((-6, -5, "hit", -10), (-11, -13, "hit_heavy", -26)):
        B_ = dict(torso=t, head=h, pel=(t * 0.6, 4), off=[off_, 0], lean=-2 if n == "hit" else -5)
        if n == "hit":
            d[n] = clip(0.55, keys(P, (0.10, "snap", B_), (0.32, "lin", B_), (0.92, "io", D(HOME, off=[0, 0], lean=0))), plant=True, still=0.8)
        else:
            C_ = dict(torso=9, head=10, pel=(3, 22), off=[off_ - 2, 0], lean=0)
            d[n] = clip(1.05, keys(P, (0.08, "snap", B_), (0.22, "lin", B_), (0.46, "io", C_), (0.62, "lin", C_), (0.95, "io", D(HOME, off=[-3, 0], lean=0))), plant=True, still=1.0)
    LY = dict(torso=2, head=6, n="back", n_way=bow(2), f="floor")
    KN = dict(n_at=(222, 296), n_way=bow(34), f_at=(296, 292), rel=True)
    ST = dict(torso=-8, head=-12, n_at=(206, 272), n_way=bow(-30), f_at=(300, 236))
    d["death"] = fall(P, LY, KN, struck=ST, gives=12) if path == "inquisitor" else fall_man(P, LY, KN, ST)
    if path == "inquisitor":      # and the back of his coat comes down on his legs when he is over
        for k in d["death"]["keys"]:
            if "b" in k:
                k["b"]["coat_back"] = round(-COATB * min(1.0, max(0.0, (k["t"] - 0.56) / 0.18)), 1)
                k["b"]["thigh_n"] = round(k["b"].get("thigh_n", 0) - COATN * min(1.0, max(0.0, (k["t"] - 0.56) / 0.18)), 1)
    d["death"]["let_go"] = [0.10, 2.0]
    sets = {"grips": [{"prop": "crossbow", "side": "f", "slide": True}]}
    life = json.load(open(os.path.join(OUT, "hero_pursuivant.json")))["life"]
    sets["life"] = {"breath": {"rate": 13, "deep": 1.3}, "gap": [3.0, 6.5], "acts": dict({"act_sight": 3, "act_string": 2, "act_listen": 2}, **own), "stance": {"attack": "stance_attack", "guard": "stance_guard", "cast": "stance_cast"}}
    if path == "inquisitor":      # his coat to the floor is painted on his thighs: where his feet stayed and he leaned, a strip of it stood out like a cane. They go with the coat
        sets["gait"] = {"glide": 0, "step": 0.4, "lift": 0.05}
        sets["robed"] = True
        sets["dyn"] = {"bow_bell": {"g": 1.0, "z": 0.34, "max": 170.0, "i": 0.35, "f": 1.0}}
    if path == "pyrewarden":      # the smoke of his match rises, whichever way the bow points; when he is down it is out
        sets["dyn"] = {"smoke": {"g": 1.0, "z": 0.8, "max": 180.0, "i": 0.5, "f": 4.0, "free": True}}
        d["death"]["hide"] = d["death"].get("hide", []) + [[0.62, 1.01, ["@smoke"]]]
    return d, sets


# ------------------------------------------------------------------ the Billman
def billman(key):
    """A hired soldier, thick-set, feet planted; the bill's point asks for room. Two hands on the haft always: the near one is placed here, the far one finds it (grips, bake_holds.gd). In a man's two
    hands a haft slides: `slid` lets it down through them. What his paths carry besides (hammer, hook, buckler) is painted on them: each has a way of standing of his own instead."""
    P = Poses(key)
    path = key.split("__")[-1]
    bill = lambda w: ("bill", w)
    slid = lambda q: {"s": {"bill": [round(-0.643 * q, 1), round(0.766 * q, 1)]}}
    HOME = dict(torso=0, head=0, n_at=(184, 312), n_way=bill(-50))
    d, sets = {}, {"grips": [{"prop": "bill", "side": "f", "slide": True}]}
    # the butt beside his front foot, twice: here we are
    BT = lambda y, t, q: dict(dict(torso=t, head=-t, n_at=(212, y), n_way=bill(-82), pel=(2, 6)), **slid(q))
    d["act_butt"] = short(clip(2.4, keys(P, (0.18, "io", BT(292, -2, 44)), (0.26, "in", BT(326, 2, 62)), (0.34, "lin", BT(326, 2, 62)), (0.46, "io", BT(292, -2, 44)), (0.54, "in", BT(327, 3, 62)), (0.76, "lin", BT(327, 3, 62)), (0.98, "io", dict(HOME, **slid(0)))), plant=True))
    if path == "breaker":      # it lies over his shoulder while he waits; he bounces it there
        SH = dict(torso=-2, head=1, n_at=(222, 268), n_way=bill(-136), pel=(-3, 4))
        CL = dict(torso=-1, head=0, n_at=(250, 262), n_way=bill(-90), pel=(-1, 3))
        R_ = lambda k, **kw: D(k, f_at=(258, 292), **kw)      # the far hand lets go and rests at his belt
        d["act_own"] = short(clip(3.6, keys(P, (0.11, "io", CL), (0.21, "io", R_(SH)), (0.32, "io", R_(SH, n_at=(222, 262), n_way=bill(-133))), (0.38, "in", R_(SH, n_at=(222, 269), pel=(-3, 7))), (0.50, "io", R_(SH, n_at=(222, 262), n_way=bill(-133))), (0.56, "in", R_(SH, n_at=(222, 269), pel=(-3, 7))), (0.74, "lin", R_(SH)), (0.85, "io", CL), (0.97, "io", HOME)), plant=True, let_go=[0.08, 0.90], z=[[0.105, 0.855, {"@bill": 15.5}]]))
    elif path == "hookman":      # the hook is trailed low over the stones before him, out and home, as one tries a gate
        LW = lambda x, w, t: dict(torso=t, head=-t + 6, n_at=(x, 296), n_way=bill(w), pel=(t, 13))
        d["act_own"] = short(clip(3.0, keys(P, (0.20, "io", LW(190, 8, -2)), (0.38, "io", LW(222, 17, 6)), (0.46, "lin", LW(222, 17, 6)), (0.66, "io", LW(176, 12, -6)), (0.78, "lin", LW(176, 12, -6)), (0.98, "io", HOME)), plant=True))
    elif path == "shieldmate":      # he leans out to see that the next man is there, and squares himself beside him
        FR = lambda t, h, x, y: dict(torso=t, head=h, n_at=(184 + x, 308), n_way=bill(-56), pel=(x, y))      # far out past the next man's shoulder, chin forward; there he is; a nod; and back beside him, feet set
        d["act_own"] = short(clip(3.2, keys(P, (0.18, "io", FR(13, -8, 15, 10)), (0.42, "lin", FR(13, -10, 15, 10)), (0.50, "io", FR(10, 14, 11, 9)), (0.58, "io", FR(9, -2, 10, 8)), (0.72, "io", FR(-4, 0, -6, 4)), (0.78, "in", FR(-2, 2, -4, 12)), (0.86, "lin", FR(-2, 1, -4, 10)), (0.97, "io", HOME)), plant=True))
    life = json.load(open(os.path.join(OUT, "hero_billman.json")))["life"]
    life["stance"] = dict(life.get("stance", {}), attack="stance_attack", guard="stance_guard", cast="stance_cast")
    sets["life"] = dict(life, acts=dict({"act_butt": 3, "act_jab": 2, "act_roll": 2}, **({"act_own": 4} if "act_own" in d else {})))
    d["stance_attack"] = loop(P, 3.0, (0.0, 0.42, dict(torso=-9, head=2, n_at=(146, 292), n_way=bill(-9), pel=(-14, 20))), (0.54, 0.9, dict(torso=-8, head=1, n_at=(147, 294), n_way=bill(-8), pel=(-13, 23))))
    GD = lambda p: dict(torso=12, head=-3, n_at=(178, 330), n_way=bill(-28), pel=(-10, 30 + p))
    d["stance_guard"] = loop(P, 3.4, (0.0, 0.42, GD(0)), (0.54, 0.9, GD(3)))
    # before a word to the others: the bill grounded and upright beside him, and he stands up straight to it
    GR = dict(torso=-3, head=-7, n_at=(252, 262), n_way=bill(-90), pel=(-3, 1))
    d["stance_cast"] = loop(P, 3.8, (0.0, 0.42, GR), (0.54, 0.9, D(GR, torso=-4, head=-8, pel=(-4, 3))))
    # up past his ear with the haft behind his helmet, the hips go, and it comes down through them edge first
    UP = dict(torso=-10, head=5, n_at=(232, 178), n_way=bill(-142), pel=(-12, 7), lean=-3)
    FALL = dict(torso=12, head=-9, n_at=(196, 296), n_way=bill(-40), pel=(19, 23), lean=5)
    LOW = dict(torso=16, head=-10, n_at=(198, 306), n_way=bill(-30), pel=(21, 31), lean=6)
    d["hew"] = short(clip(1.65, keys(P, (0.12, "io", dict(torso=3, head=0, n_at=(190, 306), n_way=bill(-44), pel=(2, 14))), (0.24, "io", dict(torso=-4, head=2, n_at=(216, 262), n_way=bill(-94), pel=(-6, 9))), (0.35, "io", UP), (0.43, "lin", D(UP, pel=(-13, 7))), (0.49, "in", dict(torso=2, head=0, n_at=(222, 236), n_way=bill(-100), pel=(4, 12), lean=1)),
        (0.55, "lin", FALL), (0.60, "out", LOW), (0.70, "lin", LOW), (0.82, "io", dict(torso=2, head=-1, n_at=(186, 306), n_way=bill(-42), pel=(2, 12), lean=0)), (0.97, "io", D(HOME, pel=(0, 4)))), impact=0.55, plant=True, still=1.0, fx="melee", dash=[0.24, 0.55, 0.71, 0.96], aim=0.2, big=True, stride=84, step=16, z=[[0.27, 0.485, {"@bill": 15.5}]]))
    # out past whoever is before him, low, and it drops in behind the knee; he sits back on it, and what is on the other end of it comes along
    OUTH = dict(torso=11, head=-6, n_at=(214, 290), n_way=bill(20), pel=(17, 22), lean=3)
    HAUL = dict(torso=-12, head=8, n_at=(150, 296), n_way=bill(10), pel=(-18, 26), lean=-4)
    d["hook"] = short(clip(1.75, keys(P, (0.14, "io", dict(torso=-4, head=3, n_at=(168, 300), n_way=bill(-20), pel=(-8, 12))), (0.30, "in", D(OUTH, n_way=bill(8))), (0.34, "out", OUTH), (0.40, "lin", OUTH), (0.56, "in", HAUL), (0.74, "lin", HAUL), (0.96, "io", D(HOME, pel=(0, 4), lean=0))),
        impact=0.34, plant=True, still=1.0, fx="melee", dash=[0.10, 0.30, 0.42, 0.82], aim=0.80, stride=84, step=16))
    # struck, both hands stay where they are on it and it swings with him
    B1 = dict(torso=-7, head=-6, pel=(-4, 3), off=[-9, 0], lean=-2)
    d["hit"] = clip(0.5, keys(P, (0.11, "snap", B1), (0.34, "lin", B1), (0.92, "io", D(HOME, off=[0, 0], pel=(0, 3), lean=0))), plant=True, still=0.8)
    B2, C2 = dict(torso=-12, head=-13, pel=(-9, 6), off=[-20, 0], lean=-4), dict(torso=10, head=9, pel=(3, 22), off=[-20, 0], lean=0)
    d["hit_heavy"] = clip(1.0, keys(P, (0.08, "snap", B2), (0.24, "lin", B2), (0.48, "io", C2), (0.64, "lin", C2), (0.95, "io", D(HOME, off=[-3, 0], pel=(0, 4), lean=0))), plant=True, still=1.0)
    d["dodge"] = step_aside(P, {}, dur=0.95)
    # it goes out of his hands as his knees go, and stands a moment, and falls before he does
    LY = dict(torso=2, head=6, n="back", n_way=bill(2), f="floor")
    KN = dict(n_at=(212, 318), n_way=bill(2 + 11), f_at=(252, 270), rel=True)
    d["death"] = fall_man(P, LY, KN, dict(torso=-8, head=-12, n_at=(178, 300), n_way=bill(-66)))
    for k in [k for k in d["death"]["keys"] if "b" in k and k["t"] in (0.17, 0.25, 0.32, 0.37)]:
        w = {0.17: -56, 0.25: -42, 0.32: -26, 0.37: -3}[k["t"]]
        q = P.b(torso=k["b"]["torso"], head=0, n_at=(212, 318), n_way=bill(w), f_at=(252, 270), rel=True, lean=k.get("lean", 0))
        k["b"].update({b: q[b] for b in ("upperarm_n", "forearm_n", "hand_n", "upperarm_f", "forearm_f")})
    d["death"]["let_go"] = [0.14, 2.0]
    return d, sets


def old(hero, c):
    """Everything of a clip but its keys: when it lands, how he runs up, what flies."""
    return {k: v for k, v in json.load(open(os.path.join(OUT, f"hero_{hero}.json")))[c].items() if k != "keys"}


def redo(hero, c, ks, **kw):
    e = old(hero, c)
    e.update(kw)
    return short(clip(e.pop("dur"), ks, **{k: v for k, v in e.items() if k not in ("short",)}))


# ------------------------------------------------------------------ the Bulwark


def bulwark(key):
    """Nothing moves until everything moves. The door stands on the stones. His far arm is painted only down to the elbow, so the door stays by his chest: where he draws back it comes with him
    (G works out how far), where he goes on to it, it stands. He never lifts it free: he walks it, one corner and then the other. What is painted on his paths goes with them whole; the Thornguard's
    stone lies on the floor and is dragged ("tether")."""
    P = Poses(key)
    path = key.split("__")[-1]
    mace = lambda w: ("mace", w)
    sh0 = P.piv("upperarm_f")

    def G(torso=0, head=0, pel=(0, 0), tip=0.0, push=0.0, lift=0.0, lean=0.0, **kw):
        """tip: how far the door is tipped over toward them, degrees; push: how far it is driven on, px; lift: off the floor."""
        at = P.at({"torso": torso}, "upperarm_f", pel=pel)
        x = min(0.0, at[0] - sh0[0] + 4) + push
        return dict(torso=torso, head=head, pel=pel, lean=lean, f_at=(258 + x, 252 - lift, 0), door=tip - lean * 0.15, **kw)
    HOME = dict(torso=0, head=0, n_at=(202, 245), n_way=mace(-47))
    d = {}
    # his weight goes back off the door and on to it again; over the top of it he looks along them, one end to the other
    d["idle"] = loop(P, 10.0, (0.0, 0.10, G(n_at=(202, 245), n_way=mace(-47))), (0.26, 0.34, G(-3, -3, (-5, 2), n_at=(196, 250), n_way=mace(-42))), (0.46, 0.64, G(5, -9, (7, 9), n_at=(206, 242), n_way=mace(-50))),
                     (0.74, 0.84, G(5, 5, (7, 10), n_at=(206, 242), n_way=mace(-50))))
    # twice on the door, from the wrist and the elbow, with the haft out before his visor; they can hear that it is oak
    UPK, DNK = G(1, -3, (1, 2), n_at=(204, 226), n_way=mace(-66)), G(4, 3, (3, 7), n_at=(186, 246), n_way=mace(-14))
    d["act_knock"] = clip(2.3, keys(P, (0.18, "io", UPK), (0.26, "in", DNK), (0.31, "out", D(DNK, n_way=mace(-27))), (0.46, "io", UPK), (0.54, "in", DNK), (0.59, "out", D(DNK, n_way=mace(-27))), (0.80, "lin", D(DNK, n_way=mace(-25), head=-6)), (0.97, "io", HOME)), plant=True)
    # his shoulder to it: it is tipped on one corner and walked, then on the other; and he leans on it to see that it stands
    WK = lambda t, x, tip, y=16: G(t, -t * 0.4, (x, y), tip=tip, push=x + 2, n_at=(212 + x, 262), n_way=mace(-30))
    d["act_reseat"] = clip(3.0, keys(P, (0.14, "io", WK(9, 2, 0, 20)), (0.24, "io", WK(11, 5, 5)), (0.33, "in", WK(9, 8, 0)), (0.42, "io", WK(6, 9, -4)), (0.51, "in", WK(10, 13, 0)), (0.56, "out", WK(12, 13, 0, 21)), (0.76, "lin", WK(11, 13, 0, 18)), (0.97, "io", HOME)), plant=True)
    SH = G(-1, 0, (-2, 2), n_at=(214, 184), n_way=mace(-146))
    d["act_shoulder"] = clip(3.4, keys(P, (0.10, "io", D(HOME, n_at=(237, 227), n_way=mace(-74))), (0.20, "io", SH), (0.30, "io", D(SH, n_at=(214, 177), n_way=mace(-143))), (0.35, "in", D(SH, n_at=(214, 186), pel=(-2, 5))), (0.76, "lin", D(SH, head=-7)), (0.87, "io", D(HOME, n_at=(237, 227), n_way=mace(-74))), (0.98, "io", HOME)), plant=True, z=[[0.16, 0.81, {"@mace": 10.5}]])      # (it goes round before his face and only then behind his helmet)
    # ready to fall on them: it is up already
    RA = G(-5, 2, (-6, 5), n=(-122, -96), n_way=mace(-158))
    d["stance_attack"] = loop(P, 4.0, (0.0, 0.42, RA), (0.54, 0.9, D(RA, n=(-120, -93), pel=(-6, 8))))
    # down behind it, only his eyes over the top
    DN = G(9, -4, (2, 42), n_at=(206, 286), n_way=mace(-24))
    d["stance_guard"] = loop(P, 4.4, (0.0, 0.42, DN), (0.54, 0.9, D(DN, torso=10, pel=(2, 45))))
    LF = G(-4, 2, (-4, -2), lift=18, n_at=(206, 250), n_way=mace(-30))
    d["brace"] = redo("bulwark", "brace", keys(P, (0.18, "io", LF), (0.24, "lin", LF), (0.36, "in", D(DN, pel=(4, 50), torso=13)), (0.44, "out", D(DN, pel=(3, 42))), (0.80, "lin", D(DN, pel=(3, 42))), (0.97, "io", HOME)), dur=1.45)
    DI = G(12, -4, (9, 32), push=4, n_at=(212, 282), n_way=mace(-24))
    d["interpose"] = redo("bulwark", "interpose", keys(P, (0.16, "io", dict(LF, off=[-6, 0])), (0.40, "in", dict(D(DI, torso=16, pel=(11, 40)), off=[64, 0])), (0.48, "out", dict(DI, off=[64, 0])), (0.76, "lin", dict(DI, off=[64, 0])), (0.97, "io", dict(HOME, off=[0, 0], lean=0, pel=(0, 0)))),
        dur=1.8, feet={"thigh_n": [[0.20, 0.34, 0, -16], [0.80, 0.93, 0, -10]], "thigh_f": [[0.28, 0.40, 0, -14], [0.76, 0.88, 0, -8]]})
    # over his head, and shaken, from the shoulder, and his whole weight goes up with it
    UP = lambda a, b, w, y: G(-4, -11, (-2, y), n=(a, b), n_way=mace(w))
    d["rally"] = redo("bulwark", "rally", keys(P, (0.16, "io", G(7, 6, (3, 20), n_at=(214, 262), n_way=mace(-16))), (0.34, "out", UP(-112, -92, -92, -5)), (0.42, "io", UP(-104, -74, -68, 2)), (0.50, "io", UP(-114, -96, -100, -5)), (0.58, "io", UP(-104, -74, -68, 2)), (0.66, "io", UP(-114, -96, -100, -5)),
        (0.78, "lin", UP(-112, -92, -94, -4)), (0.97, "io", HOME)), dur=1.9, impact=0.34)
    # the mace is held out low over the door at them, and twice beckoned with: come on, then
    CM = lambda w, y, h: G(6, h, (8, 6), n_at=(272, 200 + y), n_way=mace(w))
    d["taunt"] = redo("bulwark", "taunt", keys(P, (0.14, "io", G(0, 2, (-3, 5), n_at=(224, 246), n_way=mace(-60))), (0.28, "io", CM(-10, 0, -8)), (0.34, "lin", CM(-10, 0, -8)), (0.43, "io", CM(-70, 8, -12)), (0.52, "io", CM(-14, 0, -6)), (0.62, "io", CM(-70, 8, -12)), (0.71, "io", CM(-16, 0, -6)), (0.80, "lin", CM(-18, 0, -6)), (0.97, "io", HOME)), dur=1.75, impact=0.43)
    # up behind his helmet, two steps, and it falls with all of him behind it
    HI = G(-8, 3, (-9, -2), lean=-2, n=(-124, -112), n_way=mace(-166))
    ON = G(12, -6, (16, 16), lean=4, push=12, n=(-10, 4), n_way=mace(8))
    LO = G(16, -4, (18, 26), lean=5, push=14, n=(18, 32), n_way=mace(44))
    d["overhead"] = redo("bulwark", "overhead", keys(P, (0.10, "io", G(6, 0, (3, 18), n_at=(214, 262), n_way=mace(-16))), (0.26, "io", HI), (0.37, "lin", D(HI, pel=(-11, -1))), (0.42, "in", G(0, 0, (3, 8), lean=1, push=4, n=(-48, -62), n_way=mace(-94))), (0.455, "lin", ON), (0.50, "out", LO), (0.60, "lin", LO),
        (0.76, "io", G(3, -1, (3, 14), n_at=(214, 262), n_way=mace(-4))), (0.97, "io", D(HOME, pel=(0, 2), lean=0))))
    # drawn back behind his hip, level; the hips go, his hand goes past his belt with it trailing, and it comes round into them, and through
    WB = G(-9, 6, (-9, 10), lean=-2, n=(128, 158), n_way=mace(177))
    d["wide_swing"] = redo("bulwark", "wide_swing", keys(P, (0.12, "io", G(4, 0, (3, 12), n_at=(204, 256), n_way=mace(-30))), (0.28, "io", WB), (0.38, "lin", D(WB, pel=(-11, 11))), (0.425, "in", G(2, 2, (4, 14), lean=1, push=4, n_at=(176, 266), n_way=mace(184))), (0.4604, "lin", G(11, -5, (14, 18), lean=3, push=10, n=(14, -2), n_way=mace(-4))),
        (0.51, "out", G(14, -5, (17, 20), lean=4, push=12, n=(4, -20), n_way=mace(-30))), (0.61, "lin", G(14, -5, (17, 20), lean=4, push=12, n=(4, -20), n_way=mace(-30))), (0.78, "io", G(2, 0, (2, 12), n_at=(212, 256), n_way=mace(-30))), (0.97, "io", D(HOME, pel=(0, 2), lean=0))))
    # back a step, and the shoulder into the back of it: its top goes over into them first
    d["door_bash"] = redo("bulwark", "door_bash", keys(P, (0.16, "io", G(-5, 2, (-9, 14), tip=-3, n_at=(186, 262), n_way=mace(-10))), (0.28, "lin", G(-5, 2, (-10, 16), tip=-3, n_at=(186, 262), n_way=mace(-10))), (0.42, "in", G(11, -4, (9, 20), lean=3, tip=4, push=8, n_at=(182, 272), n_way=mace(16))), (0.50, "lin", G(17, -9, (22, 24), lean=6, tip=14, push=20, n_at=(178, 274), n_way=mace(34))),
        (0.55, "out", G(19, -9, (24, 27), lean=7, tip=17, push=24, n_at=(178, 276), n_way=mace(38))), (0.67, "lin", G(19, -9, (24, 27), lean=7, tip=17, push=24, n_at=(178, 276), n_way=mace(38))), (0.96, "io", D(HOME, pel=(0, 2), lean=0))))
    if path == "ironwarden":      # under his fur the plates of the shoulder are painted on his breast: an arm above his shoulder leaves them empty. His mace lies on his shoulder before it falls, and is
        # shaken at them over the door, not overhead
        MZ = {"@mace": 10.5}
        RS = D(SH, torso=-5, head=2, pel=(-7, 6), n_at=(199, 222))
        d["stance_attack"] = loop(P, 4.0, (0.0, 0.42, RS), (0.54, 0.9, D(RS, pel=(-7, 9), n_way=mace(-138))), z=[[0.0, 1.0, MZ]], z_on=0.28)
        RL = lambda y, w, p, h=-9: G(3, h, (4, p), n_at=(262, 196 + y), n_way=mace(w))
        d["rally"] = redo("bulwark", "rally", keys(P, (0.16, "io", G(7, 6, (3, 20), n_at=(214, 262), n_way=mace(-16))), (0.34, "out", RL(0, -66, -2)), (0.42, "io", RL(16, -50, 6)), (0.50, "io", RL(-4, -70, -3, -12)), (0.58, "io", RL(16, -50, 6)), (0.66, "io", RL(-4, -70, -3, -12)),
            (0.78, "lin", RL(0, -66, -2, -12)), (0.97, "io", HOME)), dur=1.9, impact=0.34, z=[])
        HS = D(SH, torso=-10, head=4, pel=(-12, 0), lean=-2, n_at=(192, 214))
        d["overhead"] = redo("bulwark", "overhead", keys(P, (0.08, "io", G(4, 0, (3, 14), n_at=(214, 240), n_way=mace(-70))), (0.24, "io", HS), (0.37, "lin", D(HS, pel=(-14, 2), n_way=mace(-146))), (0.42, "in", G(2, -2, (5, 8), lean=1, push=4, n_at=(240, 190), n_way=mace(-76))), (0.455, "lin", ON), (0.50, "out", LO), (0.60, "lin", LO),
            (0.76, "io", G(3, -1, (3, 14), n_at=(214, 262), n_way=mace(-4))), (0.97, "io", D(HOME, pel=(0, 2), lean=0))), z=[[0.085, 0.395, MZ]])
    for c, m in (("rally", 1.15), ("taunt", 1.15), ("overhead", 1.18), ("wide_swing", 1.18)):
        d[c + "_heavy"] = dict(json.loads(json.dumps(d[c])), dur=round(d[c]["dur"] * m, 2))
    # struck, the door takes it: its top is driven back on to his shoulder, and he leans into it until it stands
    B1 = G(-3, -5, (-5, 3), tip=-5, lean=-1, n_at=(198, 246), n_way=mace(-46))
    d["hit"] = clip(0.7, keys(P, (0.10, "snap", dict(B1, off=[-5, 0])), (0.30, "lin", dict(B1, off=[-5, 0])), (0.55, "io", dict(G(5, 1, (4, 8), n_at=(204, 246), n_way=mace(-44)), off=[-5, 0])), (0.95, "io", D(HOME, off=[0, 0]))), plant=True, still=0.8)
    B2 = G(-8, -10, (-12, 6), tip=-13, lean=-3, n_at=(184, 244), n_way=mace(-52))
    C2 = G(13, 8, (6, 30), lean=1, n_at=(210, 274), n_way=mace(-26))
    d["hit_heavy"] = clip(1.25, keys(P, (0.08, "snap", dict(B2, off=[-18, 0])), (0.22, "lin", dict(B2, off=[-18, 0])), (0.44, "io", dict(C2, off=[-18, 0])), (0.64, "lin", dict(C2, off=[-18, 0])), (0.96, "io", D(HOME, off=[-2, 0], lean=0))), plant=True, still=1.0)
    # the door goes first. he kneels, and looks at where it was, and falls on it
    LY = dict(torso=3, head=8, n_at=(210, 240), n_way=mace(10), f_at=(262, 250), door=78, rel=True)
    KN = dict(n_at=(214, 262), n_way=mace(40), f_at=(292, 236), door=3, rel=True)
    d["death"] = fall_man(P, LY, KN, dict(torso=-8, head=-10, n_at=(200, 250), n_way=mace(-40), f_at=(246, 250), door=-6), dur=2.5, z=[[0.40, 1.01, {"@door": 0.4}]], hide=[[0.14, 1.01, ["@upperarm_f"]]], door=64)
    sets = {"life": dict(json.load(open(os.path.join(OUT, "hero_bulwark.json")))["life"]), "ahead": {"door": 0}}      # (28 px out before him as he ran: it showed where his arm ends)
    if path == "thornguard":
        sets["tether"] = {"stone": {"to": "ground", "heel": "foot_n"}, "chain": {"to": "torso", "end": P.r.j.get("made_fast", [138, 172]), "slack": True}}
    if path == "ironwarden":      # his fur hangs, it does not stand off him
        sets["dyn"] = {"bedroll": {"g": 0.4, "z": 0.4, "max": 14.0, "i": 0.8, "f": 1.3}}      # (hung plumb while he leaned into a blow its hem came through between his thighs)
    # a stance of its own for a spell or a power: the mace laid over his shoulder, he thinks about it
    d["stance_cast"] = loop(P, 4.4, (0.0, 0.42, SH), (0.54, 0.9, D(SH, n_at=(214, 188), pel=(-3, 7), head=-5)), z=[[0.0, 1.0, {"@mace": 10.5}]], z_on=0.5)
    ll = dict(json.load(open(os.path.join(OUT, "hero_bulwark.json")))["life"]) if "life" not in sets else dict(sets["life"])
    sets["life"] = dict(ll, stance={"attack": "stance_attack", "guard": "stance_guard", "cast": "stance_cast"})
    return d, sets


# ------------------------------------------------------------------ the Duelist
def sash_lies(P, d, sets):
    """The ends of his sash and the scabbard hang, swing, and lie down with him."""
    if "sash" in P.B:
        sets["dyn"] = dict(sets.get("dyn", {}), sash={"g": 0.6, "z": 0.4, "max": 24.0, "i": 0.7, "f": 1.4})
        for k in d["death"]["keys"]:
            if "b" in k and k["t"] >= 0.5:
                k["b"]["sash"] = round(-30 * min(1.0, dict(TOPPLE).get(k["t"], 1.0)), 1)
                if "cape" in P.B:
                    k["b"]["cape"] = round(-24 * min(1.0, dict(TOPPLE).get(k["t"], 1.0)), 1)


def duelist(key):
    """Vain, quick, never still. The Executioner is another man: a heavy sword in two hands, and time. His sword is never jabbed like a needle: it is heaved back, and falls."""
    P = Poses(key)
    path = key.split("__")[-1]
    life = dict(json.load(open(os.path.join(OUT, "hero_duelist.json")))["life"])
    rap = lambda w: ("rapier", w)
    d, sets = {}, {}
    if path != "executioner":
        r0 = {"duelist": 30, "bladedancer": 40, "bloodletter": 54}[path]      # how the thing in the near hand lay in the drawing: a scalpel is not a rapier
        HOME = dict(torso=0, head=0, n_at=(259, 233), n_way=rap(r0), f_at=(122, 122))
        # on his toes, in and out of their reach; the point goes round in a small ring, and now and then he looks down his nose at one of them
        W = lambda x, y, h, a, w, t=0: dict(torso=t, head=h, n_at=(258 + a, 228), n_way=rap(r0 - 30 + w), pel=(x, y), f=(197 + x, -54 + x))
        d["idle"] = loop(P, 6.4, (0.0, 0.02, W(0, 3, 0, 0, 24)), (0.08, 0.09, W(6, 8, 0, 5, 8, 2), "io"), (0.16, 0.17, W(4, 1, -2, 4, 20, 1)), (0.24, 0.25, W(9, 8, 1, 6, 4, 2)), (0.32, 0.42, W(7, 3, -7, 0, 14, -2)), (0.50, 0.51, W(-2, 9, 1, -6, 26, -2)), (0.58, 0.59, W(-5, 2, -2, -4, 10, -3)),
                         (0.66, 0.67, W(-9, 9, 0, -8, 24, -3)), (0.76, 0.84, W(-7, 3, 5, -12, 2, -4)), (0.92, 0.93, W(-1, 8, 1, -3, 20, -1)))
        LOWB = dict(torso=-7, head=2, n_at=(206, 262), n_way=rap(r0 - 32), f=(-160, -150), pel=(-15, 21))
        d["stance_attack"] = loop(P, 2.6, (0.0, 0.34, LOWB), (0.5, 0.84, D(LOWB, pel=(-12, 25), n_at=(209, 264))))
        # the blade goes round once in his fingers, all the way, and stops dead where it was
        # (it turns in the fingers: the fist itself goes no farther than a fist goes; out before him, where it does not pass his face)
        R = lambda fist, w, **kw: dict(dict(torso=-1, head=-3, n_at=(286, 216, fist), pel=(2, 2), rapier=w), **kw)
        d["act_roll"] = clip(1.8, keys(P, (0.14, "io", R(-18, -30)), (0.25, "in", R(-34, -130)), (0.38, "lin", R(6, -285)), (0.47, "out", R(12, -378, pel=(4, 6))), (0.55, "io", R(4, -362, pel=(4, 5))), (0.78, "lin", R(4, -362, pel=(4, 5), head=-7)), (0.96, "io", D(HOME, rapier=-360)), (1.0, "lin", D(HOME, rapier=-360))), plant=True)
        d["act_stamp"] = clip(1.3, keys(P, (0.20, "io", dict(torso=-4, head=0, n_at=(238, 240), n_way=rap(r0 - 20), pel=(-7, 5))), (0.30, "in", dict(torso=7, head=-6, n_at=(292, 220), n_way=rap(r0 - 34), pel=(12, 15), off=[10, 0])), (0.36, "out", dict(torso=6, head=-5, n_at=(290, 221), n_way=rap(r0 - 30), pel=(11, 11), off=[10, 0])), (0.66, "lin", dict(torso=5, head=-8, n_at=(290, 221), n_way=rap(r0 - 30), pel=(10, 11), off=[10, 0])),
            (0.95, "io", D(HOME, off=[0, 0], pel=(0, 0)))), plant=True, feet={"thigh_n": [[0.12, 0.30, 0, -26]]})
        # the off-hand blade goes up out of his fingers, right round, and is caught; he does not look at it
        sp = lambda t, e, hy, a, up, **kw: (t, e, dict(dict(torso=-1, head=-4, n_at=(252, 232), n_way=rap(r0 - 12), f_at=(118, 126 + hy), pel=(-1, 2), dagger=a, s={"dagger": up}), **kw))
        d["act_toss"] = clip(1.9, keys(P, sp(0.16, "io", 14, 0, [0, 0], pel=(-2, 7)), sp(0.24, "in", -10, 0, [0, 0]), *[sp(round(0.24 + 0.045 * i, 3), "lin", -10 + 3 * i, -45 * i, [round(-30 * h), round(-62 * h)]) for i, h in ((i, 1 - ((i - 4) / 4) ** 2) for i in range(1, 9))],
            sp(0.65, "out", 14, -360, [0, 0], pel=(-1, 7)), sp(0.82, "lin", 6, -360, [0, 0], head=-9), (0.97, "io", D(HOME, dagger=-360, s={"dagger": [0, 0]}))), plant=True)
        # the far hand comes over his breast and out before him: the two blades crossed a hand apart
        XB = dict(torso=5, head=-4, n_at=(260, 226), n_way=rap(r0 - 132), f_at=(216, 210) if path != "bloodletter" else (218, 240), f_way=("dagger", -24), pel=(-2, 18))
        FRONT = {"@upperarm_f": 20.1, "@forearm_f": 20.2, "@dagger": 20.3, "@hand_f": 20.4}
        d["stance_guard"] = loop(P, 3.0, (0.0, 0.34, XB), (0.5, 0.84, D(XB, pel=(-4, 22), torso=6)), z=[[0.0, 1.0, FRONT]], z_on=0.6)
        for k in d["stance_guard"]["keys"]:      # the off hand goes round low, past his hip, as in the parry: over the top its fist stood before his eyes
            if k.get("b", {}).get("upperarm_f", 0) > 90:
                k["b"]["upperarm_f"] = round(k["b"]["upperarm_f"] - 360, 1)
        d["parry"] = redo("duelist", "parry", keys(P, (0.10, "io", dict(torso=-3, head=0, n_at=(238, 226), n_way=rap(r0 - 50), f_at=(132, 196), f_way=("dagger", -100), pel=(-4, 6))), (0.28, "out", D(XB, n_at=(270, 220), f_at=(226, 204), pel=(5, 15))), (0.36, "io", XB), (0.74, "lin", XB), (0.86, "io", dict(torso=1, head=0, n_at=(252, 226), n_way=rap(r0 - 20), f_at=(136, 184), f_way=("dagger", -110), pel=(-1, 7))), (0.98, "io", HOME)),
            dur=1.25, z=[[0.13, 0.84, {"@upperarm_f": 20.1, "@forearm_f": 20.2, "@dagger": 20.3, "@hand_f": 20.4}]])
        # the blade before him beaten aside, from the elbow; drawn in; and in at the neck. (The old one turned his fist once round on his wrist)
        BE = dict(torso=-4, head=1, n_at=(262, 206), n_way=rap(r0 - 84), f=(190, -58), pel=(-4, 6))
        CK = dict(torso=-7, head=2, n_at=(214, 232), n_way=rap(r0 - 40), f=(192, -56), pel=(-13, 15), lean=-1)
        IK = dict(torso=9, head=-7, n=(-24, -16), n_way=rap(r0 - 44), f=(178, -40), pel=(24, 16), lean=4)
        d["riposte"] = redo("duelist", "riposte", keys(P, (0.12, "out", D(BE, n_way=rap(r0 - 58))), (0.19, "out", BE), (0.25, "lin", BE), (0.36, "io", CK), (0.40, "lin", CK), (0.48, "in", IK), (0.62, "lin", IK), (0.82, "io", D(HOME, n_way=rap(r0 - 16), pel=(0, 6), lean=0)), (0.97, "io", D(HOME, pel=(0, 2), lean=0))))
        sw = json.load(open(os.path.join(OUT, "hero_duelist.json")))["sweep_cut"]
        if path == "duelist":
            d["sweep_cut"] = dict(sw, stay=-190)      # on past the last of them, out of the other side
            ds = json.load(open(os.path.join(OUT, "hero_duelist.json")))["dagger_stab"]
            ds["z"][0][1] = 0.64      # the fist goes home behind his head, not over his mouth
            d["dagger_stab"] = ds
        if path == "bladedancer":      # he still had the old leap, 58 px high: his feet were set down where he was in the air and he struck standing on nothing, 18 px up
            ds = json.load(open(os.path.join(OUT, "hero_duelist.json")))["dagger_stab"]
            d["dagger_stab"] = dict(ds, z=[[0.34, 0.64, {"@upperarm_f": 20.1, "@forearm_f": 20.2, "@dagger": 20.3, "@hand_f": 20.4}]])
        if path == "bloodletter":      # a surgeon, close in. the little bent blade is hooked in and drawn; the saw is set, and hauled
            cut = lambda c, ks, **kw: redo("duelist", c, keys(P, *ks), **kw)
            CO = dict(torso=-6, head=3, n_at=(214, 214), n_way=rap(-20), f=(198, -60), pel=(-10, 10))
            IN = dict(torso=10, head=-5, n=(-6, -12), n_way=rap(20), f=(190, -70), pel=(18, 15), off=[12, 0], lean=4)
            PU = dict(torso=-3, head=4, n_at=(218, 262), n_way=rap(64), f=(196, -60), pel=(2, 22), off=[10, 0], lean=0)
            d["thrust"] = cut("thrust", [(0.20, "io", CO), (0.28, "lin", CO), (0.36, "in", IN), (0.42, "lin", IN), (0.52, "in", PU), (0.66, "lin", PU), (0.96, "io", D(HOME, off=[0, 0], lean=0, pel=(0, 2)))], dur=1.2)
            d["flurry"] = cut("flurry", [(0.08, "io", CO), (0.20, "in", IN), (0.27, "in", PU), (0.31, "io", D(CO, off=[10, 0], pel=(0, 12))), (0.38, "in", D(IN, n=(-20, -34), n_way=rap(-4))), (0.45, "in", D(PU, n_at=(222, 276))), (0.52, "io", dict(CO, n_at=(206, 200), torso=-9, off=[10, 0], pel=(-4, 10))), (0.60, "in", D(IN, n=(4, 4), n_way=rap(36), pel=(21, 21))), (0.66, "lin", D(IN, n=(4, 4), n_way=rap(36), pel=(21, 21))), (0.74, "in", PU), (0.82, "lin", PU), (0.97, "io", D(HOME, off=[0, 0], lean=0, pel=(0, 2)))], dur=1.75)
            SU = dict(torso=-8, head=3, n_at=(236, 250), n_way=rap(40), f=(-150, -60), f_way=("dagger", -70), pel=(-8, 4))
            SS = lambda x, y, t: dict(torso=t, head=-2, n_at=(216, 276), n_way=rap(60), f_at=(x, y), f_way=("dagger", 14), pel=(14 + t, 16), lean=3)
            d["dagger_stab"] = cut("dagger_stab", [(0.20, "io", SU), (0.34, "lin", SU), (0.48, "in", SS(250, 192, 11)), (0.53, "lin", SS(250, 194, 11)), (0.60, "io", SS(206, 214, -4)), (0.66, "io", SS(250, 196, 10)), (0.74, "io", SS(200, 218, -6)), (0.80, "lin", SS(200, 218, -6)), (0.97, "io", D(HOME, off=[0, 0], lean=0, pel=(0, 2)))],
                dur=1.6, hop=6, hop_back=6, dash=[0.16, 0.42, 0.80, 0.95], feet={}, z=[[0.36, 0.84, {"@upperarm_f": 20.1, "@forearm_f": 20.2, "@dagger": 20.3, "@hand_f": 20.4}]])
        # out of the way with his whole body, and the hat off to them, or would be
        d["dodge"] = step_aside(P, dict(n_at=(250, 226), n_way=rap(r0 - 50), f=(192, -70)), far=-60, dur=0.8)
        B1 = dict(torso=-7, head=-9, n_at=(250, 224), n_way=rap(r0 - 26), f=(200, -40), pel=(-5, 3), off=[-10, 0], lean=-2)
        d["hit"] = clip(0.45, keys(P, (0.11, "snap", B1), (0.32, "lin", B1), (0.92, "io", D(HOME, off=[0, 0], lean=0))), plant=True, still=0.8)
        B2, C2 = dict(torso=-15, head=-17, n=(22, -30), n_way=rap(r0 - 66), f=(205, 140), pel=(-9, 5), off=[-24, 0], lean=-5), dict(torso=13, head=13, n_at=(236, 262), n_way=rap(r0 + 22), f=(150, 60), pel=(3, 25), off=[-26, 0], lean=0)
        d["hit_heavy"] = clip(0.95, keys(P, (0.08, "snap", B2), (0.22, "lin", B2), (0.46, "io", C2), (0.62, "lin", C2), (0.95, "io", D(HOME, off=[-3, 0], lean=0))), plant=True, still=1.0)
        d["death"] = fall_man(P, dict(n="floor", n_way=rap(r0 - {"duelist": 22, "bladedancer": 27}.get(path, 20)), f=(176, 182), f_way=("dagger", 176)), dict(n_at=(236, 262), n_way=rap(r0 + 30), f=(128, 150), f_way=("dagger", 166), rel=True), dict(torso=-12, head=-16, n=(20, -20), n_way=rap(r0 - 70), f=(170, 200), f_way=("dagger", 190)),
                              deeper=16 if path == "bloodletter" else 0)      # his coat is a board on his hips: he lies deeper in it
        sash_lies(P, d, sets)
        sets["life"] = dict(life, stance={"attack": "stance_attack", "guard": "stance_guard", "cast": "stance_cast"})
        # the salute, hilt before his chin: what he takes up for a spell or a power (it was his guard once more)
        SL = dict(torso=-3, head=-3, n_at=(240, 196), n_way=rap(-86 if path != "bloodletter" else -70), f_at=(122, 130), pel=(-2, 4))
        d["stance_cast"] = loop(P, 3.6, (0.0, 0.40, SL), (0.52, 0.9, D(SL, n_at=(242, 200), n_way=rap((-86 if path != "bloodletter" else -70) + 5), head=1, pel=(2, 9))))
        if path == "bloodletter":      # his apron is a board: no step so long that the thigh comes out beside it
            sets["gait"] = {"step": 0.82, "lift": 0.10}
        return d, sets
    # ---- the Executioner
    HOME = dict(torso=0, head=0, n_at=(229, 234), n_way=rap(49))
    Z = [0.0, 1.0, {"@rapier": 15.5}]
    meta = lambda c, **kw: dict({k: v for k, v in old("duelist", c).items() if k not in ("z", "feet", "hits", "hop", "hop_back", "depth")}, **kw)
    mk = lambda c, ks, **kw: (lambda e: short(clip(e.pop("dur"), ks, **e)))(meta(c, **kw))
    d["idle"] = loop(P, 9.0, (0.0, 0.14, D(HOME, pel=(0, 2), n_way=rap(54))), (0.28, 0.40, dict(torso=-3, head=-8, n_at=(224, 236), n_way=rap(58), pel=(-5, 3))), (0.52, 0.64, dict(torso=3, head=3, n_at=(232, 232), n_way=rap(44), pel=(5, 8))), (0.76, 0.88, dict(torso=3, head=-7, n_at=(232, 232), n_way=rap(47), pel=(4, 7))))
    SH = dict(torso=-3, head=1, n_at=(203, 210), n_way=rap(-139), pel=(-4, 4))
    d["stance_attack"] = loop(P, 3.4, (0.0, 0.42, SH), (0.54, 0.9, D(SH, torso=-2, pel=(-3, 7), n_way=rap(-136))), z=[Z])
    GD = dict(torso=5, head=-2, n_at=(236, 232), n_way=rap(-72), pel=(-3, 20))
    d["stance_guard"] = loop(P, 3.4, (0.0, 0.42, GD), (0.54, 0.9, D(GD, torso=6, pel=(-3, 23))))
    # he looks along the edge of it; then lets the point down on the stones, and that is that
    ED = dict(torso=-2, head=6, n_at=(238, 196), n_way=rap(-34), pel=(-3, 3))
    d["act_roll"] = clip(3.0, keys(P, (0.20, "io", ED), (0.36, "io", D(ED, n_way=rap(-27), head=1)), (0.56, "lin", D(ED, n_way=rap(-24), head=-3)), (0.70, "io", dict(torso=5, head=-6, n_at=(236, 262), n_way=rap(64), pel=(2, 15))), (0.84, "lin", dict(torso=5, head=-7, n_at=(236, 262), n_way=rap(64), pel=(2, 15))), (0.97, "io", HOME)), plant=True)
    d["act_stamp"] = clip(3.2, keys(P, (0.10, "io", dict(torso=0, head=0, n_at=(238, 224), n_way=rap(-60), pel=(0, 3))), (0.22, "io", SH), (0.32, "io", D(SH, n_at=(203, 204), n_way=rap(-136))), (0.37, "in", D(SH, n_at=(203, 212), pel=(-4, 7))), (0.74, "lin", D(SH, head=-7)), (0.84, "io", dict(torso=1, head=0, n_at=(238, 226), n_way=rap(-50), pel=(0, 4))), (0.97, "io", HOME)), plant=True, z=[[0.14, 0.79, {"@rapier": 15.5}]])
    BACKS = dict(torso=-9, head=3, n_at=(186, 232), n_way=rap(3), pel=(-15, 10), lean=-2)
    OUTS = dict(torso=12, head=-9, n_at=(290, 226), n_way=rap(1), pel=(22, 20), lean=5)
    d["thrust"] = mk("thrust", keys(P, (0.24, "io", BACKS), (0.30, "lin", D(BACKS, pel=(-17, 11))), (0.44, "in", D(OUTS, n_at=(246, 232), pel=(12, 16))), (0.47, "out", OUTS), (0.62, "lin", OUTS), (0.95, "io", D(HOME, lean=0, pel=(0, 3)))), dur=1.35, impact=0.46, dash=[0.26, 0.46, 0.63, 0.90], aim=0.2, hop=4, stride=84, step=14)
    HI = dict(torso=-8, head=3, n_at=(202, 148), n_way=rap(-146), pel=(-12, 4), lean=-3)
    DNW = dict(torso=27, head=-14, n_at=(262, 290), n_way=rap(26), pel=(16, 34), lean=6)
    FL = dict(torso=17, head=-10, n_at=(266, 236), n_way=rap(-14), pel=(15, 18), lean=5)
    zhi = lambda a, b: [[a, b, {"@rapier": 15.5}]]
    # aside with it, up, and down through where the neck is
    d["riposte"] = mk("riposte", keys(P, (0.14, "out", dict(torso=4, head=-2, n_at=(254, 224), n_way=rap(-66), pel=(5, 10))), (0.22, "lin", dict(torso=4, head=-2, n_at=(254, 224), n_way=rap(-62), pel=(5, 10))), (0.38, "io", HI), (0.44, "lin", D(HI, pel=(-13, 5))), (0.52, "lin", FL), (0.57, "out", DNW), (0.72, "lin", DNW), (0.96, "io", D(HOME, lean=0, pel=(0, 4)))), dur=1.55, impact=0.52, dash=[0.34, 0.52, 0.72, 0.94], aim=0.2, hop=0, stride=84, step=14, big=True, z=zhi(0.33, 0.47))
    d["dagger_stab"] = mk("riposte", keys(P, (0.16, "io", dict(torso=3, head=0, n_at=(228, 254), n_way=rap(40), pel=(2, 12))), (0.34, "io", HI), (0.43, "lin", D(HI, pel=(-13, 5))), (0.52, "lin", FL), (0.57, "out", DNW), (0.72, "lin", DNW), (0.96, "io", D(HOME, lean=0, pel=(0, 4)))), dur=1.5, impact=0.52, dash=[0.30, 0.52, 0.72, 0.94], aim=0.2, hop=0, stride=84, step=14, big=True, z=zhi(0.27, 0.47))
    # down, up again the way it came, and down: three
    UPC = dict(torso=-2, head=-4, n_at=(236, 196), n_way=rap(-58), pel=(6, 8), lean=1)
    d["flurry"] = mk("flurry", keys(P, (0.12, "io", HI), (0.17, "lin", HI), (0.22, "lin", FL), (0.26, "out", DNW), (0.33, "io", D(DNW, pel=(14, 30))), (0.41, "lin", FL), (0.46, "out", UPC), (0.54, "io", D(HI, pel=(-4, 5), lean=0)), (0.58, "lin", D(HI, pel=(-5, 5), lean=0)), (0.64, "lin", D(FL, pel=(18, 20))), (0.69, "out", D(DNW, pel=(22, 33))), (0.79, "lin", D(DNW, pel=(22, 33))), (0.97, "io", D(HOME, lean=0, pel=(0, 4)))),
        dur=2.1, impact=0.64, hits=[0.22, 0.41, 0.64], dash=[0.05, 0.22, 0.79, 0.95], aim=0.2, hop=0, stride=84, step=14, z=zhi(0.05, 0.19) + zhi(0.49, 0.60))
    # from behind him, level, through all of them
    BH = dict(torso=-12, head=8, n_at=(176, 252), n_way=rap(166), pel=(-13, 14), lean=-2)
    LV = dict(torso=9, head=-6, n_at=(262, 236), n_way=rap(8), pel=(14, 20), lean=4)
    TH = dict(torso=12, head=-8, n_at=(252, 206), n_way=rap(-52), pel=(17, 18), lean=4)
    d["sweep_cut"] = mk("sweep_cut", keys(P, (0.20, "io", BH), (0.30, "lin", D(BH, pel=(-15, 15))), (0.35, "in", dict(torso=-2, head=2, n_at=(214, 250), n_way=rap(90), pel=(0, 18), lean=1)), (0.40, "lin", LV), (0.48, "out", TH), (0.66, "lin", TH), (0.95, "io", D(HOME, lean=0, pel=(0, 3)))), dur=1.7, impact=0.40)
    d["parry"] = mk("parry", keys(P, (0.18, "io", dict(torso=-2, head=0, n_at=(226, 226), n_way=rap(-40), pel=(-4, 6))), (0.30, "out", D(GD, n_at=(250, 222), pel=(6, 18))), (0.38, "io", GD), (0.76, "lin", GD), (0.96, "io", HOME)), dur=1.2, impact=0.30)
    d["salute"] = mk("salute", keys(P, (0.34, "io", dict(torso=-2, head=3, n_at=(226, 212), n_way=rap(-83), pel=(0, -1))), (0.62, "lin", dict(torso=-1, head=9, n_at=(226, 212), n_way=rap(-83), pel=(0, 0))), (0.80, "io", dict(torso=2, head=0, n_at=(238, 250), n_way=rap(66), pel=(1, 6))), (0.97, "io", HOME)), dur=1.4, impact=0.34)
    d["feint"] = mk("feint", keys(P, (0.24, "io", D(HI, pel=(-6, 6), lean=0)), (0.34, "in", dict(torso=5, head=-3, n_at=(234, 194), n_way=rap(-70), pel=(10, 8), lean=2)), (0.42, "io", D(HI, pel=(-8, 6), lean=-1)), (0.58, "io", dict(torso=7, head=-7, n_at=(258, 238), n_way=rap(-4), pel=(10, 18), lean=2)), (0.76, "lin", dict(torso=7, head=-7, n_at=(258, 238), n_way=rap(-4), pel=(10, 18), lean=2)), (0.96, "io", D(HOME, lean=0, pel=(0, 3)))), dur=1.5, impact=0.58, z=zhi(0.16, 0.30) + zhi(0.39, 0.48))
    d["en_garde"] = mk("en_garde", keys(P, (0.26, "io", dict(torso=-3, head=-4, n_at=(232, 206), n_way=rap(-80), pel=(-2, -2))), (0.38, "lin", dict(torso=-3, head=-4, n_at=(232, 206), n_way=rap(-80), pel=(-2, -2))), (0.50, "in", D(GD, n_way=rap(-8), n_at=(228, 240), pel=(2, 26))), (0.58, "out", D(GD, n_way=rap(-12), n_at=(228, 238), pel=(2, 20))), (0.78, "lin", D(GD, n_way=rap(-12), n_at=(228, 238), pel=(2, 20))), (0.97, "io", HOME)), dur=1.5, impact=0.50)
    d["dodge"] = step_aside(P, dict(n_at=(230, 230), n_way=rap(-30)), dur=1.0)
    B1 = dict(torso=-6, head=-8, n_at=(222, 232), n_way=rap(36), pel=(-4, 3), off=[-9, 0], lean=-2)
    d["hit"] = clip(0.55, keys(P, (0.10, "snap", B1), (0.34, "lin", B1), (0.92, "io", D(HOME, off=[0, 0], lean=0))), plant=True, still=0.8)
    B2, C2 = dict(torso=-12, head=-15, n_at=(208, 226), n_way=rap(10), pel=(-9, 5), off=[-20, 0], lean=-4), dict(torso=12, head=11, n_at=(240, 272), n_way=rap(66), pel=(4, 24), off=[-21, 0], lean=0)
    d["hit_heavy"] = clip(1.05, keys(P, (0.08, "snap", B2), (0.24, "lin", B2), (0.48, "io", C2), (0.64, "lin", C2), (0.95, "io", D(HOME, off=[-3, 0], lean=0))), plant=True, still=1.0)
    d["death"] = fall_man(P, dict(n="floor", n_way=rap(11), f="floor"), dict(n_at=(236, 262), n_way=rap(40), f_at=(216, 262), rel=True), dict(torso=-10, head=-14, n_at=(212, 228), n_way=rap(20)))
    d["death"]["let_go"] = [0.14, 2.0]
    sash_lies(P, d, sets)
    sets["grips"] = [{"prop": "rapier", "side": "f", "posed": True}]      # every pose here is within reach of both hands (the far arm is 100 px long): nothing has to turn the sword for them
    sets["gait"] = {"step": 0.95, "lift": 0.12}
    sets["floor"] = []      # (kept off the floor, his sword hung in the air over him when he lay on it)
    sets["life"] = dict(life, breath={"rate": 12, "deep": 1.1}, gap=[5.0, 10.0], acts={"act_roll": 3, "act_stamp": 3})
    # a stance of its own for a spell or a power (grader M: "the same pose as the guard"): he tries the edge with his eye
    d["stance_cast"] = loop(P, 4.2, (0.0, 0.40, ED), (0.52, 0.9, D(ED, n_way=rap(-28), head=1, pel=(-2, 6))))
    ll = dict(json.load(open(os.path.join(OUT, "hero_duelist__executioner.json")))["life"]) if "life" not in sets else dict(sets["life"])
    sets["life"] = dict(ll, stance={"attack": "stance_attack", "guard": "stance_guard", "cast": "stance_cast"})
    return d, sets


def unwind(c):
    """A prop that is spun right round in the fingers: the hand's angles go on past half a turn and do not jump back."""
    for b in ("hand_n", "hand_f"):
        last = 0.0
        for k in c["keys"]:
            if b in k.get("b", {}):
                v = k["b"][b]
                while v - last > 180: v -= 360
                while v - last < -180: v += 360
                k["b"][b] = last = round(v, 1)


# ------------------------------------------------------------------ the Elementalist
def elementalist(key):
    """He holds something that wants to get away. The course is in his near hand (the Prismatic has it at the head of his staff, in the far one); his head follows it."""
    P = Poses(key)
    path = key.split("__")[-1]
    life = dict(json.load(open(os.path.join(OUT, "hero_elementalist.json")))["life"])
    d, sets = {}, {"life": life}
    go = lambda c, *ks, **kw: redo("elementalist", c, keys(P, *ks), **kw)
    n0, f0 = tuple(P.piv("hand_n")), tuple(P.piv("hand_f"))
    at = lambda s, x, y: (s[0] + x, s[1] + y)
    if path == "prismatic":
        # his sleeve is painted for one place: the free hand keeps to it, at his breast, and the staff does everything. Its foot stands where it stood; he tips it about that foot, and it is always
        # a hand before his nose
        foot, v0 = (205, 476), (f0[0] - 205, f0[1] - 476)

        def ST(t=4, lift=0, x=0):
            r = math.radians(t)
            return (foot[0] + v0[0] * math.cos(r) - v0[1] * math.sin(r) + x, foot[1] + v0[0] * math.sin(r) + v0[1] * math.cos(r) - lift, t)
        HA = lambda x, y, t: (f0[0] + x, f0[1] + y, t)      # off the floor: where the hand is, and how the staff is turned in it
        HOME = dict(torso=0, head=0, n_at=n0, f_at=(f0[0], f0[1], 0))
        W = lambda torso=0, head=0, st=None, n=(0, 0), **kw: dict(dict(torso=torso, head=head, f_at=st or ST(4), n_at=at(n0, *n)), **kw)
        d["idle"] = loop(P, 9.0, (0.0, 0.10, W(pel=(0, 2))), (0.22, 0.34, W(-2, -8, ST(4), pel=(-1, 1), n=(2, -6))), (0.46, 0.58, W(4, 3, ST(8), pel=(6, 7), n=(7, 4))), (0.70, 0.84, W(4, -9, ST(8), pel=(6, 6), n=(7, 0))))
        # what is in the ring pulls: the staff is off the floor and away from him, and he hauls it back and stamps it down
        d["act_flare"] = clip(2.3, keys(P, (0.10, "io", W(4, 6, ST(8), pel=(3, 7))), (0.18, "snap", W(7, -10, HA(30, -44, 20), pel=(10, 2), n=(12, 2))), (0.27, "io", W(4, -12, HA(22, -52, 6), pel=(5, 0), n=(8, -4))), (0.36, "snap", W(8, -9, HA(34, -38, 28), pel=(12, 4), n=(14, 4))), (0.48, "io", W(-9, -6, HA(-2, -40, -12), pel=(-12, 6), n=(-8, -4))),
            (0.56, "lin", W(-10, -5, HA(-3, -42, -13), pel=(-12, 7), n=(-8, -4))), (0.63, "in", W(5, 2, ST(8), pel=(3, 13), n=(4, 8))), (0.80, "lin", W(4, -5, ST(8), pel=(3, 9), n=(4, 4))), (0.97, "io", HOME)), plant=True)
        # he draws the staff in, puts his head right back, shades his eyes, and reads what is in the ring; turns it a little; reads on
        RG = W(-7, -19, HA(-4, -16, -7), pel=(-7, 3), n=(16, -34))
        d["act_page"] = clip(3.4, keys(P, (0.20, "io", RG), (0.38, "lin", D(RG, head=-20)), (0.46, "io", D(RG, f_at=HA(-2, -18, -2), head=-15)), (0.74, "lin", D(RG, f_at=HA(-2, -18, -2), head=-16)), (0.97, "io", HOME)), plant=True)
        # the free hand comes up under the ring as to a child's chin, and he tells it something
        d["act_mutter"] = clip(2.8, keys(P, (0.20, "io", W(7, 4, ST(8), pel=(4, 9), n=(22, -18))), (0.28, "io", W(8, 10, ST(8), pel=(4, 10), n=(24, -20))), (0.36, "io", W(7, 4, ST(8), pel=(4, 9), n=(22, -18))), (0.44, "io", W(8, 11, ST(8), pel=(4, 10), n=(24, -20))), (0.60, "lin", W(8, 11, ST(8), pel=(4, 10), n=(24, -20))), (0.74, "io", W(-3, -11, ST(5), pel=(-3, 1), n=(0, 0))), (0.97, "io", HOME)), plant=True)
        RD = W(3, -6, HA(26, -26, 26), pel=(3, 7), n=(8, 8))      # lifted, and leveled at them
        d["stance_cast"] = loop(P, 3.4, (0.0, 0.42, RD), (0.54, 0.9, D(RD, f_at=HA(26, -24, 29), pel=(4, 10))))
        GU = W(11, -6, ST(8), pel=(-5, 30), n=(0, 14))
        d["stance_guard"] = loop(P, 3.4, (0.0, 0.42, GU), (0.54, 0.9, D(GU, pel=(-3, 24), n_at=at(n0, 0, 17))))
        # up and back over his shoulder, and the head of it swung down at them
        BK, FW = W(-9, 2, HA(-4, -34, -34), pel=(-11, 5), lean=-2, n=(-6, -6)), W(10, -7, HA(26, -10, 54), pel=(14, 9), off=[10, 0], lean=4, n=(12, 16))
        d["cast"] = go("cast", (0.16, "io", W(2, 2, HA(6, -16, 0), pel=(1, 5))), (0.32, "io", BK), (0.40, "lin", BK), (0.50, "in", FW), (0.56, "out", D(FW, f_at=HA(27, -7, 61))), (0.68, "lin", D(FW, f_at=HA(27, -7, 61))), (0.84, "io", W(3, -2, HA(14, -12, 18), off=[2, 0], pel=(3, 5), lean=1)), (0.97, "io", dict(HOME, off=[0, 0], lean=0, pel=(0, 2))), dur=1.55)
        LI, HT = W(-11, -18, HA(6, -74, 4), pel=(-7, -8), n=(-6, -16), lean=-2), W(17, 9, ST(8), pel=(6, 33), lean=3, n=(10, 34))
        d["invoke"] = go("invoke", (0.18, "io", W(6, 6, ST(8), pel=(0, 14), n=(2, 12))), (0.42, "io", LI), (0.57, "lin", D(LI, f_at=HA(6, -78, 4), pel=(-7, -10))), (0.64, "in", HT), (0.70, "out", D(HT, pel=(6, 27))), (0.82, "lin", D(HT, pel=(6, 27))), (0.97, "io", dict(HOME, lean=0, pel=(0, 2))), dur=1.9)
        SB, SF, SE = W(-10, 4, HA(-6, -22, -46), pel=(-10, 8), lean=-2, n=(-6, -4)), W(8, -5, HA(28, -14, 76), pel=(12, 12), lean=4, n=(10, 20)), W(6, -5, HA(30, -30, 40), pel=(10, 7), lean=3, n=(10, 10))
        d["sweep_arc"] = go("sweep_arc", (0.14, "io", W(1, 1, HA(4, -14, -6), pel=(0, 5))), (0.30, "io", SB), (0.38, "lin", SB), (0.44, "in", W(-2, 0, HA(12, -24, 0), pel=(0, 9), n=(2, 4))), (0.50, "lin", SF), (0.60, "out", SE), (0.72, "lin", SE), (0.97, "io", dict(HOME, lean=0, pel=(0, 2))), dur=1.6)
        PT = W(6, -6, HA(30, -16, 44), pel=(9, 6), lean=2, n=(8, 12))
        d["point"] = go("point", (0.22, "io", W(-3, 2, HA(6, -20, -4), pel=(-4, 3))), (0.38, "out", PT), (0.70, "lin", PT), (0.96, "io", dict(HOME, lean=0, pel=(0, 2))), dur=1.3)
        # he bows, and the ring is bent down to his friend
        GV = W(10, 8, HA(28, 2, 30), pel=(8, 9), lean=2, n=(14, 24))
        d["offer_sign_ahead"] = go("offer_sign_ahead", (0.26, "io", W(-3, -8, HA(8, -24, 4), pel=(-3, 1), n=(0, -8))), (0.34, "lin", W(-3, -8, HA(8, -24, 4), pel=(-3, 1), n=(0, -8))), (0.48, "io", GV), (0.76, "lin", GV), (0.97, "io", dict(HOME, lean=0, pel=(0, 2))), dur=1.45)
        d["attune"] = go("attune", (0.20, "io", W(5, 5, ST(8), pel=(2, 9), n=(4, 8))), (0.30, "lin", W(5, 6, ST(8), pel=(2, 10), n=(4, 8))), (0.42, "out", W(-5, -14, HA(8, -52, 6), pel=(-4, -5), n=(0, -14))), (0.70, "lin", W(-5, -14, HA(8, -50, 6), pel=(-4, -4), n=(0, -14))), (0.96, "io", HOME), dur=1.45)
        # the foot of it is rammed down before him
        d["ward_book"] = go("ward_book", (0.17, "io", W(-3, 0, HA(10, -30, 6), pel=(-3, 1))), (0.30, "in", D(GU, pel=(-3, 27))), (0.40, "out", GU), (0.78, "lin", GU), (0.97, "io", HOME), dur=1.25)
        arms = dict(n_at=n0, f_at=ST(5, 5))
        struck, lie, kn = dict(torso=-8, head=-12, n_at=at(n0, -4, -8), f_at=HA(4, -8, 12)), dict(torso=5, head=10, n_at=at(n0, -14, 40), f_at=HA(-8, 0, -7), rel=True), dict(n_at=at(n0, -6, 40), f_at=HA(6, 6, 20), rel=True)
    else:
        book = path in ("elementalist", "accumulator")
        HOME = dict(torso=0, head=0, n_at=n0, f_at=f0)
        big = 1.25 if path == "catalyst" else 1.0
        W = lambda torso=0, head=0, n=None, f=None, **kw: dict(dict(torso=torso * big, head=head), **(dict(n_at=n0) if n is None else dict(n=n) if abs(n[0]) + abs(n[1]) < 270 and n[1] < 120 else dict(n_at=n)), **(dict(f_at=f0) if f is None else dict(f=f) if f[1] < 120 else dict(f_at=f)), **kw)
        ox, oy = {"catalyst": (4, 0)}.get(path, (18, 5))      # out from his face by so much: in the drawing it burns before his nose
        N = lambda x, y: dict(n_at=at(n0, x + ox, y + oy))
        F = lambda x, y, t=None: dict(f_at=at(f0, x, y) + ((t,) if t is not None else ()))
        up = {"elementalist": 13.1, "accumulator": 12.1, "catalyst": 12.1}[path]
        HIGH = {"@upperarm_n": up, "@forearm_n": up + 0.1, "@sign": up + 0.2, "@hand_n": up + 0.3}      # an arm that goes up goes up behind his head
        # it leans out of his hand this way and that, and he goes after it: his head first, then all of him
        d["idle"] = loop(P, 8.0, (0.0, 0.08, dict(D(HOME, pel=(0, 2)), **dict(N(0, 0), **F(0, 12)))), (0.18, 0.28, dict(D(HOME, torso=3, head=4, pel=(4, 5)), **dict(N(12, 4), **F(2, 16)))), (0.38, 0.42, dict(D(HOME, torso=-2, head=-6, pel=(-3, 1)), **dict(N(-4, -14), **F(0, 12)))), (0.50, 0.62, dict(D(HOME, torso=-3, head=-10, pel=(-5, 1)), **dict(N(2, -26), **F(-2, 14)))), (0.76, 0.88, dict(D(HOME, torso=5, head=10, pel=(3, 7)), **dict(N(18, 14), **F(4, 32)))))
        AW = dict(D(HOME, torso=-10 * big, head=-13, pel=(-11, 4)), n=(12, -34))
        d["act_flare"] = clip(2.0, keys(P, (0.14, "io", dict(D(HOME, torso=7, head=9, pel=(3, 6)), **N(-4, 8))), (0.22, "snap", AW), (0.42, "lin", AW), (0.58, "io", dict(D(HOME, torso=4, head=0, pel=(2, 6)), **N(8, 8))), (0.76, "lin", dict(D(HOME, torso=4, head=2, pel=(2, 7)), **N(8, 9))), (0.96, "io", HOME)), plant=True)
        RDG = dict(D(HOME, torso=8, head=17, pel=(1, 7)), **dict(N(22, 14), **F(8, 34)))      # the light over the upper edge of the book, his face down to it
        d["act_page"] = clip(3.2, keys(P, (0.18, "io", RDG), (0.38, "lin", D(RDG, head=18)), (0.45, "io", dict(RDG, **N(32, 20))), (0.52, "io", dict(RDG, head=21, **N(18, 12))), (0.74, "lin", dict(RDG, head=22, **N(18, 12))), (0.82, "io", D(HOME, torso=-1, head=-5)), (0.97, "io", HOME)), plant=True)
        MT = dict(D(HOME, torso=7, head=12, pel=(2, 6)), **N(-2, 12))
        d["act_mutter"] = clip(2.6, keys(P, (0.18, "io", MT), (0.28, "io", D(MT, head=8)), (0.36, "io", D(MT, head=14)), (0.46, "io", D(MT, head=9)), (0.56, "lin", D(MT, head=13)), (0.68, "io", dict(D(HOME, torso=-3, head=-7, pel=(-3, 0)), **N(8, -18))), (0.80, "lin", dict(D(HOME, torso=-3, head=-8, pel=(-3, 0)), **N(8, -18))), (0.97, "io", HOME)), plant=True)
        UPH = dict(D(HOME, torso=-5 * big, head=-7, pel=(-6, 3)), n=(2, -56))      # held up before them, a hand clear of his face
        d["stance_cast"] = loop(P, 3.0, (0.0, 0.40, UPH), (0.52, 0.9, D(UPH, n=(5, -53), pel=(-5, 6))))
        WB = dict(torso=4, head=11, n=(96, -30) if path == "elementalist" else (70, -10), pel=(-5, 17), **(dict(f=(20, -20)) if path == "elementalist" else F(4, 6) if book else dict(f=(0, -36))))
        if not book:
            WB["n"] = (22, -24)      # he has no book: both palms against it
        d["stance_guard"] = loop(P, 3.2, (0.0, 0.40, WB), (0.52, 0.9, D(WB, pel=(-6, 20))))
        # past his ear with it, and thrown: the shoulder goes, then the elbow, and it is gone out of the open hand
        BK = dict(D(HOME, torso=-11 * big, head=5, pel=(-11, 5), lean=-2), n=(-148, -76) if path != "elementalist" else (-20, -68))      # (his sleeve ends in a torn edge at the elbow: it is never drawn back past his hood, he throws from over his brow)
        FW = dict(torso=11 * big, head=-7, n=(18, 8), pel=(14, 9), off=[10, 0], lean=4, **F(-14, 18))
        d["cast"] = go("cast", (0.12, "io", dict(D(HOME, torso=3, head=6, pel=(2, 5)), **N(0, 8))), (0.23, "io", dict(D(HOME, torso=-5, head=2, pel=(-4, 5)), n=(-52, -84) if path != "elementalist" else (-14, -60))), (0.34, "io", BK), (0.42, "lin", BK), (0.47, "in", dict(torso=0, head=-2, n=(-62, -50), pel=(3, 6), lean=1, **F(-6, 8))), (0.505, "lin", FW), (0.60, "out", D(FW, n=(28, 32), torso=13 * big)), (0.74, "lin", D(FW, n=(28, 32), torso=13 * big)), (0.96, "io", dict(HOME, off=[0, 0], lean=0, pel=(0, 2))), dur=1.3, z=[[0.27, 0.475, HIGH]] if path != "elementalist" else [])
        LI = dict(torso=-7 * big, head=-15, n=(-14, -72), f=(-12, -66), pel=(-3, -8))
        if path == "accumulator":      # the cord at his far wrist is tied to nothing: that arm stays down
            LI.pop("f"); LI.update(F(-2, 8))
        HT = dict(torso=15 * big, head=3, n=(30, 14), f=(44, 16), pel=(10, 22), lean=4)
        d["invoke"] = go("invoke", (0.16, "io", dict(torso=9, head=14, pel=(0, 14), **dict(N(4, 20), **F(4, 12)))), (0.40, "io", LI), (0.57, "lin", D(LI, pel=(-3, -10), n=(-18, -78))), (0.64, "in", HT), (0.70, "out", D(HT, pel=(10, 17))), (0.80, "lin", D(HT, pel=(10, 17))), (0.97, "io", dict(HOME, lean=0, pel=(0, 2))), dur=1.8)
        SB = dict(torso=-10 * big, head=5, pel=(-10, 9), lean=-2, n_at=at(n0, -6 + ox, 40), f_at=at(f0, 10, 20))      # gathered in against his ribs, on the far side
        SF = dict(torso=8 * big, head=-5, n=(24, 6), pel=(11, 11), lean=3, **F(-10, 10))
        SE = dict(torso=3 * big, head=-9, n=(-8, -44), pel=(9, 5), lean=2, **F(-10, 10))
        d["sweep_arc"] = go("sweep_arc", (0.28, "io", SB), (0.38, "lin", SB), (0.50, "lin", SF), (0.60, "out", SE), (0.74, "lin", SE), (0.96, "io", dict(HOME, lean=0, pel=(0, 2))), dur=1.4)
        PT = dict(torso=7 * big, head=-6, n=(12, 0), pel=(9, 6), lean=2, **F(-8, 8))
        d["point"] = go("point", (0.20, "io", dict(D(HOME, torso=-3, head=5, pel=(-4, 4)), **N(-4, -8))), (0.28, "lin", dict(D(HOME, torso=-3, head=5, pel=(-4, 4)), **N(-4, -8))), (0.38, "out", PT), (0.72, "lin", PT), (0.96, "io", dict(HOME, lean=0, pel=(0, 2))), dur=1.15)
        GV = dict(torso=8, head=-2, n=(34, 2), pel=(10, 8), lean=2, **F(8, 12))
        d["offer_sign_ahead"] = go("offer_sign_ahead", (0.24, "io", dict(D(HOME, torso=5, head=13, pel=(-2, 6)), **N(-6, 10))), (0.34, "lin", dict(D(HOME, torso=5, head=13, pel=(-2, 6)), **N(-6, 10))), (0.48, "io", GV), (0.76, "lin", GV), (0.96, "io", dict(HOME, lean=0, pel=(0, 2))), dur=1.3)
        HI = dict(D(HOME, torso=-4, head=-13, pel=(-3, -5)), n=(-10, -68))
        d["attune"] = go("attune", (0.20, "io", dict(D(HOME, torso=8, head=17, pel=(1, 9)), **N(-2, 16))), (0.32, "lin", dict(D(HOME, torso=8, head=18, pel=(1, 10)), **N(-2, 16))), (0.42, "out", HI), (0.72, "lin", D(HI, pel=(-3, -3))), (0.96, "io", HOME), dur=1.4)
        d["ward_book"] = go("ward_book", (0.14, "io", D(HOME, torso=-3, head=2, pel=(-4, 3))), (0.30, "in", D(WB, pel=(-5, 24))), (0.40, "out", WB), (0.78, "lin", WB), (0.97, "io", HOME), dur=1.15)
        arms = dict(n_at=at(n0, ox + 6, oy + 6), f_at=at(f0, 2, 14))
        struck = dict(torso=-8, head=-12, n=(40, -60), f=(80, -10))
        lie = dict(torso=5, head=10, n="floor", f="floor")
        kn = dict(n_at=(232, 226), f_at=(244, 256), rel=True) if path == "elementalist" else dict(n_at=at(n0, 0, 42), f_at=at(f0, 4, 8), rel=True)
        sets["free_elbows"] = ["forearm_n"]      # drawn bent up; thrown back past his ear it shows the same side
    if path == "prismatic":      # upright, the staff plumb and close before him, at the moment he is the other way about
        IN_ = W(2, 9, HA(-26, -18, -17), pel=(-2, 12), n=(4, 6))
        d["offer_sign"] = turned(d["offer_sign_ahead"], bow={"pel": [-2, 12], "b": P.b(**{a: v for a, v in IN_.items() if a != "off"})})
    else:
        d["offer_sign"] = turned(d["offer_sign_ahead"])
    d["sidestep"] = dict(step_aside(P, arms, **(dict(far=-22, lift=0.45) if path == "accumulator" else {})), **{k: v for k, v in old("elementalist", "sidestep").items() if k in ("fx",)})
    B1 = dict(arms, torso=-6, head=-9, pel=(-4, 3), off=[-9, 0], lean=-2)
    d["hit"] = clip(0.5, keys(P, (0.11, "snap", B1), (0.32, "lin", B1), (0.92, "io", D(HOME, off=[0, 0], lean=0))), plant=True, still=0.8)
    B2 = dict(struck, torso=-11, head=-15, pel=(-8, 5), off=[-24, 0], lean=-4)
    C2 = dict(arms, torso=12, head=15, pel=(3, 22), off=[-25, 0], lean=0, rel=True) if path == "prismatic" else dict(N(4, 26), **dict(F(4, 24), torso=12, head=15, pel=(3, 22), off=[-25, 0], lean=0))
    d["hit_heavy"] = clip(0.95, keys(P, (0.08, "snap", B2), (0.22, "lin", B2), (0.46, "io", C2), (0.62, "lin", C2), (0.95, "io", D(HOME, off=[-3, 0], lean=0))), plant=True, still=1.0)
    d["death"] = fall_man(P, lie, kn, struck) if path == "catalyst" else fall(P, lie, kn, struck=struck, gives={"accumulator": 8, "prismatic": 18}.get(path, 18))
    if path == "prismatic":      # he goes down at the foot of his staff, still holding it; it falls after him
        for k in [k for k in d["death"]["keys"] if "b" in k and 0.1 < k["t"] <= 0.5]:
            q = P.b(torso=k["b"]["torso"], pel=k["pel"], lean=k.get("lean", 0), f_at=ST(7, 0, 6))
            k["b"].update({b: q[b] for b in ("upperarm_f", "forearm_f", "hand_f")})
    life["stance"] = {"attack": "stance_cast", "guard": "stance_guard", "cast": "stance_cast"}
    if path == "prismatic":      # leveled at them before a blow; held up, straight, before a spell
        d["stance_attack"] = d["stance_cast"]
        UPR = W(-3, -11, HA(10, -30, 5), pel=(-3, 1), n=(0, -10))
        d["stance_cast"] = loop(P, 3.6, (0.0, 0.42, UPR), (0.54, 0.9, D(UPR, f_at=HA(10, -33, 5), pel=(-3, 0))))
    else:
        d["stance_attack"] = poised(d, "cast")
        if path == "elementalist":      # his sleeve is the colour of his hood: held overhead for as long as he waits, his arm grew out of the top of his head. He holds it up before him
            UP_ = dict(D(HOME, torso=-5, head=1, pel=(-6, 5), lean=-1), n=(-14, -62))
            d["stance_attack"] = loop(P, 3.4, (0.0, 0.42, UP_), (0.54, 0.9, dict(UP_, n=(-16, -66), pel=(-6, 7))))
    sets["life"] = dict(sets["life"], stance={"attack": "stance_attack", "guard": "stance_guard", "cast": "stance_cast"})
    d["death"]["hide"] = [[0.70, 2.0, ["@sign"]]] if path != "prismatic" else [[0.44, 2.0, ["@foot_f", "@foot_n"]]]      # (his boots are under the hem: as he went over it one stayed on the floor by itself) the fire in his hand goes out as he strikes the floor
    sets["gait"] = {"glide": 1} if path in ("elementalist", "prismatic") else {"glide": 0, "step": 0.42, "lift": 0.05}      # who shows his shins is seen to step (grader M: "slides the whole way upright like a chess piece")
    if path == "prismatic":      # his "sign" is a staff that stands on the floor: not held upright like a flame, nor pushed off the floor by the arm (it stood before his nose the whole time he waited)
        sets.update(level={"sign": 0.0}, floor=["skirt", "sign"], floor_free=["hand_f"])
    if path == "catalyst":
        sets.pop("gait")
    return d, sets


# ------------------------------------------------------------------
CALL = {"vessel": vessel, "oracle": oracle, "hexweaver": hexweaver, "alchemist": alchemist, "pursuivant": pursuivant, "billman": billman, "bulwark": bulwark, "duelist": duelist, "elementalist": elementalist}


def levelled(d, key):
    """What the Vessel carries in his far hand is never spilt: that hand stays as level as it was drawn, whatever the arm does (tests/held_weapon_test.gd), except when he falls."""
    for n, c in d.items():
        now = {}
        for k in c["keys"]:
            b = k.get("b")
            if b is None:
                continue
            now.update({x: b[x] for x in ("torso", "upperarm_f", "forearm_f") if x in b})
            b["hand_f"] = round(-(now.get("torso", 0) + now.get("upperarm_f", 0) + now.get("forearm_f", 0) + k.get("lean", 0)) * (0.0 if n == "death" and k["t"] >= 0.5 else 1.0), 1)


def lay(hero):
    for key in figures(hero):
        d, sets = CALL[hero](key)
        if hero == "vessel":
            levelled(d, key)
        import soft
        soft.mend(d, key)      # no joint turns farther in one picture than an eye can follow
        p = os.path.join(OUT, f"hero_{key}.json")
        st = json.load(open(p)) if os.path.exists(p) else {"base": "hero_" + hero}
        for n, c in d.items():
            if n.startswith("act_") or (not c.get("loop") and c.get("still") in (1.0, 0.8)):
                c.setdefault("calm", True)      # these are poses of their own: the waiting makes way for them
        st.update(json.loads(json.dumps(d)))
        if "swap" in st:      # he has his own of it now
            st["swap"] = {a: b for a, b in st["swap"].items() if a not in d}
        if "life_stance" in sets:
            st["life"] = dict(st.get("life") or json.load(open(os.path.join(OUT, f"hero_{hero}.json")))["life"], stance=sets.pop("life_stance"))
        for k, v in sets.items():
            if isinstance(v, dict) and isinstance(st.get(k), dict):
                st[k].update(v)
            else:
                st[k] = v
        if st.get("dagger_stab", {}).get("depth", 0) > 4:      # 18 px farther into the room: he seemed to strike standing in the air
            st["dagger_stab"]["depth"] = 4
        for c_, t_ in (("overhead", 0.478), ("overhead_heavy", 0.478)) if hero == "bulwark" else (("dagger_stab", 0.502),) if hero == "duelist" and not st.get("_") else ():
            if c_ in st and st[c_].get("impact", 1) in (0.455, 0.48):      # he bled a frame or two before it was down (grader M, in play)
                st[c_]["impact"] = t_
        if hero == "duelist" and st.get("dagger_stab", {}).get("hop", 0) > 30:      # the aim lifted all of him so that the point should meet its mark: he struck hanging in the air
            st["dagger_stab"]["aim"] = 0.0
        json.dump(st, open(p, "w"), indent=1)
    print("third pass:", hero)


if __name__ == "__main__":
    for h in sys.argv[1:] or CALL:
        lay(h)
