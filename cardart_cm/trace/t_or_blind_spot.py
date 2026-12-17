# the hooded cloak (or_blind_spot, patched copy): the hanging loop's top (the topmost painted pixel: where it hangs
# from a fist), the hood's opening (flood fill of the dark inside of the hood from a seed in it, and its centre: where
# a blow aimed at a head would land), and the hem (the lower edge of the silhouette)
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_blind_spot'; im = np.array(Image.open('or_fix/' + id + '.png').convert('RGBA')).astype(int); a = im[..., 3] > 128; H, W = a.shape
ys, xs = np.where(a); top = [int(xs[ys == ys.min()].mean()), int(ys.min())]
# the hood: the dome above the neck (the narrowest row of the silhouette between y 200 and 500); its centre is where
# a blow aimed at a head would land
wd = [(y, int(a[y].sum())) for y in range(200, 500)]; neck = min(wd, key=lambda t: t[1])[0]
hm = a.copy(); hm[neck:] = False; hm[:30] = False
cs, _ = cv2.findContours(hm.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(cs, key=cv2.contourArea)
hood = [[int(p[0][0]), int(p[0][1])] for p in cv2.approxPolyDP(c, 2.0, True)]
print('neck', neck)
hem = []
for x in range(0, W, 16):
    c = np.where(a[:, x])[0]
    if len(c): hem.append([x, int(c.max())])
hc = [round(float(np.mean([p[0] for p in hood])), 1), round(float(np.mean([p[1] for p in hood])), 1)]
F = {'w': W, 'h': H, 'bands': [], 'regions': {'hood': hood}, 'lines': {'hem': hem}, 'points': {'loop': top, 'hood': hc}}
json.dump(F, open('or__' + id + '.json', 'w')); T.dbg('or__' + id, im, F); print(F['points'], len(hood), min(p[1] for p in hood), max(p[1] for p in hood))
