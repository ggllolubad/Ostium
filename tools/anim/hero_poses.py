#!/usr/bin/env python3
"""Poses for a hero AND each of his paths, worked out on that figure's own drawing (2027-01-01). Until then a path played its calling's angles on arms drawn another way, so the glass hung behind the
hand and the staff lay across the face. Here a hand is sent to a place of the picture, or an arm is pointed on the screen, and every figure gets its own angles for it.

  P = Poses("oracle__augur")
  P.b(torso=4, head=-6, n=(20, -30), f_at=(250, 300))      bone offsets for a key's "b"
    torso, head    degrees on the screen; the head does not go along with the chest (head=0: as drawn, whatever the chest does)
    n, f           (upper arm, forearm) directions on the screen: 0 toward the foe, 90 down, -90 up, 180 back; a third number is how far the hand itself is turned from how it was drawn
    n_at, f_at     (x, y): where the wrist goes, in rig px of the picture as drawn (pel is counted in; rel=True: the place is on him and goes down with him); a third number as above
    n_way, f_way   ("staff", 90): what that hand holds points that way
    ln, lf         (thigh, shin, foot): a leg of a "free" clip, as the arms; the foot by how far it is turned on the screen from how it was drawn (0: flat)
  python3 tools/anim/hero_poses.py out.png <hero> <clip,clip> [moments] [scale] [figure,figure]      that clip on all four figures, one row each, without the engine
"""
import json, math, os, sys
import numpy as np
from fk import Rig, _ang, _far, _rot, _wrap, ROOT

CALLINGS = ("hexweaver", "oracle", "vessel", "alchemist", "pursuivant", "billman", "bulwark", "duelist", "elementalist")


def figures(hero):
    return [hero] + sorted(f[:-5] for f in os.listdir(os.path.join(ROOT, "data", "rigs_li")) if f.startswith(hero + "__") and f.endswith(".json"))


class Poses:
    def __init__(self, key):
        self.key, self.r = key, Rig(key)
        self.B = self.r.B
        self._tip = {}
        self.sinks = 1.0      # how much of a pose's sinking the game gives him: who wears a coat to the floor ("robed" in his set) goes down by 0.4 of it, and his hands with him

    def piv(self, b): return self.B[b]["pivot"]

    def tip(self, prop):
        if prop not in self._tip:
            self._tip[prop] = _far(self.key, prop)
        return self._tip[prop]

    def _set(self, out, s, u, e, turn, way, bend=None):
        """u, e: how the upper arm and the forearm are turned on the screen from how they were drawn."""
        U, E, H = "upperarm_" + s, "forearm_" + s, "hand_" + s
        par = self.r.world(out, self.B[U]["parent"])
        out[U] = round(_wrap(u - par), 1)
        out[E] = round(_wrap(e - u), 1)
        if way is not None:
            prop, d = way
            p, t = self.piv(prop), self.tip(prop)
            turn = _wrap(d - _ang((t[0] - p[0], t[1] - p[1])))
        if turn is not None:
            out[H] = round(_wrap(turn - e), 1)

    def b(self, torso=0.0, head=0.0, pel=(0, 0), lean=0.0, n=None, f=None, n_at=None, f_at=None, n_way=None, f_way=None, n_bend=None, f_bend=None, rel=False, ln=None, lf=None, **kw):
        out = {"torso": torso}
        if rel:      # the hands go where the body goes (the place is meant on him, not in the room)
            pel = (0, 0)
        pel = (pel[0], pel[1] * self.sinks if pel[1] > 0 else pel[1])
        for s, leg in (("n", ln), ("f", lf)):      # a leg that does not stand ("free" in the clip): thigh and shin point so on the screen, the foot is turned so far from how it was drawn
            if leg is None:
                continue
            a, c, e = self.piv("thigh_" + s), self.piv("shin_" + s), self.piv("foot_" + s)
            t, h = _wrap(leg[0] - lean - _ang((c[0] - a[0], c[1] - a[1]))), _wrap(leg[1] - lean - _ang((e[0] - c[0], e[1] - c[1])))
            out["thigh_" + s], out["shin_" + s] = round(t, 1), round(_wrap(h - t), 1)
            out["foot_" + s] = round(_wrap((leg[2] if len(leg) > 2 else 0.0) - lean - h), 1)
        for s, dirs, at, way, bend in (("n", n, n_at, n_way, n_bend), ("f", f, f_at, f_way, f_bend)):
            way = None if way is None else (way[0], way[1] - lean)
            s0, e0, h0 = self.piv("upperarm_" + s), self.piv("forearm_" + s), self.piv("hand_" + s)
            ru, re = _ang((e0[0] - s0[0], e0[1] - s0[1])), _ang((h0[0] - e0[0], h0[1] - e0[1]))
            if dirs is not None:
                self._set(out, s, _wrap(dirs[0] - lean - ru), _wrap(dirs[1] - lean - re), dirs[2] if len(dirs) > 2 else None, way)
            elif at is not None:
                sh = self.r.apply(self.B["upperarm_" + s]["parent"], out, s0)
                want = (at[0] - pel[0] - sh[0], at[1] - pel[1] - sh[1])
                l1, l2 = math.dist(s0, e0), math.dist(e0, h0)
                far = math.hypot(*want)
                if far > l1 + l2 + 3:
                    print(f"{self.key} {s} {at}: {far - l1 - l2:.0f} px out of reach")
                d = min(max(far, abs(l1 - l2) + 0.01), l1 + l2 - 0.01)
                k = bend or math.copysign(1, (e0[0] - s0[0]) * (h0[1] - e0[1]) - (e0[1] - s0[1]) * (h0[0] - e0[0]))
                a = math.atan2(want[1], want[0])
                u = a - k * math.acos(max(-1, min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))))
                e = (l1 * math.cos(u), l1 * math.sin(u))
                h = (d * math.cos(a), d * math.sin(a))
                self._set(out, s, _wrap(math.degrees(u) - ru), _wrap(_ang((h[0] - e[0], h[1] - e[1])) - re), at[2] if len(at) > 2 else None, way)
        out["head"] = round(head - torso, 1)
        out.update(kw)
        return out

    def at(self, b, bone, pt=None, pel=(0, 0)):
        """Where a point of a bone is, on that pose."""
        q = self.r.apply(bone, b, pt or self.piv(bone))
        return (q[0] + pel[0], q[1] + (pel[1] * self.sinks if pel[1] > 0 else pel[1]))

    def rests(self, kw, prop, side="n", floor=None, most=40):
        """The same pose with that hand so much lower (or higher) that the lowest point of what it holds stands on the floor: measured, not guessed."""
        from hero_a import hulls
        if not hasattr(self, "_h"):
            self._h = hulls(self.key)
        pts = [tuple(map(float, q)) for n, (b, h) in self._h.hull.items() if b == prop for q in h]
        kw, by = dict(kw), 0.0
        for _ in range(4):
            low = max(self.at(self.b(**{k: v for k, v in kw.items() if k not in ("off", "s")}), prop, q, pel=kw.get("pel", (0, 0)))[1] for q in pts)
            gap = (floor or self._h.j["ground"]) - low
            by = max(-most, min(most, by + gap))
            at = kw[side + "_at"]
            kw[side + "_at"] = (at[0], at[1] + gap, *at[2:])
        if abs(gap) > 4:
            print(f"{self.key}: {prop} hangs {gap:.0f} px over the floor")
        return kw


def sheet(out, hero, clips, n=8, sc=0.55, figs=None):
    import cv2
    from PIL import Image
    import pose
    rows = []
    for c in clips:
        for key in figs or figures(hero):
            p = os.path.join(ROOT, "data", "motions", "hero_%s.json" % key)
            st = pose.load_set("hero_" + (key if os.path.exists(p) else hero))
            j = json.load(open(os.path.join(ROOT, "data", "rigs_li", key + ".json")))
            w, g = j["canvas"][0], j["ground"]
            im = pose.sheet(key, st, [c], n, (-70, -60, w + 150, g + 28), sc)
            cv2.line(im, (0, int((g + 60) * sc)), (im.shape[1], int((g + 60) * sc)), (70, 70, 70), 1)
            cv2.putText(im, key.split("__")[-1], (4, 28), 0, .4, (0, 255, 255), 1)
            rows.append(im)
    w = max(r.shape[1] for r in rows)
    Image.fromarray(np.vstack([np.pad(r, ((0, 0), (0, w - r.shape[1]), (0, 0))) for r in rows])).save(out)


if __name__ == "__main__":
    a = sys.argv[1:]
    sheet(a[0], a[1], a[2].split(","), int(a[3]) if len(a) > 3 else 8, float(a[4]) if len(a) > 4 else 0.55, a[5].split(",") if len(a) > 5 else None)
