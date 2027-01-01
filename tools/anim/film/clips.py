#!/usr/bin/env python3
"""A sheet out of a close film of a calling (calling.sh): python3 tools/anim/film/clips.py close_<hero>.mp4 out.png <clip,clip|all> <moments> <scale> [figure 0..3|all] [from] [to]
One row a clip, its moments across; the figure is the cell counted from the left. from, to: only that part of the clip (0..1)."""
import sys, re, subprocess, os
import cv2, numpy as np
film, out, want, n, sc = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), float(sys.argv[5])
who = sys.argv[6] if len(sys.argv) > 6 else "all"
a0, a1 = (float(sys.argv[7]), float(sys.argv[8])) if len(sys.argv) > 8 else (0.0, 1.0)
L = [l.split() for l in open(film[:-4] + ".txt") if l.startswith("clip")]
cap = cv2.VideoCapture(film); last = int(cap.get(7)) - 1
at = [(l[1].split("*")[0], int(l[2])) for l in L] + [("", last)]
rows = [(at[i][0], at[i][1], at[i + 1][1]) for i in range(len(L)) if want == "all" or any(w == at[i][0] or w == at[i][0].split(":")[-1] for w in want.split(","))]
need = {}
for r, (c, a, b) in enumerate(rows):
    for j in range(n):
        need.setdefault(int(a + (b - a) * (a0 + (a1 - a0) * (j + 0.5) / n)), []).append((r, j))
pic, f = {}, 0
while f <= max(need):
    if not cap.grab(): break
    if f in need:
        im = cap.retrieve()[1]; w = 640      # a cell of close_film.gd
        if who != "all": im = im[:, int(who) * w:(int(who) + 1) * w]
        im = cv2.resize(im, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA)
        for r, j in need[f]:
            q = im.copy(); cv2.putText(q, f"{rows[r][0]} {f}" if j == 0 else str(f), (3, 12), 0, .4, (0, 255, 255), 1); pic[r, j] = q
    f += 1
z = np.zeros_like(next(iter(pic.values())))
cv2.imwrite(out, np.vstack([np.hstack([pic.get((r, j), z) for j in range(n)]) for r in range(len(rows))]))
