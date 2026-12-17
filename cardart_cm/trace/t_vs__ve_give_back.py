# Ewer (vs batch): the ewer's body outline, its handle as a centre line, the spout's lip, the foot's underside.
import json, numpy as np, trace as T
id = 've_give_back'; im = T.load(id); a = im[..., 3] > 128
sil, thin = T.body(im, k=61)
print('thin parts', [(L[0], L[-1], len(L)) for L in thin])
H, W = a.shape
# the spout's lip: the leftmost opaque pixel column's topmost run (the spout points left in the cut-out)
ys, xs = np.where(a)
x0 = xs.min(); lip = [int(x0), int(ys[xs == x0].mean())]
# the foot's underside: the lowest opaque row, its left and right ends
y1 = ys.max(); row = xs[ys == y1]; foot = [[int(row.min()), int(y1)], [int(row.max()), int(y1)]]
F = {'w': W, 'h': H, 'regions': {'body': sil}, 'lines': {('handle' if L[0][0] > W * 0.6 else 'thin%d' % i): L for i, L in enumerate(thin)}, 'points': {'lip': lip, 'footL': foot[0], 'footR': foot[1]}}
json.dump(F, open('vs__' + id + '.json', 'w'))
d = dict(F); d['lines'] = dict(F['lines']); d['lines']['foot'] = foot
T.dbg('vs__' + id, im, d)
print(F['points'])
