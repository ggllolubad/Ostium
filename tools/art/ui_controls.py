#!/usr/bin/env python3
"""Interface controls that are things, not boxes (2026-12-17, Cole: "plain rectangular buttons with a word in the
middle" are out). Draws into assets/art/ui/ink/, all at 2x:
  scroll[_hover|_down|_off].png   a vellum banderole with curled, swallow-tailed ends: the everyday action
                                  (nine-sliced: the ends keep their shape, the middle stretches; see Ink.scroll)
  banner[_hover|_down|_off].png   the same ribbon dyed crimson with a gilt edge: the action that moves the game on
  hand_l.png / hand_r.png         a manicule, the pointing hand scribes drew in margins: going back, or onward
  tongue[_on|_hover].png          a leather index tongue with a stitched edge, for sets of tabs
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

# ---------------------------------------------------------------- the banderole
W_ST, H_ST = 200, 54            # stage px of the drawn ribbon (the nine-slice stretches the middle)
CAP = 34                        # stage px of each end that keeps its shape
BAND = (7, 35)                  # the ribbon's face runs between these y (stage px)

def ribbon_paths(w, h, level=False):
    """the front face, and each end: a piece of the same ribbon lying behind and lower, cut in a swallow-tail,
    joined to the face by the small dark triangle of its fold"""
    fx0, fx1 = 22 * S, w - 22 * S
    y0, y1 = BAND[0] * S, BAND[1] * S
    ey0, ey1 = (y0 + 9 * S, y1 + 8 * S) if not level else (y0 + 4 * S, y1 - 4 * S)   # level: the ends tuck in
                                                                                     # line with the face, nothing hangs below
    def face(ctx):
        ctx.move_to(fx0, y0 + 1 * S)
        ctx.curve_to(w * 0.3, y0 - 0.8 * S, w * 0.7, y0 - 0.8 * S, fx1, y0 + 1 * S)
        ctx.line_to(fx1, y1)
        ctx.curve_to(w * 0.7, y1 + 1.2 * S, w * 0.3, y1 + 1.2 * S, fx0, y1)
        ctx.close_path()
    def end(ctx, right):
        sx = -1 if not right else 1
        ax = fx0 + 9 * S if not right else fx1 - 9 * S          # where the end tucks behind the face
        tx = 2 * S if not right else w - 2 * S                  # its tips
        nx = 11 * S if not right else w - 11 * S                # the swallow-tail notch
        ctx.move_to(ax, ey0); ctx.line_to(tx, ey0 - 1 * S); ctx.line_to(nx, (ey0 + ey1) / 2)
        ctx.line_to(tx, ey1 + 1 * S); ctx.line_to(ax, ey1); ctx.close_path()
    def fold(ctx, right):
        if level:
            return
        if not right:
            ctx.move_to(fx0, y1); ctx.line_to(fx0 + 9 * S, ey1); ctx.line_to(fx0 + 9 * S, y1 - 0.5 * S); ctx.close_path()
        else:
            ctx.move_to(fx1, y1); ctx.line_to(fx1 - 9 * S, ey1); ctx.line_to(fx1 - 9 * S, y1 - 0.5 * S); ctx.close_path()
    face.fold = fold
    return face, end

def make_ribbon(prefix, base_rgb, edge_rgb, gilt=False, seed=11, level=False):
    w, h = W_ST * S, H_ST * S
    face, end = ribbon_paths(w, h, level)
    for state in ("", "_hover", "_down", "_off"):
        img = np.zeros((h, w, 4), np.float32)
        dy = 1.5 * S if state == "_down" else 0
        def shifted(fn):
            return lambda c: (c.translate(0, dy), fn(c))
        fm = mask_from(lambda c: (c.translate(0, dy), face(c), c.fill()), w, h)
        el = mask_from(lambda c: (c.translate(0, dy), end(c, False), c.fill()), w, h)
        er = mask_from(lambda c: (c.translate(0, dy), end(c, True), c.fill()), w, h)
        allm = np.maximum(fm, np.maximum(el, er))
        over(img, col("070302"), blur(np.roll(np.roll(allm, (3 if state != "_down" else 1) * S, 0), 2 * S, 1), 2.5 * S) * 0.6)
        if prefix == "scroll":
            rgb, vh = vellum(h, w, seed)
            # a ribbon is cut from clean vellum: mottling and fibre, but no foxing spot repeated on every one
            mot = fbm(h, w, 60 * S, 3, seed + 5)
            rgb = col("ecd8ae")[None, None, :] * (0.9 + 0.12 * mot[..., None]) * (0.97 + 0.05 * fbm(h, w, 2 * S, 2, seed + 6)[..., None])
        else:
            rgb, vh = leather(h, w, base_rgb, seed)
            rgb = rgb * 1.08
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        # the face bows toward the light: lit along its upper half, shaded to its lower edge
        t = np.clip((yy - (BAND[0] + dy / S) * S) / ((BAND[1] - BAND[0]) * S), 0, 1)
        bow = 1.06 - 0.28 * t ** 1.6
        hgt = vh * 0.5 if prefix == "scroll" else vh * 0.3
        lit = 0.85 + 0.25 * shade(blur(hgt, 0.6 * S) if isinstance(hgt, np.ndarray) else np.zeros((h, w), np.float32), 1.0)
        tone = {"": 1.0, "_hover": 1.1, "_down": 0.95, "_off": 0.82}[state]
        # the back of the turned ends: the same stuff in shadow, darker toward the fold, with its grain showing
        ug = np.clip((yy - BAND[0] * S) / ((BAND[1] - BAND[0] + 10) * S), 0, 1)
        under = rgb * (0.48 + 0.2 * ug)[..., None] * tone * (0.9 + 0.2 * fbm(h, w, 3 * S, 2, seed + 7))[..., None]
        over(img, under, np.maximum(el, er))
        frgb = rgb * (bow * lit)[..., None] * tone
        if state == "_off":
            lum = frgb.mean(axis=2, keepdims=True)
            frgb = frgb * 0.35 + lum * np.array([0.98, 0.94, 0.88]) * 0.65
        over(img, frgb, fm)
        # the fold where each end turns behind: a small triangle of the ribbon's shaded back
        def folds(c):
            c.translate(0, dy)
            for right in (False, True):
                if level:
                    continue
                face.fold(c, right)
                cb = np.array(base_rgb if base_rgb is not None else col("cdb88e")) * 0.38
                g = cairo.LinearGradient(0, BAND[1] * S, 0, (BAND[1] + 8) * S)
                g.add_color_stop_rgba(0, *(cb * 0.8), 1); g.add_color_stop_rgba(1, *(cb * 1.25), 1)
                c.set_source(g); c.fill_preserve()
                c.set_source_rgba(*edge_rgb, 0.92); c.set_line_width(1.1 * S); c.stroke()
            cc = CAP * S
            # inked outline of the whole ribbon, a little uneven, as drawn with a pen
            c.set_source_rgba(*edge_rgb, 0.92); c.set_line_width(1.25 * S); c.set_line_join(cairo.LINE_JOIN_ROUND)
            face(c); c.stroke()
            c.save()   # the ends lie behind the face: their outline stops where the face begins
            c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); c.rectangle(0, -dy, w, h + 2 * dy); face(c); c.clip()
            end(c, False); c.stroke(); end(c, True); c.stroke()
            c.restore()
            if gilt:   # a gilt rule tooled just inside the face's long edges
                c.set_source_rgba(0.86, 0.68, 0.3, 0.9 if state != "_off" else 0.35); c.set_line_width(0.9 * S)
                for yv in (BAND[0] * S + 4 * S, BAND[1] * S - 3.5 * S):
                    c.move_to(28 * S, yv); c.curve_to(w * 0.3, yv - 0.5 * S, w * 0.7, yv - 0.5 * S, w - 28 * S, yv); c.stroke()
            if state == "_hover":   # the candle catches the lifted ribbon: a warm wash and a lit upper edge
                g = cairo.LinearGradient(0, BAND[0] * S, 0, BAND[1] * S)
                g.add_color_stop_rgba(0, 1, 0.85, 0.5, 0.22); g.add_color_stop_rgba(1, 1, 0.85, 0.5, 0.04)
                face(c); c.set_source(g); c.fill()
                c.set_source_rgba(1, 0.86, 0.5, 0.85); c.set_line_width(1.6 * S)
                c.move_to(24 * S, BAND[0] * S + 1.6 * S); c.curve_to(w * 0.3, BAND[0] * S, w * 0.7, BAND[0] * S, w - 24 * S, BAND[0] * S + 1.6 * S); c.stroke()
        comp(img, cairo_layer(w, h, folds))
        save(img, prefix + ("_s" if level else "") + state + ".png")

# ---------------------------------------------------------------- the manicule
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
def make_tongues():
    w, h = 176 * S, 56 * S
    glue = 22 * S
    for name, base, seed, lift in (("tongue", "4a2a1a", 83, 0.0), ("tongue_hover", "5a3522", 83, 0.06), ("tongue_on", "5a1c14", 81, 0.04)):
        img = np.zeros((h + 8 * S, w + 8 * S, 4), np.float32)
        H2, W2 = img.shape[:2]
        def shape(c):
            r = h * 0.42
            c.move_to(0, 4 * S); c.line_to(w - r, 3 * S)
            c.curve_to(w - r * 0.25, 3 * S, w - 2 * S, h * 0.22, w - 2 * S, h * 0.5)
            c.curve_to(w - 2 * S, h * 0.78, w - r * 0.25, h - 3 * S, w - r, h - 3 * S)
            c.line_to(0, h - 4 * S); c.close_path()
        m = mask_from(lambda c: (shape(c), c.fill()), W2, H2)
        over(img, col("070302"), blur(np.roll(np.roll(m, 4 * S, 0), 3 * S, 1), 3 * S) * 0.65)
        rgb, hgt = leather(H2, W2, col(base), seed)
        dist = cv2.distanceTransform((m > 0.5).astype(np.uint8), cv2.DIST_L2, 5).astype(np.float32) / S
        bevel = np.clip(dist / 4.0, 0, 1) ** 0.6
        yy, xx = np.mgrid[0:H2, 0:W2].astype(np.float32)
        glued = np.clip((glue - xx) / (2 * S), 0, 1)
        lit = shade(hgt * 0.4 + bevel * 2.4 - glued * 0.8, 1.3)
        over(img, rgb * (0.5 + 0.8 * lit[..., None] + lift) * (1 - 0.25 * glued[..., None]), m)
        on = name == "tongue_on"
        def sew(c):
            c.save(); shape(c); c.clip()
            th = (0.83, 0.68, 0.36) if on else (0.7, 0.6, 0.45)
            stitch_line(c, [(glue + 4 * S, 9 * S), (w - h * 0.45, 8 * S)], 5 * S, 3 * S, 1.2 * S, thread=th)
            stitch_line(c, [(glue + 4 * S, h - 9 * S), (w - h * 0.45, h - 8 * S)], 5 * S, 3 * S, 1.2 * S, thread=th)
            c.restore()
            if on:
                c.set_source_rgba(0.85, 0.66, 0.28, 0.9); c.set_line_width(1.1 * S)
                c.move_to(glue + 2 * S, 14 * S); c.line_to(w - h * 0.5, 13.5 * S); c.stroke()
                c.move_to(glue + 2 * S, h - 14 * S); c.line_to(w - h * 0.5, h - 13.5 * S); c.stroke()
        comp(img, cairo_layer(W2, H2, sew))
        save(img, name + ".png")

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
    if "all" in which or "scroll" in which:
        make_ribbon("scroll", None, (0.16, 0.1, 0.06), seed=11, level=True)   # level ends: ribbons can stack
    if "all" in which or "banner" in which:
        make_ribbon("banner", col("6e1810"), (0.1, 0.03, 0.02), gilt=True, seed=13)   # hanging tails: moves you on
    if "all" in which or "hands" in which:
        make_hands()
    if "all" in which or "tongues" in which:
        make_tongues()
