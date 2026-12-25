import re
def sub(f, L):
    s=open(f).read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:80]); s=s.replace(a,b)
    open(f,'w').write(s)
sub('table_infirmarium_lay.py',[
 ("board=dict(rect=[30, 192, 306, 498], head=[40, 200, 286, 28], x=196, y=262, row=61, rows=7, w=262, h=50)","board=dict(rect=[14, 192, 338, 498], head=[40, 200, 290, 28], x=216, y=262, row=61, rows=7, w=232, h=50, own=59, slip=-104), theirs=[552, 572]"),
 ("dict(at=[x, 768], tag=[x - 128, 822, 256, 36], text=[x - 150, 862, 300, 50])","dict(at=[x, 754], tag=[x - 128, 828, 256, 34], text=[x - 150, 865, 300, 48])"),
 ("places=views('ward', dict(at=[196, 445], y=TOP + .012, m=.432, ground=['plain', '#4a3826', None, [0, 0, 0]], only=['ward_'])))",
  "places={**views('ward', dict(at=[216, 445], y=TOP + .012, m=.427, ground=['plain', '#4a3826', None, [0, 0, 0]], only=['ward_'])), **views('own', dict(at=[59, 445], y=TOP + .012, m=.094, ground=['plain', '#4a3826', None, [0, 0, 0]], only=['hand_'], k={'hand_duelist': 1.12, 'hand_billman': 1.12, 'hand_pursuivant': 1.1})), **views('theirs', dict(at=[552, 572], y=TOP + .006, m=.235, ground=['plain', '#a8946a', None, [0, 0, 0]], only=['hand_'], k={'hand_duelist': 1.2, 'hand_billman': 1.15}))})"),
])
sub('table_infirmarium.py',[
 ("import supplies as su, ward\n","import supplies as su, ward, hands      # hands: what each calling carries; a patient's own thing lies by their slip, and on the sheet of the one that is chosen\n"),
 ("(X1 - .34, .24, -1)):      # straps","(X1 - .13, .24, -1)):      # straps"),
 ("at(B['x'] - 148 + i * -.9,","at(B['x'] - 126 + i * -1.2,"),
 ("def pegs(S):\n    \"\"\"a slab of limewood with seven pegs down its left side, a chalk mark by each: her patients' slips hang there\"\"\"","def pegs(S):\n    \"\"\"a slab of limewood with seven pegs: her patients' slips hang there, and by each lies what they had on them when they were carried in\"\"\""),
 (".150, .0330, '#5c6a24', .60",".136, .0330, '#5c6a24', .60"),
 ("'#0d0a14', .74, glass='#77808e'","'#07050c', .92, glass='#3c3c4a'"),
 ("[(-1, -.10), (1, -.10), (1, .10), (-1, .10)], .0105, closed=True, up=(1, 0, 0))","[(-.10, -1), (.10, -1), (.10, 1), (-.10, 1)], .0125, closed=True, up=(1, 0, 0))"),
 ("a + u + (j - .5) * .015 + .004 * np.sin(a + j * 2), .0050 + np.sin(a) * (.0088 + .0007 * j), np.cos(a) * (.0390 + .0006 * j)","a + u + (j - .5) * .013 + .005 * np.sin(a + j * 2), .0050 + np.sin(a) * (.0092 + .0016 * j), np.cos(a) * (.0385 + .0012 * j)"),
 ("b.cloth(tk.sheet(tk.ragged([(c2[0] + .020, c2[1] - .030), (c2[0] + .026, c2[1] + .012), (c2[0] + .082, c2[1] - .010), (c2[0] + .080, c2[1] - .050)], .012, .0014, 3), Y, .0018, lambda u, v: .0020 * (1 + np.sin(u * 120)), .009, 3), ('#b8ad93', '#887e67'), 380, .1)",
  "b.cloth(sweep(smooth_path([(c2[0] + .008, Y + .0012, c2[1] + .020), (c2[0] + .036, Y + .0016, c2[1] + .030), (c2[0] + .058, Y + .0085, c2[1] + .022), (c2[0] + .074, Y + .0020, c2[1] + .010), (c2[0] + .092, Y + .0014, c2[1] - .008)], 6), [(-1, -.08), (1, -.08), (1, .08), (-1, .08)], .0125, up=(0, 1, 0)), ('#b8ad93', '#887e67'), 380, .1)      # its end, run off the roll"),
 ("for s in (-1, 1)])), ('#b3a88e', '#857b64'), 380, .15)","for s in (-1, 1)])), ('#b3a88e', '#857b64'), 380, .15)      # the knot"),
 ("fk.forearm(S, w, e, sh, SK, (.0300, .0470, .0510, .0600)); d =","fk.forearm(S, w, e, sh, SK, (.0300, .0470, .0510, .0600)); one_skin(S, h0); d ="),
 ("; o = (q[0], q[1] + lift[2]); w = fk.hand(","; o = (q[0], q[1] + lift[2]); h0 = len(S.meshes); w = fk.hand("),
 ("SK = ('#a26c57', '#7c4b3b')","def one_skin(S, i):\n    \"\"\"hand and forearm are one: no line where the two solids meet\"\"\"\n    m, o, sh, see = S.meshes[i]; S.meshes[i] = (add([m, S.meshes.pop()[0]]).one(), o, sh, see)\n\n\nSK = ('#a26c57', '#7c4b3b')"),
 ("    for i in range(6): c = at(B['x'] + (12 if i == 1 else 0), B['y'] + i * B['row'], pl['y']); shoot.lay(S, 'ward_%s%d' % ('on_' if i == 1 else '', i % 4), (c[0], 0, c[1]), pl['y'], pl['m'])",
  "    ow, th = LAY['places']['own'], LAY['places']['theirs']; K = ['hand_' + n for n in ('bulwark', 'hexweaver', 'vessel', 'duelist', 'elementalist_fire', 'oracle')]; fit = lambda p, k: p['m'] * max([v for n, v in p['k'].items() if k.startswith(n)] + [0]) or p['m']\n    for i in range(6):\n        c = at(B['x'] + (10 if i == 1 else 0) - 1.2 * i, B['y'] + i * B['row'], pl['y']); shoot.lay(S, 'ward_%s%d' % ('on_' if i == 1 else '', i % 4), (c[0], 0, c[1]), pl['y'], pl['m'])\n        if i == 1: c = at(*LAY['theirs'], th['y']); shoot.lay(S, K[i], (c[0], 0, c[1]), th['y'], fit(th, K[i]))\n        else: c = at(B['own'] - 1.2 * i, B['y'] + i * B['row'], ow['y']); shoot.lay(S, K[i], (c[0], 0, c[1]), ow['y'], fit(ow, K[i]))"),
])
sub('../../../tools/art/items3d/ward.py',[("w, h = .214, .0525","w, h = .190, .0525")])
