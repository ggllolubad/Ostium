"""The layout of the Prior's ledger table: writes assets/art/hub/tables/chapter/table.json. Change a number here, run it, draw again (table_chapter.py)."""
import json, os
import numpy as np
import table_shop as ts, table_cam as tc
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(H, '../../../assets/art/hub/tables')
TOP, Z0, Z1, CX, W, FL = .86, 3.20, 4.07, 2.05, 1.50, 1560
cam = ts.solve(TOP, Z0, Z1, 948, 118, 1080, CX, FL=FL); room = dict(cx=1.10, cz=0.5, E=1.62, ph=0.0, FL=700, HZ=700, th=0.045 * float(np.sin(.6)))
J = dict(shop='chapter', camera=cam, room=room, mid=ts.middle(room, cam), top=TOP, board=[CX - W / 2, CX + W / 2, Z0, Z1])
J.update(title=[40, 942, 560, 44], says=[430, 10, 740, 52], back=[675, 938, 250, 50], dish=[1262, 236], count=[1186, 286, 152, 30], till=[1462, 214], hands=[[800, 96], [1120, 92]], candle=[681, 194], keeper=2.17,
         shelf=dict(works=[144, 214], vows=[288, 208], callings=[423, 212], decks=[557, 207], size=[112, 162], name=296), names=dict(works='The Works', vows='The Vows', callings='The Callings', decks='The Decks'),
         book=dict(w=.352, h=.462, tl=.030, tr=.036, c=dict(at=[800, 606], left=[452, 374, 318, 424], right=[838, 374, 318, 424]), l=dict(at=[452, 606], left=[90, 374, 322, 424], right=[482, 374, 320, 424])),
         cards=[924, 344, 652, 430], slip=[918, 780, 656, 108], note_l=[28, 364, 314, 300], note_r=[1286, 392, 256, 232], tools=[1412, 776], pen=[190, 800],
         light=dict(lamps=[[[2.02, 1.98, 3.66], '#ffb870', 1.75, .06, 1.1], [[1.93, 1.06, 3.96], '#ffbc78', .26, .012, .11], [[1.2, 2.4, 1.2], '#a8b4d4', .40, .35, .11], [[2.05, 1.72, 2.80], '#ffcf9a', .55, .10, .3]], k0=[.62, .40, .05, .05], dim=.40, vig=.80, vig0=.85, focus=[0, .02], focus0=[-.02, .05], expo=1.35, expo0=.86, amb=[.034, .036, .044]), breath=[656, 190, 560, '#ffb060', .05, .12])
seal = lambda **k: dict(k, y=TOP + .046, m=.046, ground=['plain', '#a09372', None, [0, 0, 0]], ids=['wax_0', 'wax_1', 'wax_2'])
J['places'] = dict(seal=seal(at=[800, 600]))
os.makedirs(os.path.join(OUT, 'chapter'), exist_ok=True); json.dump(J, open(os.path.join(OUT, 'chapter/table.json'), 'w'), indent=1); print(cam)
