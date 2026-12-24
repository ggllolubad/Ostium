"""The layout of the Hosteller's board: writes assets/art/hub/tables/guesthouse/table.json. Change a number here, run it, draw again (table_guesthouse.py)."""
import json, os, copy
import numpy as np
import table_shop as ts, table_cam as tc
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(H, '../../../assets/art/hub/tables')
TOP, Z0, Z1, CX, W, FL = .90, 3.80, 4.67, 2.20, 1.46, 1560
cam = ts.solve(TOP, Z0, Z1, 948, 118, 1080, CX, FL=FL); room = dict(cx=-0.05, cz=0.75, E=1.6, ph=0.0, FL=860, HZ=500, th=0.045 * float(np.sin(.6)))
J = dict(shop='guesthouse', camera=cam, room=room, mid=ts.middle(room, cam), top=TOP, board=[CX - W / 2, CX + W / 2, Z0, Z1])
C = tc.Cam(**cam)
# the key-board: a slope on a foot, tipped toward us, four rows of two hooks
rk = dict(at=[188, 694], w=.262, h=.340, tilt=24, cell=[.127, .079], top=.030)
def slope(u, v, up=0.0):      # metres across from its middle, up its slope, off it
    o = C.at(*rk['at'], TOP); a = np.radians(rk['tilt']); return np.array([o[0] + u, TOP + .012 + v * np.sin(a) + up * np.cos(a), o[2] + v * np.cos(a) - up * np.sin(a)])
hooks = [[round(float(x), 1) for x in C.stage(slope((k % 2 - .5) * rk['cell'][0], rk['h'] - rk['top'] - (k // 2) * rk['cell'][1]))] for k in range(8)]
J.update(title=[40, 942, 560, 44], says=[430, 10, 740, 52], back=[675, 938, 250, 50], dish=[160, 800], count=[104, 866, 112, 30], till=[1462, 208], hands=[[322, 92], [1276, 92]], lantern=[128, 240],
         rack=dict(rk, hooks=hooks, head=[40, 288, 296, 26]), letters=dict(head=[560, 130, 480, 28], at=[[540, 254], [801, 250], [1062, 255]], size=[250, 172], tag=[16, 62, 92, 32]),
         book=dict(at=[800, 624], w=.352, h=.462, tl=.030, tr=.036, left=[452, 392, 318, 420], right=[838, 392, 318, 420]),
         cloth=[1264, 322, 300, 324], gear=dict(head=[1264, 330, 300, 26], at=[[1338, 424], [1490, 426], [1342, 554], [1492, 554]], name=50, cell=140), tags=dict(take=[1262, 698, 300, 42], away=[1340, 762, 178, 34]), mug=[1502, 874], bread=[1372, 878],
         light=dict(lamps=[[[2.16, 2.02, 4.22], '#ffb870', 1.75, .06, 1.1], [[1.58, 1.06, 4.52], '#ffb468', .34, .012, .13], [[2.9, 2.3, 1.2], '#a8b4d4', .40, .35, .11], [[2.2, 1.75, 3.40], '#ffcf9a', .55, .10, .3]], k0=[.30, .0, .05, .05], dim=.40, vig=.80, focus=[0, .02], focus0=[0, .10], expo=1.35, expo0=1.35, amb=[.034, .036, .044]), breath=[330, 300, 620, '#ffb060', .05, .12])
A = json.load(open(os.path.join(OUT, 'almonry/table.json')))['places']; P = {}
for n in ('arm', 'room_arm', 'mid_arm'):
    p = copy.deepcopy(A[n]); p.update(y=TOP + .008, m=.126, k=dict(p['k'], a_=.88)); p['of' if 'of' in p else 'at'] = [1416, 500]; P[n.replace('arm', 'gear')] = p
J['places'] = P
os.makedirs(os.path.join(OUT, 'guesthouse'), exist_ok=True); json.dump(J, open(os.path.join(OUT, 'guesthouse/table.json'), 'w'), indent=1); print(cam, hooks)
