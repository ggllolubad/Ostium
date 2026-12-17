# the speaking horn (or_guiding_word, patched copy): its narrow end (the tip's mid-point a few px in from its end), the
# bell's opening (the dark inside of the mouth: flood fill of the darkest paint from a seed in it, and its fitted
# ellipse), and the blot's centre (where her fist grips it, so the patch is under her fingers)
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_guiding_word'; im = np.array(Image.open('or_fix/' + id + '.png').convert('RGBA')).astype(int); a = im[..., 3] > 128
col = np.where(a[:, 6])[0]; tip = [6, int((col.min() + col.max()) / 2)]
dark = lambda im: (im[..., 0] < 60) & (im[..., 1] < 50) & (im[..., 3] > 128)
mouth = T.region_e(im, [1480, 920], dark, erode=3); ell = T.ellipse_of(mouth, 48)
F = {'w': im.shape[1], 'h': im.shape[0], 'bands': [], 'regions': {'mouth': mouth, 'mouth_ell': ell}, 'lines': {}, 'points': {'tip': tip, 'grip': [948, 158], 'mouth': [round(float(np.mean([p[0] for p in ell])), 1), round(float(np.mean([p[1] for p in ell])), 1)]}}
json.dump(F, open('or__' + id + '.json', 'w')); T.dbg('or__' + id, im, F); print(F['points'])
