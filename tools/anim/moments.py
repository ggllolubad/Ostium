#!/usr/bin/env python3
"""Chosen moments of a hero's clips, large, without the game (2027-01-01): for looking at the very pictures round a blow, a turn or a fall before anything is filmed. hero_poses.sheet spreads its moments evenly.
  python3 tools/anim/moments.py out.png <scale> <figure>:<clip>:<u,u,...> ...        u from 0 to 1, as the keys' "t"
  python3 tools/anim/moments.py /tmp/a.png 0.6 hexweaver__doomsayer:death:.5,.58,.64,.69,.72,1 pursuivant:span:.2,.3,.4,.5,.57,.8
Without physics, breath, second hands on a haft and the floor: what hangs or is held in two hands is judged in a film."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cv2
import numpy as np
from PIL import Image
import pose


def at(out, rows, sc=.55):
    """rows: (figure, [(clip, u), ...])"""
    im = []
    for key, what in rows:
        hero = key.split("__")[0]
        st = pose.load_set("hero_" + (key if os.path.exists(os.path.join(pose.ROOT, "data", "motions", f"hero_{key}.json")) else hero))
        f, r = pose.Fig(key, sc), []
        g, w = f.j["ground"], f.j["canvas"][0]
        for c, u in what:
            cl = st[c]
            q = [(cl, u, 1.0)]
            if not cl.get("loop") and "idle" in st:
                q.append((st["idle"], 0.0, pose.waits(u if not cl.get("hold") else min(u, .5)) if cl.get("calm") else 0))
            P = f.pose(st, q, 1)
            f.level(P, st.get("level", {}))
            if c not in st.get("lift_in", ()) and not cl.get("drops") and not cl.get("lifts"):
                f.planted(P, st.get("planted", {}))
            if not cl.get("drops"):
                f.lie(P, st.get("lies", {}))
            f.topples(P, cl.get("topples", {}), st.get("planted", {}), u)
            f.hang(P, st.get("dyn", {}))
            on = lambda n: [x for a in cl.get(n, []) if a[0] <= u <= a[1] for x in a[2]]
            hid = on("hide") + ["@" + b for b in f.j.get("spare", []) if "@" + b not in on("show")]
            z = next((a[2] for a in cl.get("z", []) if a[0] <= u <= a[1]), {})
            y = f.draw(P, (-130, -60, w + 150, g + 40), z, floor=g + 6 if cl.get("folds") else None, hide=[l["name"] for l in f.j["layers"] if l["name"] in hid or "@" + l["bone"] in hid]).copy()
            cv2.line(y, (0, int((g + 60) * sc)), (y.shape[1], int((g + 60) * sc)), (70, 70, 70), 1)
            cv2.putText(y, f"{key.split('__')[-1]} {c} {u:.3f}", (4, 14), 0, .4, (255, 255, 0), 1)
            r.append(y)
        im.append(np.hstack(r))
    w = max(i.shape[1] for i in im)
    Image.fromarray(np.vstack([np.pad(i, ((0, 0), (0, w - i.shape[1]), (0, 0))) for i in im])).save(out)


if __name__ == "__main__":
    a = sys.argv[1:]
    rows = []
    for x in a[2:]:      # hexweaver:death:.5,.6/stab:.2      several clips of one figure in a row
        key, rest = x.split(":", 1)
        rows.append((key, [(c, float(u)) for part in rest.split("/") for c, us in [part.split(":")] for u in us.split(",")]))
    at(a[0], rows, float(a[1]))
