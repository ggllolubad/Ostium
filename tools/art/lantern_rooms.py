#!/usr/bin/env python3
"""lantern_rooms.py [room ...]: fight rooms drawn once more for the company's circle round the lantern (CampScene.pitch_lantern), where the four would sit over water however the room is laid. The scene is the fight's own;
only what CHANGE names differs. Writes assets/art/camp/lantern/<room>_far.webp and _low.webp ("pic" in data/lantern_rooms.json); the fight's own pictures are put back as they were. Runs on GitHub:
    render 'cmd NAME python3 tools/art/lantern_rooms.py mire_drown'          Draw it again whenever the room itself is drawn again."""
import os, shutil, subprocess as s, sys
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')) + '/'
CHANGE = {'mire_drown': [      # the mat of rods: whole where they sit, and wide enough for four
    ('w = 4.6f - .34f * fmaxf(0, z - 7.f)', 'w = fmaxf(4.9f, .86f * fminf(z, 9.6f)) - 1.1f * fmaxf(0, z - 9.6f)'),
    ('- .17f * ss(.34f, .62f, ns(V(p.x * .45f, 6, z * .7f)) + .12f * h1(i, 8))', '- .17f * ss(9.f, 10.f, z) * ss(.34f, .62f, ns(V(p.x * .45f, 6, z * .7f)) + .12f * h1(i, 8))')]}
if not os.environ.get('GITHUB_ACTIONS'): sys.exit('only on GitHub: it changes the scene and the fight pictures while it works, and others use them here')
out = R + 'assets/art/camp/lantern/'; os.makedirs(out, exist_ok=True)
for room in sys.argv[1:] or CHANGE:
    f = f'{R}art/party/scenes/room3/{room}.cpp'; t = open(f).read()
    for a, b in CHANGE[room]: assert t.count(a) == 1, f'{room} has changed: {a}'; t = t.replace(a, b)
    open(f, 'w').write(t)
    s.run([sys.executable, 'tools/art/rooms_fast.py', room, '3.5'], check=True, cwd=R); s.run([sys.executable, 'tools/art/rooms_low.py', room], check=True, cwd=R)
    for l in ('far', 'low'): shutil.copy(f'{R}assets/art/rooms/{room}_{l}.webp', f'{out}{room}_{l}.webp')
s.run(['git', 'checkout', '--', 'art/party/scenes/room3', 'assets/art/rooms', 'data'], check=True, cwd=R)
