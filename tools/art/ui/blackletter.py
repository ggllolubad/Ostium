#!/usr/bin/env python3
"""The title face with a k and an x that read as k and x (2026-12-23). In the true Fraktur of UnifrakturMaguntia a k is all
but an f ("Strike a Card" read as "Strife a Card"), so titles with those letters used to be set in small capitals and stood
beside blackletter ones on the same screen. Here both are drawn as the older textura scribes wrote them, with the font's
own stem, feet and lozenges; no other letter changes, and no glyph is added, so the letters prepared at import still fit.
The Open Font License asks that a changed font carry another name: inside, it is "Ostium Fraktur".
Run: python3 tools/art/ui/blackletter.py <the original UnifrakturMaguntia-Book.ttf> [out]
"""
import sys, os
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib.removeOverlaps import removeOverlaps   # needs skia-pathops
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "assets", "fonts", "UnifrakturMaguntia-Book.ttf")

def shape(pen, pts):
    """a closed shape clockwise; a point written (x, y, 1) is a corner, the others are passed on a curve"""
    n = len(pts); i0 = next(i for i, p in enumerate(pts) if len(p) == 3); P = pts[i0:] + pts[:i0]
    pen.moveTo(P[0][:2]); off = []
    for p in P[1:] + P[:1]:
        if len(p) == 3:
            pen.qCurveTo(*off, p[:2]) if off else pen.lineTo(p[:2]); off = []
        else: off.append(p)
    pen.closePath()

LOZ = lambda x, y, s=1.0: [(x - 92 * s, y - 6 * s, 1), (x - 6 * s, y + 118 * s, 1), (x + 4 * s, y + 124 * s), (x + 14 * s, y + 116 * s, 1), (x + 118 * s, y - 2 * s, 1), (x + 121 * s, y - 12 * s), (x + 115 * s, y - 20 * s, 1), (x + 8 * s, y - 146 * s, 1), (x - 2 * s, y - 153 * s), (x - 12 * s, y - 144 * s, 1)]

def main(src, out):
    f = TTFont(src); gs = f.getGlyphSet(); gl = f["glyf"]
    # k: the l's own stem; an arm to a lozenge; a leg with the stem's foot
    pen = TTGlyphPen(gs); gs["l"].draw(pen)
    shape(pen, [(340, 520, 1), (340, 610, 1), (556, 868, 1), (596, 812, 1), (430, 600), (340, 520, 1)][:-1])
    shape(pen, LOZ(622, 858, 1.0))
    shape(pen, [(424, 640, 1), (560, 700, 1), (640, 610), (652, 440), (652, 272, 1), (654, 226), (668, 217, 1), (724, 180, 1), (748, 170), (790, 226, 1), (801, 240), (833, 224), (816, 206, 1), (714, 90), (658, -24, 1), (646, -45), (622, -24, 1), (572, 38), (488, 104), (398, 124, 1), (380, 128), (380, 152), (392, 158, 1), (446, 172), (452, 219), (452, 276, 1), (452, 470), (424, 640, 1)][:-1])
    g = pen.glyph(); gl["k"] = g; f["hmtx"]["k"] = (800, 41)
    # x: a broad stroke falling from the upper left to a foot, crossed by a hairline between two lozenges
    pen = TTGlyphPen(gs)
    shape(pen, [(80, 806, 1), (69, 786), (41, 808), (56, 832, 1), (90, 884), (140, 980), (166, 1025, 1), (183, 1055), (211, 1036, 1), (330, 976), (396, 850), (430, 730, 1), (560, 268, 1), (572, 222), (590, 208, 1), (640, 176, 1), (664, 168), (706, 224, 1), (717, 238), (749, 222), (732, 204, 1), (630, 88), (574, -26, 1), (562, -47), (538, -26, 1), (470, 50), (384, 130), (356, 236, 1), (224, 700, 1), (196, 800), (152, 828, 1), (108, 856)])
    shape(pen, [(560, 880, 1), (612, 842, 1), (206, 160, 1), (156, 196, 1)])
    shape(pen, LOZ(612, 870, 0.95)); shape(pen, LOZ(166, 150, 0.92))
    gl["x"] = pen.glyph(); f["hmtx"]["x"] = (770, 41)
    removeOverlaps(f, ["k", "x"])      # one outline each: overlapping ones break up in the game's distance-field letters
    # the joined ck and long-s k still hold the old k: the letters stand apart instead
    for lk in f["GSUB"].table.LookupList.Lookup:
        for st in lk.SubTable:
            st = getattr(st, "ExtSubTable", st)
            if st.LookupType == 4:
                for k in list(st.ligatures):
                    st.ligatures[k] = [l for l in st.ligatures[k] if "k" not in l.Component]
                    if not st.ligatures[k]: del st.ligatures[k]
    for n in f["name"].names:
        if n.nameID in (1, 3, 4, 6, 16): f["name"].setName(str(n).replace("UnifrakturMaguntia", "OstiumFraktur" if n.nameID == 6 else "Ostium Fraktur"), n.nameID, n.platformID, n.platEncID, n.langID)
    for t in ("DSIG",):
        if t in f: del f[t]
    f.save(out); print("wrote", out)

if __name__ == "__main__": main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else OUT)
