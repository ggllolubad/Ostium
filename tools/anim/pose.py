#!/usr/bin/env python3
"""A figure in any pose, or a clip as a sheet of moments, without the engine: for writing motions fast (a sheet takes a second or two, a film minutes). It does what MotionPlayer
does with a clip's keys, the hands that stay on what they touch ("hands", "h") and the planted feet; it does NOT do physics, breath, grips or the floor. So: author here, judge
in tests/close_film.gd.
  python3 tools/anim/pose.py out.png <rig> <set> <clip[,clip]> [moments=8] [x0,y0,x1,y1 in rig px] [scale]        hands that cannot reach are printed"""
import json, math, os, sys
import cv2
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
ARM = lambda s: (f"upperarm_{s}", f"forearm_{s}", f"hand_{s}")


def waits(u):
    """what is left of the waiting under a "calm" clip: as MotionPlayer._waits"""
    f = lambda a, b: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (u - a) / (b - a))))
    return 1 - f(0, .14) * (1 - f(.80, 1))


def curve(e, x):
    x = min(max(x, 0.0), 1.0)
    return {"lin": x, "in": x ** 3, "out": 1 - (1 - x) ** 3, "heave": x ** 1.75, "snap": 1 - (1 - x) ** 4, "flick": 1 - (1 - x ** 1.7) ** 3.2, "settle": 1 - (1 - x ** 1.6) ** 2.3,
            "back": 1 + 2.9 * (x - 1) ** 3 + 1.9 * (x - 1) ** 2, "hold": 0.0 if x < 1 else 1.0}.get(e, x * x * (3 - 2 * x))


def tracks(c):
    tr = {}
    for k in c["keys"]:
        t, e = float(k.get("t", 0)), k.get("e", "io")
        for g in ("b", "s", "h"):
            for b, v in k.get(g, {}).items():
                tr.setdefault((g, b), []).append((t, np.array(v, float), e))
        for g in ("pel", "off", "lean"):
            if g in k:
                tr.setdefault((g, ""), []).append((t, np.array(k[g], float), e))
    for ch, v in tr.items():
        v.sort(key=lambda q: q[0])
        if not c.get("loop"):
            z = np.zeros_like(v[0][1])
            if v[0][0] > 0: v.insert(0, (0.0, z, "io"))
            if v[-1][0] < 1: v.append((1.0, z, "io"))
    return tr


def sample(c, u):
    out = {"b": {}, "s": {}, "h": {}, "pel": np.zeros(2), "off": np.zeros(2), "lean": 0.0}
    loop = c.get("loop", False)
    u = u % 1.0 if loop else min(max(u, 0), 1)
    for (g, b), v in tracks(c).items():
        if len(v) == 1:
            x = v[0][1]
        elif loop and (u < v[0][0] or u >= v[-1][0]):
            t0, t1, uu = v[-1][0], v[0][0] + 1, u if u >= v[-1][0] else u + 1
            x = v[-1][1] + (v[0][1] - v[-1][1]) * curve(v[0][2], (uu - t0) / max(1e-4, t1 - t0))
        else:
            x = v[-1][1]
            for i in range(1, len(v)):
                if u <= v[i][0]:
                    x = v[i - 1][1] + (v[i][1] - v[i - 1][1]) * curve(v[i][2], (u - v[i - 1][0]) / max(1e-4, v[i][0] - v[i - 1][0]))
                    break
        if b: out[g][b] = x
        else: out[g] = x
    return out


def load_set(name):
    d = json.load(open(f"{ROOT}/data/motions/{name}.json"))
    if "base" in d:
        b = load_set(d["base"]); b.update(d); d = b
    return d


def faces(key):
    """Which way a figure is drawn looking: 1 right (heroes), -1 left (foes); the Abbey's people are drawn both ways (MotionPlayer.faces)."""
    if key.startswith(("ky_", "folk_")):
        h = json.load(open(f"{ROOT}/data/motions/abbey.json"))["left"]
        return -1 if key in h else 1
    return 1 if key.split("__")[0] in json.load(open(f"{ROOT}/data/heroes.json")) else -1


def R(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, -s], [s, c]])


class Fig:
    def __init__(self, key, sc=1.0):
        self.j = json.load(open(f"{ROOT}/data/rigs_li/{key}.json"))
        self.key, self.sc, self.B = key, sc, self.j["bones"]
        self.pic = {}
        for l in self.j["layers"]:
            p = f"{ROOT}/assets/art/rigs_li/{key}/{l['name']}.webp"
            if os.path.exists(p):
                im = Image.open(p).convert("RGBA").resize((max(1, round(l["size"][0] * sc)), max(1, round(l["size"][1] * sc))), Image.LANCZOS)
                a = np.asarray(im).astype(np.float32) / 255
                a[..., :3] *= a[..., 3:]
                self.pic[l["name"]] = a
        self.short = []

    def piv(self, b): return np.array(self.B[b]["pivot"], float)

    def xf(self, b, P, c):
        """(turn, 2-vector) so that a rest point x is at R x + t"""
        if b in c: return c[b]
        d = self.B[b]
        pr, pt = (0.0, np.zeros(2)) if d["parent"] is None else self.xf(d["parent"], P, c)
        a = math.radians(float(P["b"].get(b, 0.0))); p = self.piv(b); s = P["s"].get(b, np.zeros(2))
        t = p + s - R(a) @ p
        c[b] = (pr + a, R(pr) @ t + pt)
        return c[b]

    def at(self, b, pt, P):
        r, t = self.xf(b, P, {}); return R(r) @ np.asarray(pt, float) + t

    def turn(self, b, P): return 0.0 if b is None else self.xf(b, P, {})[0]

    def two_bone(self, up, lo, end, target, end_world, P, side=0, elbow=None, keep="-"):
        h0, k0, a0 = self.piv(up), np.array(elbow, float) if elbow else self.piv(lo), self.piv(end)
        l1, l2 = np.linalg.norm(k0 - h0), np.linalg.norm(a0 - k0)
        par = self.B[up]["parent"]
        h = self.at(par, h0, P) if par else h0 + P["s"].get(up, 0)
        v = target - h; far = np.linalg.norm(v); d = min(max(far, abs(l1 - l2) + .01), l1 + l2 - .01)
        if far > l1 + l2 + 1.0: self.short.append((end, round(far - l1 - l2)))
        w = v / max(far, 1e-6)
        q, z = k0 - h0, a0 - k0
        bend = side or np.sign(q[0] * z[1] - q[1] * z[0]) or 1
        mid = h + R(-bend * math.acos(min(max((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1), 1))) @ w * l1
        tip = h + w * d
        an = lambda v: math.atan2(v[1], v[0])
        pr = self.turn(par, P)
        wu, wl = an(mid - h) - an(q), an(tip - mid) - an(z)
        P["b"][up] = math.degrees(wu - pr)
        if self.B[lo]["parent"] == up: P["b"][lo] = math.degrees(wl - wu)
        else: P["b"][lo] = math.degrees(wl); P["s"][lo] = mid - self.piv(lo) - R(wl) @ (k0 - self.piv(lo))
        if self.B[end]["parent"] == keep: return
        if self.B[end]["parent"] == lo:
            if end_world is not None: P["b"][end] = math.degrees(end_world - wl)
        else: P["b"][end] = math.degrees(end_world or 0); P["s"][end] = tip - a0

    def pose(self, st, clips, face=1):
        """clips: [(clip, u, weight)]. Angles as the engine has them once the hands and feet are where they belong."""
        P = {"b": {}, "s": {}, "h": {}, "pel": np.zeros(2), "off": np.zeros(2), "lean": 0.0}
        m = np.array([face, 1.0])
        for c, u, w in clips:
            q = sample(c, u)
            for b, v in q["b"].items(): P["b"][b] = P["b"].get(b, 0) + float(v) * w * face
            for g in "sh":
                for b, v in q[g].items(): P[g][b] = P[g].get(b, np.zeros(2)) + v * m * w
            P["pel"] = P["pel"] + q["pel"] * m * w; P["off"] = P["off"] + q["off"] * m * w; P["lean"] += float(q["lean"]) * w * face
        if "pelvis" in self.B: P["s"]["pelvis"] = P["s"].get("pelvis", np.zeros(2)) + P["pel"]
        else:      # a beast: its trunk goes, and its paws stay (as in scripts/motion_player.gd)
            legs = [b for b in self.B if b.startswith("leg") and b.endswith("_1")]
            if legs and any(c.get("plant") and not c.get("free") for c, _, _ in clips):
                top = self.B[legs[0]]["parent"]
                while top and self.B[top]["parent"]: top = self.B[top]["parent"]
                if top: P["s"][top] = P["s"].get(top, np.zeros(2)) + P["pel"]
        self.short = []
        if any(c.get("plant") for c, _, _ in clips) and not any(c.get("free") for c, _, _ in clips):
            for b in [b for b in self.B if b.startswith("leg") and b.endswith("_1")]:
                l = (b, b[:-1] + "2", b[:-1] + "3")
                if b in st.get("stiff_legs", []): continue      # (forelegs that hang before the breast: no feet to plant)
                if all(q in self.B for q in l): self.two_bone(*l, self.piv(l[2]), 0.0, P, side=0)
            for s in "nf":
                l = (f"thigh_{s}", f"shin_{s}", f"foot_{s}")
                if all(b in self.B for b in l): self.two_bone(*l, self.piv(l[2]), 0.0, P, side=face if st.get("knees") else 0)
        for s, on in st.get("hands", {}).items():
            how = on if isinstance(on, dict) else {"on": on}
            on = how["on"]
            up, lo, end = ARM(s)
            if up not in self.B: continue
            a0 = self.piv(end)
            rest = a0 + P["h"].get(s, np.zeros(2)); own = math.radians(float(P["b"].get(end, 0)))
            if on == "room": tgt, w = rest, own
            else: tgt, w = self.at(on, rest, P), self.turn(on, P) + own
            if how.get("swing"):
                h = self.at(self.B[up]["parent"], self.piv(up), P); v, v0 = tgt - h, a0 - self.piv(up)
                P["b"][up] = math.degrees(math.atan2(v[1], v[0]) - math.atan2(v0[1], v0[0]) - self.turn(self.B[up]["parent"], P)); continue
            if "one" in how:
                one = how["one"]; h0, h, p = self.piv(up), self.at(self.B[up]["parent"], self.piv(up), P), self.piv(one)
                an = lambda v: math.atan2(v[1], v[0])
                by = an(h - tgt) - an(h0 - a0); by = (by + math.pi) % (2 * math.pi) - math.pi
                P["b"][one] = math.degrees(by); P["s"][one] = tgt - p - R(by) @ (a0 - p)
                gap = np.linalg.norm(h - tgt) - np.linalg.norm(h0 - a0)
                if abs(gap) > 8: self.short.append((one, round(float(gap))))
                if self.B[end]["parent"] == one: P["b"][end] = math.degrees(w - by)
                elif self.B[end]["parent"] == on: pass
                else: P["b"][end] = math.degrees(w); P["s"][end] = tgt - a0
                continue
            self.two_bone(up, lo, end, tgt, w, P, elbow=how.get("elbow"), keep=on)
        return P

    def level(self, P, lv):
        """What keeps its own angle whatever carries it (the set's "level"), as MotionPlayer._level."""
        for b, k in lv.items():
            if b in self.B:
                P["b"][b] = P["b"].get(b, 0) - (math.degrees(self.turn(self.B[b]["parent"], P)) + P["lean"]) * k

    def planted(self, P, S, w=1.0):
        """A staff that stands where it was set down, as MotionPlayer._plant_staffs: it turns about its foot and slides through the hand."""
        for b, foot in S.items():
            if b not in self.B or w <= 0: continue
            piv, foot, par = self.piv(b), np.array(foot, float), self.B[b]["parent"]
            r, t = self.xf(par, P, {})
            f0 = np.array([self.j["canvas"][0] / 2, self.j["ground"]]); L = R(math.radians(-P["lean"]))
            at = L @ (foot - f0 - P["off"]) + f0
            a, c = piv - foot, R(r) @ piv + t - at
            turn = math.atan2(a[0] * c[1] - a[1] * c[0], a @ c) - r
            P["s"][b] = P["s"].get(b, np.zeros(2)) * (1 - w) + w * (R(-r) @ (at - t) - R(turn) @ (foot - piv) - piv)
            a0 = float(P["b"].get(b, 0)); P["b"][b] = a0 + ((math.degrees(turn) - a0 + 180) % 360 - 180) * w

    def lie(self, P, S):
        """The end of a cloth that stays on the stones when he bends, as MotionPlayer._lie_still."""
        for b, most in S.items():
            if b not in self.B: continue
            r, t = self.xf(self.B[b]["parent"], P, {})
            f0 = np.array([self.j["canvas"][0] / 2, self.j["ground"]]); L = R(math.radians(P["lean"]))
            y = (L @ (R(r) @ self.piv(b) + t - f0) + f0 + P["off"])[1]
            P["s"][b] = P["s"].get(b, np.zeros(2)) + (L @ R(r)).T @ np.array([0.0, max(-most, min(most, self.piv(b)[1] - y))])

    def topples(self, P, T, S, u):
        """A staff he lets go of as he falls, as MotionPlayer._plant_staffs."""
        for b, (t0, t1, deg) in T.items():
            if b not in self.B or b not in S: continue
            k = min(1, max(0, (u - t0) / (t1 - t0)))
            self.planted(P, {b: S[b]})
            if k <= 0: continue
            piv, foot = self.piv(b), np.array(S[b], float)
            r, t = self.xf(self.B[b]["parent"], P, {})
            f0 = np.array([self.j["canvas"][0] / 2, self.j["ground"]]); L = R(math.radians(-P["lean"]))
            at = L @ (foot - f0 - P["off"]) + f0
            turn = math.radians(deg) * k ** 2.6 - r - math.radians(P["lean"])
            P["b"][b] = math.degrees(turn); P["s"][b] = R(-r) @ (at - t) - R(turn) @ (foot - piv) - piv

    def hang(self, P, dyn):
        """What hangs, once it has come to rest (the engine swings it there)."""
        G = {"hang": (1, 175), "plumb": (1, 180), "upright": (1, 180), "panel": (1, 175), "cape": (.55, 30), "cloth": (.5, 32), "sleeve": (1, 60), "hair": (.6, 30), "skirt": (.25, 12), "strap": (.35, 10)}
        for b, p in dyn.items():
            if b not in self.B or b in P["b"] and abs(P["b"][b]) > 1: continue
            g, m = G.get(p, (.5, 30)) if isinstance(p, str) else (p.get("g", .5), p.get("max", 30))
            by = math.degrees(self.turn(self.B[b]["parent"], P)) + P["lean"]; by = (by + 180) % 360 - 180
            P["b"][b] = P["b"].get(b, 0) - max(-m, min(m, g * by))

    def draw(self, P, box=None, z={}, hide=(), only=None, bg=(112, 118, 118), floor=None):
        sc = self.sc
        x0, y0, x1, y1 = box or (0, 0, *self.j["canvas"])
        W, H = int((x1 - x0) * sc), int((y1 - y0) * sc)
        out = np.ones((H, W, 3), np.float32) * np.array(bg, np.float32) / 255
        c = {}
        foot = np.array([self.j["canvas"][0] / 2, self.j["ground"]])
        L = R(math.radians(P["lean"]))
        for l in sorted(self.j["layers"], key=lambda l: z.get(l["name"], z.get("@" + l["bone"], l["z"]))):
            if l["name"] not in self.pic or l["name"] in hide: continue
            a, t = self.xf(l["bone"], P, c) if l["bone"] in self.B else (0.0, np.zeros(2))
            M = L @ R(a); T = L @ (t - foot) + foot + P["off"]
            T = (M @ np.array(l["pos"], float) + T - np.array([x0, y0])) * sc
            w = cv2.warpAffine(self.pic[l["name"]], np.column_stack([M, T]), (W, H), flags=cv2.INTER_LINEAR)
            if floor is not None:
                w[max(0, int((floor - y0) * sc)):] = 0
            out = out * (1 - w[..., 3:]) + w[..., :3]
        return (out * 255).astype(np.uint8)


def sheet(key, st, names, n=8, box=None, sc=1.0, face=None, cols=None):
    f = Fig(key, sc)
    face = face or faces(key)
    rows = []
    for nm in names:
        c = st[nm]; pics = []
        for i in range(n):
            u = i / n if c.get("loop") else (i + 0.5) / n
            cl = [(c, u, 1.0)]
            if not c.get("loop") and "idle" in st: cl.append((st["idle"], 0.0, waits(u if not c.get("hold") else min(u, .5)) if c.get("calm") else 1.0 if nm.startswith("act_") else 1 - c.get("still", .6) * math.sin(math.pi * u)))
            P = f.pose(st, cl, face)
            f.level(P, st.get("level", {}))
            if nm in st.get("lift_in", ()):
                f.planted(P, st.get("planted", {}), 1 - min(1, min(u, 1 - u) / 0.17))
            elif not c.get("drops"): f.planted(P, st.get("planted", {}))
            if not c.get("drops"): f.lie(P, st.get("lies", {}))
            f.hang(P, st.get("dyn", {}))
            if f.short: print(nm, round(u, 2), "cannot reach:", f.short)
            z = next((q[2] for q in c.get("z", []) if q[0] <= u <= q[1]), {})
            hid = [x for q in c.get("hide", []) if q[0] <= u <= q[1] for x in q[2]]
            shown = [x for q in c.get("show", []) if q[0] <= u <= q[1] for x in q[2]]
            hid += ["@" + b for b in f.j.get("spare", []) if "@" + b not in shown]
            im = f.draw(P, box, z, floor=f.j["ground"] + 6 if c.get("folds") else None, hide=[l["name"] for l in f.j["layers"] if l["name"] in hid or "@" + l["bone"] in hid])
            cv2.putText(im, f"{nm} {u:.2f}", (4, 14), 0, .42, (255, 255, 0), 1)
            pics.append(im)
        cols_ = cols or n
        while len(pics) % cols_: pics.append(np.zeros_like(pics[0]))
        rows += [np.hstack(pics[i:i + cols_]) for i in range(0, len(pics), cols_)]
    w = max(r.shape[1] for r in rows)
    return np.vstack([np.pad(r, ((0, 0), (0, w - r.shape[1]), (0, 0))) for r in rows])


if __name__ == "__main__":
    a = sys.argv[1:]
    n = int(a[4]) if len(a) > 4 else 8
    box = [float(x) for x in a[5].split(",")] if len(a) > 5 and a[5] != "-" else None
    Image.fromarray(sheet(a[1], load_set(a[2]), a[3].split(","), n, box, float(a[6]) if len(a) > 6 else 0.6, cols=int(os.environ.get("COLS", 0)) or None)).save(a[0])
