# the gear (or_skipped_tooth, patched copy): its centre (the hub hole's centre), the radius of the teeth's tips and of
# their roots (radial profile of the silhouette), each tooth's angular span (the runs of angles where the silhouette
# reaches past the mid radius), and for one tooth (the one nearest 200 degrees: left, a little above the centre) the
# outline with that tooth cut away at the root circle ('broken') and the tooth's own polygon ('tooth')
import json, numpy as np, cv2, trace as T
from PIL import Image
id = 'or_skipped_tooth'; im = np.array(Image.open('or_fix/' + id + '.png').convert('RGBA')).astype(int); a = (im[..., 3] > 128).astype(np.uint8); H, W = a.shape
cs, _ = cv2.findContours(a, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(cs, key=cv2.contourArea)[:, 0, :]
M = cv2.moments(a); cx, cy = M['m10'] / M['m00'], M['m01'] / M['m00']
ang = (np.degrees(np.arctan2(c[:, 1] - cy, c[:, 0] - cx)) + 360) % 360; rad = np.hypot(c[:, 0] - cx, c[:, 1] - cy)
rt, rr = float(np.percentile(rad, 97)), float(np.percentile(rad, 5)); mid = (rt + rr) / 2
bins = np.zeros(720); 
for g, r in zip(ang, rad): bins[int(g * 2) % 720] = max(bins[int(g * 2) % 720], r)
on = bins > mid; teeth = []; i = 0
st = int(np.argmin(on))   # start the scan in a gap
for k in range(720):
    j = (st + k) % 720
    if on[j] and not on[(j - 1) % 720]: s0 = j
    if on[j] and not on[(j + 1) % 720]: teeth.append([s0 / 2, j / 2])
cen = lambda t: ((t[0] + ((t[1] - t[0]) % 360) / 2) % 360)
tk = min(teeth, key=lambda t: abs(((cen(t) - 200 + 180) % 360) - 180))
lo, hi = (tk[0] - 1.5) % 360, (tk[1] + 1.5) % 360
inT = lambda g: ((g - lo) % 360) <= ((hi - lo) % 360)
broken, tooth = [], []
for p, g, r in zip(c, ang, rad):
    if inT(g): q = [round(cx + (rr + 4) * np.cos(np.radians(g)), 1), round(cy + (rr + 4) * np.sin(np.radians(g)), 1)]; broken.append(q); tooth.append([int(p[0]), int(p[1])])
    else: broken.append([int(p[0]), int(p[1])])
broken = [broken[i] for i in range(0, len(broken), 3)]; tooth = tooth[::2]
base = [[round(cx + (rr + 4) * np.cos(np.radians(g)), 1), round(cy + (rr + 4) * np.sin(np.radians(g)), 1)] for g in np.linspace(tk[1] + 1.5, tk[0] - 1.5, 8)]
tooth = tooth + base
F = {'w': W, 'h': H, 'bands': [], 'regions': {'broken': broken, 'tooth': tooth}, 'lines': {}, 'points': {'centre': [round(cx, 1), round(cy, 1)], 'tooth': [round(cx + rt * np.cos(np.radians(cen(tk))), 1), round(cy + rt * np.sin(np.radians(cen(tk))), 1)]}, 'rt': rt, 'rr': rr, 'teeth': teeth, 'tk': tk}
json.dump(F, open('or__' + id + '.json', 'w')); T.dbg('or__' + id, im, {'w': W, 'h': H, 'bands': [], 'regions': {'broken': broken, 'tooth': tooth}, 'lines': {}, 'points': F['points']})
print(len(teeth), round(rt), round(rr), tk, F['points'])
