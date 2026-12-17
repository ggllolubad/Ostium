#!/usr/bin/env python3
# trace.py: measure real features of a library cut-out from its own pixels, so effects can be laid exactly on them.
# Writes trace/<id>.json: {w,h, bands:[{top:[[x,y]..], bot:[[x,y]..]}], regions:{name:[[x,y]..]}} in image pixels,
# and trace/<id>_dbg.jpg, the features drawn over the cut-out for checking by eye.
import sys, json, numpy as np, cv2
from PIL import Image
OBJ = '/home/claude/ostium/build/emblem2/_objcut/'
def load(id): return np.array(Image.open(OBJ + id + '.png').convert('RGBA')).astype(int)
def iron_mask(im, tol=10, vmin=44):
    r, g, b, a = [im[..., i] for i in range(4)]
    return ((np.abs(r - b) <= tol) & (np.abs(r - g) <= tol + 4) & (np.maximum(np.maximum(r, g), b) >= vmin) & (a > 200)).astype(np.uint8)
def bands(mask, min_area=3000, step=6):
    m = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(m, 8); out = []
    for i in range(1, n):
        if stats[i, cv2.CC_STAT_AREA] < min_area: continue
        ys, xs = np.where(lab == i); x0, x1 = xs.min(), xs.max(); top, bot = [], []
        for x in range(x0, x1 + 1, step):
            col = ys[xs == x]
            if len(col): top.append([int(x), int(col.min())]); bot.append([int(x), int(col.max())])
        out.append({'top': smooth(top), 'bot': smooth(bot), 'area': int(stats[i, cv2.CC_STAT_AREA])})
    out.sort(key=lambda b: np.mean([p[1] for p in b['top']])); return out
def smooth(pts, k=5):
    ys = np.array([p[1] for p in pts], float); ys = np.array([np.median(ys[max(0, i - k):i + k + 1]) for i in range(len(ys))])
    ker = np.ones(5) / 5; pad = np.pad(ys, 2, mode='edge'); ys = np.convolve(pad, ker, 'valid')
    return [[pts[i][0], round(float(ys[i]), 1)] for i in range(len(pts))]
def region(im, seed, pred, simplify=2.0):
    # the connected region of pixels satisfying pred that contains seed; returns its outer contour
    m = pred(im).astype(np.uint8); n, lab = cv2.connectedComponents(m, connectivity=4); l = lab[seed[1], seed[0]]
    if l == 0: raise SystemExit(f'seed {seed} is not inside the region')
    r = (lab == l).astype(np.uint8); cs, _ = cv2.findContours(r, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(cs, key=cv2.contourArea)
    c = cv2.approxPolyDP(c, simplify, True); return [[int(p[0][0]), int(p[0][1])] for p in c]
def dbg(id, im, feats):
    d = cv2.cvtColor(im[..., :3].astype(np.uint8), cv2.COLOR_RGB2BGR).copy(); d[im[..., 3] < 50] = (40, 40, 40)
    for b in feats.get('bands', []):
        cv2.polylines(d, [np.array(b['top'], np.int32)], False, (0, 255, 0), 3); cv2.polylines(d, [np.array(b['bot'], np.int32)], False, (0, 0, 255), 3)
    for k, c in feats.get('regions', {}).items(): cv2.polylines(d, [np.array(c, np.int32)], True, (255, 0, 255), 3)
    for k, c in feats.get('lines', {}).items(): cv2.polylines(d, [np.array(c, np.int32)], False, (255, 255, 0), 3)
    cv2.imwrite(id + '_dbg.jpg', d)
def extend(im, band, inset=10, step=6):
    # carry a band's top and bottom lines out to the object's silhouette on both sides along a fitted curve (hoops go
    # on round into shadow where the colour test loses them)
    a = im[..., 3]; H, W = a.shape; out = {}
    for key in ('top', 'bot'):
        pts = band[key]; xs = np.array([p[0] for p in pts], float); ys = np.array([p[1] for p in pts], float)
        co = np.polyfit(xs, ys, 2); fy0 = lambda x: float(np.polyval(co, x)); L = list(pts)
        dr = ys[-1] - fy0(xs[-1]); fy = lambda x: fy0(x) + dr   # start the extension at the last traced point: no kink
        x = xs.max()
        while True:
            x += step; y = fy(x)
            if x >= W - 1 or y < 0 or y >= H or a[int(y), int(min(W - 1, x + inset))] < 128: break
            L.append([int(x), round(y, 1)])
        dl = ys[0] - fy0(xs[0]); fy = lambda x: fy0(x) + dl
        x = xs.min(); pre = []
        while True:
            x -= step; y = fy(x)
            if x <= 0 or y < 0 or y >= H or a[int(y), int(max(0, x - inset))] < 128: break
            pre.append([int(x), round(y, 1)])
        out[key] = pre[::-1] + L
    return out
def region_e(im, seed, pred, erode=5, simplify=2.0):
    m = pred(im).astype(np.uint8); m = cv2.erode(m, np.ones((erode * 2 + 1, erode * 2 + 1), np.uint8)); n, lab = cv2.connectedComponents(m, connectivity=4); l = lab[seed[1], seed[0]]
    if l == 0: raise SystemExit(f'seed {seed} is not inside the region')
    r = cv2.dilate((lab == l).astype(np.uint8), np.ones((erode * 2 + 1, erode * 2 + 1), np.uint8)); cs, _ = cv2.findContours(r, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(cs, key=cv2.contourArea)
    c = cv2.approxPolyDP(c, simplify, True); return [[int(p[0][0]), int(p[0][1])] for p in c]
def ellipse_of(poly, n=48):
    # the best-fit ellipse of a traced region, as a polygon: for faces that ARE ellipses (a bowl's mouth, a lid), so the
    # notches a trace picks up round things lying on the rim do not show
    (cx, cy), (MA, ma), ang = cv2.fitEllipse(np.array(poly, np.float32)); a = np.deg2rad(ang); out = []
    for i in range(n):
        t = 2 * np.pi * i / n; x = MA / 2 * np.cos(t); y = ma / 2 * np.sin(t)
        out.append([round(float(cx + x * np.cos(a) - y * np.sin(a)), 1), round(float(cy + x * np.sin(a) + y * np.cos(a)), 1)])
    return out
def body(im, k=45, simplify=2.0):
    # the object's silhouette with thin parts (legs, handles, cords) opened away: its main body's outline; and the thin
    # parts that were removed, each as a line from its upper end to its lower end
    a = (im[..., 3] > 128).astype(np.uint8); o = cv2.morphologyEx(a, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
    cs, _ = cv2.findContours(o, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(cs, key=cv2.contourArea); c = cv2.approxPolyDP(c, simplify, True)
    thin = cv2.morphologyEx(a - o, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(thin, 8); lines = []
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] < 1500: continue
        ys, xs = np.where(lab == i); L = []
        for y in range(ys.min(), ys.max() + 1, 12):
            row = xs[ys == y]
            if len(row): L.append([round(float(row.mean()), 1), int(y)])
        lines.append(L)
    lines.sort(key=lambda L: L[0][0]); return [[int(p[0][0]), int(p[0][1])] for p in c], lines
