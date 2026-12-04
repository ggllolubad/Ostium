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
