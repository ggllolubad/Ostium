#!/usr/bin/env python3
"""stage_card.py <room> ...   a white card on the stage: the judge of how bright a figure may be (tools/art/stage_light.py).

Five flat cards, all of one grey (.62), are stood on the fighters' plane INSIDE the room's own scene, facing the viewer, beside five round posts, and the
room's own pen draws them. What they come out as, over their grey, is what a painted thing keeps of its colour in that place. Written to
art/party/scenes/room3/card/<room>.json: `u` painting columns of the cards, `card` and `post` (left, middle, right side) as red, green, blue.
Draw it again when a room's lamps, sun or `look` change. About a minute a room on four cores."""
import json, os, re, subprocess as s, sys, tempfile
import cv2, numpy as np
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')) + '/'; SC = R + 'art/party/scenes/'; OUT = SC + 'room3/card/'
sys.path.insert(0, R + 'tools/art')
XS = [-4.0, -1.9, .2, 2.6, 4.6]; GREY = .62   # metres on the plane; a card stands 1.05 m right of its post
SCENE = '''#define map room_map
#define surf room_surf
%s
#undef map
#undef surf
static const float CXS[5] = {-4.0f,-1.9f,.2f,2.6f,4.6f};
static H map(v3 p) { H h = room_map(p); if (VIS & 3) for (int i = 0; i < 5; i++) { put(h, cylY(p - V(CXS[i], .9f, 6.3f), .27f, .9f, .03f), 990); put(h, box(p - V(CXS[i] + 1.05f, 1.1f, 6.3f), V(.22f, .5f, .015f)), 991); } return h; }
static void surf(Sf &s) { if (s.id == 990 || s.id == 991) { s.al = V(.62f, .62f, .62f); s.wet = 0; s.ln = 0; return; } room_surf(s); }
#include "main.h"
'''


def card(room):
    import stage_light as SL
    with tempfile.TemporaryDirectory() as T:
        b = T + '/' + room; open(b + '.cpp', 'w').write(SCENE % open(SC + f'room3/{room}.cpp').read().replace('#include "main.h"', '//'))
        s.run(['g++', '-O3', '-march=native', '-ffast-math', '-fopenmp', '-w', '-DGCELL=.12f', '-I', SC + 'room3', '-o', b + '.bin', b + '.cpp'], check=True)
        s.run([b + '.bin', b, '1', '0', '0', '160', '1480', '460'], check=True, stdout=s.DEVNULL)
        json.dump(dict(SL.look(room), hatch=[2.3, 0], line=[.01, .01], edge=0, streaks=None, bloom=None), open(b + '.look', 'w'))
        s.run([sys.executable, SC + 'room3/ink.py', b + '.g0', b + '.png', '1', '0', b + '.look', '0', '160'], check=True, stdout=s.DEVNULL)
        im = cv2.imread(b + '.png')[..., ::-1].astype(float) / 255; hd = np.fromfile(b + '.g0.g', '<i4', 3); G = np.fromfile(b + '.g0.g', '<f4', offset=12).reshape(hd[1], hd[0], hd[2])
    ID = np.rint(G[..., 4]); nx = G[..., 1]; U, Y = np.meshgrid(np.arange(im.shape[1]), np.arange(im.shape[0]) + 160); o = dict(room=room, u=[], card=[], post=[])
    val = lambda m: [round(float(v), 3) for v in im[m].mean(0) / GREY] if m.sum() > 60 else None   # none: something of the room stands before it
    for x in XS:
        cu = 740 + x * 652 / 6.3; body = (ID == 990) & (np.abs(U - cu) < 45) & (Y > 250) & (Y < 400)
        o['u'].append(round(cu + 1.05 * 652 / 6.3, 1)); o['card'].append(val((ID == 991) & (np.abs(U - cu - 1.05 * 652 / 6.3) < 30))); o['post'].append([val(body & (nx < -.75)), val(body & (np.abs(nx) < .3)), val(body & (nx > .75))])
    return o


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); bad = []
    for r in sys.argv[1:]:
        try: o = card(r); json.dump(o, open(OUT + r + '.json', 'w')); print(r, [round(float(np.dot(c, (.30, .55, .15))), 2) if c else None for c in o['card']], flush=True)
        except Exception as e: bad.append(r); print(r, 'FAILED', repr(e)[:300], flush=True)
    if bad: sys.exit('failed: ' + ' '.join(bad))
