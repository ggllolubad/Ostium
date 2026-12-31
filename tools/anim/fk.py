#!/usr/bin/env python3
"""Forward kinematics for authoring: where bones and props end up under a pose (rig px, before root lean/offset).

  from fk import Rig
  r = Rig("duelist"); p = r.pose({"upperarm_f": 150, "forearm_f": -70}); p["hand_f"]; r.bend(p, "upperarm_f", "forearm_f", "hand_f")

pivot(b) is the bone's pivot after the pose; bend() is the signed angle at the middle joint (its sign must match rest,
and its size stay under ~170, or the joint is bent the wrong way or folded through itself).
"""
import json, math, os

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")


def _rot(v, a):
    c, s = math.cos(a), math.sin(a)
    return (v[0] * c - v[1] * s, v[0] * s + v[1] * c)


class Rig:
    def __init__(self, key):
        self.j = json.load(open(os.path.join(ROOT, "data", "rigs_li", key + ".json")))
        self.B = self.j["bones"]

    def xform(self, b, ang, cache):
        """(rotation radians, translation) mapping rest rig space to posed rig space for bone b."""
        if b in cache:
            return cache[b]
        d = self.B[b]
        if d["parent"] is None:
            pr, pt = 0.0, (0.0, 0.0)
        else:
            pr, pt = self.xform(d["parent"], ang, cache)
        a = math.radians(ang.get(b, 0.0))
        p = d["pivot"]
        # x -> parent(p + R(a)(x - p))
        # compose: R_total = pr + a ; t: parent maps (p - R(a)p)
        loc_t = (p[0] - _rot(p, a)[0], p[1] - _rot(p, a)[1])
        rt = _rot(loc_t, pr)
        res = (pr + a, (rt[0] + pt[0], rt[1] + pt[1]))
        cache[b] = res
        return res

    def apply(self, b, ang, pt, cache=None):
        r, t = self.xform(b, ang, cache if cache is not None else {})
        q = _rot(pt, r)
        return (q[0] + t[0], q[1] + t[1])

    def pose(self, ang):
        c = {}
        return {b: self.apply(b, ang, self.B[b]["pivot"], c) for b in self.B}

    def world(self, ang, b):
        return math.degrees(self.xform(b, ang, {})[0])

    @staticmethod
    def bend(p, a, b, c):
        v1 = (p[b][0] - p[a][0], p[b][1] - p[a][1])
        v2 = (p[c][0] - p[b][0], p[c][1] - p[b][1])
        return math.degrees(math.atan2(v1[0] * v2[1] - v1[1] * v2[0], v1[0] * v2[0] + v1[1] * v2[1]))


if __name__ == "__main__":
    import sys
    r = Rig(sys.argv[1])
    ang = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {}
    p = r.pose(ang)
    for b in sys.argv[3:] or r.B:
        print(b, [round(x) for x in p[b]], "world %.0f" % r.world(ang, b))
    for s in "nf":
        for ch in (("upperarm_", "forearm_", "hand_"), ("thigh_", "shin_", "foot_")):
            names = [c + s for c in ch]
            if all(n in r.B for n in names):
                print("bend", names[1], round(Rig.bend(p, *names)), "rest", round(Rig.bend(r.pose({}), *names)))


def _ang(v):
    return math.degrees(math.atan2(v[1], v[0]))


def arm(key, side, up, fore, prop=None, hand_dir=None):
    """Bone offsets that point an arm's upper arm and forearm in screen directions (degrees: 0 toward the foe, 90 down,
    -90 up, 180 back), as on a torso that is not turned. prop: a held bone to point at `hand_dir` (its art's far end),
    else the hand keeps its turn relative to the forearm. Saves working out rest angles by hand."""
    r = _rigs.setdefault(key, Rig(key))
    B = r.B
    s = B["upperarm_" + side]["pivot"]; e = B["forearm_" + side]["pivot"]; h = B["hand_" + side]["pivot"]
    rest_up = _ang((e[0] - s[0], e[1] - s[1]))
    rest_fore = _ang((h[0] - e[0], h[1] - e[1]))
    du = _wrap(up - rest_up)
    df = _wrap(fore - rest_fore - du)
    out = {"upperarm_" + side: round(du, 1), "forearm_" + side: round(df, 1)}
    if prop and hand_dir is not None:
        tip = _tips.setdefault((key, prop), _far(key, prop))
        p = B[prop]["pivot"]
        rest_prop = _ang((tip[0] - p[0], tip[1] - p[1]))
        out["hand_" + side] = round(_wrap(hand_dir - rest_prop - du - df), 1)
    return out


def _wrap(a):
    return (a + 180) % 360 - 180


_rigs, _tips = {}, {}


def _far(key, bone):
    import numpy as np
    from PIL import Image
    j = json.load(open(os.path.join(ROOT, "data", "rigs_li", key + ".json")))
    piv = j["bones"][bone]["pivot"]
    best, bd = tuple(piv), -1
    for l in j["layers"]:
        if l["bone"] != bone:
            continue
        a = np.array(Image.open(os.path.join(ROOT, "assets/art/rigs_li", key, l["name"] + ".webp")).convert("RGBA"))[:, :, 3]
        ys, xs = np.nonzero(a > 128)
        ys, xs = ys / j.get("px", 1.0), xs / j.get("px", 1.0)   # pictures may be denser than the rig's grid (tools/art/figures_dense.py)
        if not len(xs):
            continue
        X, Y = xs + l["pos"][0], ys + l["pos"][1]
        d = (X - piv[0]) ** 2 + (Y - piv[1]) ** 2
        i = d.argmax()
        if d[i] > bd:
            bd, best = d[i], (float(X[i]), float(Y[i]))
    return best


def where(key, ang, *bones):
    r = _rigs.setdefault(key, Rig(key))
    p = r.pose(ang)
    return {b: tuple(round(x) for x in p[b]) for b in bones}


def foe_arm(key, side, up, fore, prop=None, prop_dir=None):
    """arm() for a foe rig. Foes are drawn facing the heroes on their left and their clips are authored as if they faced
    right (angles are mirrored when played), so directions here are as for a hero: 0 toward the heroes, 90 down, -90 up,
    180 back. Returns authored bone offsets."""
    m = lambda d: None if d is None else 180 - d
    r = arm(key, side, m(up), m(fore), prop, m(prop_dir))
    return {b: round(_wrap(-v), 1) for b, v in r.items()}


def foe_rest(key):
    """Rest directions of a foe's arms and held props, in authored terms (0 toward the heroes, 90 down)."""
    r = _rigs.setdefault(key, Rig(key))
    B = r.B
    out = {}
    for s in "nf":
        if "upperarm_" + s not in B:
            continue
        sh = B["upperarm_" + s]["pivot"]; e = B["forearm_" + s]["pivot"]; h = B["hand_" + s]["pivot"]
        d = lambda a, b: round(_wrap(180 - _ang((b[0] - a[0], b[1] - a[1]))))
        out[s] = {"up": d(sh, e), "fore": d(e, h)}
        for p in B:
            if B[p]["parent"] == "hand_" + s:
                t = _tips.setdefault((key, p), _far(key, p))
                out[s][p] = d(B[p]["pivot"], t)
    return out


def touch(key, pose, side, prop, on, at, way):
    """The arm of `side` set so that the far end of what it holds (`prop`) is at the point `at` of the bone `on` (rig px at rest), the thing pointing `way` on screen (degrees, 0 right,
    90 down), with everything else as `pose` has it. For a point that has to go into a thing: say where, never guess the arm (heroes; for a foe mirror the result). Returns bone offsets."""
    r = _rigs.setdefault(key, Rig(key))
    B = r.B
    tip = _tips.setdefault((key, prop), _far(key, prop))
    U, F, H = "upperarm_" + side, "forearm_" + side, "hand_" + side
    goal = r.apply(on, pose, at)
    pv, hv = B[prop]["pivot"], B[H]["pivot"]
    turn = math.radians(way - _ang((tip[0] - pv[0], tip[1] - pv[1])))      # how the held thing, and so the hand, is turned on screen
    reach = _rot((tip[0] - hv[0], tip[1] - hv[1]), turn)
    want = (goal[0] - reach[0], goal[1] - reach[1])
    s0, e0 = B[U]["pivot"], B[F]["pivot"]
    s = r.apply(B[U]["parent"], pose, s0)
    l1, l2 = math.dist(s0, e0), math.dist(e0, hv)
    far = math.dist(s, want)
    d = min(max(far, abs(l1 - l2) + 0.01), l1 + l2 - 0.01)
    if far > l1 + l2 + 2:
        print(f"touch: {key} {prop} falls {far - l1 - l2:.0f} px short")
    bend = math.copysign(1, (e0[0] - s0[0]) * (hv[1] - e0[1]) - (e0[1] - s0[1]) * (hv[0] - e0[0]))
    a = math.atan2(want[1] - s[1], want[0] - s[0])
    u = a - bend * math.acos(max(-1, min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))))
    e = (s[0] + l1 * math.cos(u), s[1] + l1 * math.sin(u))
    h = (s[0] + d * math.cos(a), s[1] + d * math.sin(a))
    par = r.world(pose, B[U]["parent"])
    du = _wrap(math.degrees(u) - _ang((e0[0] - s0[0], e0[1] - s0[1])) - par)
    df = _wrap(_ang((h[0] - e[0], h[1] - e[1])) - _ang((hv[0] - e0[0], hv[1] - e0[1])) - par - du)
    return {U: round(du, 1), F: round(df, 1), H: round(_wrap(math.degrees(turn) - par - du - df), 1)}


def reach(key, pose, side, goal, prop=None, way=None, pel=(0, 0), bend=None, names=None, turn=None):
    """A foe's arm set so that its hand is at `goal`, a place in the picture as drawn (rig px), whatever `pose` (authored offsets) has the body do. prop, way: what it holds points that way
    (0 toward the heroes, 90 down, -90 up, 180 back). pel: as in the key. bend: -1 or 1 to turn the elbow the other way. names: other bones than upperarm_/forearm_/hand_<side>.
    turn: how far the hand itself is turned from how it was drawn, on the screen (0: as drawn, whatever the arm does; more: its lower side toward the heroes)."""
    r = _rigs.setdefault(key, Rig(key))
    B = r.B
    U, F, H = names or ("upperarm_" + side, "forearm_" + side, "hand_" + side)
    act = {b: -v for b, v in pose.items() if b not in (U, F, H)}
    par = B[U]["parent"]
    s0, e0, h0 = B[U]["pivot"], B[F]["pivot"], B[H]["pivot"]
    s = r.apply(par, act, s0) if par else tuple(s0)
    want = (goal[0] + pel[0], goal[1] - pel[1])
    l1, l2 = math.dist(s0, e0), math.dist(e0, h0)
    far = math.dist(s, want)
    if far > l1 + l2 + 3:
        print(f"reach: {key} {side} {goal} falls {far - l1 - l2:.0f} px short")
    d = min(max(far, abs(l1 - l2) + 0.01), l1 + l2 - 0.01)
    k = bend or math.copysign(1, (e0[0] - s0[0]) * (h0[1] - e0[1]) - (e0[1] - s0[1]) * (h0[0] - e0[0]))
    a = math.atan2(want[1] - s[1], want[0] - s[0])
    u = a - k * math.acos(max(-1, min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))))
    e = (s[0] + l1 * math.cos(u), s[1] + l1 * math.sin(u))
    h = (s[0] + d * math.cos(a), s[1] + d * math.sin(a))
    pw = r.world(act, par) if par else 0.0
    du = _wrap(math.degrees(u) - _ang((e0[0] - s0[0], e0[1] - s0[1])) - pw)
    df = _wrap(_ang((h[0] - e[0], h[1] - e[1])) - _ang((h0[0] - e0[0], h0[1] - e0[1])) - pw - du)
    out = {U: round(-du, 1), F: round(-df, 1)}
    if turn is not None:
        out[H] = round(-_wrap(-turn - pw - du - df), 1)
    if prop and way is not None:
        tip = _tips.setdefault((key, prop), _far(key, prop))
        p = B[prop]["pivot"]
        out[H] = round(-_wrap(180 - way - _ang((tip[0] - p[0], tip[1] - p[1])) - pw - du - df), 1)
    return out
