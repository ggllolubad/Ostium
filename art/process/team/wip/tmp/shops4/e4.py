exec(open('/home/claude/team/tmp/shops4/e1.py').read().split("sub('table_infirmarium_lay.py'")[0])
s=open('table_infirmarium.py').read(); i=s.index("    # boiled a hundred times"); j=s.index("    r = rng(12); F = []")
s=s[:i]+'''    # boiled a hundred times and never white again: old brown tide-marks, a wine-dark one that will not go, drops beside them (the pen stains wood and stone only: these are the same weave, dyed)
    rr = rng(41); BR, BL, OC = ('#7d6b50', '#584a36'), ('#6d4a3a', '#4a3127'), ('#857552', '#5e5239')
    def mark(sx, sy, r_, c, rim=None, sq=.8):
        o = at(sx, sy); a = np.linspace(0, 6.283, 29)[:-1]; w1, w2, w3 = rr.random(3) * 6.28; k = 1 + .16 * np.sin(2 * a + w1) + .11 * np.sin(3 * a + w2) + .07 * np.sin(5 * a + w3)
        for m_, col_, up in ((1.0, rim or c, .0), (.90, c, .0005)) if rim else ((1.0, c, .0),): S.add(tk.sheet(tk.ragged([(o[0] + np.cos(t) * r_ * m_ * u, o[1] + np.sin(t) * r_ * m_ * u * sq) for t, u in zip(a, k)], .010, .0016, 5), TOP + .0036 + up, .0006, fo, .010, 5, .0004), 'cloth', *col_, (0, 380, 0, .24), ink=0, shine=.02, shadow=False)
    mark(364, 880, .050, BR, ('#6e5a42', '#4c3e2d')); mark(404, 902, .011, BR); mark(1262, 874, .058, BL, ('#5d3a2e', '#3e2720'), .7); mark(1218, 896, .013, BL); mark(1236, 838, .008, BL); mark(1206, 884, .006, BL); mark(652, 716, .036, OC, ('#75653f', '#52472d')); mark(958, 716, .028, BL, ('#5d3a2e', '#3e2720')); mark(986, 734, .007, BL); mark(640, 888, .026, OC, ('#75653f', '#52472d')); mark(962, 884, .018, BR)
'''+s[j:]
open('table_infirmarium.py','w').write(s)
sub('table_infirmarium_lay.py',[("m=.116, ground=['plain', '#4a3826', None, [0, 0, 0]], only=['hand_'], k={'hand_duelist': 1.12, 'hand_billman': 1.12, 'hand_pursuivant': 1.1}","m=.112, ground=['plain', '#4a3826', None, [0, 0, 0]], only=['hand_'], k={'hand_duelist': 1.0}")])
