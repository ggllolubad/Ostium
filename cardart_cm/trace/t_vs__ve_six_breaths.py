# Six Breaths (vs batch): the pan pipes' six open tops (the dark holes), their six coloured stoppers, and the two
# wooden cross bands (outline and their two ends, where the hands hold them).
import json, numpy as np, cv2, trace as T
id = 've_six_breaths'; im = T.load(id); A = im[..., 3] > 128; r, g, b = im[..., 0], im[..., 1], im[..., 2]
H, W = A.shape
# wood: brown (r > g > b, mid dark)
wood = lambda im: (im[..., 3] > 200) & (im[..., 0] > 70) & (im[..., 0] < 150) & (im[..., 0] - im[..., 2] > 45) & (im[..., 1] < 95)
m = wood(im).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
n, lab, st, cen = cv2.connectedComponentsWithStats(m, 8)
bands = sorted([i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 8000], key=lambda i: cen[i][1])
regions = {}; points = {}
for k, i in enumerate(bands):
    rr = (lab == i).astype(np.uint8); cs, _ = cv2.findContours(rr, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(cs, key=cv2.contourArea)
    c = cv2.approxPolyDP(c, 2.0, True); poly = [[int(p[0][0]), int(p[0][1])] for p in c]; regions['band%d' % k] = poly
    ys, xs = np.where(rr > 0); L = np.argmin(xs); R = np.argmax(xs)
    # the band's two ends: its leftmost and rightmost pixels' column, at the middle of the band's height there
    xl, xr = xs.min(), xs.max(); points['band%d_L' % k] = [int(xl), int(ys[xs <= xl + 3].mean())]; points['band%d_R' % k] = [int(xr), int(ys[xs >= xr - 3].mean())]
# the open tops: dark blobs (the holes) in the top part of each tube
dark = ((r < 70) & (g < 60) & (b < 50) & (im[..., 3] > 200)).astype(np.uint8)
# holes are the dark blobs that are surrounded by pale tube: take dark components of moderate size whose neighbourhood is pale
n2, lab2, st2, cen2 = cv2.connectedComponentsWithStats(cv2.morphologyEx(dark, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), 8)
holes = []
for i in range(1, n2):
    a = st2[i, cv2.CC_STAT_AREA]; w = st2[i, cv2.CC_STAT_WIDTH]; h = st2[i, cv2.CC_STAT_HEIGHT]
    if 150 < a < 2500 and w < 70 and h < 50:
        x, y = cen2[i]; ring = im[max(0, int(y) - 30):int(y) + 30, max(0, int(x) - 40):int(x) + 40]
        pale = ((ring[..., 0] > 180) & (ring[..., 3] > 200)).mean()
        if pale > 0.15: holes.append([round(float(x), 1), round(float(y), 1), int(a)])
holes.sort(key=lambda q: q[0]); print('holes', holes)
# the stoppers: saturated colour blobs
sat = (np.max(im[..., :3], axis=2) - np.min(im[..., :3], axis=2) > 60) & (im[..., 3] > 200) & ~wood(im)
n3, lab3, st3, cen3 = cv2.connectedComponentsWithStats(sat.astype(np.uint8), 8)
stops = sorted([[round(float(cen3[i][0]), 1), round(float(cen3[i][1]), 1)] for i in range(1, n3) if st3[i, cv2.CC_STAT_AREA] > 150], key=lambda q: q[0]); 
points.update({'hole%d' % i: q[:2] for i, q in enumerate(holes)})
F = {'w': W, 'h': H, 'regions': regions, 'points': points, 'lines': {'tops': [q[:2] for q in holes]}}
json.dump(F, open('vs__' + id + '.json', 'w'))
d = dict(F); d['lines'] = dict(F['lines'])
for k, v in points.items(): d['lines']['p_' + k] = [[v[0] - 6, v[1]], [v[0] + 6, v[1]]]
T.dbg('vs__' + id, im, d); print({k: v for k, v in points.items() if k.startswith('band')})
