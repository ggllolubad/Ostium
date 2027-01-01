#!/usr/bin/env python3
"""Tones of a painted room set right by its model, once: room_tone.py foundry_roof. The lead that stands out of the water between the rolls was painted as pale, sharp shards (a grader, three times: "torn paper");
wet lead under a night sky is nearly as dark as the water round it. Only how light it is changes, no line of it."""
import os, sys, numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import room_move as rm
Image.MAX_IMAGE_PIXELS = None; ART = rm.R + "assets/art/rooms/"; S = 3.5


def go(room="foundry_roof", to=.185):
    F = rm.walk(room); I = rm.ids(room); k = F.shape[0] / rm.H; y = (np.arange(F.shape[0]) + .5) / k; Y = 1.2 - (y[:, None] - 300) * F[..., 0] / 652; m = (F[..., 1].astype(int) % 1000 == I["LEAD"]) & (Y < .034) & (Y > -.1)
    flat = np.abs(np.gradient(Y, axis=1)) < .0035; m &= cv2.erode(flat.astype(np.uint8), np.ones((1, 3))) > 0
    out = np.zeros(m.shape, np.float32)
    for r in range(m.shape[0]):      # a roll is a hand wide; what is wider than that is the sheet between them
        d = np.diff(np.r_[0, m[r].astype(int), 0]); w = .115 * max(y[r] - 300, 1) / 1.2 * k
        for a, b in zip(np.nonzero(d == 1)[0], np.nonzero(d == -1)[0]):
            if b - a > w: out[r, a:b] = 1
    m = cv2.morphologyEx(out, cv2.MORPH_CLOSE, np.ones((3, 5))); print(room, f"{100 * m.mean():.2f}% of the picture")
    for l, y0, y1 in (("far", 0, 480), ("low", 468, 624)):
        p = f"{ART}{room}_{l}.webp"; a = np.array(Image.open(p).convert("RGB")).astype(np.float32); q = cv2.resize(m[int(y0 * k):int(y1 * k)], (a.shape[1], a.shape[0]), interpolation=cv2.INTER_LINEAR); lum = a.mean(-1, keepdims=True) / 255
        q = cv2.GaussianBlur(cv2.dilate(q, np.ones((5, 5))), (0, 0), 1.6)[..., None] * np.clip((lum - .22) / .10, 0, 1); new = a * np.minimum(1, (to + .22 * (lum - .45)) / np.maximum(lum, .05)); Image.fromarray((a * (1 - q) + new * q + .5).clip(0, 255).astype(np.uint8)).save(p, quality=90, method=5)


if __name__ == "__main__": go(*sys.argv[1:2])
