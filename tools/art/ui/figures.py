#!/usr/bin/env python3
"""Figures of one height for numbers that stand inside something (the vials' health; Cole, 2026-12-23: the numbers were "clipping out of the HP
bar"). The Fell types only have old-style figures: 3 4 5 7 9 hang below the line, 6 8 rise above it, 0 1 2 are small, so a line of them needs
nearly twice the height of its smallest figure. Here the same figures stand on one line at one height, all as wide apart, with an arrow and a cross.
A changed copy of IM FELL English SC (Igino Marini, SIL Open Font License 1.1), so it carries another name: "Ostium Figures".
Run: python3 tools/art/ui/figures.py -> assets/fonts/OstiumFigures.ttf
"""
import os
from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "assets", "fonts")
H, W = 1340, 960                       # every figure's height and the most it may be wide
WIDE = {"0": 830, "1": 560, "2": 830}  # the three small ones are drawn out upwards more than sideways
SIDE = 62

def main():
    f = TTFont(os.path.join(D, "IMFeENsc28P.ttf")); cm = f.getBestCmap()
    s = Subsetter(); s.options.layout_features = []; s.options.name_IDs = ["*"]; s.populate(text="0123456789/ ABC"); s.subset(f)
    gs = f.getGlyphSet(); new = {}
    for ch in "0123456789":
        b = BoundsPen(gs); gs[cm[ord(ch)]].draw(b); x0, y0, x1, y1 = b.bounds; sy = H / (y1 - y0); w = WIDE.get(ch, min(W, (x1 - x0) * (1 + (sy - 1) * .6))); sx = w / (x1 - x0)
        rec = DecomposingRecordingPen(gs); gs[cm[ord(ch)]].draw(rec); p = TTGlyphPen(None); rec.replay(TransformPen(p, (sx, 0, 0, sy, SIDE - x0 * sx, -y0 * sy))); new[cm[ord(ch)]] = (p.glyph(), int(w + 2 * SIDE))
    p = TTGlyphPen(None)               # an arrow as the pen makes it, and a cross with splayed ends
    for P in ([(90, 585), (90, 755), (760, 745), (760, 595)], [(590, 290), (560, 400), (790, 670), (560, 940), (590, 1050), (1020, 670)]):
        p.moveTo(P[0]); [p.lineTo(q) for q in P[1:]]; p.closePath()
    new["A" if "A" in f.getGlyphOrder() else cm[65]] = (p.glyph(), 1100)
    p = TTGlyphPen(None); P = [(420, 0), (460, 760), (140, 730), (140, 1000), (460, 960), (425, 1340), (655, 1340), (620, 960), (940, 1000), (940, 730), (620, 760), (660, 0)]
    p.moveTo(P[0]); [p.lineTo(q) for q in P[1:]]; p.closePath(); new[cm[66]] = (p.glyph(), 1080)
    for g, (o, w) in new.items(): f["glyf"][g] = o; o.recalcBounds(f["glyf"]); f["hmtx"][g] = (w, o.xMin)
    for t in f["cmap"].tables:
        if t.isUnicode(): t.cmap[0x2192] = cm[65]; t.cmap[0x271D] = cm[66]
        for c in (65, 66, 67): t.cmap.pop(c, None)
    for n in list(f["name"].names):
        if n.nameID in (1, 3, 4, 6, 16): f["name"].setName("OstiumFigures" if n.nameID == 6 else "Ostium Figures", n.nameID, n.platformID, n.platEncID, n.langID)
    for t in ("DSIG", "kern", "GPOS", "GSUB", "GDEF"):
        if t in f: del f[t]
    o = os.path.join(D, "OstiumFigures.ttf"); f.save(o); print("wrote", o, os.path.getsize(o))

if __name__ == "__main__": main()
