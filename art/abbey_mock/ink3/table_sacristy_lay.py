"""Where everything lies on Sister Ide's chest: writes assets/art/hub/tables/sacristy/table.json. Run it after a change here, then draw again (table_sacristy.py)."""
import json, os
import numpy as np
import table_shop as ts, table_cam as tc
OUT = os.path.join(ts.ROOT, 'assets/art/hub/tables/sacristy/table.json')
TOP, Z0, Z1 = .92, 2.45, 4.15; CX = -.02; r1 = lambda v: round(float(v), 1)
cam = ts.solve(TOP, Z0, Z1, 948, 118, 612, CX); room = dict(cx=-.05, cz=.7, E=1.62, ph=0.0, FL=860, HZ=520, th=0.045 * np.sin(0.6)); C = tc.Cam(**cam)
at = lambda x, y, h=TOP: C.at(x, y, h); px = lambda p: C.stage(np.array(p, float))
# the case: six by three between its rims; its lid leans back from the hinge, away from us
zb, zf = float(at(800, 292)[2]), float(at(800, 694)[2]); W = 1.462; RIM, DIV = .026, .010
cw, cd = (W - 2 * RIM) / 6, (zb - zf - 2 * RIM) / 3; FLOOR = TOP + .010
cells = []
for r in range(3):
    for c in range(6):
        x = CX - W / 2 + RIM + cw * (c + .5); z = zb - RIM - cd * (r + .5); p = px((x, FLOOR, z + cd * .115)); m_ = px((x, FLOOR, z - cd * .40)); n = px((x, FLOOR, z - cd * .5)); q = px((x + cw / 2, FLOOR, z))[0] - px((x - cw / 2, FLOOR, z))[0]
        cells.append([r1(p[0]), r1(p[1]), r1(n[1] - 38), r1(q - 14), r1(m_[0])])      # where it lies, the height of its name, how wide the name may be, the name's middle
LID = dict(z=zb + .012, y=TOP + .050, d=.268, tilt=21.0, w=W); t = np.radians(LID['tilt']); on_lid = lambda u, v, n=0.: (CX + u, LID['y'] + np.sin(t) * v + np.cos(t) * n, LID['z'] + np.cos(t) * v - np.sin(t) * n)
NW = (W - .060) / 15; niche = [[r1(v) for v in px(on_lid(-W / 2 + .030 + NW * (i + .5), LID['d'] * .50, .006))] for i in range(15)]; mid = on_lid(0, LID['d'] * .50, .006)
print('cells', cells[0], cells[17], 'niche', niche[0], niche[14], 'cell', round(cw, 3), round(cd, 3), 'lid top', px(on_lid(0, LID['d'])), on_lid(0, LID['d']))
plain = ['plain', '#4a2224', None, [0, 0, 0]]
def views(n, p): return {n: p, 'room_' + n: dict({k: v for k, v in p.items() if k != 'at'}, cam='room', of=p['at'], px=2.4), 'mid_' + n: dict({k: v for k, v in p.items() if k != 'at'}, cam='mid', of=p['at'], px=1.8)}
b = NW * .5; patch = [list(np.round(on_lid(u, v, .004), 4)) for u, v in ((-.3, -.1), (.3, -.1), (.3, .4), (-.3, .4))]
J = dict(shop='sacristy', camera=cam, room=room, mid=ts.middle(room, cam), top=TOP, title=[40, 942, 560, 44], says=[560, 10, 480, 52], back=[675, 938, 250, 50], dish=[168, 800], count=[112, 866, 112, 32], till=[1452, 196],
    case=dict(zb=zb, zf=zf, w=W, rim=RIM, div=DIV, cw=cw, cd=cd, floor=FLOOR, cx=CX), head=[560, 268, 480, 28], cells=cells, lid=dict(LID, nw=NW), niche=niche, note=[68, 262, 236, 178],
    cloth=dict(rect=[352, 742, 896, 176], head=[500, 704, 600, 28], at=[[800 + 162 * k, 796] for k in (0, -1, 1, -2, 2)], text=[70, 154]),
    sale=dict(rect=[1326, 284, 250, 584], head=[1326, 291, 246, 26], at=[[1449, 402], [1451, 668]], tag=[-46, 60, 92, 32], name=[97, 226], text=[121, 222]),
    hands=[[572, 103], [1030, 101]],
    light=dict(lamps=[[[-.02, 1.95, 3.55], '#ffb870', 3.2, .06, 1.1], [[-1.08, 1.10, 3.90], '#ffbc78', .3, .012, .11], [[.8, 2.4, .1], '#a8b4d4', .45, .35, .11], [[-.2, 2.24, 2.24], '#ffcf9a', .55, .1, .3]], k0=[.45, .28, .05, .05], dim=.45, vig=.80, focus=[0, 0], focus0=[0, .02], expo=1.35, expo0=1.45, amb=[.034, .036, .044]),
    places={**views('relic', dict(at=[800, 500], y=FLOOR, m=.166, ground=plain, only=['rl_', 'veil_'], k={'veil_': .92, 'rl_canary_cage': .64, 'rl_wreckers_lantern': .84, 'rl_reliquary': .78, 'rl_tithe_box': .84, 'rl_drum_of_the_charge': .86, 'rl_spurred_boot': .84, 'rl_water_clock': .86, 'rl_hour_candle': .86, 'rl_charnel_lamp': .88, 'rl_leviathan_molar': .86, 'rl_salamander_ash': .92, 'rl_ash_urn': .90, 'rl_twin_wick_candle': .92, 'rl_drowned_lantern': .92, 'rl_witch_bottle': .92, 'rl_retainers_purse': .92, 'rl_thurible': .94, 'rl_hourglass': .94, 'rl_weathervane': .94, 'rl_scolds_bridle': .94})), **views('tooth', dict(at=[r1(v) for v in px(mid)], y=round(mid[1], 4), m=.141, tilt=-LID['tilt'], patch=patch, ground=['plain', '#262a44', None, [0, 0, 0]], only=['tooth_']))})
for n, q in (('room_relic', .80), ('mid_relic', .90)): J['places'][n]['m'] = round(J['places'][n]['m'] * q, 4)      # from the door a relic stood up into the row behind it: smaller there, each in its own square
TALL = {'rl_reliquary': .70, 'rl_canary_cage': .74, 'rl_thurible': .70, 'rl_hourglass': .80, **{'rl_' + i: .74 for i in ('wreckers_lantern', 'drowned_lantern', 'water_clock', 'hour_candle', 'charnel_lamp', 'witch_bottle', 'ash_urn', 'twin_wick_candle')}, 'veil_': .84}      # what stands up: from the door it hid the relic in the row behind
for n, q in (('room_relic', 1.0), ('mid_relic', .5)): J['places'][n]['k'] = dict(J['places'][n]['k'], **{i: round(J['places'][n]['k'].get(i, 1.0) * (1 - (1 - f) * q), 3) for i, f in TALL.items()})
json.dump(J, open(OUT, 'w'), separators=(',', ':'), default=float); print(cam)
