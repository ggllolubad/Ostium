#!/usr/bin/env python3
"""Chosen pictures of chosen figures out of a close film, a row each: python3 tools/anim/film/rows.py film.mp4 out.png <columns of the film> <scale> <cell>:<frame,frame,...> ...      (cells of 640, row by row, from 0)"""
import sys
import cv2, numpy as np
film, out, cols, sc = sys.argv[1], sys.argv[2], int(sys.argv[3]), float(sys.argv[4])
R = [(int(a.split(":")[0]), [int(f) for f in a.split(":")[1].split(",")]) for a in sys.argv[5:]]
need, pic, c, n = {f for _, fs in R for f in fs}, {}, cv2.VideoCapture(film), 0
while n <= max(need) and c.grab():
    if n in need: pic[n] = c.retrieve()[1]
    n += 1
w = max(len(fs) for _, fs in R); rows = []
for cell, fs in R:
    x, y, r = cell % cols * 640, cell // cols * 640, []
    for f in fs:
        q = cv2.resize(pic.get(f, pic[max(pic)])[y + 50:y + 640, x:x + 640], None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA)
        cv2.putText(q, f"{cell}: {f}", (3, 12), 0, .4, (0, 255, 255), 1); r.append(q)
    rows.append(np.hstack(r + [np.zeros_like(r[0])] * (w - len(r))))
cv2.imwrite(out, np.vstack(rows))
