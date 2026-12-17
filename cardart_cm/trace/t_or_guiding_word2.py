# the speaking horn without its carrying strap (or_guiding_word, second pass): the strap is the thin brown cord on the
# inside of the curve; it is cut away by its colour (with its ink line) and the largest part kept. Its outline ('body') clips the cut-out so only the horn shows. Also its centre line ('axis': the mid-point of
# each column's run of the body, tip to bell) for placing the grip on the horn and reading the horn's direction there.
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_guiding_word'; im = np.array(Image.open('or_fix/' + id + '.png').convert('RGBA')).astype(int); a = (im[..., 3] > 128).astype(np.uint8)
# the strap: brown (red well above blue, green low), with its ink line: dilated a little and cut away, then the largest part
br = ((im[..., 0] - im[..., 2] > 38) & (im[..., 1] < 100) & (im[..., 0] < 150) & a.astype(bool)).astype(np.uint8)
br = cv2.morphologyEx(br, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); br = cv2.dilate(br, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31)))
m0 = a & (1 - br); m0 = cv2.morphologyEx(m0, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (21, 21)))
n, lab, st, _ = cv2.connectedComponentsWithStats(m0); k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])); m = (lab == k).astype(np.uint8)
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (61, 61))) & a
cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(cs, key=cv2.contourArea)
body = [[int(p[0][0]), int(p[0][1])] for p in cv2.approxPolyDP(c, 2.0, True)]
axis = []
for x in range(10, 1600, 40):
    col = np.where(m[:, x])[0]
    if len(col) and x < 1250: axis.append([x, int((col.min() + col.max()) / 2), int(col.max() - col.min())])
F = json.load(open('or__' + id + '.json')); F['regions']['body'] = body; F['lines']['axis'] = [[p[0], p[1]] for p in axis]; F['thick'] = [p[2] for p in axis]
json.dump(F, open('or__' + id + '.json', 'w')); T.dbg('or__' + id + '_body', im, {'w': F['w'], 'h': F['h'], 'bands': [], 'regions': {'body': body}, 'lines': {'axis': F['lines']['axis']}, 'points': {}})
print(len(body), axis[::4])
