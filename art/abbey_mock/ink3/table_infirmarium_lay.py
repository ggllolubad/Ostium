"""Where everything lies on Sister Wenna's table: writes assets/art/hub/tables/infirmarium/table.json. Run it after a change here, then draw again (table_infirmarium.py)."""
import json, os
import numpy as np
import table_shop as ts, table_cam as tc, table_bones as tb
OUT = os.path.join(ts.ROOT, 'assets/art/hub/tables/infirmarium/table.json')
TOP, Z0, Z1, CX = .86, 2.46, 4.12, -.02; r1 = lambda v: round(float(v), 1)
cam = ts.solve(TOP, Z0, Z1, 948, 118, 612, CX, FL=1380); room = dict(cx=-.05, cz=.8, E=1.65, ph=0.0, FL=860, HZ=480, th=0.045 * np.sin(0.6))
MAN = dict(x=748, y=230, k=1.09)                       # the bones on the sheet: stage px of the crown's middle, px a unit
part = {'head': 'shaken', 'ribs': 'broken_ribs', 'gut': 'festering', 'arm': 'broken_arm', 'leg': 'torn_tendon'}; put = lambda p: [r1(MAN['x'] + p[0] * MAN['k']), r1(MAN['y'] + p[1] * MAN['k'])]
hurt = {part[n]: dict(c=put(c), s=[dict(p=[v for q in o for v in put(q)], z=z) for o, z in s]) for n, (c, s) in tb.regions().items()}
SL = [226, 311, 396, 481, 566]; slots = {part[n]: dict(y=SL[i], tag=[1072, SL[i] + 10, 82, 32]) for i, n in enumerate(('head', 'ribs', 'gut', 'arm', 'leg'))}
def views(n, p): return {n: p, 'room_' + n: dict({k: v for k, v in p.items() if k != 'at'}, cam='room', of=p['at'], px=2.0), 'mid_' + n: dict({k: v for k, v in p.items() if k != 'at'}, cam='mid', of=p['at'], px=1.6)}
J = dict(shop='infirmarium', camera=cam, room=room, mid=ts.middle(room, cam), top=TOP, title=[40, 942, 560, 44], says=[560, 10, 480, 52], back=[675, 938, 250, 50], dish=[164, 806], count=[108, 872, 112, 32], till=[1462, 196],
    board=dict(rect=[14, 192, 382, 498], head=[84, 200, 290, 28], x=256, y=262, row=61, rows=7, w=232, h=50, own=80, slip=-104), theirs=[552, 572], sheet=dict(rect=[432, 184, 736, 492], name=[458, 202, 196, 40], line=[458, 240, 196, 22], stress=[458, 284, 190, 24], bar=[458, 312, 188, 14], dread=[458, 350, 192, 48], fit=[458, 412, 192, 70], mend_x=872, mend_w=192), man=MAN, hurt=hurt, slots=slots,
    cloth=[306, 700, 988, 214], services={k: dict(at=[x, 754], tag=[x - 128, 828, 256, 34], text=[x - 118, 864, 236, 50]) for k, x in (('ease', 478), ('dread', 800), ('mend', 1122))}, roll=[1212, 300, 356, 196], book=[1224, 536, 332, 138], daybook=[1244, 552, 294, 110],
    hands=[[560, 112], [1046, 110]],
    light=dict(lamps=[[[-.02, 1.92, 3.50], '#ffb870', 3.2, .06, 1.1], [[-.72, 1.05, 3.95], '#ffbc78', .3, .012, .11], [[.8, 2.4, .1], '#a8b4d4', .45, .35, .11], [[-.2, 2.2, 2.25], '#ffcf9a', .60, .1, .3]], k0=[.45, .28, .05, .05], dim=.45, vig=.80, focus=[0, 0], focus0=[0, .02], expo=1.35, expo0=1.12, amb=[.036, .038, .046]),
    places={**views('ward', dict(at=[256, 445], y=TOP + .012, m=.427, ground=['plain', '#4a3826', None, [0, 0, 0]], only=['ward_'])), **views('own', dict(at=[80, 445], y=TOP + .012, m=.112, ground=['plain', '#4a3826', None, [0, 0, 0]], only=['hand_'], k={'hand_duelist': .82, 'hand_vessel': .80, 'hand_alchemist': .82})), **views('theirs', dict(at=[552, 572], y=TOP + .006, m=.235, ground=['plain', '#a8946a', None, [0, 0, 0]], only=['hand_'], k={'hand_duelist': 1.2, 'hand_billman': 1.15, 'hand_alchemist': .86, 'hand_vessel': .92}))})
J['places']['room_theirs']['k'] = dict(J['places']['room_theirs']['k'], hand_alchemist=.62, hand_vessel=.72)      # seen from the door they stand up to her head
json.dump(J, open(OUT, 'w'), separators=(',', ':'), default=float); print(cam)
