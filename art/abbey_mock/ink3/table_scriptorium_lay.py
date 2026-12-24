"""The Scriptorium's desk: where everything lies, in stage px of the view over it -> assets/art/hub/tables/scriptorium/table.json (read by table_scriptorium.py and scripts/table_scriptorium.gd).
The desk is a real slope of 24 degrees and the eye looks at it almost square (87 degrees), so that a page is as good as straight on and small writing stays small writing, not foreshortened writing."""
import json, os
import numpy as np, table_cam as tc
from scipy.optimize import least_squares
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../../../assets/art/hub/tables/scriptorium/table.json')
SL = dict(y0=.62, z0=2.95, deg=24.0, len=.985)
a = np.radians(SL['deg']); o = lambda v, n=0.: np.array((0, SL['y0'], SL['z0'])) + np.array((0, np.sin(a), np.cos(a))) * v + np.array((0, np.cos(a), -np.sin(a))) * n
mk = lambda p: tc.Cam(cx=0.0, cz=p[0], E=p[1], ph=np.radians(87 - SL['deg']), FL=1800, HZ=500)
c = mk(least_squares(lambda p: [mk(p).stage(o(0.))[1] - 905, mk(p).stage(o(SL['len']))[1] - 126], [2.4, 2.7]).x)
cam = {k: round(float(v), 5) for k, v in c.items()}
room = dict(cx=-0.05, cz=0.75, E=1.65, ph=0.0, FL=860, HZ=530, th=0.045 * float(np.sin(0.6)))
mid = {k: round(float(v), 6) for k, v in tc.between(tc.Cam(**room), tc.Cam(**cam), .5).items()}
B = dict(gutter=682, x0=108, x1=1256, y0=146, y1=878)      # the leaves as they are seen; the boards stand out past them
J = dict(shop='scriptorium', camera=cam, room=room, mid=mid, top=round(float(o(.5)[1]), 4), slope=SL, title=[40, 942, 560, 44], says=[764, 8, 334, 56], back=[675, 938, 250, 50],
    dish=[1474, 258], count=[1394, 330, 160, 30], till=[1296, 62], book=B,
    left=[142, 172, 498, 672], right=[726, 172, 498, 672],
    tabs=dict(y=[192, 296, 400, 504, 608, 712], h=62, w=99, wl=92, on=109),
    album=dict(rect=[1372, 622, 190, 242], tag=[1392, 812, 150, 36]),
    slip=[854, 794, 262, 42], curl=dict(l=[B['x0'], B['y1']], r=[B['x1'], B['y1']], d=74), hands=[[690, 20], [1140, 22]],
    light=dict(lamps=[[[-.10, 2.65, 3.75], '#ffbd7c', 2.4, .06, .6], [[-.80, 1.17, 3.90], '#ffbc78', .30, .012, .11], [[.98, 1.9, 2.2], '#a8b4d4', .4, .35, .11], [[-.1, 2.5, 2.5], '#ffcf9a', .55, .10, .3]], k0=[.05, .04, .03, .05], dim=.45, vig=.8, focus=[0, 0], focus0=[-.05, .05], expo=1.35, expo0=1.35, amb=[.034, .036, .044]), places={})
os.makedirs(os.path.dirname(OUT), exist_ok=True); json.dump(J, open(OUT, 'w'), separators=(',', ':'))
if __name__ == '__main__':
    k = tc.Cam(**cam)
    print(cam, 'scale', k.scale(o(0.)).round(), k.scale(o(SL['len'])).round(), 'shelf', k.stage(o(SL['len']) + (0, .01, .24)).round(), 'x of the edge', [k.stage(o(v) + (1.05, 0, 0)).round() for v in (0, SL['len'])])
