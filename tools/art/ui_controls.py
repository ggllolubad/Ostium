#!/usr/bin/env python3
"""The interface's pointing hands and portrait rings (2026-12-17), into assets/art/ui/ink/ at 2x:
  hand_l.png / hand_r.png         a manicule, the pointing hand scribes drew in margins: going back, or onward
  ring_iron.png / ring_gilt.png   a cast ring a portrait is set in
The ribbons and index tongues that this file used to draw are in tools/art/ui/strips.py since 2026-12-23.
Shares its materials with tools/art/card_album.py. Light: the game's key light, upper left.
Run: python3 tools/art/ui_controls.py
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(__file__))
import numpy as np, cv2, cairocffi as cairo
import card_album as A
from card_album import S, fbm, shade, mask_from, over, blur, col, cairo_layer, comp, rrect, vellum, leather, metal, stitch_line

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "assets", "art", "ui", "ink")

def save(img, name):
    os.makedirs(OUT, exist_ok=True)
    u8 = (np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)
    cv2.imwrite(os.path.join(OUT, name), cv2.cvtColor(u8, cv2.COLOR_RGBA2BGRA), [cv2.IMWRITE_PNG_COMPRESSION, 6])
    print("wrote", name, img.shape[1], "x", img.shape[0])

def make_hands():
    """a scribe's pointing hand: a lace cuff, the back of the hand, three fingers curled under and the index out"""
    w, h = 64 * S, 34 * S
    def draw(c):
        ink = (0.14, 0.09, 0.06)
        c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_line_cap(cairo.LINE_CAP_ROUND)
        # the cuff
        c.move_to(3 * S, 9 * S); c.curve_to(8 * S, 7 * S, 12 * S, 7 * S, 15 * S, 8 * S)
        c.line_to(15 * S, 27 * S); c.curve_to(11 * S, 28.5 * S, 7 * S, 28.5 * S, 3 * S, 27 * S); c.close_path()
        c.set_source_rgba(0.93, 0.88, 0.76, 1); c.fill_preserve(); c.set_source_rgba(*ink, 1); c.set_line_width(1.3 * S); c.stroke()
        for x in (6.5, 10.5):
            c.move_to(x * S, 8.5 * S); c.curve_to((x + 1) * S, 15 * S, (x - 1) * S, 21 * S, x * S, 27.5 * S)
            c.set_line_width(0.7 * S); c.stroke()
        # the hand: wrist into the back of the hand, thumb along the top, index finger pointing out right
        c.move_to(15 * S, 10 * S)
        c.curve_to(20 * S, 8 * S, 25 * S, 7.5 * S, 30 * S, 9 * S)            # back of the hand to the knuckle
        c.curve_to(38 * S, 9.5 * S, 50 * S, 9 * S, 58 * S, 10.5 * S)          # top of the index finger
        c.curve_to(61.5 * S, 11 * S, 61.5 * S, 15 * S, 58 * S, 15.2 * S)      # its tip
        c.curve_to(50 * S, 15.6 * S, 42 * S, 15.4 * S, 34 * S, 15.6 * S)      # underside back to the knuckles
        # the three curled fingers, one under another
        for k, yy in enumerate((15.6, 19.6, 23.4)):
            c.curve_to(37 * S, (yy + 0.4) * S, 37 * S, (yy + 4) * S, 33 * S, (yy + 4) * S)
        c.curve_to(26 * S, 28 * S, 20 * S, 27.5 * S, 15 * S, 26 * S)
        c.close_path()
        c.set_source_rgba(0.95, 0.9, 0.8, 1); c.fill_preserve(); c.set_source_rgba(*ink, 1); c.set_line_width(1.4 * S); c.stroke()
        # the finger creases and the knuckles of the curled fingers
        c.set_line_width(0.8 * S)
        for yy in (19.6, 23.4):
            c.move_to(26 * S, yy * S); c.curve_to(30 * S, (yy - 0.6) * S, 32 * S, (yy - 0.4) * S, 34.5 * S, yy * S); c.stroke()
        c.move_to(44 * S, 10 * S); c.curve_to(44.6 * S, 12 * S, 44.6 * S, 13.5 * S, 44 * S, 15.4 * S); c.stroke()
        c.move_to(55 * S, 11 * S); c.curve_to(56 * S, 11.5 * S, 56.5 * S, 12.5 * S, 56.5 * S, 14 * S); c.stroke()  # the nail
        # hatching on the shadow side (under the hand)
        c.set_line_width(0.55 * S); c.set_source_rgba(*ink, 0.7)
        for i in range(7):
            x = 18 + i * 2.4
            c.move_to(x * S, 25.5 * S); c.line_to((x + 2.2) * S, 22 * S); c.stroke()
    img = cairo_layer(w, h, draw)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    img[..., :3] *= (0.92 + 0.12 * fbm(h, w, 2.5 * S, 2, 211))[..., None]
    save(img, "hand_r.png")
    save(img[:, ::-1].copy(), "hand_l.png")

# ---------------------------------------------------------------- the index tongue
# ---------------------------------------------------------------- cameo rings for portrait choices
def make_rings():
    """a cast ring a portrait is set in: blackened iron at rest, gilt when it is the one chosen"""
    d = 56 * S
    pad = 5 * S
    w = h = d + pad * 2
    for name, a, b in (("ring_iron", "8a8d92", "1d1e21"), ("ring_gilt", "e0bd6a", "6a4a1c")):
        img = np.zeros((h, w, 4), np.float32)
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        dd = np.sqrt((xx - w / 2) ** 2 + (yy - h / 2) ** 2) / S
        r0, r1 = 23.0, 28.0
        ring = np.clip(np.minimum(dd - r0, r1 - dd) / 1.0, 0, 1)
        over(img, col("050302"), blur(np.roll(np.roll(ring, 2 * S, 0), 2 * S, 1), 2 * S) * 0.6)
        prof = np.clip(1 - np.abs(dd - (r0 + r1) / 2) / ((r1 - r0) / 2), 0, 1)
        beads = (np.sin(np.arctan2(yy - h / 2, xx - w / 2) * 28) * 0.5 + 0.5) * 0.25
        hgt = np.sqrt(prof) * 2.4 + beads * prof + fbm(h, w, 3 * S, 2, 301) * 0.15
        m = metal(h, w, col(a), col(b), hgt, spec=1.2, exp=22, grain=0.08, seed=303)
        over(img, m, ring)
        save(img, name + ".png")

if __name__ == "__main__":
    if "all" in sys.argv[1:] or "rings" in sys.argv[1:] or not sys.argv[1:]:
        make_rings()
    which = sys.argv[1:] or ["all"]
    if "all" in which or "hands" in which:
        make_hands()
