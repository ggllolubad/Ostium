# the drop spindle (or_gathering_thread, patched copy): the yarn's top end (topmost painted pixel), the shaft's top
# tip (first row wider than the yarn: where the thread is hitched), the cop of spun yarn wound on the shaft (the brown, warm pixels' largest component, its outer contour: the
# yarn is recoloured inside it), and the whorl (the grey stone disc below it: its box, for the spin's wake)
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_gathering_thread'; im = np.array(Image.open('or_fix/' + id + '.png').convert('RGBA')).astype(int)
r, g, b, al = im[..., 0], im[..., 1], im[..., 2], im[..., 3]; a = al > 128
ys, xs = np.where(a); top = [int(xs[ys == ys.min()].mean()), int(ys.min())]; bot = [int(xs[ys == ys.max()].mean()), int(ys.max())]
brown = (a & (r > g + 8) & (g > b + 5) & (r > 90)).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(brown, connectivity=4); k = 1 + int(np.argmax(st[1:, 4]))
m = cv2.morphologyEx((lab == k).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(cs, key=cv2.contourArea)
cop = [[int(p[0][0]), int(p[0][1])] for p in cv2.approxPolyDP(cv2.convexHull(c), 2.0, True)]   # its hull: the shaded side is cooler paint
copBot = max(p[1] for p in cop)
tip = next([int(np.where(a[y])[0].mean()), y] for y in range(a.shape[0]) if a[y].sum() > 15)   # the shaft's top: the first row wider than the yarn (the yarn is 6-9 px, the shaft 21)
grey = (a & (abs(r - g) < 14) & (abs(g - b) < 14) & (r > 70)); grey[:copBot] = False
gy, gx = np.where(grey); whorl = [int(gx.min()), int(gy.min()), int(gx.max()), int(gy.max())]
F = {'w': im.shape[1], 'h': im.shape[0], 'bands': [], 'regions': {'cop': cop}, 'lines': {}, 'points': {'top': top, 'tip': tip, 'bot': bot, 'whorlC': [(whorl[0] + whorl[2]) // 2, (whorl[1] + whorl[3]) // 2]}, 'whorl': whorl}
json.dump(F, open('or__' + id + '.json', 'w')); T.dbg('or__' + id, im, F); print(F['points'], whorl, 'cop y', min(p[1] for p in cop), copBot)
