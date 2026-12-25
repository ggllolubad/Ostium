exec(open('/home/claude/team/tmp/shops4/e1.py').read().split("sub('table_infirmarium_lay.py'")[0])
s=open('table_infirmarium.py').read(); i=s.index("    S.stains += [(xa + .16"); j=s.index("\n",i)
s=s[:i]+"""    # boiled a hundred times and never white again: old brown tide-marks, a wine-dark ring where a cup stood, a wiped hand
    St = lambda x, y, r_, g, c='#4a1a12': S.stains.append((*(lambda q: (q[0], TOP + .005, q[1]))(at(x, y)), r_, g, c))
    for q in ((352, 884, .060, .85), (384, 896, .034, .9), (398, 868, .016, .9), (640, 726, .050, .60, '#5e4422'), (612, 740, .024, .7, '#5e4422'), (952, 742, .040, .75), (972, 768, .020, .9), (962, 790, .011, .95), (1272, 880, .060, .75), (1248, 896, .030, .85), (1262, 852, .012, .95), (800, 905, .050, .55, '#5e4422')): St(*q)"""+s[j:]
open('table_infirmarium.py','w').write(s)
